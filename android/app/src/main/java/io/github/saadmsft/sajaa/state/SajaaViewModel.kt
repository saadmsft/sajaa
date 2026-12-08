package io.github.saadmsft.sajaa.state

import android.app.Application
import android.content.Context
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import io.github.saadmsft.sajaa.audio.AudioParams
import io.github.saadmsft.sajaa.audio.SajaaAudioEngine
import io.github.saadmsft.sajaa.model.ActivityProfile
import io.github.saadmsft.sajaa.model.AmbientLayerId
import io.github.saadmsft.sajaa.model.AppLocale
import io.github.saadmsft.sajaa.model.Catalog
import io.github.saadmsft.sajaa.model.LandscapeLoadStatus
import io.github.saadmsft.sajaa.model.LandscapeScene
import io.github.saadmsft.sajaa.model.MentalState
import io.github.saadmsft.sajaa.model.ModRateOverride
import io.github.saadmsft.sajaa.model.NeuralLevel
import io.github.saadmsft.sajaa.model.RelaxGuardPreset
import io.github.saadmsft.sajaa.model.SoundscapeId
import io.github.saadmsft.sajaa.model.StochasticNoiseType
import io.github.saadmsft.sajaa.model.VisualizerMode
import io.github.saadmsft.sajaa.service.SajaaPlaybackService
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlin.math.max

enum class GuardPhase { IDLE, WORKING, RELAXING }

data class SajaaUiState(
    val locale: AppLocale = AppLocale.EN,
    val mentalState: MentalState = MentalState.FOCUS,
    val activityId: String = "deep-work",
    val soundscape: SoundscapeId = SoundscapeId.LOFI,
    val neuralLevel: NeuralLevel = NeuralLevel.MEDIUM,
    val modRateOverride: ModRateOverride = ModRateOverride.AUTO,
    val bandLimitedAM: Boolean = true,
    val salienceReduction: Boolean = true,
    val hrvSwellEnabled: Boolean = false,
    val slowWavePulsesEnabled: Boolean = false,
    val stochasticNoiseType: StochasticNoiseType = StochasticNoiseType.OFF,
    val stochasticNoiseLevel: Float = 0.32f,
    val binauralEnabled: Boolean = false,
    val spatialEnabled: Boolean = true,
    val warmth: Float = 36f,
    val volume: Float = 0.78f,
    val muted: Boolean = false,
    val ambientLevels: Map<AmbientLayerId, Float> = emptyMap(),
    val landscapeStatuses: Map<AmbientLayerId, LandscapeLoadStatus> = mapOf(
        AmbientLayerId.BROWN_NOISE to LandscapeLoadStatus.SYNTH
    ),
    val variationSeed: Int = 0,
    val recitationLevel: Float = 1f,
    val relaxWaveLevel: Float = 0f,
    val rahmanWaveHz: Double = 4.0,
    val recitationLoop: Boolean = true,
    val recitationCurrentSec: Double = 0.0,
    val recitationDurationSec: Double = 866.0,
    val sanctuaryCueIndex: Int = 0,
    val isPlaying: Boolean = false,
    val visualizerMode: VisualizerMode = VisualizerMode.ORB,
    val zenMode: Boolean = false,
    val liveRms: Float = 0f,
    val liveBass: Float = 0f,
    val durationMin: Int = 45,
    val remainingSec: Double = 45.0 * 60.0,
    val elapsedInfiniteSec: Double = 0.0,
    val fadeOutEnabled: Boolean = true,
    val pomodoroEnabled: Boolean = false,
    val pomodoroFocusMin: Int = 25,
    val pomodoroBreakMin: Int = 5,
    val pomodoroIsBreak: Boolean = false,
    val pomodoroCycle: Int = 1,
    val guardPhase: GuardPhase = GuardPhase.IDLE,
    val guardRunning: Boolean = false,
    val guardPreset: RelaxGuardPreset = RelaxGuardPreset.DEEP_45,
    val guardRemainingSec: Int = 45 * 60,
    val guardCompletedBreaks: Int = 0,
    val guardNotifyEnabled: Boolean = true,
    val todayMinutes: Int = 0,
    val toastMessage: String? = null
) {
    val activity: ActivityProfile get() = Catalog.activityById(activityId)
    val stateActivities: List<ActivityProfile> get() = Catalog.activitiesFor(mentalState)
    val trackTitle: String get() = Catalog.trackTitle(mentalState, variationSeed, locale)

    val totalBlockSec: Double
        get() = if (pomodoroEnabled) {
            ((if (pomodoroIsBreak) pomodoroBreakMin else pomodoroFocusMin) * 60).toDouble()
        } else {
            (durationMin * 60).toDouble()
        }

    val progressPct: Float
        get() = if (totalBlockSec <= 0) {
            if (isPlaying) 100f else 0f
        } else {
            (((totalBlockSec - remainingSec) / totalBlockSec) * 100.0).toFloat().coerceIn(0f, 100f)
        }

    val effectiveModHz: Double
        get() {
            if (mentalState == MentalState.RAHMAN) {
                return if (activity.isFullRelaxation) rahmanWaveHz else 0.0
            }
            modRateOverride.hzValue?.let { return it }
            if (activity.isPowerNap && !pomodoroEnabled && totalBlockSec > 0 && remainingSec in 0.1..90.0) {
                val ratio = 1.0 - (remainingSec / 90.0)
                val baseEnd = activity.endModHz ?: activity.modHz
                return baseEnd + ratio * (10.0 - baseEnd)
            }
            val endHz = activity.endModHz
            val dMin = activity.descentMinutes
            if (endHz != null && dMin != null && dMin > 0) {
                val elapsed = if (!pomodoroEnabled && durationMin == 0) elapsedInfiniteSec else max(0.0, totalBlockSec - remainingSec)
                val p = (elapsed / (dMin * 60.0)).coerceIn(0.0, 1.0)
                return activity.modHz + (endHz - activity.modHz) * p
            }
            return activity.modHz
        }
}

