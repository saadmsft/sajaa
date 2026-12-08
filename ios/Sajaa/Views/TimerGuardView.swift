import SwiftUI

struct TimerGuardView: View {
    @ObservedObject var store: SajaaStore
    @Binding var showResearchSheet: Bool

    var body: some View {
        ScrollView(showsIndicators: false) {
            VStack(alignment: .leading, spacing: 16) {
                // Header + Today's Total
                HStack {
                    VStack(alignment: .leading, spacing: 3) {
                        Text(store.locale == .ar ? "المؤقت واستراحات الاسترخاء" : (store.locale == .ur ? "ٹائمر اور سکون وقفے" : "Relax Guard & Timer"))
                            .font(.system(size: 20, weight: .bold, design: .rounded))
                            .foregroundStyle(.white)
                        Text(store.locale == .ar ? "تنبيهات iOS أصلية لأوقات الراحة والتنفس" : (store.locale == .ur ? "آرام اور گہری سانس کے لیے مقامی اطلاعات" : "Native iOS break reminders & Pomodoro cycle"))
                            .font(.system(size: 11))
                            .foregroundStyle(.white.opacity(0.55))
                    }
                    Spacer()
                    Text("\(store.todayTotalMinutes)m")
                        .font(.system(size: 12, weight: .bold, design: .monospaced))
                        .foregroundStyle(store.mentalState.colorB)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 5)
                        .background(Color.white.opacity(0.09), in: Capsule())
                }

                // Relax Break Guard Card
                VStack(alignment: .leading, spacing: 12) {
                    HStack {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(guardPhaseLabel)
                                .font(.system(size: 11, weight: .semibold))
                                .foregroundStyle(store.mentalState.colorB)
                            Text(formatClock(store.guardRemainingSec))
                                .font(.system(size: 32, weight: .bold, design: .monospaced))
                                .foregroundStyle(.white)
                        }
                        Spacer()
                        HStack(spacing: 8) {
                            Button {
                                store.toggleGuardPause()
                            } label: {
                                Image(systemName: store.guardRunning ? "pause.fill" : "play.fill")
                                    .font(.system(size: 14, weight: .bold))
                                    .foregroundStyle(.white)
                                    .frame(width: 40, height: 40)
                                    .background(
                                        LinearGradient(colors: [store.mentalState.colorA, store.mentalState.colorB], startPoint: .topLeading, endPoint: .bottomTrailing),
                                        in: Circle()
                                    )
                            }
                            .buttonStyle(.plain)

                            if store.guardPhase != .idle {
                                Button {
                                    store.snoozeGuard(minutes: 5)
                                } label: {
                                    Text("+5m")
                                        .font(.system(size: 11, weight: .bold, design: .monospaced))
                                        .foregroundStyle(.white)
                                        .padding(.horizontal, 10)
                                        .padding(.vertical, 8)
                                        .background(Color.white.opacity(0.1), in: Capsule())
                                }
                                .buttonStyle(.plain)

                                Button {
                                    store.stopGuard()
                                } label: {
                                    Image(systemName: "stop.fill")
                                        .font(.system(size: 12))
                                        .foregroundStyle(.white.opacity(0.75))
                                        .frame(width: 34, height: 34)
                                        .background(Color.white.opacity(0.08), in: Circle())
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }

                    // 1-Tap Instant Relax Breaks (including Surah Ar-Rahman + 4 Hz Waves!)
                    Text(store.locale == .ar ? "استرخِ الآن (بضغطة واحدة)" : (store.locale == .ur ? "ابھی سکون لیں (ایک کلک)" : "Relax Right Now"))
                        .font(.system(size: 11.5, weight: .semibold))
                        .foregroundStyle(.white.opacity(0.7))

                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                        quickBreakBtn("5m HRV", tag: "0.1 Hz", mins: 5, actId: "hrv-resonance")
                        quickBreakBtn("10m Calm", tag: "8 Hz α", mins: 10, actId: "decompress")
                        quickBreakBtn("15m Meditate", tag: "6 Hz θ", mins: 15, actId: "meditate")
                        quickBreakBtn(
                            store.locale == .ar ? "الرحمن + 4 Hz" : (store.locale == .ur ? "سورۃ الرحمٰن + 4 Hz" : "Surah + 4 Hz"),
                            tag: "4 Hz θ", mins: 15, actId: "rahman-full-relax"
                        )
                    }

                    // Work -> Relax Cadence Presets
                    Text(store.locale == .ar ? "جدول العمل ← الاسترخاء" : (store.locale == .ur ? "خودکار کام ← آرام" : "Automatic Work → Relax"))
                        .font(.system(size: 11.5, weight: .semibold))
                        .foregroundStyle(.white.opacity(0.7))
                        .padding(.top, 2)

                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                        ForEach(RelaxGuardPreset.allCases) { preset in
                            let active = store.guardPhase != .idle && store.guardPreset == preset
                            Button {
                                store.startRelaxGuard(preset)
                            } label: {
                                Text(preset.title(store.locale))
                                    .font(.system(size: 12, weight: .semibold))
                                    .foregroundStyle(.white)
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 10)
                                    .background(active ? store.mentalState.colorA.opacity(0.32) : Color.white.opacity(0.05), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                                    .overlay(RoundedRectangle(cornerRadius: 12, style: .continuous).stroke(active ? store.mentalState.colorB.opacity(0.65) : Color.white.opacity(0.1), lineWidth: 1))
                            }
                            .buttonStyle(.plain)
                        }
                    }

                    Toggle(isOn: $store.guardNotifyEnabled) {
                        Text(store.locale == .ar ? "إشعارات الاستراحة على iPhone" : (store.locale == .ur ? "آئی فون نوٹیفیکیشنز" : "iOS Break Notifications"))
                            .font(.system(size: 12.5, weight: .semibold))
                            .foregroundStyle(.white)
                    }
                    .tint(store.mentalState.colorA)
                }
                .glassCard()

                // Pomodoro & 15s Gentle Fade-Out
                VStack(spacing: 12) {
                    Toggle(isOn: Binding(
                        get: { store.pomodoroEnabled },
                        set: { store.togglePomodoro($0) }
                    )) {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(store.locale == .ar ? "دورة بومودورو التلقائية" : (store.locale == .ur ? "پومودورو آٹو سائیکل" : "Pomodoro Auto-Cycle"))
                                .font(.system(size: 13, weight: .semibold))
                                .foregroundStyle(.white)
                            Text("\(store.pomodoroFocusMin)m Focus / \(store.pomodoroBreakMin)m Relax")
                                .font(.system(size: 10.5))
                                .foregroundStyle(.white.opacity(0.55))
                        }
                    }
                    .tint(store.mentalState.colorA)

                    Toggle(isOn: $store.fadeOutEnabled) {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(store.locale == .ar ? "تلاشي هادئ (15 ثانية)" : (store.locale == .ur ? "15 سیکنڈ نرم اختتام" : "15s Smooth Fade-Out"))
                                .font(.system(size: 13, weight: .semibold))
                                .foregroundStyle(.white)
                            Text("Gently tapers volume at timer end")
                                .font(.system(size: 10.5))
                                .foregroundStyle(.white.opacity(0.55))
                        }
                    }
                    .tint(store.mentalState.colorA)
                }
                .glassCard()

