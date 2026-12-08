import AVFoundation
import Foundation
import MediaPlayer

struct AudioEngineParams {
    var isPlaying: Bool = false
    var state: MentalState = .focus
    var soundscape: SoundscapeId = .lofi
    var bpm: Double = 120.0
    var effectiveModHz: Double = 16.0
    var neuralLevel: NeuralLevel = .medium
    var bandLimitedAM: Bool = true
    var salienceReduction: Bool = true
    var hrvSwellEnabled: Bool = false
    var slowWavePulsesEnabled: Bool = false
    var stochasticNoiseType: StochasticNoiseType = .off
    var stochasticNoiseLevel: Float = 0.32
    var binauralEnabled: Bool = false
    var spatialEnabled: Bool = true
    var hasPulseRhythm: Bool = true
    var warmth: Float = 36.0
    var masterVolume: Float = 0.78
    var muted: Bool = false
    var fadeMultiplier: Float = 1.0
    var variationSeed: Int = 0
    var recitationLevel: Float = 1.0
    var relaxWaveLevel: Float = 0.0
    var isFullRelaxation: Bool = false
    var ambientLevels: [AmbientLayerId: Float] = [:]
}

/// Real-time Lock-Free Biquad Filter for exact Woods et al. (2024) 200Hz–1kHz crossover & 2.4kHz salience dip
private struct Biquad {
    var b0: Float = 1, b1: Float = 0, b2: Float = 0
    var a1: Float = 0, a2: Float = 0
    var z1L: Float = 0, z2L: Float = 0
    var z1R: Float = 0, z2R: Float = 0

    mutating func configureLowpass(cutoff: Float, q: Float = 0.707, sampleRate: Float) {
        let w0 = 2.0 * Float.pi * min(cutoff, sampleRate * 0.45) / sampleRate
        let cosW = cos(w0)
        let alpha = sin(w0) / (2.0 * q)
        let a0 = 1.0 + alpha
        b0 = ((1.0 - cosW) * 0.5) / a0
        b1 = (1.0 - cosW) / a0
        b2 = b0
        a1 = (-2.0 * cosW) / a0
        a2 = (1.0 - alpha) / a0
    }

    mutating func configureHighpass(cutoff: Float, q: Float = 0.707, sampleRate: Float) {
        let w0 = 2.0 * Float.pi * min(cutoff, sampleRate * 0.45) / sampleRate
        let cosW = cos(w0)
        let alpha = sin(w0) / (2.0 * q)
        let a0 = 1.0 + alpha
        b0 = ((1.0 + cosW) * 0.5) / a0
        b1 = -(1.0 + cosW) / a0
        b2 = b0
        a1 = (-2.0 * cosW) / a0
        a2 = (1.0 - alpha) / a0
    }

    mutating func configurePeaking(freq: Float, q: Float, gainDb: Float, sampleRate: Float) {
        let a = pow(10.0, gainDb / 40.0)
        let w0 = 2.0 * Float.pi * min(freq, sampleRate * 0.45) / sampleRate
        let cosW = cos(w0)
        let alpha = sin(w0) / (2.0 * q)
        let a0 = 1.0 + alpha / a
        b0 = (1.0 + alpha * a) / a0
        b1 = (-2.0 * cosW) / a0
        b2 = (1.0 - alpha * a) / a0
        a1 = (-2.0 * cosW) / a0
        a2 = (1.0 - alpha / a) / a0
    }

    @inline(__always)
    mutating func processStereo(_ inL: Float, _ inR: Float) -> (Float, Float) {
        let outL = b0 * inL + z1L
        z1L = b1 * inL - a1 * outL + z2L
        z2L = b2 * inL - a2 * outL

        let outR = b0 * inR + z1R
        z1R = b1 * inR - a1 * outR + z2R
        z2R = b2 * inR - a2 * outR
        return (outL, outR)
    }
}