class SajaaViewModel(app: Application) : AndroidViewModel(app) {
    private val prefs = app.getSharedPreferences("sajaa_android_prefs", Context.MODE_PRIVATE)
    private val _uiState = MutableStateFlow(loadInitialState())
    val uiState: StateFlow<SajaaUiState> = _uiState.asStateFlow()

    private val engine = SajaaAudioEngine(app.applicationContext) { id, status ->
        _uiState.update { it.copy(landscapeStatuses = it.landscapeStatuses + (id to status)) }
    }

    private var fadeMultiplier = 1f
    private var tickCounter = 0

    init {
        syncEngine()
        startTicker()
    }

    private fun loadInitialState(): SajaaUiState {
        val savedLoc = prefs.getString("locale", "EN") ?: "EN"
        val loc = runCatching { AppLocale.valueOf(savedLoc) }.getOrDefault(AppLocale.EN)
        val mins = prefs.getInt("today_mins", 0)
        return SajaaUiState(locale = loc, todayMinutes = mins)
    }

    private fun startTicker() {
        viewModelScope.launch {
            while (isActive) {
                delay(250L)
                onTick(0.25)
            }
        }
    }

    private fun onTick(dt: Double) {
        tickCounter++
        val s = _uiState.value
        val rms = engine.liveRms
        val bass = engine.liveBass

        if (tickCounter % 48 == 0 && s.mentalState == MentalState.RAHMAN && (s.activity.isFullRelaxation || s.zenMode)) {
            _uiState.update { it.copy(sanctuaryCueIndex = (it.sanctuaryCueIndex + 1) % 4) }
        }

        if (tickCounter % 4 == 0 && s.guardRunning && s.guardPhase != GuardPhase.IDLE) {
            if (s.guardRemainingSec > 1) {
                _uiState.update { it.copy(guardRemainingSec = it.guardRemainingSec - 1) }
            } else if (s.guardPhase == GuardPhase.WORKING) {
                val p = s.guardPreset
                if (s.guardNotifyEnabled) {
                    SajaaPlaybackService.sendBreakAlert(
                        getApplication(),
                        when (s.locale) {
                            AppLocale.AR -> "وقت الاسترخاء — سَجَى"
                            AppLocale.UR -> "سکون کا وقت — سَجَى"
                            AppLocale.EN -> "Time to Relax — Sa'jaa"
                        },
                        "${p.relaxMin}m calm breathing break"
                    )
                }
                triggerQuickRelaxBreak(p.relaxMin, p.targetActivityId)
            } else {
                _uiState.update {
                    it.copy(
                        guardPhase = GuardPhase.WORKING,
                        guardCompletedBreaks = it.guardCompletedBreaks + 1,
                        guardRemainingSec = it.guardPreset.workMin * 60
                    )
                }
                selectActivity(Catalog.activityById("deep-work"))
            }
        }

        if (!s.isPlaying) {
            if (s.liveRms != rms) _uiState.update { it.copy(liveRms = rms, liveBass = bass) }
            return
        }

        val (surahPos, surahDur) = if (s.mentalState == MentalState.RAHMAN) engine.surahProgress() else (s.recitationCurrentSec to s.recitationDurationSec)

        if (tickCounter % 240 == 0) {
            val nextMins = s.todayMinutes + 1
            prefs.edit().putInt("today_mins", nextMins).apply()
            _uiState.update { it.copy(todayMinutes = nextMins) }
        }

        if (!s.pomodoroEnabled && s.durationMin == 0) {
            _uiState.update {
                it.copy(
                    liveRms = rms, liveBass = bass,
                    elapsedInfiniteSec = it.elapsedInfiniteSec + dt,
                    recitationCurrentSec = surahPos, recitationDurationSec = surahDur
                )
            }
            if (s.activity.endModHz != null && tickCounter % 4 == 0) syncEngine()
            return
        }

        val nextRem = max(0.0, s.remainingSec - dt)
        if (s.fadeOutEnabled && !s.pomodoroEnabled && !s.activity.isPowerNap && nextRem in 0.1..15.0) {
            fadeMultiplier = (nextRem / 15.0).toFloat()
            syncEngine()
        }

        if (nextRem <= 0.0) {
            if (s.pomodoroEnabled) {
                val nowBreak = !s.pomodoroIsBreak
                val target = Catalog.activityById(if (nowBreak) "recharge" else "deep-work")
                _uiState.update {
                    it.copy(
                        pomodoroIsBreak = nowBreak,
                        pomodoroCycle = if (nowBreak) it.pomodoroCycle else it.pomodoroCycle + 1,
                        mentalState = target.state,
                        activityId = target.id,
                        soundscape = target.recommendedSoundscape,
                        remainingSec = ((if (nowBreak) it.pomodoroBreakMin else it.pomodoroFocusMin) * 60).toDouble()
                    )
                }
                syncEngine()
            } else {
                fadeMultiplier = 1f
                _uiState.update { it.copy(isPlaying = false, remainingSec = 0.0) }
                syncEngine()
                SajaaPlaybackService.stopPlayback(getApplication())
            }
        } else {
            _uiState.update {
                it.copy(
                    liveRms = rms, liveBass = bass,
                    remainingSec = nextRem,
                    recitationCurrentSec = surahPos, recitationDurationSec = surahDur
                )
            }
            if (s.activity.endModHz != null && tickCounter % 4 == 0) syncEngine()
        }
    }

