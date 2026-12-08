import SwiftUI

enum MainTab: Int, CaseIterable, Identifiable {
    case player, landscapes, neural, timer
    var id: Int { rawValue }

    var symbol: String {
        switch self {
        case .player: return "waveform.circle.fill"
        case .landscapes: return "tree.fill"
        case .neural: return "slider.horizontal.3"
        case .timer: return "timer"
        }
    }

    func label(_ locale: AppLocale) -> String {
        switch (self, locale) {
        case (.player, .en): return "Player"
        case (.player, .ar): return "المشغّل"
        case (.player, .ur): return "پلیئر"
        case (.landscapes, .en): return "Landscapes"
        case (.landscapes, .ar): return "الطبيعة"
        case (.landscapes, .ur): return "مناظر"
        case (.neural, .en): return "Neural Lab"
        case (.neural, .ar): return "المختبر"
        case (.neural, .ur): return "نیورل"
        case (.timer, .en): return "Relax Guard"
        case (.timer, .ar): return "المؤقت"
        case (.timer, .ur): return "ٹائمر"
        }
    }
}

struct ContentView: View {
    @StateObject private var store = SajaaStore()
    @State private var selectedTab: MainTab = .player
    @State private var showResearchSheet = false

    var body: some View {
        ZStack {
            // Living Cosmic Adaptive Aurora Backdrop
            auroraBackdrop

            VStack(spacing: 0) {
                // Floating Glass Top Bar (Brand + EN/AR/UR Switcher + Zen Sanctuary Toggle)
                topHeaderBar
                    .padding(.horizontal, 16)
                    .padding(.top, 8)
                    .padding(.bottom, 10)

                if store.zenMode {
                    zenSanctuaryView
                } else {
                    Group {
                        switch selectedTab {
                        case .player:
                            PlayerView(store: store, showResearchSheet: $showResearchSheet)
                        case .landscapes:
                            LandscapesView(store: store)
                        case .neural:
                            NeuralLabView(store: store)
                        case .timer:
                            TimerGuardView(store: store, showResearchSheet: $showResearchSheet)
                        }
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                }
            }

            // Floating Glass Bottom Navigation Bar
            if !store.zenMode {
                VStack {
                    Spacer()
                    floatingBottomBar
                }
                .ignoresSafeArea(.keyboard)
            }

            // Transient Glass Toast
            if let toast = store.toastMessage {
                VStack {
                    Spacer()
                    HStack(spacing: 8) {
                        Image(systemName: "checkmark.circle.fill")
                            .foregroundStyle(store.mentalState.colorB)
                        Text(toast)
                            .font(.system(size: 12.5, weight: .semibold))
                            .foregroundStyle(.white)
                    }
                    .padding(.horizontal, 16)
                    .padding(.vertical, 10)
                    .background(.ultraThinMaterial, in: Capsule())
                    .overlay(Capsule().stroke(store.mentalState.colorB.opacity(0.45), lineWidth: 1))
                    .padding(.bottom, 86)
                }
                .transition(.move(edge: .bottom).combined(with: .opacity))
            }
        }
        .preferredColorScheme(.dark)
        .environment(\.layoutDirection, store.locale.layoutDirection)
        .sheet(isPresented: $showResearchSheet) {
            ResearchSheetView(store: store)
        }
    }

    private var auroraBackdrop: some View {
        ZStack {
            Color(red: 5/255, green: 7/255, blue: 18/255).ignoresSafeArea()

            Circle()
                .fill(store.mentalState.colorA.opacity(0.38))
                .frame(width: 380, height: 380)
                .blur(radius: 100)
                .offset(x: -110, y: -240)

            Circle()
                .fill(store.mentalState.colorB.opacity(0.28))
                .frame(width: 340, height: 340)
                .blur(radius: 105)
                .offset(x: 130, y: 40)

            Circle()
                .fill(store.mentalState.colorC.opacity(0.22))
                .frame(width: 320, height: 320)
                .blur(radius: 110)
                .offset(x: -40, y: 310)
        }
        .animation(.easeInOut(duration: 0.9), value: store.mentalState)
        .ignoresSafeArea()
    }

    private var topHeaderBar: some View {
        HStack(spacing: 10) {
            brandBadge
            Spacer()
            languageSwitcher
            zenButton
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
        .background(Color.white.opacity(0.06), in: Capsule())
        .overlay(Capsule().stroke(Color.white.opacity(0.13), lineWidth: 1))
    }

    private var brandBadge: some View {
        let isEn = store.locale == .en
        return HStack(spacing: 8) {
            ZStack {
                Circle()
                    .fill(
                        LinearGradient(
                            colors: [store.mentalState.colorA, store.mentalState.colorB],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
                    .frame(width: 30, height: 30)
                    .shadow(color: store.mentalState.colorA.opacity(0.6), radius: 8)

                Image(systemName: "waveform")
                    .font(.system(size: 13, weight: .bold))
                    .foregroundStyle(.white)
            }

            HStack(alignment: .firstTextBaseline, spacing: 5) {
                Text(isEn ? "Sa'jaa" : "سَجَى")
                    .font(.system(size: isEn ? 16 : 20, weight: .bold, design: isEn ? .rounded : .serif))
                    .foregroundStyle(.white)
                if isEn {
                    Text("سَجَى")
                        .font(.system(size: 16, weight: .semibold, design: .serif))
                        .foregroundStyle(store.mentalState.colorB)
                }
            }
        }
    }

    private var languageSwitcher: some View {
        HStack(spacing: 2) {
            ForEach(AppLocale.allCases) { loc in
                let active = store.locale == loc
                Button {
                    withAnimation(.easeOut(duration: 0.2)) {
                        store.locale = loc
                    }
                } label: {
                    Text(loc.shortLabel)
                        .font(.system(size: 11, weight: .bold))
                        .foregroundStyle(active ? Color.black : Color.white.opacity(0.72))
                        .padding(.horizontal, 8)
                        .padding(.vertical, 5)
                        .background(active ? Color.white : Color.clear, in: Capsule())
                }
                .buttonStyle(.plain)
            }
        }
        .padding(2)
        .background(Color.white.opacity(0.08), in: Capsule())
        .overlay(Capsule().stroke(Color.white.opacity(0.12), lineWidth: 1))
        .environment(\.layoutDirection, .leftToRight)
    }

    private var zenButton: some View {
        Button {
            withAnimation(.spring(duration: 0.35)) {
                store.zenMode.toggle()
            }
        } label: {
            Image(systemName: store.zenMode ? "arrow.down.right.and.arrow.up.left" : "arrow.up.left.and.arrow.down.right")
                .font(.system(size: 12.5, weight: .semibold))
                .foregroundStyle(.white)
                .frame(width: 32, height: 32)
                .background {
                    if store.zenMode {
                        Circle().fill(
                            LinearGradient(
                                colors: [store.mentalState.colorA, store.mentalState.colorB],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                    } else {
                        Circle().fill(Color.white.opacity(0.08))
                    }
                }
                .overlay(Circle().stroke(Color.white.opacity(0.14), lineWidth: 1))
        }
        .buttonStyle(.plain)
    }

    private var zenSanctuaryView: some View {
        VStack(spacing: 20) {
            Spacer()
            LivingOrbView(store: store, compact: false)
                .padding(.horizontal, 16)

            Text(store.trackTitle)
                .font(.system(size: store.mentalState == .rahman ? 34 : 26, weight: .bold, design: store.mentalState == .rahman ? .serif : .rounded))
                .foregroundStyle(.white)

            if store.mentalState == .rahman {
                Text("فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ")
                    .font(.system(size: 19, design: .serif))
                    .foregroundStyle(store.mentalState.colorB)

                let cues = Catalog.sanctuaryCues(store.locale)
                Text(cues[store.sanctuaryCueIndex % cues.count])
                    .font(.system(size: 13.5, weight: .medium))
                    .foregroundStyle(.white.opacity(0.82))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 28)
            }

            Button {
                store.togglePlay()
            } label: {
                HStack(spacing: 8) {
                    Image(systemName: store.isPlaying ? "pause.fill" : "play.fill")
                    Text(store.isPlaying ? (store.locale == .ar ? "إيقاف" : (store.locale == .ur ? "توقف" : "Pause")) : (store.locale == .ar ? "تشغيل" : (store.locale == .ur ? "چلائیں" : "Play")))
                }
                .font(.system(size: 14, weight: .bold))
                .foregroundStyle(.white)
                .padding(.horizontal, 28)
                .padding(.vertical, 13)
                .background(
                    LinearGradient(colors: [store.mentalState.colorA, store.mentalState.colorB], startPoint: .leading, endPoint: .trailing),
                    in: Capsule()
                )
            }
            .buttonStyle(.plain)

            Spacer()
        }
    }

    private var floatingBottomBar: some View {
        HStack(spacing: 4) {
            ForEach(MainTab.allCases) { tab in
                let active = selectedTab == tab
                Button {
                    withAnimation(.easeOut(duration: 0.2)) {
                        selectedTab = tab
                    }
                } label: {
                    VStack(spacing: 3) {
                        Image(systemName: tab.symbol)
                            .font(.system(size: 17, weight: active ? .bold : .medium))
                        Text(tab.label(store.locale))
                            .font(.system(size: 10, weight: active ? .bold : .medium))
                            .lineLimit(1)
                    }
                    .foregroundStyle(active ? .white : .white.opacity(0.58))
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 8)
                    .background(
                        active
                            ? AnyShapeStyle(LinearGradient(colors: [store.mentalState.colorA.opacity(0.85), store.mentalState.colorB.opacity(0.75)], startPoint: .topLeading, endPoint: .bottomTrailing))
                            : AnyShapeStyle(Color.clear),
                        in: Capsule()
                    )
                }
                .buttonStyle(.plain)
            }
        }
        .padding(6)
        .background(.ultraThinMaterial, in: Capsule())
        .background(Color(red: 10/255, green: 14/255, blue: 32/255).opacity(0.82), in: Capsule())
        .overlay(Capsule().stroke(Color.white.opacity(0.15), lineWidth: 1))
        .shadow(color: .black.opacity(0.5), radius: 24, y: 10)
        .padding(.horizontal, 16)
        .padding(.bottom, 10)
    }
}