/// Real-time audio render state owned strictly by the CoreAudio render callback thread
private final class DSPKernel: @unchecked Sendable {
    private let lock = NSLock()
    private var sharedParams = AudioEngineParams()
    private var liveLevelRMS: Float = 0
    private var liveBass: Float = 0

    // Local render-thread variables
    private let sr: Double
    private var sampleCounter: UInt64 = 0
    private var rngState: UInt64 = 0x5A1AA_1426_BEEF
    private var chordPhases = [Double](repeating: 0, count: 6)
    private var subPhase: Double = 0
    private var arpPhase: Double = 0
    private var kickPhase: Double = 0
    private var binPhaseL: Double = 0
    private var binPhaseR: Double = 0
    private var amPhase: Double = 0
    private var hrvPhase: Double = 0
    private var spatialPhase: Double = 0
    private var relaxDronePhases: (Double, Double, Double, Double) = (0, 0, 0, 0)
    private var relaxAmPhase: Double = 0
    private var brownStateL: Float = 0
    private var brownStateR: Float = 0
    private var pinkB0: Float = 0, pinkB1: Float = 0, pinkB2: Float = 0
    private var smoothMaster: Float = 0
    private var slowWaveClock: Double = 0

    // 3-Band Woods (2024) Crossover + Salience + Warmth Filters
    private var lowLP = Biquad()
    private var midHP = Biquad()
    private var midLP = Biquad()
    private var highHP = Biquad()
    private var saliencePeak = Biquad()
    private var warmthLP = Biquad()
    private var lastWarmthCutoff: Float = -1
    private var lastSalienceOn: Bool = false

    // Chord progressions (MIDI)
    private let focusChords: [[Double]] = [
        [38, 50, 57, 60, 64], [46, 53, 57, 62, 65],
        [48, 55, 60, 64, 69], [45, 52, 57, 60, 64]
    ]
    private let relaxChords: [[Double]] = [
        [36, 48, 55, 59, 64], [38, 50, 54, 57, 64],
        [41, 53, 57, 60, 64], [43, 55, 60, 62, 67]
    ]
    private let sleepChords: [[Double]] = [
        [36, 43, 48, 55, 62], [32, 39, 44, 51, 58],
        [29, 36, 41, 48, 55], [31, 38, 43, 50, 55]
    ]

    init(sampleRate: Double) {
        self.sr = sampleRate
        let srf = Float(sampleRate)
        lowLP.configureLowpass(cutoff: 200, sampleRate: srf)
        midHP.configureHighpass(cutoff: 200, sampleRate: srf)
        midLP.configureLowpass(cutoff: 1000, sampleRate: srf)
        highHP.configureHighpass(cutoff: 1000, sampleRate: srf)
        saliencePeak.configurePeaking(freq: 2400, q: 1.1, gainDb: -4.0, sampleRate: srf)
        warmthLP.configureLowpass(cutoff: 2200, q: 0.65, sampleRate: srf)
    }

    func updateParams(_ params: AudioEngineParams) {
        lock.lock()
        sharedParams = params
        lock.unlock()
    }

    func readMeters() -> (rms: Float, bass: Float) {
        lock.lock()
        let res = (liveLevelRMS, liveBass)
        lock.unlock()
        return res
    }

    @inline(__always)
    private func nextWhite() -> Float {
        rngState = rngState &* 6364136223846793005 &+ 1442695040888963407
        let u = Float((rngState >> 33) & 0x7FFF_FFFF) / Float(0x7FFF_FFFF)
        return u * 2.0 - 1.0
    }

    @inline(__always)
    private func midiToFreq(_ midi: Double) -> Double {
        440.0 * pow(2.0, (midi - 69.0) / 12.0)
    }