    private fun syncEngine() {
        val s = _uiState.value
        engine.updateParams(
            AudioParams(
                isPlaying = s.isPlaying,
                state = s.mentalState,
                soundscape = s.soundscape,
                bpm = s.activity.bpm,
                effectiveModHz = s.effectiveModHz,
                neuralLevel = s.neuralLevel,
                bandLimitedAM = s.bandLimitedAM,
                salienceReduction = s.salienceReduction,
                hrvSwellEnabled = s.hrvSwellEnabled,
                slowWavePulsesEnabled = s.slowWavePulsesEnabled,
                stochasticNoiseType = s.stochasticNoiseType,
                stochasticNoiseLevel = s.stochasticNoiseLevel,
                binauralEnabled = s.binauralEnabled,
                spatialEnabled = s.spatialEnabled,
                hasPulseRhythm = s.activity.hasPulseRhythm,
                warmth = s.warmth,
                masterVolume = s.volume,
                muted = s.muted,
                fadeMultiplier = fadeMultiplier,
                variationSeed = s.variationSeed,
                recitationLevel = s.recitationLevel,
                relaxWaveLevel = s.relaxWaveLevel,
                isFullRelaxation = s.activity.isFullRelaxation,
                ambientLevels = s.ambientLevels
            )
        )
        if (s.isPlaying) {
            SajaaPlaybackService.updatePlayback(
                getApplication(),
                "${s.trackTitle} — Sa'jaa",
                s.activity.name(s.locale)
            )
        }
    }

