import Foundation
import SwiftUI
import UIKit
import UserNotifications

enum GuardPhase: String {
    case idle, working, relaxing
}

struct SessionRecord: Identifiable, Codable {
    let id: String
    let completedAt: Date
    let state: MentalState
    let activityName: String
    let durationSec: Int
}

@MainActor
final class SajaaStore: ObservableObject {
    let engine = SajaaAudioEngine()

    @Published var locale: AppLocale = .en {
        didSet { UserDefaults.standard.set(locale.rawValue, forKey: "sajaa_ios_locale") }
    }
    @Published var mentalState: MentalState = .focus
    @Published var activityId: String = "deep-work"
    @Published var soundscape: SoundscapeId = .lofi
    @Published var neuralLevel: NeuralLevel = .medium
    @Published var modRateOverride: ModRateOverride = .auto
    @Published var bandLimitedAM: Bool = true
    @Published var salienceReduction: Bool = true
    @Published var hrvSwellEnabled: Bool = false
    @Published var slowWavePulsesEnabled: Bool = false
    @Published var stochasticNoiseType: StochasticNoiseType = .off
    @Published var stochasticNoiseLevel: Double = 0.32
    @Published var binauralEnabled: Bool = false
    @Published var spatialEnabled: Bool = true
    @Published var warmth: Double = 36
    @Published var volume: Double = 0.78
    @Published var muted: Bool = false
    @Published var ambientLevels: [AmbientLayerId: Double] = [:]
    @Published var landscapeStatuses: [AmbientLayerId: LandscapeStatus] = [.brownNoise: .offlineSynth]
    @Published var variationSeed: Int = 0

    // Surah Ar-Rahman & Full Relaxation Waves (2 / 4 / 6 / 8 Hz)
    @Published var recitationLevel: Double = 1.0
    @Published var relaxWaveLevel: Double = 0.0
    @Published var rahmanWaveHz: Double = 4.0
    @Published var recitationLoop: Bool = true
    @Published var recitationCurrentSec: Double = 0
    @Published var recitationDurationSec: Double = 866
    @Published var sanctuaryCueIndex: Int = 0

    // Playback & Visualizer
    @Published var isPlaying: Bool = false
    @Published var visualizerMode: VisualizerMode = .wave
    @Published var zenMode: Bool = false
    @Published var liveRMS: Float = 0
    @Published var liveBass: Float = 0

    // Session Timer & Pomodoro
    @Published var durationMin: Int = 45
    @Published var remainingSec: Double = 45 * 60
    @Published var elapsedInfiniteSec: Double = 0
    @Published var fadeOutEnabled: Bool = true
    @Published var pomodoroEnabled: Bool = false
    @Published var pomodoroFocusMin: Int = 25
    @Published var pomodoroBreakMin: Int = 5
    @Published var pomodoroIsBreak: Bool = false
    @Published var pomodoroCycle: Int = 1

    // Relax Break Guard (iOS Native Notification Reminders)
    @Published var guardPhase: GuardPhase = .idle
    @Published var guardRunning: Bool = false
    @Published var guardPreset: RelaxGuardPreset = .deep45
    @Published var guardRemainingSec: Int = 45 * 60
    @Published var guardCompletedBreaks: Int = 0
    @Published var guardNotifyEnabled: Bool = true

    @Published var history: [SessionRecord] = []
    @Published var toastMessage: String?

    private var timer: Timer?
    private var cueTickCount: Int = 0
    private var activeListenSec: Double = 0
    private var fadeMultiplier: Float = 1.0

    var activity: ActivityProfile { Catalog.activity(id: activityId) }

    var stateActivities: [ActivityProfile] { Catalog.activities(for: mentalState) }

    var trackTitle: String {
        Catalog.trackTitle(state: mentalState, seed: variationSeed, locale: locale)
    }