                // Research Library Trigger
                Button {
                    showResearchSheet = true
                } label: {
                    HStack {
                        Image(systemName: "books.vertical.fill")
                            .foregroundStyle(store.mentalState.colorB)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(store.locale == .ar ? "مكتبة الأبحاث العلمية (7 دراسات)" : (store.locale == .ur ? "سائنسی تحقیقات (7 مطالعات)" : "Peer-Reviewed Research Library (7 Studies)"))
                                .font(.system(size: 13, weight: .semibold))
                                .foregroundStyle(.white)
                            Text("Woods 2024 · Bernardi · Ngo · Nigg · MIT · Surah Ar-Rahman")
                                .font(.system(size: 10.5))
                                .foregroundStyle(.white.opacity(0.55))
                        }
                        Spacer()
                        Image(systemName: "chevron.forward")
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundStyle(.white.opacity(0.5))
                    }
                }
                .buttonStyle(.plain)
                .glassCard()
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 100)
        }
    }

    private var guardPhaseLabel: String {
        switch store.guardPhase {
        case .idle:
            return store.locale == .ar ? "في الانتظار" : (store.locale == .ur ? "تیار" : "Relax Guard Standby")
        case .working:
            return store.locale == .ar ? "الاستراحة القادمة خلال" : (store.locale == .ur ? "اگلا آرام وقفہ" : "Next Relax Break In")
        case .relaxing:
            return store.locale == .ar ? "استراحة استرخاء جارية" : (store.locale == .ur ? "سکون کا وقفہ جاری" : "Relax Break Active")
        }
    }

    private func quickBreakBtn(_ title: String, tag: String, mins: Int, actId: String) -> some View {
        Button {
            store.triggerQuickRelaxBreak(minutes: mins, activityId: actId)
        } label: {
            HStack {
                Text(title)
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(.white)
                    .lineLimit(1)
                Spacer()
                Text(tag)
                    .font(.system(size: 9.5, weight: .bold, design: .monospaced))
                    .foregroundStyle(store.mentalState.colorB)
            }
            .padding(.horizontal, 11)
            .padding(.vertical, 10)
            .background(Color.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 12, style: .continuous).stroke(Color.white.opacity(0.12), lineWidth: 1))
        }
        .buttonStyle(.plain)
    }

    private func formatClock(_ secs: Int) -> String {
        let s = max(0, secs)
        return String(format: "%02d:%02d", s / 60, s % 60)
    }
}

struct ResearchSheetView: View {
    @ObservedObject var store: SajaaStore
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ZStack {
                Color(red: 5/255, green: 7/255, blue: 18/255).ignoresSafeArea()
                ScrollView {
                    VStack(alignment: .leading, spacing: 12) {
                        ForEach(Catalog.studies) { study in
                            VStack(alignment: .leading, spacing: 5) {
                                Text(study.title)
                                    .font(.system(size: 13.5, weight: .bold))
                                    .foregroundStyle(.white)
                                Text(study.meta)
                                    .font(.system(size: 10.5, weight: .semibold, design: .monospaced))
                                    .foregroundStyle(store.mentalState.colorB)
                                Text(study.summary)
                                    .font(.system(size: 12))
                                    .foregroundStyle(.white.opacity(0.75))
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .glassCard()
                        }
                    }
                    .padding(16)
                }
            }
            .navigationTitle("Sa'jaa (سَجَى) Science")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Done") { dismiss() }
                        .foregroundStyle(store.mentalState.colorB)
                }
            }
        }
        .preferredColorScheme(.dark)
    }
}
