package io.github.saadmsft.sajaa.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.media.MediaPlayer
import android.os.Process
import io.github.saadmsft.sajaa.R
import io.github.saadmsft.sajaa.model.AmbientLayerId
import io.github.saadmsft.sajaa.model.LandscapeLoadStatus
import io.github.saadmsft.sajaa.model.MentalState
import io.github.saadmsft.sajaa.model.NeuralLevel
import io.github.saadmsft.sajaa.model.SoundscapeId
import io.github.saadmsft.sajaa.model.StochasticNoiseType
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicReference
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.math.tanh

data class AudioParams(
    val isPlaying: Boolean = false,
    val state: MentalState = MentalState.FOCUS,
    val soundscape: SoundscapeId = SoundscapeId.LOFI,
    val bpm: Double = 120.0,
    val effectiveModHz: Double = 16.0,
    val neuralLevel: NeuralLevel = NeuralLevel.MEDIUM,
    val bandLimitedAM: Boolean = true,
    val salienceReduction: Boolean = true,
    val hrvSwellEnabled: Boolean = false,
    val slowWavePulsesEnabled: Boolean = false,
    val stochasticNoiseType: StochasticNoiseType = StochasticNoiseType.OFF,
    val stochasticNoiseLevel: Float = 0.32f,
    val binauralEnabled: Boolean = false,
    val spatialEnabled: Boolean = true,
    val hasPulseRhythm: Boolean = true,
    val warmth: Float = 36f,
    val masterVolume: Float = 0.78f,
    val muted: Boolean = false,
    val fadeMultiplier: Float = 1f,
    val variationSeed: Int = 0,
    val recitationLevel: Float = 1f,
    val relaxWaveLevel: Float = 0f,
    val isFullRelaxation: Boolean = false,
    val ambientLevels: Map<AmbientLayerId, Float> = emptyMap()
)

private class Biquad {
    var b0 = 1f; var b1 = 0f; var b2 = 0f
    var a1 = 0f; var a2 = 0f
    var z1L = 0f; var z2L = 0f
    var z1R = 0f; var z2R = 0f

    fun configureLowpass(cutoff: Float, q: Float = 0.707f, sr: Float = 44100f) {
        val w0 = (2.0 * PI * min(cutoff, sr * 0.45f) / sr).toFloat()
        val cosW = cos(w0); val alpha = sin(w0) / (2f * q); val a0 = 1f + alpha
        b0 = ((1f - cosW) * 0.5f) / a0; b1 = (1f - cosW) / a0; b2 = b0
        a1 = (-2f * cosW) / a0; a2 = (1f - alpha) / a0
    }

    fun configureHighpass(cutoff: Float, q: Float = 0.707f, sr: Float = 44100f) {
        val w0 = (2.0 * PI * min(cutoff, sr * 0.45f) / sr).toFloat()
        val cosW = cos(w0); val alpha = sin(w0) / (2f * q); val a0 = 1f + alpha
        b0 = ((1f + cosW) * 0.5f) / a0; b1 = -(1f + cosW) / a0; b2 = b0
        a1 = (-2f * cosW) / a0; a2 = (1f - alpha) / a0
    }

    fun configurePeaking(freq: Float, q: Float, gainDb: Float, sr: Float = 44100f) {
        val a = 10f.pow(gainDb / 40f)
        val w0 = (2.0 * PI * min(freq, sr * 0.45f) / sr).toFloat()
        val cosW = cos(w0); val alpha = sin(w0) / (2f * q); val a0 = 1f + alpha / a
        b0 = (1f + alpha * a) / a0; b1 = (-2f * cosW) / a0; b2 = (1f - alpha * a) / a0
        a1 = (-2f * cosW) / a0; a2 = (1f - alpha / a) / a0
    }

    fun processL(inL: Float): Float {
        val out = b0 * inL + z1L
        z1L = b1 * inL - a1 * out + z2L
        z2L = b2 * inL - a2 * out
        return out
    }

    fun processR(inR: Float): Float {
        val out = b0 * inR + z1R
        z1R = b1 * inR - a1 * out + z2R
        z2R = b2 * inR - a2 * out
        return out
    }
}