    fun showToast(msg: String) {
        _uiState.update { it.copy(toastMessage = msg) }
        viewModelScope.launch {
            delay(2500L)
            _uiState.update { if (it.toastMessage == msg) it.copy(toastMessage = null) else it }
        }
    }

    fun setLocale(locale: AppLocale) {
        prefs.edit().putString("locale", locale.name).apply()
        _uiState.update { it.copy(locale = locale) }
    }

    fun togglePlay() {
        val wasPlaying = _uiState.value.isPlaying
        fadeMultiplier = 1f
        _uiState.update { s ->
            val resetRem = if (!wasPlaying && !s.pomodoroEnabled && s.durationMin > 0 && s.remainingSec <= 1.0) {
                (s.durationMin * 60).toDouble()
            } else s.remainingSec
            s.copy(isPlaying = !wasPlaying, remainingSec = resetRem)
        }
        syncEngine()
        if (wasPlaying) SajaaPlaybackService.stopPlayback(getApplication())
    }

    fun selectMentalState(state: MentalState) {
        if (_uiState.value.mentalState == state) return
        selectActivity(Catalog.activitiesFor(state).first())
    }

    fun selectActivity(act: ActivityProfile) {
        fadeMultiplier = 1f
        _uiState.update { s ->
            val nextAmbient = if (act.recommendedAmbient.isNotEmpty() || act.state == MentalState.RAHMAN) {
                act.recommendedAmbient
            } else s.ambientLevels

            val nextRecLvl = if (act.isFullRelaxation) 0.42f else 1f
            val nextWaveLvl = if (act.isFullRelaxation) 0.68f else 0f
            val nextVis = when {
                act.isFullRelaxation -> VisualizerMode.BREATH
                act.state == MentalState.RAHMAN && s.visualizerMode == VisualizerMode.BREATH -> VisualizerMode.ORB
                else -> s.visualizerMode
            }
            val nextPomo = if (act.state != MentalState.FOCUS) false else s.pomodoroEnabled

            s.copy(
                mentalState = act.state,
                activityId = act.id,
                soundscape = act.recommendedSoundscape,
                warmth = act.defaultWarmth,
                modRateOverride = ModRateOverride.AUTO,
                neuralLevel = act.recommendedNeuralLevel,
                hrvSwellEnabled = act.recommendedHrvSwell,
                slowWavePulsesEnabled = act.recommendedSlowWavePulses,
                stochasticNoiseType = act.recommendedStochasticNoise,
                ambientLevels = nextAmbient,
                recitationLevel = nextRecLvl,
                relaxWaveLevel = nextWaveLvl,
                rahmanWaveHz = if (act.isFullRelaxation) 4.0 else s.rahmanWaveHz,
                binauralEnabled = if (act.isFullRelaxation) true else s.binauralEnabled,
                visualizerMode = nextVis,
                pomodoroEnabled = nextPomo,
                durationMin = if (!nextPomo) act.defaultDurationMin else s.durationMin,
                remainingSec = if (!nextPomo) (act.defaultDurationMin * 60).toDouble() else s.remainingSec,
                elapsedInfiniteSec = if (!nextPomo) 0.0 else s.elapsedInfiniteSec,
                fadeOutEnabled = if (act.isFullRelaxation) true else s.fadeOutEnabled
            )
        }
        syncEngine()
    }