    var totalBlockSec: Double {
        if pomodoroEnabled {
            return Double((pomodoroIsBreak ? pomodoroBreakMin : pomodoroFocusMin) * 60)
        }
        return Double(durationMin * 60)
    }

    var progressPct: Double {
        guard totalBlockSec > 0 else { return isPlaying ? 100 : 0 }
        return min(100, max(0, ((totalBlockSec - remainingSec) / totalBlockSec) * 100))
    }

    var effectiveModHz: Double {
        if mentalState == .rahman {
            return activity.isFullRelaxation ? rahmanWaveHz : 0
        }
        if let overrideHz = modRateOverride.hzValue {
            return overrideHz
        }
        if activity.isPowerNap && !pomodoroEnabled && totalBlockSec > 0 && remainingSec <= 90 && remainingSec > 0 {
            let ratio = 1.0 - (remainingSec / 90.0)
            let baseEnd = activity.endModHz ?? activity.modHz
            return baseEnd + ratio * (10.0 - baseEnd)
        }
        if let endHz = activity.endModHz, let descentMin = activity.descentMinutes, descentMin > 0 {
            let elapsed = (!pomodoroEnabled && durationMin == 0) ? elapsedInfiniteSec : max(0, totalBlockSec - remainingSec)
            let progress = min(1.0, max(0.0, elapsed / (descentMin * 60.0)))
            return activity.modHz + (endHz - activity.modHz) * progress
        }
        return activity.modHz
    }

    var activeLandscapeCount: Int {
        ambientLevels.values.filter { $0 > 0.01 }.count
    }

    var todayTotalMinutes: Int {
        let startOfDay = Calendar.current.startOfDay(for: Date())
        let secs = history.filter { $0.completedAt >= startOfDay }.reduce(0) { $0 + $1.durationSec }
        return Int(round(Double(secs) / 60.0))
    }

    init() {
        if let saved = UserDefaults.standard.string(forKey: "sajaa_ios_locale"),
           let loc = AppLocale(rawValue: saved) {
            locale = loc
        }
        if let data = UserDefaults.standard.data(forKey: "sajaa_ios_history"),
           let decoded = try? JSONDecoder().decode([SessionRecord].self, from: data) {
            history = decoded
        }

        engine.onLandscapeStatusChange = { [weak self] id, status in
            self?.landscapeStatuses[id] = status
        }
        engine.onRemotePlayPause = { [weak self] in
            self?.togglePlay()
        }

        if let launchStateRaw = UserDefaults.standard.string(forKey: "sajaa_launch_state"),
           let launchState = MentalState(rawValue: launchStateRaw) {
            selectMentalState(launchState)
        } else {
            syncEngine()
        }
        startClockLoop()
    }

    private func haptic(_ style: UIImpactFeedbackGenerator.FeedbackStyle = .light) {
        let gen = UIImpactFeedbackGenerator(style: style)
        gen.impactOccurred()
    }

    func showToast(_ message: String) {
        toastMessage = message
        Task {
            try? await Task.sleep(for: .seconds(2.8))
            if toastMessage == message {
                toastMessage = nil
            }
        }
    }

    func syncEngine() {
        let ambientFloat = ambientLevels.mapValues { Float($0) }
        let params = AudioEngineParams(
            isPlaying: isPlaying,
            state: mentalState,
            soundscape: soundscape,
            bpm: activity.bpm,
            effectiveModHz: effectiveModHz,
            neuralLevel: neuralLevel,
            bandLimitedAM: bandLimitedAM,
            salienceReduction: salienceReduction,
            hrvSwellEnabled: hrvSwellEnabled,
            slowWavePulsesEnabled: slowWavePulsesEnabled,
            stochasticNoiseType: stochasticNoiseType,
            stochasticNoiseLevel: Float(stochasticNoiseLevel),
            binauralEnabled: binauralEnabled,
            spatialEnabled: spatialEnabled,
            hasPulseRhythm: activity.hasPulseRhythm,
            warmth: Float(warmth),
            masterVolume: Float(volume),
            muted: muted,
            fadeMultiplier: fadeMultiplier,
            variationSeed: variationSeed,
            recitationLevel: Float(recitationLevel),
            relaxWaveLevel: Float(relaxWaveLevel),
            isFullRelaxation: activity.isFullRelaxation,
            ambientLevels: ambientFloat
        )
        engine.updateParams(params)
        engine.updateNowPlaying(
            title: trackTitle,
            subtitle: activity.name(locale),
            isPlaying: isPlaying,
            duration: mentalState == .rahman ? recitationDurationSec : (totalBlockSec > 0 ? totalBlockSec : nil),
            elapsed: mentalState == .rahman ? recitationCurrentSec : (totalBlockSec > 0 ? max(0, totalBlockSec - remainingSec) : elapsedInfiniteSec)
        )
    }

