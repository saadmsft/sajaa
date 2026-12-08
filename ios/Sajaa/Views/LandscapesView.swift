import SwiftUI

struct LandscapesView: View {
    @ObservedObject var store: SajaaStore

    var body: some View {
        ScrollView(showsIndicators: false) {
            VStack(alignment: .leading, spacing: 16) {
                // Header
                HStack {
                    VStack(alignment: .leading, spacing: 3) {
                        Text(store.locale == .ar ? "أصوات الطبيعة" : (store.locale == .ur ? "قدرتی مناظر" : "Landscape Sounds"))
                            .font(.system(size: 20, weight: .bold, design: .rounded))
                            .foregroundStyle(.white)
                        Text("Gould van Praag et al., Scientific Reports (2017)")
                            .font(.system(size: 11))
                            .foregroundStyle(.white.opacity(0.55))
                    }
                    Spacer()
                    if store.activeLandscapeCount > 0 {
                        Button {
                            store.clearLandscapes()
                        } label: {
                            Text(store.locale == .ar ? "مسح (\(store.activeLandscapeCount))" : (store.locale == .ur ? "صاف (\(store.activeLandscapeCount))" : "Clear (\(store.activeLandscapeCount))"))
                                .font(.system(size: 11.5, weight: .semibold))
                                .foregroundStyle(.white)
                                .padding(.horizontal, 12)
                                .padding(.vertical, 6)
                                .background(Color.white.opacity(0.1), in: Capsule())
                        }
                        .buttonStyle(.plain)
                    }
                }

                // 1-Tap Curated Scenes
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(Catalog.scenes) { scene in
                            Button {
                                store.applyLandscapeScene(scene)
                            } label: {
                                HStack(spacing: 5) {
                                    Image(systemName: "sparkles")
                                        .font(.system(size: 11))
                                        .foregroundStyle(store.mentalState.colorB)
                                    Text(scene.name(store.locale))
                                        .font(.system(size: 12, weight: .semibold))
                                }
                                .foregroundStyle(.white)
                                .padding(.horizontal, 13)
                                .padding(.vertical, 8)
                                .background(Color.white.opacity(0.08), in: Capsule())
                                .overlay(Capsule().stroke(Color.white.opacity(0.15), lineWidth: 1))
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }

                // 10 Stock HD Landscape Cards
                LazyVStack(spacing: 10) {
                    ForEach(AmbientLayerId.allCases) { layer in
                        let lvl = store.ambientLevels[layer] ?? 0
                        let isOn = lvl > 0.01
                        let status = store.landscapeStatuses[layer] ?? .idle

                        VStack(spacing: 8) {
                            HStack(spacing: 12) {
                                Button {
                                    store.ambientLevels[layer] = isOn ? 0 : 0.48
                                    store.syncEngine()
                                } label: {
                                    Image(systemName: layer.symbol)
                                        .font(.system(size: 16, weight: .semibold))
                                        .foregroundStyle(.white)
                                        .frame(width: 38, height: 38)
                                        .background(
                                            isOn
                                                ? AnyShapeStyle(LinearGradient(colors: [store.mentalState.colorA, store.mentalState.colorB], startPoint: .topLeading, endPoint: .bottomTrailing))
                                                : AnyShapeStyle(layer.tintColor.opacity(0.2)),
                                            in: RoundedRectangle(cornerRadius: 12, style: .continuous)
                                        )
                                }
                                .buttonStyle(.plain)

                                VStack(alignment: .leading, spacing: 2) {
                                    HStack(spacing: 6) {
                                        Text(layer.name(store.locale))
                                            .font(.system(size: 13.5, weight: .semibold))
                                            .foregroundStyle(.white)
                                        if isOn {
                                            statusBadge(status)
                                        }
                                    }
                                    Text(layer == .brownNoise ? "Offline DSP Synthesis" : "Stock HD Field Recording")
                                        .font(.system(size: 10.5))
                                        .foregroundStyle(.white.opacity(0.55))
                                }

                                Spacer()

                                Text("\(Int(round(lvl * 100)))%")
                                    .font(.system(size: 12, weight: .semibold, design: .monospaced))
                                    .foregroundStyle(isOn ? store.mentalState.colorB : .white.opacity(0.5))
                            }

                            Slider(
                                value: Binding(
                                    get: { store.ambientLevels[layer] ?? 0 },
                                    set: { val in
                                        store.ambientLevels[layer] = val
                                        store.syncEngine()
                                    }
                                ),
                                in: 0...1
                            )
                            .tint(store.mentalState.colorB)
                        }
                        .padding(14)
                        .background(
                            isOn ? store.mentalState.colorA.opacity(0.18) : Color.white.opacity(0.05),
                            in: RoundedRectangle(cornerRadius: 18, style: .continuous)
                        )
                        .overlay(
                            RoundedRectangle(cornerRadius: 18, style: .continuous)
                                .stroke(isOn ? store.mentalState.colorB.opacity(0.55) : Color.white.opacity(0.1), lineWidth: 1)
                        )
                    }
                }
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 100)
        }
    }

    @ViewBuilder
    private func statusBadge(_ status: LandscapeStatus) -> some View {
        switch status {
        case .loading:
            ProgressView()
                .controlSize(.mini)
                .tint(store.mentalState.colorB)
        case .stockHD:
            Text("Stock HD")
                .font(.system(size: 9, weight: .bold, design: .monospaced))
                .foregroundStyle(store.mentalState.colorB)
                .padding(.horizontal, 6)
                .padding(.vertical, 2)
                .background(Color.white.opacity(0.12), in: Capsule())
        case .offlineSynth:
            Text("Synth")
                .font(.system(size: 9, weight: .semibold, design: .monospaced))
                .foregroundStyle(.white.opacity(0.7))
                .padding(.horizontal, 6)
                .padding(.vertical, 2)
                .background(Color.white.opacity(0.08), in: Capsule())
        case .idle:
            EmptyView()
        }
    }
}