    fun setVisualizerMode(mode: VisualizerMode) = _uiState.update { it.copy(visualizerMode = mode) }
    fun toggleZenMode() = _uiState.update { it.copy(zenMode = !it.zenMode) }
    fun setSoundscape(sc: SoundscapeId) { _uiState.update { it.copy(soundscape = sc) }; syncEngine() }
    fun setNeuralLevel(l: NeuralLevel) { _uiState.update { it.copy(neuralLevel = l) }; syncEngine() }
    fun setModRateOverride(r: ModRateOverride) { _uiState.update { it.copy(modRateOverride = r) }; syncEngine() }
    fun setStochasticNoiseType(t: StochasticNoiseType) { _uiState.update { it.copy(stochasticNoiseType = t) }; syncEngine() }
    fun setStochasticNoiseLevel(v: Float) { _uiState.update { it.copy(stochasticNoiseLevel = v) }; syncEngine() }
    fun setWarmth(v: Float) { _uiState.update { it.copy(warmth = v) }; syncEngine() }
    fun setBandLimitedAM(v: Boolean) { _uiState.update { it.copy(bandLimitedAM = v) }; syncEngine() }
    fun setSalienceReduction(v: Boolean) { _uiState.update { it.copy(salienceReduction = v) }; syncEngine() }
    fun setHrvSwell(v: Boolean) { _uiState.update { it.copy(hrvSwellEnabled = v) }; syncEngine() }
    fun setSlowWavePulses(v: Boolean) { _uiState.update { it.copy(slowWavePulsesEnabled = v) }; syncEngine() }
    fun setSpatial(v: Boolean) { _uiState.update { it.copy(spatialEnabled = v) }; syncEngine() }
    fun setBinaural(v: Boolean) { _uiState.update { it.copy(binauralEnabled = v) }; syncEngine() }
    fun setVolume(v: Float) { _uiState.update { it.copy(volume = v, muted = if (v > 0f) false else it.muted) }; syncEngine() }
    fun toggleMute() { _uiState.update { it.copy(muted = !it.muted) }; syncEngine() }

    fun setRahmanWaveHz(hz: Double) { _uiState.update { it.copy(rahmanWaveHz = hz) }; syncEngine() }
    fun setRecitationLevel(v: Float) { _uiState.update { it.copy(recitationLevel = v) }; syncEngine() }
    fun setRelaxWaveLevel(v: Float) { _uiState.update { it.copy(relaxWaveLevel = v) }; syncEngine() }

    fun seekRecitation(sec: Double) {
        _uiState.update { it.copy(recitationCurrentSec = sec) }
        engine.seekSurah(sec)
    }

    fun toggleRecitationLoop() {
        val next = !_uiState.value.recitationLoop
        _uiState.update { it.copy(recitationLoop = next) }
        engine.setSurahLoop(next)
    }

    fun enterSurahFullRelaxation() {
        selectActivity(Catalog.activityById("rahman-full-relax"))
        _uiState.update { it.copy(zenMode = true) }
        if (!_uiState.value.isPlaying) togglePlay()
    }

