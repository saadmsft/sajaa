import SwiftUI

struct PlayerView: View {
    @ObservedObject var store: SajaaStore
    @Binding var showResearchSheet: Bool

    private let rahmanWaveOptions: [(hz: Double, label: String, tagEn: String, tagAr: String, tagUr: String)] = [
        (2.0, "2 Hz", "Delta", "دلتا", "ڈیلٹا"),
        (4.0, "4 Hz", "Deep Theta", "ثيتا عميق", "گہرا تھیٹا"),
        (6.0, "6 Hz", "Meditate", "تأمل", "مراقبہ"),
        (8.0, "8 Hz", "Calm Alpha", "ألفا هادئ", "الفا سکون"),
    ]

    var body: some View {
        ScrollView(showsIndicators: false) {
            VStack(spacing: 16) {
                stateStrip
                activityStrip
                heroCard
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 100)
        }
    }

    private var stateStrip: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(MentalState.allCases) { st in
                    stateChip(st)
                }
            }
            .padding(.horizontal, 2)
        }
    }

    private func stateChip(_ st: MentalState) -> some View {
        let active = store.mentalState == st
        return Button {
            withAnimation(.spring(duration: 0.35)) {
                store.selectMentalState(st)
            }
        } label: {
            HStack(spacing: 6) {
                Image(systemName: st.symbolName)
                    .font(.system(size: 12, weight: .semibold))
                Text(st.label(store.locale))
                    .font(.system(size: 12.5, weight: .semibold))
            }
            .foregroundStyle(active ? Color.white : Color.white.opacity(0.7))
            .padding(.horizontal, 14)
            .padding(.vertical, 9)
            .background {
                if active {
                    Capsule().fill(
                        LinearGradient(
                            colors: [st.colorA, st.colorB],
                            startPoint: .leading,
                            endPoint: .trailing
                        )
                    )
                    .shadow(color: st.colorA.opacity(0.55), radius: 12, y: 4)
                } else {
                    Capsule()
                        .fill(Color.white.opacity(0.06))
                        .overlay(Capsule().stroke(Color.white.opacity(0.12), lineWidth: 1))
                }
            }
        }
        .buttonStyle(.plain)
    }

    private var activityStrip: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(store.stateActivities) { act in
                    activityChip(act)
                }
            }
            .padding(.horizontal, 2)
        }
    }

    private func activityChip(_ act: ActivityProfile) -> some View {
        let active = act.id == store.activityId
        let hzTag = act.isFullRelaxation
            ? "\(Int(store.rahmanWaveHz))Hz"
            : (act.isRecitation ? "14:26" : "\(String(format: "%g", act.modHz))Hz")
        return Button {
            withAnimation(.easeOut(duration: 0.25)) {
                store.selectActivity(act)
            }
        } label: {
            HStack(spacing: 6) {
                Text(act.name(store.locale))
                    .font(.system(size: 12, weight: active ? .bold : .medium))
                Text(hzTag)
                    .font(.system(size: 10, weight: .semibold, design: .monospaced))
                    .foregroundStyle(active ? store.mentalState.colorB : Color.white.opacity(0.55))
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(Color.white.opacity(active ? 0.14 : 0.07), in: Capsule())
            }
            .foregroundStyle(active ? Color.white : Color.white.opacity(0.72))
            .padding(.horizontal, 12)
            .padding(.vertical, 7)
            .background(
                active ? store.mentalState.colorA.opacity(0.28) : Color.white.opacity(0.05),
                in: Capsule()
            )
            .overlay(
                Capsule().stroke(
                    active ? store.mentalState.colorB.opacity(0.65) : Color.white.opacity(0.1),
                    lineWidth: 1
                )
            )
        }
        .buttonStyle(.plain)
    }

    private var heroCard: some View {
        VStack(spacing: 14) {
            LivingOrbView(store: store)
            activeBadgesRow
            titleHeader
            if store.mentalState == .rahman {
                surahRahmanSection
            } else {
                Text("\(store.soundscape.name(store.locale)) · \(Int(store.activity.bpm)) BPM")
                    .font(.system(size: 12, weight: .medium, design: .monospaced))
                    .foregroundStyle(Color.white.opacity(0.65))
            }
            clockSection
            Divider().overlay(Color.white.opacity(0.12))
            transportRow
            volumeRow
            citationRow
        }
        .padding(18)
        .background(.ultraThinMaterial.opacity(0.32), in: RoundedRectangle(cornerRadius: 28, style: .continuous))
        .background(Color.white.opacity(0.045), in: RoundedRectangle(cornerRadius: 28, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 28, style: .continuous)
                .stroke(Color.white.opacity(0.13), lineWidth: 1)
        )
    }

    private var activeBadgesRow: some View {
        HStack(spacing: 6) {
            badgePill(store.activity.name(store.locale), highlight: true)
            if store.hrvSwellEnabled {
                badgePill("0.1 Hz HRV", highlight: false)
            }
            if store.slowWavePulsesEnabled {
                badgePill("0.85 Hz Pink", highlight: false)
            }
            if store.stochasticNoiseType != .off {
                badgePill(store.stochasticNoiseType.label(store.locale), highlight: false)
            }
        }
    }

    private var titleHeader: some View {
        let isRahman = store.mentalState == .rahman
        return Text(store.trackTitle)
            .font(.system(size: isRahman ? 30 : 24, weight: .bold, design: isRahman ? .serif : .rounded))
            .foregroundStyle(.white)
            .multilineTextAlignment(.center)
    }

    private var clockSection: some View {
        VStack(spacing: 10) {
            HStack(spacing: 12) {
                Text(clockText)
                    .font(.system(size: 40, weight: .bold, design: .monospaced))
                    .foregroundStyle(.white)
                    .monospacedDigit()

                Button {
                    store.resetTimer()
                } label: {
                    Image(systemName: "arrow.counterclockwise")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(Color.white.opacity(0.7))
                        .frame(width: 30, height: 30)
                        .background(Color.white.opacity(0.08), in: Circle())
                }
                .buttonStyle(.plain)
            }

            HStack(spacing: 6) {
                ForEach([15, 25, 30, 45, 60, 0], id: \.self) { m in
                    let active = !store.pomodoroEnabled && store.durationMin == m
                    Button {
                        store.selectDuration(m)
                    } label: {
                        Text(m == 0 ? "∞" : "\(m)m")
                            .font(.system(size: 11, weight: .semibold, design: .monospaced))
                            .foregroundStyle(active ? Color.black : Color.white.opacity(0.72))
                            .padding(.horizontal, 10)
                            .padding(.vertical, 5)
                            .background(active ? Color.white : Color.white.opacity(0.07), in: Capsule())
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private var transportRow: some View {
        HStack(spacing: 10) {
            Button {
                store.togglePlay()
            } label: {
                HStack(spacing: 7) {
                    Image(systemName: store.isPlaying ? "pause.fill" : "play.fill")
                    Text(playButtonLabel)
                }
                .font(.system(size: 13, weight: .bold))
                .foregroundStyle(.white)
                .padding(.horizontal, 18)
                .padding(.vertical, 11)
                .background(
                    LinearGradient(
                        colors: [store.mentalState.colorA, store.mentalState.colorB],
                        startPoint: .leading,
                        endPoint: .trailing
                    ),
                    in: Capsule()
                )
                .shadow(color: store.mentalState.colorA.opacity(0.5), radius: 12, y: 4)
            }
            .buttonStyle(.plain)

            if store.mentalState == .rahman {
                Button {
                    store.enterSurahFullRelaxation()
                } label: {
                    HStack(spacing: 5) {
                        Image(systemName: "wind")
                        Text(store.locale == .ar ? "استرخاء كامل" : (store.locale == .ur ? "مکمل سکون" : "Sanctuary"))
                    }
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(.white)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 11)
                    .background(store.mentalState.colorA.opacity(0.28), in: Capsule())
                    .overlay(Capsule().stroke(store.mentalState.colorB.opacity(0.55), lineWidth: 1))
                }
                .buttonStyle(.plain)

                Button {
                    store.toggleRecitationLoop()
                } label: {
                    Image(systemName: "repeat")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(store.recitationLoop ? store.mentalState.colorB : Color.white.opacity(0.6))
                        .frame(width: 38, height: 38)
                        .background(Color.white.opacity(0.08), in: Circle())
                }
                .buttonStyle(.plain)
            } else {
                Button {
                    store.newVariation()
                } label: {
                    HStack(spacing: 5) {
                        Image(systemName: "shuffle")
                        Text(store.locale == .ar ? "مقطع جديد" : (store.locale == .ur ? "نیا انداز" : "New Track"))
                    }
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(Color.white.opacity(0.88))
                    .padding(.horizontal, 14)
                    .padding(.vertical, 11)
                    .background(Color.white.opacity(0.07), in: Capsule())
                    .overlay(Capsule().stroke(Color.white.opacity(0.14), lineWidth: 1))
                }
                .buttonStyle(.plain)
            }
        }
    }

    private var volumeRow: some View {
        HStack(spacing: 10) {
            Button {
                store.muted.toggle()
                store.syncEngine()
            } label: {
                Image(systemName: (store.muted || store.volume == 0) ? "speaker.slash.fill" : "speaker.wave.2.fill")
                    .font(.system(size: 14))
                    .foregroundStyle(store.muted ? store.mentalState.colorB : Color.white.opacity(0.75))
            }
            .buttonStyle(.plain)

            Slider(
                value: Binding(
                    get: { store.muted ? 0 : store.volume },
                    set: { val in
                        store.volume = val
                        if store.muted && val > 0 { store.muted = false }
                        store.syncEngine()
                    }
                ),
                in: 0...1
            )
            .tint(store.mentalState.colorB)

            Text("\(store.muted ? 0 : Int(round(store.volume * 100)))%")
                .font(.system(size: 11, weight: .semibold, design: .monospaced))
                .foregroundStyle(Color.white.opacity(0.7))
                .frame(width: 36, alignment: .trailing)
        }
    }

    private var citationRow: some View {
        HStack {
            Text(store.activity.citation)
                .font(.system(size: 10.5))
                .foregroundStyle(Color.white.opacity(0.55))
                .lineLimit(1)
            Spacer()
            Button {
                showResearchSheet = true
            } label: {
                Text(store.locale == .ar ? "الأبحاث ←" : (store.locale == .ur ? "تحقیق ←" : "7 Studies →"))
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundStyle(store.mentalState.colorB)
            }
            .buttonStyle(.plain)
        }
    }

    @ViewBuilder
    private var surahRahmanSection: some View {
        VStack(spacing: 10) {
            Text("فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ")
                .font(.system(size: 18, weight: .medium, design: .serif))
                .foregroundStyle(store.mentalState.colorB)

            if store.activity.isFullRelaxation {
                // Rotating Somatic Cue
                let cues = Catalog.sanctuaryCues(store.locale)
                HStack(spacing: 6) {
                    Image(systemName: "wind")
                        .font(.system(size: 11))
                        .foregroundStyle(store.mentalState.colorB)
                    Text(cues[store.sanctuaryCueIndex % cues.count])
                        .font(.system(size: 11.5, weight: .medium))
                        .foregroundStyle(.white.opacity(0.9))
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .background(Color.white.opacity(0.07), in: Capsule())
                .overlay(Capsule().stroke(store.mentalState.colorB.opacity(0.35), lineWidth: 1))

                // 2 / 4 / 6 / 8 Hz Relaxation Waves + Dimmed Surah Mix
                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        Text(store.locale == .ar ? "موجات الاسترخاء + تلاوة خافتة" : (store.locale == .ur ? "سکون کی لہریں + مدھم سورۃ الرحمٰن" : "Relaxation Waves + Dimmed Surah"))
                            .font(.system(size: 11.5, weight: .semibold))
                            .foregroundStyle(.white)
                        Spacer()
                        Text("\(String(format: "%.1f", store.rahmanWaveHz)) Hz")
                            .font(.system(size: 10.5, weight: .bold, design: .monospaced))
                            .foregroundStyle(store.mentalState.colorB)
                    }

                    HStack(spacing: 6) {
                        ForEach(rahmanWaveOptions, id: \.hz) { opt in
                            let active = store.rahmanWaveHz == opt.hz
                            Button {
                                store.rahmanWaveHz = opt.hz
                                store.syncEngine()
                            } label: {
                                VStack(spacing: 2) {
                                    Text(opt.label)
                                        .font(.system(size: 11.5, weight: .bold, design: .monospaced))
                                    Text(store.locale == .ar ? opt.tagAr : (store.locale == .ur ? opt.tagUr : opt.tagEn))
                                        .font(.system(size: 9.5))
                                        .opacity(0.8)
                                }
                                .foregroundStyle(active ? .white : .white.opacity(0.68))
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 7)
                                .background(
                                    active ? store.mentalState.colorA.opacity(0.35) : Color.white.opacity(0.05),
                                    in: RoundedRectangle(cornerRadius: 12, style: .continuous)
                                )
                                .overlay(
                                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                                        .stroke(active ? store.mentalState.colorB.opacity(0.7) : Color.white.opacity(0.1), lineWidth: 1)
                                )
                            }
                            .buttonStyle(.plain)
                        }
                    }

                    // Dimmed Surah Level
                    VStack(spacing: 4) {
                        HStack {
                            Text(store.locale == .ar ? "صوت سورة الرحمن (خافت)" : (store.locale == .ur ? "سورۃ الرحمٰن (مدھم)" : "Surah Ar-Rahman (Dimmed)"))
                                .font(.system(size: 11, weight: .medium))
                                .foregroundStyle(.white.opacity(0.82))
                            Spacer()
                            Text("\(Int(round(store.recitationLevel * 100)))%")
                                .font(.system(size: 11, weight: .semibold, design: .monospaced))
                                .foregroundStyle(store.mentalState.colorB)
                        }
                        Slider(
                            value: Binding(
                                get: { store.recitationLevel },
                                set: { store.recitationLevel = $0; store.syncEngine() }
                            ),
                            in: 0.1...1.0
                        )
                        .tint(store.mentalState.colorB)
                    }

                    // Relaxation Wave Bed Level
                    VStack(spacing: 4) {
                        HStack {
                            Text(store.locale == .ar ? "موجات الاسترخاء" : (store.locale == .ur ? "سکون کی لہریں" : "Relaxation Waves"))
                                .font(.system(size: 11, weight: .medium))
                                .foregroundStyle(.white.opacity(0.82))
                            Spacer()
                            Text("\(Int(round(store.relaxWaveLevel * 100)))%")
                                .font(.system(size: 11, weight: .semibold, design: .monospaced))
                                .foregroundStyle(store.mentalState.colorB)
                        }
                        Slider(
                            value: Binding(
                                get: { store.relaxWaveLevel },
                                set: { store.relaxWaveLevel = $0; store.syncEngine() }
                            ),
                            in: 0...1.0
                        )
                        .tint(store.mentalState.colorA)
                    }
                }
                .padding(12)
                .background(Color.white.opacity(0.05), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).stroke(Color.white.opacity(0.12), lineWidth: 1))
            }

            // Interactive Surah Ar-Rahman Scrubber
            VStack(spacing: 4) {
                Slider(
                    value: Binding(
                        get: { store.recitationCurrentSec },
                        set: { store.seekRecitation(to: $0) }
                    ),
                    in: 0...max(1, store.recitationDurationSec)
                )
                .tint(store.mentalState.colorB)
                .environment(\.layoutDirection, .leftToRight)

                HStack {
                    Text(formatMMSS(store.recitationCurrentSec))
                    Spacer()
                    Text(formatMMSS(store.recitationDurationSec))
                }
                .font(.system(size: 10.5, weight: .medium, design: .monospaced))
                .foregroundStyle(.white.opacity(0.55))
                .environment(\.layoutDirection, .leftToRight)
            }
        }
    }

    private var clockText: String {
        let secs = (!store.pomodoroEnabled && store.durationMin == 0) ? store.elapsedInfiniteSec : store.remainingSec
        return formatMMSS(secs)
    }

    private var playButtonLabel: String {
        if store.isPlaying {
            return store.locale == .ar ? "إيقاف مؤقت" : (store.locale == .ur ? "توقف" : "Pause")
        }
        return store.locale == .ar ? "ابدأ الجلسة" : (store.locale == .ur ? "سیشن شروع" : "Start Session")
    }

    private func badgePill(_ text: String, highlight: Bool) -> some View {
        Text(text)
            .font(.system(size: 10.5, weight: .semibold))
            .foregroundStyle(highlight ? store.mentalState.colorB : .white.opacity(0.85))
            .padding(.horizontal, 10)
            .padding(.vertical, 4)
            .background(Color.white.opacity(0.09), in: Capsule())
            .overlay(Capsule().stroke(Color.white.opacity(0.14), lineWidth: 1))
    }

    private func formatMMSS(_ seconds: Double) -> String {
        let s = max(0, Int(ceil(seconds)))
        return String(format: "%02d:%02d", s / 60, s % 60)
    }
}