    func render(frameCount: Int, outL: UnsafeMutablePointer<Float>, outR: UnsafeMutablePointer<Float>) {
        lock.lock()
        let p = sharedParams
        lock.unlock()

        let invSr = 1.0 / sr
        let twoPi = 2.0 * Double.pi
        let srf = Float(sr)

        // Update warmth & salience filter coefficients cleanly on change
        let w = max(0, min(1, p.warmth / 100.0))
        let maxF: Float = p.state == .focus ? 4200 : (p.state == .relax ? 2600 : 1200)
        let minF: Float = p.state == .sleep ? 290 : 520
        let targetCutoff = minF * pow(maxF / minF, 1.0 - w)
        if abs(targetCutoff - lastWarmthCutoff) > 15 {
            warmthLP.configureLowpass(cutoff: targetCutoff, q: 0.65, sampleRate: srf)
            lastWarmthCutoff = targetCutoff
        }
        if p.salienceReduction != lastSalienceOn {
            saliencePeak.configurePeaking(freq: 2400, q: 1.1, gainDb: p.salienceReduction ? -4.0 : 0.0, sampleRate: srf)
            lastSalienceOn = p.salienceReduction
        }

        let targetMaster: Float = (!p.isPlaying || p.muted) ? 0.0 : (p.masterVolume * p.fadeMultiplier)
        let isRahman = (p.state == .rahman)
        let modEnabled = p.effectiveModHz > 0.05
        let halfDepth = modEnabled ? min(Float(0.48), p.neuralLevel.amDepth * 0.68) : Float(0)

        let chords: [[Double]] = switch p.state {
        case .focus: focusChords
        case .relax: relaxChords
        case .sleep, .rahman: sleepChords
        }
        let beatDur = 60.0 / max(40.0, p.bpm)
        let barDur = beatDur * 8.0 // 2 bars per chord

        // Synthesized offline ambient beds (Brown Noise always synth; Rain/Ocean subtle synth floor)
        let brownAmt = p.ambientLevels[.brownNoise] ?? 0
        let shapedBrown = brownAmt * brownAmt * 0.24
        let srAmt = p.stochasticNoiseLevel * p.stochasticNoiseLevel * 0.20

        let carrierBase: Double = switch p.state {
        case .focus: 156
        case .relax: 132
        case .sleep, .rahman: 112
        }

        var rmsSum: Float = 0
        var bassSum: Float = 0

        for i in 0..<frameCount {
            smoothMaster += (targetMaster - smoothMaster) * 0.0022
            if smoothMaster < 0.00005 && targetMaster == 0 {
                outL[i] = 0
                outR[i] = 0
                continue
            }

            let timeSec = Double(sampleCounter) * invSr
            sampleCounter &+= 1

            let barFloat = timeSec / barDur
            let chordIndex = (Int(barFloat) + abs(p.variationSeed)) % chords.count
            let barPos = barFloat - floor(barFloat)
            let chord = chords[chordIndex]

            // Smooth cosine chord crossfade envelope (no clicks on chord transitions)
            let envIn = Float(min(1.0, barPos / 0.14))
            let envOut = Float(min(1.0, (1.0 - barPos) / 0.14))
            let chordEnv = sin(envIn * Float.pi * 0.5) * sin(envOut * Float.pi * 0.5)

            var musicL: Float = 0
            var musicR: Float = 0
            var drySub: Float = 0

            if !isRahman {
                // Sub bass anchor
                let subFreq = midiToFreq(chord[0])
                subPhase += subFreq * invSr
                if subPhase >= 1.0 { subPhase -= 1.0 }
                drySub = Float(sin(twoPi * subPhase)) * 0.17 * chordEnv

                // Harmonic upper chord voices tailored to SoundscapeStyle
                for v in 1..<chord.count {
                    let baseFreq = midiToFreq(chord[v])
                    let detune = (p.soundscape == .ambient || p.soundscape == .cinematic) ? (v % 2 == 0 ? 1.0022 : 0.9978) : 1.0
                    chordPhases[v] += baseFreq * detune * invSr
                    if chordPhases[v] >= 1.0 { chordPhases[v] -= 1.0 }
                    let ph = chordPhases[v]
                    let s1 = Float(sin(twoPi * ph))
                    let tri = Float(2.0 * abs(2.0 * ph - 1.0) - 1.0)
                    let voice: Float = switch p.soundscape {
                    case .lofi: (s1 * 0.78 + tri * 0.22) * 0.068
                    case .ambient: (s1 * 0.65 + tri * 0.35) * 0.075
                    case .piano: (tri * 0.55 + s1 * 0.45) * 0.065
                    case .cinematic: (tri * 0.72 + s1 * 0.28) * 0.062
                    case .organic: s1 * 0.072
                    }
                    let pan: Float = (v % 2 == 0) ? 0.65 : 0.35
                    musicL += voice * chordEnv * pan * 1.4
                    musicR += voice * chordEnv * (1.0 - pan) * 1.4
                }

                // Gentle melodic / arpeggio motion (predictable, calm, non-distracting)
                let stepDur = beatDur * 0.5
                let stepIdx = Int(timeSec / stepDur)
                let stepPos = (timeSec / stepDur) - Double(stepIdx)
                let noteMidi = chord[1 + ((stepIdx + abs(p.variationSeed)) % (chord.count - 1))] + (p.soundscape == .cinematic ? 12 : 0)
                arpPhase += midiToFreq(noteMidi) * invSr
                if arpPhase >= 1.0 { arpPhase -= 1.0 }
                let pluckDecay = Float(exp(-stepPos * (p.state == .sleep ? 2.2 : 5.5))) * Float(min(1.0, stepPos * 40.0))
                let arpAmp: Float = switch p.soundscape {
                case .cinematic: p.state == .sleep ? 0.012 : 0.052
                case .piano: 0.042
                case .organic: 0.045
                case .lofi: 0.032
                case .ambient: 0.018
                }
                let arpSig = Float(sin(twoPi * arpPhase)) * pluckDecay * arpAmp
                musicL += arpSig * 0.9
                musicR += arpSig * 1.1

                // Soft Focus heartbeat pulse
                if p.hasPulseRhythm && p.state == .focus {
                    let beatPos = (timeSec / beatDur) - floor(timeSec / beatDur)
                    let kickFreq = 46.0 + 52.0 * exp(-beatPos * 26.0)
                    kickPhase += kickFreq * invSr
                    if kickPhase >= 1.0 { kickPhase -= 1.0 }
                    let kickEnv = Float(exp(-beatPos * 14.0)) * Float(min(1.0, beatPos * 120.0))
                    drySub += Float(sin(twoPi * kickPhase)) * kickEnv * 0.14
                }

                // Woods et al. (2024) 0°-phase cosine-sculpted AM modulator: cos(θ) + 0.16*cos(2θ)
                amPhase += max(0.25, p.effectiveModHz) * invSr
                if amPhase >= 1.0 { amPhase -= 1.0 }
                let theta = twoPi * amPhase
                let sculpted = Float((cos(theta) + 0.16 * cos(2.0 * theta)) / 1.16)
                let amGain = (1.0 - halfDepth) + halfDepth * sculpted

                if p.bandLimitedAM {
                    let (loL, loR) = lowLP.processStereo(musicL, musicR)
                    let (m1L, m1R) = midHP.processStereo(musicL, musicR)
                    let (midL, midR) = midLP.processStereo(m1L, m1R)
                    let (hiL, hiR) = highHP.processStereo(musicL, musicR)
                    musicL = loL + midL * amGain + hiL + drySub
                    musicR = loR + midR * amGain + hiR + drySub
                } else {
                    musicL = musicL * amGain + drySub
                    musicR = musicR * amGain + drySub
                }

                // Salience reduction 2.4 kHz dip + Tone Warmth lowpass
                (musicL, musicR) = saliencePeak.processStereo(musicL, musicR)
                (musicL, musicR) = warmthLP.processStereo(musicL, musicR)

                // Bernardi et al. (2009) 0.10 Hz (10s) HRV cardiovascular swell
                hrvPhase += 0.10 * invSr
                if hrvPhase >= 1.0 { hrvPhase -= 1.0 }
                if p.hrvSwellEnabled {
                    let hrvGain = 0.84 + 0.16 * Float(sin(twoPi * hrvPhase))
                    musicL *= hrvGain
                    musicR *= hrvGain
                }

                // 3D Spatial gentle horizontal drift
                spatialPhase += 0.065 * invSr
                if spatialPhase >= 1.0 { spatialPhase -= 1.0 }
                if p.spatialEnabled {
                    let panShift = Float(sin(twoPi * spatialPhase)) * 0.22
                    musicL *= (1.0 - panShift)
                    musicR *= (1.0 + panShift)
                }
            }

            // Dedicated Non-Melodic Warm 2–8 Hz Relaxation Wave Carrier for Surah Ar-Rahman Full Relaxation
            var relaxWaveL: Float = 0
            var relaxWaveR: Float = 0
            if isRahman && p.isFullRelaxation && p.effectiveModHz > 0.05 && p.relaxWaveLevel > 0.01 {
                relaxDronePhases.0 += 136.1 * invSr; if relaxDronePhases.0 >= 1 { relaxDronePhases.0 -= 1 }
                relaxDronePhases.1 += 204.15 * invSr; if relaxDronePhases.1 >= 1 { relaxDronePhases.1 -= 1 }
                relaxDronePhases.2 += 272.2 * invSr; if relaxDronePhases.2 >= 1 { relaxDronePhases.2 -= 1 }
                relaxDronePhases.3 += 68.05 * invSr; if relaxDronePhases.3 >= 1 { relaxDronePhases.3 -= 1 }

                let drone = Float(
                    sin(twoPi * relaxDronePhases.0) * 0.22 +
                    sin(twoPi * relaxDronePhases.1) * 0.13 +
                    sin(twoPi * relaxDronePhases.2) * 0.05 +
                    sin(twoPi * relaxDronePhases.3) * 0.15
                )

                relaxAmPhase += p.effectiveModHz * invSr
                if relaxAmPhase >= 1.0 { relaxAmPhase -= 1.0 }
                let halfAm = min(Float(0.45), p.neuralLevel.amDepth * 0.88)
                let waveAm = (1.0 - halfAm) + halfAm * Float(cos(twoPi * relaxAmPhase))
                let levelAmp = p.relaxWaveLevel * p.relaxWaveLevel * 0.62
                let sig = drone * waveAm * levelAmp
                relaxWaveL = sig
                relaxWaveR = sig
            }

            // Headphone Stereo Binaural Layer
            var binL: Float = 0
            var binR: Float = 0
            let useBinaural = p.binauralEnabled && modEnabled && (!isRahman || (p.isFullRelaxation && p.relaxWaveLevel > 0.01))
            if useBinaural {
                binPhaseL += carrierBase * invSr
                binPhaseR += (carrierBase + p.effectiveModHz) * invSr
                if binPhaseL >= 1.0 { binPhaseL -= 1.0 }
                if binPhaseR >= 1.0 { binPhaseR -= 1.0 }
                let bg = p.neuralLevel.binauralGain * (isRahman ? 1.15 : 1.0)
                binL = Float(sin(twoPi * binPhaseL)) * bg
                binR = Float(sin(twoPi * binPhaseR)) * bg
            }

            // White / Pink 1/f Noise generator (Nigg 2024 Stochastic Resonance + Brown Noise + Ngo 2013 Slow-Wave Pulses)
            let wL = nextWhite()
            let wR = nextWhite()
            pinkB0 = 0.997 * pinkB0 + wL * 0.029
            pinkB1 = 0.985 * pinkB1 + wL * 0.032
            pinkB2 = 0.950 * pinkB2 + wL * 0.048
            let pinkSample = (pinkB0 + pinkB1 + pinkB2 + wL * 0.04) * 1.1

            brownStateL = (brownStateL + 0.024 * wL) / 1.024
            brownStateR = (brownStateR + 0.024 * wR) / 1.024

            var noiseL = brownStateL * 2.6 * shapedBrown
            var noiseR = brownStateR * 2.6 * shapedBrown

            if p.stochasticNoiseType == .pink {
                noiseL += pinkSample * srAmt
                noiseR += pinkSample * srAmt
            } else if p.stochasticNoiseType == .white {
                noiseL += wL * srAmt * 0.35
                noiseR += wR * srAmt * 0.35
            }

            // Ngo et al. (2013) Neuron: 50 ms 1/f pink-noise doublets @ 0.85 Hz (1.18 s apart) + 2.5 s pause
            if p.slowWavePulsesEnabled && !isRahman {
                let cycleLen = 1.18 + 2.55
                slowWaveClock += invSr
                if slowWaveClock >= cycleLen { slowWaveClock -= cycleLen }
                let inFirst = slowWaveClock < 0.05
                let inSecond = slowWaveClock >= 1.18 && slowWaveClock < 1.23
                if inFirst || inSecond {
                    let localT = inFirst ? slowWaveClock : (slowWaveClock - 1.18)
                    var env: Float = 1.0
                    if localT < 0.005 {
                        env = Float(0.5 - 0.5 * cos((localT / 0.005) * Double.pi))
                    } else if localT > 0.045 {
                        env = Float(0.5 - 0.5 * cos(((0.05 - localT) / 0.005) * Double.pi))
                    }
                    let burst = pinkSample * env * 0.14
                    noiseL += burst
                    noiseR += burst
                }
            }

            // Soft studio limiter tanh so audio never clips
            let mixL = tanh((musicL + relaxWaveL + binL + noiseL) * smoothMaster)
            let mixR = tanh((musicR + relaxWaveR + binR + noiseR) * smoothMaster)

            outL[i] = mixL
            outR[i] = mixR
            rmsSum += (mixL * mixL + mixR * mixR) * 0.5
            bassSum += abs(drySub + relaxWaveL) * smoothMaster
        }

        let rms = sqrt(rmsSum / max(1, Float(frameCount)))
        let bass = min(1.0, (bassSum / max(1, Float(frameCount))) * 4.5)
        lock.lock()
        liveLevelRMS = liveLevelRMS * 0.72 + rms * 0.28
        liveBass = liveBass * 0.72 + bass * 0.28
        lock.unlock()
    }
}