    fun newVariation() {
        _uiState.update { it.copy(variationSeed = it.variationSeed + 1) }
        syncEngine()
        showToast("New track variation")
    }

    fun selectDuration(minutes: Int) {
        fadeMultiplier = 1f
        _uiState.update {
            it.copy(pomodoroEnabled = false, durationMin = minutes, remainingSec = (minutes * 60).toDouble(), elapsedInfiniteSec = 0.0)
        }
        syncEngine()
    }

    fun resetTimer() {
        fadeMultiplier = 1f
        _uiState.update { s ->
            if (s.pomodoroEnabled) {
                s.copy(remainingSec = ((if (s.pomodoroIsBreak) s.pomodoroBreakMin else s.pomodoroFocusMin) * 60).toDouble())
            } else if (s.durationMin == 0) {
                s.copy(elapsedInfiniteSec = 0.0)
            } else {
                s.copy(remainingSec = (s.durationMin * 60).toDouble())
            }
        }
        syncEngine()
    }

    fun togglePomodoro(enabled: Boolean) {
        _uiState.update { s ->
            s.copy(
                pomodoroEnabled = enabled,
                pomodoroIsBreak = false,
                pomodoroCycle = 1,
                remainingSec = ((if (enabled) s.pomodoroFocusMin else s.durationMin) * 60).toDouble()
            )
        }
        syncEngine()
    }

    fun setFadeOutEnabled(enabled: Boolean) = _uiState.update { it.copy(fadeOutEnabled = enabled) }

    fun setAmbientLevel(id: AmbientLayerId, value: Float) {
        _uiState.update { it.copy(ambientLevels = it.ambientLevels + (id to value)) }
        syncEngine()
    }

    fun applyScene(scene: LandscapeScene) {
        _uiState.update { it.copy(ambientLevels = scene.layers) }
        syncEngine()
        showToast(scene.name(_uiState.value.locale))
    }

    fun clearLandscapes() {
        _uiState.update { it.copy(ambientLevels = emptyMap()) }
        syncEngine()
    }

    fun startGuard(preset: RelaxGuardPreset) {
        _uiState.update {
            it.copy(
                guardPreset = preset,
                guardPhase = GuardPhase.WORKING,
                guardRunning = true,
                guardRemainingSec = preset.workMin * 60
            )
        }
        showToast(preset.label(_uiState.value.locale))
    }

    fun triggerQuickRelaxBreak(minutes: Int, actId: String) {
        val target = Catalog.activityById(actId)
        selectActivity(target)
        _uiState.update {
            it.copy(
                durationMin = minutes,
                remainingSec = (minutes * 60).toDouble(),
                guardPhase = GuardPhase.RELAXING,
                guardRunning = true,
                guardRemainingSec = minutes * 60,
                zenMode = if (target.isFullRelaxation) true else it.zenMode,
                visualizerMode = VisualizerMode.BREATH
            )
        }
        if (!_uiState.value.isPlaying) togglePlay()
    }

    fun toggleGuardPause() {
        val s = _uiState.value
        if (s.guardPhase == GuardPhase.IDLE) {
            startGuard(s.guardPreset)
        } else {
            _uiState.update { it.copy(guardRunning = !it.guardRunning) }
        }
    }

    fun snoozeGuard(minutes: Int = 5) {
        _uiState.update {
            it.copy(guardPhase = GuardPhase.WORKING, guardRunning = true, guardRemainingSec = minutes * 60)
        }
    }

    fun stopGuard() {
        _uiState.update {
            it.copy(guardPhase = GuardPhase.IDLE, guardRunning = false, guardRemainingSec = it.guardPreset.workMin * 60)
        }
    }

    fun setGuardNotifyEnabled(enabled: Boolean) = _uiState.update { it.copy(guardNotifyEnabled = enabled) }

    override fun onCleared() {
        super.onCleared()
        engine.release()
        SajaaPlaybackService.stopPlayback(getApplication())
    }
}