class SajaaAudioEngine(
    private val context: Context,
    private val onLandscapeStatus: (AmbientLayerId, LandscapeLoadStatus) -> Unit
) {
    private val sampleRate = 44100
    private val paramsRef = AtomicReference(AudioParams())
    private val running = AtomicBoolean(false)
    private var synthThread: Thread? = null

    @Volatile var liveRms: Float = 0f
        private set
    @Volatile var liveBass: Float = 0f
        private set

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var surahPlayer: MediaPlayer? = null
    private var surahLoop = true
    private val landscapePlayers = ConcurrentHashMap<AmbientLayerId, MediaPlayer>()
    private val loadingLandscapes = ConcurrentHashMap.newKeySet<AmbientLayerId>()

    fun updateParams(params: AudioParams) {
        paramsRef.set(params)
        if (params.isPlaying) {
            ensureSynthThreadRunning()
        }
        syncSurahAndLandscapes(params)
    }

    fun setSurahLoop(loop: Boolean) {
        surahLoop = loop
        runCatching { surahPlayer?.isLooping = loop }
    }

    fun seekSurah(seconds: Double) {
        runCatching {
            val sp = surahPlayer ?: return
            val ms = (seconds * 1000.0).toInt().coerceIn(0, max(1, sp.duration))
            sp.seekTo(ms)
        }
    }

    fun surahProgress(): Pair<Double, Double> {
        val sp = surahPlayer ?: return 0.0 to 866.0
        return runCatching {
            val dur = if (sp.duration > 0) sp.duration / 1000.0 else 866.0
            (sp.currentPosition / 1000.0) to dur
        }.getOrDefault(0.0 to 866.0)
    }

    fun release() {
        running.set(false)
        synthThread = null
        runCatching { surahPlayer?.release() }
        surahPlayer = null
        landscapePlayers.values.forEach { runCatching { it.release() } }
        landscapePlayers.clear()
    }

    private fun ensureSurahLoaded() {
        if (surahPlayer != null) return
        val mp = MediaPlayer.create(context, R.raw.surah_ar_rahman) ?: return
        mp.isLooping = surahLoop
        surahPlayer = mp
    }

    private fun syncSurahAndLandscapes(p: AudioParams) {
        val master = if (p.muted) 0f else (p.masterVolume * p.fadeMultiplier).coerceIn(0f, 1f)

        if (p.state == MentalState.RAHMAN) {
            ensureSurahLoaded()
            surahPlayer?.let { sp ->
                val shaped = p.recitationLevel.coerceIn(0f, 1f).pow(1.35f) * master
                runCatching {
                    sp.setVolume(shaped, shaped)
                    if (p.isPlaying) {
                        if (!sp.isPlaying) sp.start()
                    } else if (sp.isPlaying) {
                        sp.pause()
                    }
                }
            }
        } else {
            runCatching {
                if (surahPlayer?.isPlaying == true) surahPlayer?.pause()
            }
        }

        for (layer in AmbientLayerId.entries) {
            if (layer == AmbientLayerId.BROWN_NOISE) continue
            val lvl = p.ambientLevels[layer] ?: 0f
            if (lvl > 0.01f) {
                ensureLandscapeLoaded(layer)
            }
            landscapePlayers[layer]?.let { mp ->
                val vol = (lvl * lvl * master * 0.72f).coerceIn(0f, 1f)
                runCatching {
                    mp.setVolume(vol, vol)
                    if (p.isPlaying && lvl > 0.01f) {
                        if (!mp.isPlaying) mp.start()
                    } else if (mp.isPlaying) {
                        mp.pause()
                    }
                }
            }
        }
    }

    private fun ensureLandscapeLoaded(layer: AmbientLayerId) {
        if (landscapePlayers.containsKey(layer) || !loadingLandscapes.add(layer)) return
        val remote = layer.stockUrl ?: run {
            loadingLandscapes.remove(layer)
            onLandscapeStatus(layer, LandscapeLoadStatus.SYNTH)
            return
        }

        val cacheDir = File(context.cacheDir, "sajaa_landscapes").apply { mkdirs() }
        val localFile = File(cacheDir, "${layer.key}.mp3")

        scope.launch {
            try {
                if (!localFile.exists() || localFile.length() == 0L) {
                    onLandscapeStatus(layer, LandscapeLoadStatus.LOADING)
                    val conn = URL(remote).openConnection() as HttpURLConnection
                    conn.connectTimeout = 10000
                    conn.readTimeout = 15000
                    conn.inputStream.use { input ->
                        localFile.outputStream().use { out -> input.copyTo(out) }
                    }
                    conn.disconnect()
                }
                val mp = MediaPlayer().apply {
                    setAudioAttributes(
                        AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                            .build()
                    )
                    setDataSource(localFile.absolutePath)
                    isLooping = true
                    prepare()
                }
                landscapePlayers[layer] = mp
                onLandscapeStatus(layer, LandscapeLoadStatus.STOCK_HD)
                syncSurahAndLandscapes(paramsRef.get())
            } catch (_: Exception) {
                onLandscapeStatus(layer, LandscapeLoadStatus.SYNTH)
            } finally {
                loadingLandscapes.remove(layer)
            }
        }
    }

    private fun ensureSynthThreadRunning() {
        if (running.getAndSet(true)) return
        val thread = Thread {
            Process.setThreadPriority(Process.THREAD_PRIORITY_AUDIO)
            runSynthLoop()
        }.apply {
            name = "Sajaa-DSP-Thread"
            isDaemon = true
        }
        synthThread = thread
        thread.start()
    }

    private fun midiToFreq(midi: Double): Double = 440.0 * 2.0.pow((midi - 69.0) / 12.0)

    private fun runSynthLoop() {
        val framesPerBuf = 1024
        val minBytes = AudioTrack.getMinBufferSize(
            sampleRate,
            AudioFormat.CHANNEL_OUT_STEREO,
            AudioFormat.ENCODING_PCM_16BIT
        )
        val track = AudioTrack.Builder()
            .setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build()
            )
            .setAudioFormat(
                AudioFormat.Builder()
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setSampleRate(sampleRate)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_STEREO)
                    .build()
            )
            .setBufferSizeInBytes(max(minBytes, framesPerBuf * 4 * 2))
            .setTransferMode(AudioTrack.MODE_STREAM)
            .build()

        val pcm = ShortArray(framesPerBuf * 2)

        val focusChords = arrayOf(
            doubleArrayOf(38.0, 50.0, 57.0, 60.0, 64.0),
            doubleArrayOf(46.0, 53.0, 57.0, 62.0, 65.0),
            doubleArrayOf(48.0, 55.0, 60.0, 64.0, 69.0),
            doubleArrayOf(45.0, 52.0, 57.0, 60.0, 64.0)
        )
        val relaxChords = arrayOf(
            doubleArrayOf(36.0, 48.0, 55.0, 59.0, 64.0),
            doubleArrayOf(38.0, 50.0, 54.0, 57.0, 64.0),
            doubleArrayOf(41.0, 53.0, 57.0, 60.0, 64.0),
            doubleArrayOf(43.0, 55.0, 60.0, 62.0, 67.0)
        )
        val sleepChords = arrayOf(
            doubleArrayOf(36.0, 43.0, 48.0, 55.0, 62.0),
            doubleArrayOf(32.0, 39.0, 44.0, 51.0, 58.0),
            doubleArrayOf(29.0, 36.0, 41.0, 48.0, 55.0),
            doubleArrayOf(31.0, 38.0, 43.0, 50.0, 55.0)
        )

        val lowLP = Biquad().apply { configureLowpass(200f) }
        val midHP = Biquad().apply { configureHighpass(200f) }
        val midLP = Biquad().apply { configureLowpass(1000f) }
        val highHP = Biquad().apply { configureHighpass(1000f) }
        val saliencePeak = Biquad().apply { configurePeaking(2400f, 1.1f, -4.0f) }
        val warmthLP = Biquad().apply { configureLowpass(2200f, 0.65f) }

        var lastWarmthCutoff = -1f
        var lastSalience = true
        var sampleCounter = 0L
        var rng = 0x5A1AA1426L
        val chordPhases = DoubleArray(6)
        var subPhase = 0.0; var arpPhase = 0.0; var kickPhase = 0.0
        var amPhase = 0.0; var hrvPhase = 0.0; var spatialPhase = 0.0
        var binPhaseL = 0.0; var binPhaseR = 0.0
        var d0 = 0.0; var d1 = 0.0; var d2 = 0.0; var d3 = 0.0; var relaxAmPhase = 0.0
        var brownL = 0f; var brownR = 0f
        var pb0 = 0f; var pb1 = 0f; var pb2 = 0f
        var smoothMaster = 0f
        var slowWaveClock = 0.0
        val invSr = 1.0 / sampleRate
        val twoPi = 2.0 * PI

        fun nextWhite(): Float {
            rng = rng * 6364136223846793005L + 1442695040888963407L
            val u = ((rng ushr 33) and 0x7FFFFFFFL).toFloat() / 0x7FFFFFFFL.toFloat()
            return u * 2f - 1f
        }

        track.play()

        try {
            while (running.get()) {
                val p = paramsRef.get()
                val w = (p.warmth / 100f).coerceIn(0f, 1f)
                val maxF = when (p.state) {
                    MentalState.FOCUS -> 4200f
                    MentalState.RELAX -> 2600f
                    else -> 1200f
                }
                val minF = if (p.state == MentalState.SLEEP) 290f else 520f
                val cutoff = minF * (maxF / minF).pow(1f - w)
                if (abs(cutoff - lastWarmthCutoff) > 18f) {
                    warmthLP.configureLowpass(cutoff, 0.65f)
                    lastWarmthCutoff = cutoff
                }
                if (p.salienceReduction != lastSalience) {
                    saliencePeak.configurePeaking(2400f, 1.1f, if (p.salienceReduction) -4.0f else 0f)
                    lastSalience = p.salienceReduction
                }

                val targetMaster = if (!p.isPlaying || p.muted) 0f else p.masterVolume * p.fadeMultiplier
                val isRahman = p.state == MentalState.RAHMAN
                val modEnabled = p.effectiveModHz > 0.05
                val halfDepth = if (modEnabled) min(0.48f, p.neuralLevel.amDepth * 0.68f) else 0f
                val chords = when (p.state) {
                    MentalState.FOCUS -> focusChords
                    MentalState.RELAX -> relaxChords
                    else -> sleepChords
                }
                val beatDur = 60.0 / max(40.0, p.bpm)
                val barDur = beatDur * 8.0
                val brownAmt = p.ambientLevels[AmbientLayerId.BROWN_NOISE] ?: 0f
                val shapedBrown = brownAmt * brownAmt * 0.24f
                val srAmt = p.stochasticNoiseLevel * p.stochasticNoiseLevel * 0.20f
                val carrierBase = when (p.state) {
                    MentalState.FOCUS -> 156.0
                    MentalState.RELAX -> 132.0
                    else -> 112.0
                }

                var rmsSum = 0f
                var bassSum = 0f

                for (i in 0 until framesPerBuf) {
                    smoothMaster += (targetMaster - smoothMaster) * 0.0025f
                    if (smoothMaster < 0.00005f && targetMaster == 0f) {
                        pcm[i * 2] = 0
                        pcm[i * 2 + 1] = 0
                        continue
                    }

                    val timeSec = sampleCounter * invSr
                    sampleCounter++

                    var musicL = 0f; var musicR = 0f; var drySub = 0f

                    if (!isRahman) {
                        val barFloat = timeSec / barDur
                        val chordIdx = (barFloat.toInt() + abs(p.variationSeed)) % chords.size
                        val barPos = barFloat - floor(barFloat)
                        val chord = chords[chordIdx]
                        val envIn = min(1.0, barPos / 0.14).toFloat()
                        val envOut = min(1.0, (1.0 - barPos) / 0.14).toFloat()
                        val chordEnv = sin(envIn * PI.toFloat() * 0.5f) * sin(envOut * PI.toFloat() * 0.5f)

                        subPhase += midiToFreq(chord[0]) * invSr
                        if (subPhase >= 1.0) subPhase -= 1.0
                        drySub = sin(twoPi * subPhase).toFloat() * 0.17f * chordEnv

                        for (v in 1 until chord.size) {
                            val det = if (p.soundscape == SoundscapeId.AMBIENT || p.soundscape == SoundscapeId.CINEMATIC) {
                                if (v % 2 == 0) 1.0022 else 0.9978
                            } else 1.0
                            chordPhases[v] += midiToFreq(chord[v]) * det * invSr
                            if (chordPhases[v] >= 1.0) chordPhases[v] -= 1.0
                            val ph = chordPhases[v]
                            val s1 = sin(twoPi * ph).toFloat()
                            val tri = (2.0 * abs(2.0 * ph - 1.0) - 1.0).toFloat()
                            val voice = when (p.soundscape) {
                                SoundscapeId.LOFI -> (s1 * 0.78f + tri * 0.22f) * 0.068f
                                SoundscapeId.AMBIENT -> (s1 * 0.65f + tri * 0.35f) * 0.075f
                                SoundscapeId.PIANO -> (tri * 0.55f + s1 * 0.45f) * 0.065f
                                SoundscapeId.CINEMATIC -> (tri * 0.72f + s1 * 0.28f) * 0.062f
                                SoundscapeId.ORGANIC -> s1 * 0.072f
                            }
                            val pan = if (v % 2 == 0) 0.65f else 0.35f
                            musicL += voice * chordEnv * pan * 1.4f
                            musicR += voice * chordEnv * (1f - pan) * 1.4f
                        }

                        val stepDur = beatDur * 0.5
                        val stepIdx = (timeSec / stepDur).toInt()
                        val stepPos = (timeSec / stepDur) - stepIdx
                        val noteMidi = chord[1 + ((stepIdx + abs(p.variationSeed)) % (chord.size - 1))] +
                            if (p.soundscape == SoundscapeId.CINEMATIC) 12.0 else 0.0
                        arpPhase += midiToFreq(noteMidi) * invSr
                        if (arpPhase >= 1.0) arpPhase -= 1.0
                        val pluckDecay = exp(-stepPos * if (p.state == MentalState.SLEEP) 2.2 else 5.5).toFloat() *
                            min(1.0, stepPos * 40.0).toFloat()
                        val arpAmp = when (p.soundscape) {
                            SoundscapeId.CINEMATIC -> if (p.state == MentalState.SLEEP) 0.012f else 0.052f
                            SoundscapeId.PIANO -> 0.042f
                            SoundscapeId.ORGANIC -> 0.045f
                            SoundscapeId.LOFI -> 0.032f
                            SoundscapeId.AMBIENT -> 0.018f
                        }
                        val arp = sin(twoPi * arpPhase).toFloat() * pluckDecay * arpAmp
                        musicL += arp * 0.9f; musicR += arp * 1.1f

                        if (p.hasPulseRhythm && p.state == MentalState.FOCUS) {
                            val beatPos = (timeSec / beatDur) - floor(timeSec / beatDur)
                            val kf = 46.0 + 52.0 * exp(-beatPos * 26.0)
                            kickPhase += kf * invSr
                            if (kickPhase >= 1.0) kickPhase -= 1.0
                            val ke = exp(-beatPos * 14.0).toFloat() * min(1.0, beatPos * 120.0).toFloat()
                            drySub += sin(twoPi * kickPhase).toFloat() * ke * 0.14f
                        }

                        amPhase += max(0.25, p.effectiveModHz) * invSr
                        if (amPhase >= 1.0) amPhase -= 1.0
                        val th = twoPi * amPhase
                        val sculpted = ((cos(th) + 0.16 * cos(2.0 * th)) / 1.16).toFloat()
                        val amGain = (1f - halfDepth) + halfDepth * sculpted

                        if (p.bandLimitedAM) {
                            val loL = lowLP.processL(musicL); val loR = lowLP.processR(musicR)
                            val midL = midLP.processL(midHP.processL(musicL))
                            val midR = midLP.processR(midHP.processR(musicR))
                            val hiL = highHP.processL(musicL); val hiR = highHP.processR(musicR)
                            musicL = loL + midL * amGain + hiL + drySub
                            musicR = loR + midR * amGain + hiR + drySub
                        } else {
                            musicL = musicL * amGain + drySub
                            musicR = musicR * amGain + drySub
                        }

                        musicL = warmthLP.processL(saliencePeak.processL(musicL))
                        musicR = warmthLP.processR(saliencePeak.processR(musicR))

                        hrvPhase += 0.10 * invSr
                        if (hrvPhase >= 1.0) hrvPhase -= 1.0
                        if (p.hrvSwellEnabled) {
                            val hg = 0.84f + 0.16f * sin(twoPi * hrvPhase).toFloat()
                            musicL *= hg; musicR *= hg
                        }

                        spatialPhase += 0.065 * invSr
                        if (spatialPhase >= 1.0) spatialPhase -= 1.0
                        if (p.spatialEnabled) {
                            val panShift = sin(twoPi * spatialPhase).toFloat() * 0.22f
                            musicL *= (1f - panShift); musicR *= (1f + panShift)
                        }
                    }

                    // Dedicated Warm 2–8 Hz Relaxation Waves for Surah Ar-Rahman Full Relaxation
                    var relaxWave = 0f
                    if (isRahman && p.isFullRelaxation && p.effectiveModHz > 0.05 && p.relaxWaveLevel > 0.01f) {
                        d0 += 136.1 * invSr; if (d0 >= 1.0) d0 -= 1.0
                        d1 += 204.15 * invSr; if (d1 >= 1.0) d1 -= 1.0
                        d2 += 272.2 * invSr; if (d2 >= 1.0) d2 -= 1.0
                        d3 += 68.05 * invSr; if (d3 >= 1.0) d3 -= 1.0
                        val drone = (sin(twoPi * d0) * 0.22 + sin(twoPi * d1) * 0.13 +
                            sin(twoPi * d2) * 0.05 + sin(twoPi * d3) * 0.15).toFloat()
                        relaxAmPhase += p.effectiveModHz * invSr
                        if (relaxAmPhase >= 1.0) relaxAmPhase -= 1.0
                        val halfAm = min(0.45f, p.neuralLevel.amDepth * 0.88f)
                        val waveAm = (1f - halfAm) + halfAm * cos(twoPi * relaxAmPhase).toFloat()
                        relaxWave = drone * waveAm * (p.relaxWaveLevel * p.relaxWaveLevel * 0.62f)
                    }

                    // Headphone Stereo Binaural Layer
                    var binL = 0f; var binR = 0f
                    val useBin = p.binauralEnabled && modEnabled &&
                        (!isRahman || (p.isFullRelaxation && p.relaxWaveLevel > 0.01f))
                    if (useBin) {
                        binPhaseL += carrierBase * invSr; if (binPhaseL >= 1.0) binPhaseL -= 1.0
                        binPhaseR += (carrierBase + p.effectiveModHz) * invSr; if (binPhaseR >= 1.0) binPhaseR -= 1.0
                        val bg = p.neuralLevel.binauralGain * if (isRahman) 1.15f else 1f
                        binL = sin(twoPi * binPhaseL).toFloat() * bg
                        binR = sin(twoPi * binPhaseR).toFloat() * bg
                    }

                    // Noise + Nigg 2024 Stochastic Resonance + Ngo 2013 Slow-Wave Pink Doublets
                    val wL = nextWhite(); val wR = nextWhite()
                    pb0 = 0.997f * pb0 + wL * 0.029f
                    pb1 = 0.985f * pb1 + wL * 0.032f
                    pb2 = 0.950f * pb2 + wL * 0.048f
                    val pink = (pb0 + pb1 + pb2 + wL * 0.04f) * 1.1f
                    brownL = (brownL + 0.024f * wL) / 1.024f
                    brownR = (brownR + 0.024f * wR) / 1.024f

                    var noiseL = brownL * 2.6f * shapedBrown
                    var noiseR = brownR * 2.6f * shapedBrown
                    when (p.stochasticNoiseType) {
                        StochasticNoiseType.PINK -> { noiseL += pink * srAmt; noiseR += pink * srAmt }
                        StochasticNoiseType.WHITE -> { noiseL += wL * srAmt * 0.35f; noiseR += wR * srAmt * 0.35f }
                        StochasticNoiseType.OFF -> {}
                    }

                    if (p.slowWavePulsesEnabled && !isRahman) {
                        val cycleLen = 1.18 + 2.55
                        slowWaveClock += invSr
                        if (slowWaveClock >= cycleLen) slowWaveClock -= cycleLen
                        val in1 = slowWaveClock < 0.05
                        val in2 = slowWaveClock >= 1.18 && slowWaveClock < 1.23
                        if (in1 || in2) {
                            val lt = if (in1) slowWaveClock else (slowWaveClock - 1.18)
                            val env = when {
                                lt < 0.005 -> (0.5 - 0.5 * cos((lt / 0.005) * PI)).toFloat()
                                lt > 0.045 -> (0.5 - 0.5 * cos(((0.05 - lt) / 0.005) * PI)).toFloat()
                                else -> 1f
                            }
                            val burst = pink * env * 0.14f
                            noiseL += burst; noiseR += burst
                        }
                    }

                    val outL = tanh(((musicL + relaxWave + binL + noiseL) * smoothMaster).toDouble()).toFloat()
                    val outR = tanh(((musicR + relaxWave + binR + noiseR) * smoothMaster).toDouble()).toFloat()
                    pcm[i * 2] = (outL * 32767f).toInt().coerceIn(-32768, 32767).toShort()
                    pcm[i * 2 + 1] = (outR * 32767f).toInt().coerceIn(-32768, 32767).toShort()
                    rmsSum += (outL * outL + outR * outR) * 0.5f
                    bassSum += abs(drySub + relaxWave) * smoothMaster
                }

                val rms = sqrt(rmsSum / framesPerBuf)
                val bass = min(1f, (bassSum / framesPerBuf) * 4.5f)
                liveRms = liveRms * 0.72f + rms * 0.28f
                liveBass = liveBass * 0.72f + bass * 0.28f

                track.write(pcm, 0, pcm.size)
            }
        } finally {
            runCatching { track.stop() }
            runCatching { track.release() }
        }
    }
}