    func togglePlay() {
        haptic(.medium)
        if isPlaying {
            isPlaying = false
            engine.pause()
            flushHistoryRecord()
        } else {
            if !pomodoroEnabled && durationMin > 0 && remainingSec <= 1 {
                remainingSec = Double(durationMin * 60)
            }
            fadeMultiplier = 1.0
            isPlaying = true
            syncEngine()
            engine.start()
        }
        syncEngine()
    }

    func selectMentalState(_ nextState: MentalState) {
        guard nextState != mentalState else { return }
        haptic(.light)
        let firstAct = Catalog.activities(for: nextState)[0]
        mentalState = nextState
        applyActivity(firstAct)
    }

    func selectActivity(_ act: ActivityProfile) {
        haptic(.light)
        mentalState = act.state
        applyActivity(act)
    }

    private func applyActivity(_ act: ActivityProfile) {
        activityId = act.id
        soundscape = act.recommendedSoundscape
        warmth = act.defaultWarmth
        modRateOverride = .auto
        neuralLevel = act.recommendedNeuralLevel
        hrvSwellEnabled = act.recommendedHrvSwell
        slowWavePulsesEnabled = act.recommendedSlowWavePulses
        stochasticNoiseType = act.recommendedStochasticNoise
        if !act.recommendedAmbient.isEmpty || act.state == .rahman {
            ambientLevels = act.recommendedAmbient
        }
        if act.state == .rahman {
            if act.isFullRelaxation {
                recitationLevel = 0.42
                relaxWaveLevel = 0.68
                rahmanWaveHz = 4.0
                binauralEnabled = true
                visualizerMode = .breath
                fadeOutEnabled = true
            } else {
                recitationLevel = 1.0
                relaxWaveLevel = 0.0
                if visualizerMode == .breath { visualizerMode = .wave }
            }
        }
        if act.state != .focus && pomodoroEnabled {
            pomodoroEnabled = false
        }
        if !pomodoroEnabled {
            durationMin = act.defaultDurationMin
            remainingSec = Double(act.defaultDurationMin * 60)
            elapsedInfiniteSec = 0
        }
        fadeMultiplier = 1.0
        syncEngine()
    }

    func selectDuration(_ minutes: Int) {
        haptic(.light)
        pomodoroEnabled = false
        durationMin = minutes
        remainingSec = Double(minutes * 60)
        elapsedInfiniteSec = 0
        fadeMultiplier = 1.0
        syncEngine()
    }

    func resetTimer() {
        haptic(.light)
        if pomodoroEnabled {
            remainingSec = Double((pomodoroIsBreak ? pomodoroBreakMin : pomodoroFocusMin) * 60)
        } else if durationMin == 0 {
            elapsedInfiniteSec = 0
        } else {
            remainingSec = Double(durationMin * 60)
        }
        fadeMultiplier = 1.0
        syncEngine()
    }

    func newVariation() {
        haptic(.light)
        variationSeed += 1
        syncEngine()
        showToast(locale == .ar ? "تم توليد مقطع جديد" : (locale == .ur ? "نیا انداز تیار" : "New variation generated"))
    }