enum LandscapeStatus: Equatable {
    case idle, loading, stockHD, offlineSynth
}

@MainActor
final class SajaaAudioEngine: NSObject {
    private let avEngine = AVAudioEngine()
    private var sourceNode: AVAudioSourceNode?
    private let kernel: DSPKernel

    // Surah Ar-Rahman native audio player + subtle warm dim EQ
    private var surahPlayer: AVAudioPlayer?
    private var surahLoop = true

    // Stock HD landscape players (cached in Caches/SajaaLandscapes)
    private var landscapePlayers: [AmbientLayerId: AVAudioPlayer] = [:]
    private var loadingLayers = Set<AmbientLayerId>()
    var onLandscapeStatusChange: ((AmbientLayerId, LandscapeStatus) -> Void)?
    var onRemotePlayPause: (() -> Void)?

    private var currentParams = AudioEngineParams()
    private var isEngineStarted = false

    override init() {
        let sr = AVAudioSession.sharedInstance().sampleRate
        self.kernel = DSPKernel(sampleRate: sr > 8000 ? sr : 44100.0)
        super.init()
        configureAudioSession()
        configureAudioGraph()
        configureRemoteCommands()
    }

    private func configureAudioSession() {
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
        } catch {
            // Simulator fallback if category options differ
            try? AVAudioSession.sharedInstance().setCategory(.playback)
            try? AVAudioSession.sharedInstance().setActive(true)
        }
    }

    private func configureAudioGraph() {
        let format = AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 2)!
        let dsp = kernel
        let node = AVAudioSourceNode(format: format) { _, _, frameCount, audioBufferList -> OSStatus in
            let abl = UnsafeMutableAudioBufferListPointer(audioBufferList)
            if abl.count >= 2,
               let lPtr = abl[0].mData?.assumingMemoryBound(to: Float.self),
               let rPtr = abl[1].mData?.assumingMemoryBound(to: Float.self) {
                dsp.render(frameCount: Int(frameCount), outL: lPtr, outR: rPtr)
            }
            return noErr
        }
        avEngine.attach(node)
        avEngine.connect(node, to: avEngine.mainMixerNode, format: format)
        sourceNode = node
    }

    private func configureRemoteCommands() {
        let center = MPRemoteCommandCenter.shared()
        center.playCommand.isEnabled = true
        center.pauseCommand.isEnabled = true
        center.togglePlayPauseCommand.isEnabled = true

        center.playCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.onRemotePlayPause?() }
            return .success
        }
        center.pauseCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.onRemotePlayPause?() }
            return .success
        }
        center.togglePlayPauseCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.onRemotePlayPause?() }
            return .success
        }
    }

    func updateNowPlaying(title: String, subtitle: String, isPlaying: Bool, duration: TimeInterval?, elapsed: TimeInterval?) {
        var info: [String: Any] = [
            MPMediaItemPropertyTitle: title,
            MPMediaItemPropertyArtist: "Sa'jaa (سَجَى) · \(subtitle)",
            MPNowPlayingInfoPropertyPlaybackRate: isPlaying ? 1.0 : 0.0,
        ]
        if let duration, duration > 0 {
            info[MPMediaItemPropertyPlaybackDuration] = duration
        }
        if let elapsed {
            info[MPNowPlayingInfoPropertyElapsedPlaybackTime] = elapsed
        }
        MPNowPlayingInfoCenter.default().nowPlayingInfo = info
    }

    func start() {
        configureAudioSession()
        if !isEngineStarted {
            do {
                try avEngine.start()
                isEngineStarted = true
            } catch {
                // ignore simulator audio-start hiccup
            }
        }
        currentParams.isPlaying = true
        kernel.updateParams(currentParams)
        syncSurahAndLandscapes()
    }

    func pause() {
        currentParams.isPlaying = false
        kernel.updateParams(currentParams)
        surahPlayer?.pause()
        for player in landscapePlayers.values {
            player.pause()
        }
    }

    func updateParams(_ params: AudioEngineParams) {
        currentParams = params
        kernel.updateParams(params)
        syncSurahAndLandscapes()
    }

    func readMeters() -> (rms: Float, bass: Float) {
        var m = kernel.readMeters()
        if currentParams.isPlaying && currentParams.state == .rahman,
           let sp = surahPlayer, sp.isPlaying {
            sp.updateMeters()
            let avgDb = sp.averagePower(forChannel: 0)
            let norm = max(0, min(1, (avgDb + 45.0) / 45.0))
            m.rms = max(m.rms, norm * 0.65)
        }
        return m
    }

    // MARK: - Surah Ar-Rahman Bundled Offline Player

    private func ensureSurahLoaded() {
        guard surahPlayer == nil else { return }
        guard let url = Bundle.main.url(forResource: "surah-ar-rahman", withExtension: "mp3") else {
            return
        }
        if let player = try? AVAudioPlayer(contentsOf: url) {
            player.numberOfLoops = surahLoop ? -1 : 0
            player.isMeteringEnabled = true
            player.prepareToPlay()
            surahPlayer = player
        }
    }

    func setSurahLoop(_ loop: Bool) {
        surahLoop = loop
        surahPlayer?.numberOfLoops = loop ? -1 : 0
    }

    func seekSurah(to seconds: TimeInterval) {
        ensureSurahLoaded()
        guard let sp = surahPlayer else { return }
        sp.currentTime = max(0, min(sp.duration, seconds))
    }

    func surahProgress() -> (current: TimeInterval, duration: TimeInterval) {
        guard let sp = surahPlayer else { return (0, 866) }
        return (sp.currentTime, sp.duration > 0 ? sp.duration : 866)
    }

    // MARK: - Stock HD Landscape Streaming & Disk Caching

    private func cacheFileURL(for id: AmbientLayerId) -> URL {
        let caches = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
        let dir = caches.appendingPathComponent("SajaaLandscapes", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("\(id.rawValue).mp3")
    }

    private func ensureLandscapeLoaded(_ id: AmbientLayerId) {
        guard id != .brownNoise else {
            onLandscapeStatusChange?(id, .offlineSynth)
            return
        }
        guard landscapePlayers[id] == nil, !loadingLayers.contains(id) else { return }

        let localFile = cacheFileURL(for: id)
        if FileManager.default.fileExists(atPath: localFile.path),
           let player = try? AVAudioPlayer(contentsOf: localFile) {
            player.numberOfLoops = -1
            player.prepareToPlay()
            landscapePlayers[id] = player
            onLandscapeStatusChange?(id, .stockHD)
            applyLandscapeVolume(id, player: player)
            return
        }

        guard let remoteURL = id.stockUrl else { return }
        loadingLayers.insert(id)
        onLandscapeStatusChange?(id, .loading)

        Task { [weak self] in
            do {
                let (data, response) = try await URLSession.shared.data(from: remoteURL)
                guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode), !data.isEmpty else {
                    throw URLError(.badServerResponse)
                }
                try data.write(to: localFile, options: .atomic)
                await MainActor.run {
                    guard let self else { return }
                    self.loadingLayers.remove(id)
                    if let player = try? AVAudioPlayer(contentsOf: localFile) {
                        player.numberOfLoops = -1
                        player.prepareToPlay()
                        self.landscapePlayers[id] = player
                        self.onLandscapeStatusChange?(id, .stockHD)
                        self.applyLandscapeVolume(id, player: player)
                    } else {
                        self.onLandscapeStatusChange?(id, .offlineSynth)
                    }
                }
            } catch {
                await MainActor.run {
                    self?.loadingLayers.remove(id)
                    self?.onLandscapeStatusChange?(id, .offlineSynth)
                }
            }
        }
    }

    private func applyLandscapeVolume(_ id: AmbientLayerId, player: AVAudioPlayer) {
        let lvl = currentParams.ambientLevels[id] ?? 0
        let master = currentParams.muted ? 0 : currentParams.masterVolume * currentParams.fadeMultiplier
        let vol = lvl * lvl * master * 0.72
        player.setVolume(vol, fadeDuration: 0.2)
        if currentParams.isPlaying && lvl > 0.01 {
            if !player.isPlaying { player.play() }
        } else if player.isPlaying {
            player.pause()
        }
    }

    private func syncSurahAndLandscapes() {
        let master = currentParams.muted ? 0 : currentParams.masterVolume * currentParams.fadeMultiplier

        if currentParams.state == .rahman {
            ensureSurahLoaded()
            if let sp = surahPlayer {
                let shaped = pow(max(0, min(1, currentParams.recitationLevel)), 1.35)
                sp.setVolume(shaped * master, fadeDuration: 0.25)
                if currentParams.isPlaying {
                    if !sp.isPlaying { sp.play() }
                } else if sp.isPlaying {
                    sp.pause()
                }
            }
        } else {
            surahPlayer?.pause()
        }

        for id in AmbientLayerId.allCases where id != .brownNoise {
            let lvl = currentParams.ambientLevels[id] ?? 0
            if lvl > 0.01 {
                ensureLandscapeLoaded(id)
            }
            if let player = landscapePlayers[id] {
                applyLandscapeVolume(id, player: player)
            }
        }
    }
}