    func togglePomodoro(_ on: Bool) {
        haptic(.light)
        pomodoroEnabled = on
        if on {
            pomodoroIsBreak = false
            pomodoroCycle = 1
            if mentalState != .focus {
                selectMentalState(.focus)
            }
            remainingSec = Double(pomodoroFocusMin * 60)
        } else {
            remainingSec = Double(durationMin * 60)
        }
        syncEngine()
    }

    func applyLandscapeScene(_ scene: LandscapeScene) {
        haptic(.light)
        ambientLevels = scene.layers
        syncEngine()
        showToast(scene.name(locale))
    }

    func clearLandscapes() {
        ambientLevels = [:]
        syncEngine()
    }

    func seekRecitation(to sec: Double) {
        recitationCurrentSec = sec
        engine.seekSurah(to: sec)
    }

    func toggleRecitationLoop() {
        recitationLoop.toggle()
        engine.setSurahLoop(recitationLoop)
    }

    func enterSurahFullRelaxation() {
        let act = Catalog.activity(id: "rahman-full-relax")
        selectActivity(act)
        zenMode = true
        if !isPlaying { togglePlay() }
    }

    // MARK: - Relax Break Guard + Native iOS Local Notifications

    func requestNotificationPermission() {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { _, _ in }
    }

    private func scheduleBreakNotification(title: String, body: String, inSeconds: Int) {
        guard guardNotifyEnabled, inSeconds > 0 else { return }
        let center = UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers: ["sajaa-relax-break"])
        let content = UNMutableNotificationContent()
        content.title = title
        content.body = body
        content.sound = .default
        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: TimeInterval(inSeconds), repeats: false)
        let req = UNNotificationRequest(identifier: "sajaa-relax-break", content: content, trigger: trigger)
        center.add(req)
    }

    func startRelaxGuard(_ preset: RelaxGuardPreset) {
        haptic(.medium)
        requestNotificationPermission()
        guardPreset = preset
        guardPhase = .working
        guardRunning = true
        guardRemainingSec = preset.workMin * 60
        scheduleBreakNotification(
            title: locale == .ar ? "وقت الاسترخاء — سَجَى" : (locale == .ur ? "سکون کا وقت — سَجَى" : "Time to Relax — Sa'jaa"),
            body: locale == .ar ? "خذ استراحة هادئة للتنفس العميق." : (locale == .ur ? "پرسکون وقفہ لیں اور گہری سانس لیں۔" : "Step back for a calm breathing & alpha reset."),
            inSeconds: guardRemainingSec
        )
        showToast(preset.title(locale))
    }

    func triggerQuickRelaxBreak(minutes: Int, activityId: String) {
        haptic(.medium)
        let target = Catalog.activity(id: activityId)
        selectActivity(target)
        durationMin = minutes
        remainingSec = Double(minutes * 60)
        guardPhase = .relaxing
        guardRunning = true
        guardRemainingSec = minutes * 60
        if target.isFullRelaxation {
            zenMode = true
        } else {
            visualizerMode = .breath
        }
        if !isPlaying { togglePlay() }
    }

    func toggleGuardPause() {
        haptic(.light)
        if guardPhase == .idle {
            startRelaxGuard(guardPreset)
        } else {
            guardRunning.toggle()
            if !guardRunning {
                UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ["sajaa-relax-break"])
            }
        }
    }

    func snoozeGuard(minutes: Int = 5) {
        haptic(.light)
        guardPhase = .working
        guardRunning = true
        guardRemainingSec = minutes * 60
        scheduleBreakNotification(
            title: "Sa'jaa (سَجَى)",
            body: "Snooze complete — time to relax.",
            inSeconds: guardRemainingSec
        )
    }

    func stopGuard() {
        guardPhase = .idle
        guardRunning = false
        guardRemainingSec = guardPreset.workMin * 60
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ["sajaa-relax-break"])
    }

    private func flushHistoryRecord() {
        let dur = Int(activeListenSec)
        activeListenSec = 0
        guard dur >= 55 else { return }
        let rec = SessionRecord(
            id: UUID().uuidString,
            completedAt: Date(),
            state: mentalState,
            activityName: activity.name(locale),
            durationSec: dur
        )
        history.insert(rec, at: 0)
        if history.count > 50 { history.removeLast() }
        if let encoded = try? JSONEncoder().encode(history) {
            UserDefaults.standard.set(encoded, forKey: "sajaa_ios_history")
        }
    }

    func clearHistory() {
        history = []
        UserDefaults.standard.removeObject(forKey: "sajaa_ios_history")
    }

    // MARK: - Main 250ms Heartbeat Timer (Clock, Visualizer Meters, Sleep Descent, Relax Guard)

    private func startClockLoop() {
        timer = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
            Task { @MainActor [weak self] in
                self?.onTick(dt: 0.25)
            }
        }
    }

    private func onTick(dt: Double) {
        let meters = engine.readMeters()
        liveRMS = meters.rms
        liveBass = meters.bass

        // Rotate somatic relaxation cues every ~12s in Surah Full Relaxation
        cueTickCount += 1
        if cueTickCount >= 48 {
            cueTickCount = 0
            if mentalState == .rahman && (activity.isFullRelaxation || zenMode) {
                sanctuaryCueIndex = (sanctuaryCueIndex + 1) % 4
            }
        }

        // Tick Relax Break Guard once per second (every 4th tick)
        if cueTickCount % 4 == 0 && guardRunning && guardPhase != .idle {
            if guardRemainingSec > 1 {
                guardRemainingSec -= 1
            } else if guardPhase == .working {
                guardPhase = .relaxing
                guardRemainingSec = guardPreset.relaxMin * 60
                triggerQuickRelaxBreak(minutes: guardPreset.relaxMin, activityId: guardPreset.targetActivityId)
            } else {
                guardCompletedBreaks += 1
                guardPhase = .working
                guardRemainingSec = guardPreset.workMin * 60
                selectActivity(Catalog.activity(id: "deep-work"))
            }
        }

        guard isPlaying else { return }
        activeListenSec += dt

        if mentalState == .rahman {
            let p = engine.surahProgress()
            recitationCurrentSec = p.current
            recitationDurationSec = p.duration
        }

        if !pomodoroEnabled && durationMin == 0 {
            elapsedInfiniteSec += dt
            if activity.endModHz != nil && cueTickCount % 4 == 0 {
                syncEngine()
            }
            return
        }

        remainingSec = max(0, remainingSec - dt)

        // Sleep progressive descent update & Power Nap wake lift
        if activity.endModHz != nil && cueTickCount % 4 == 0 {
            syncEngine()
        }

        if fadeOutEnabled && !pomodoroEnabled && !activity.isPowerNap && remainingSec <= 15 && remainingSec > 0 {
            fadeMultiplier = Float(remainingSec / 15.0)
            syncEngine()
        }

        if remainingSec <= 0 {
            if pomodoroEnabled {
                flushHistoryRecord()
                if !pomodoroIsBreak {
                    pomodoroIsBreak = true
                    let act = Catalog.activity(id: "recharge")
                    mentalState = .relax
                    activityId = act.id
                    soundscape = act.recommendedSoundscape
                    remainingSec = Double(pomodoroBreakMin * 60)
                    syncEngine()
                } else {
                    pomodoroIsBreak = false
                    pomodoroCycle += 1
                    let act = Catalog.activity(id: "deep-work")
                    mentalState = .focus
                    activityId = act.id
                    soundscape = act.recommendedSoundscape
                    remainingSec = Double(pomodoroFocusMin * 60)
                    syncEngine()
                }
            } else {
                flushHistoryRecord()
                isPlaying = false
                engine.pause()
                fadeMultiplier = 1.0
                syncEngine()
            }
        }
    }
}
