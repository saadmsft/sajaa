import SwiftUI

struct NeuralLabView: View {
    @ObservedObject var store: SajaaStore

    var body: some View {
        ScrollView(showsIndicators: false) {
            VStack(alignment: .leading, spacing: 16) {
                // Header
                HStack {
                    VStack(alignment: .leading, spacing: 3) {
                        Text(store.locale == .ar ? "المختبر العصبي" : (store.locale == .ur ? "نیورل لیب" : "Neural Lab"))
                            .font(.system(size: 20, weight: .bold, design: .rounded))
                            .foregroundStyle(.white)
                        Text("Woods 2024 · Bernardi 2009 · Ngo 2013 · Nigg 2024")
                            .font(.system(size: 10.5))
                            .foregroundStyle(.white.opacity(0.55))
                    }
                    Spacer()
                    Text(store.effectiveModHz <= 0.05 ? "OFF" : "\(String(format: "%.1f", store.effectiveModHz)) Hz")
                        .font(.system(size: 11.5, weight: .bold, design: .monospaced))
                        .foregroundStyle(store.mentalState.colorB)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 5)
                        .background(Color.white.opacity(0.09), in: Capsule())
                }

                // 3-Band Acoustic Crossover Visual (Woods et al. 2024)
                VStack(alignment: .leading, spacing: 10) {
                    Text(store.locale == .ar ? "توزيع الترددات الثلاثي (200Hz–1kHz)" : (store.locale == .ur ? "سہ-بینڈ صوتی تقسیم (200Hz–1kHz)" : "3-Band Acoustic Crossover"))
                        .font(.system(size: 12.5, weight: .semibold))
                        .foregroundStyle(.white)

                    HStack(spacing: 8) {
                        crossoverBand("< 200 Hz", title: "Sub Bass", detail: (!store.bandLimitedAM && store.effectiveModHz > 0.05) ? "AM Active" : "Steady Dry", active: !store.bandLimitedAM && store.effectiveModHz > 0.05)
                        crossoverBand("200–1kHz", title: "Entrain", detail: store.effectiveModHz > 0.05 ? "\(store.neuralLevel.depthPercent)% 0° AM" : "Bypass", active: store.effectiveModHz > 0.05)
                        crossoverBand("> 1 kHz", title: "Air/Keys", detail: store.salienceReduction ? "2.4kHz Dip" : "Open", active: !store.bandLimitedAM && store.effectiveModHz > 0.05)
                    }
                }
                .glassCard()

                // Soundscape Musical Style Picker
                VStack(alignment: .leading, spacing: 10) {
                    Text(store.locale == .ar ? "النمط الصوتي" : (store.locale == .ur ? "موسیقی کا انداز" : "Soundscape Style"))
                        .font(.system(size: 12.5, weight: .semibold))
                        .foregroundStyle(.white)

                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(SoundscapeId.allCases) { sc in
                                let active = store.soundscape == sc
                                Button {
                                    store.soundscape = sc
                                    store.syncEngine()
                                } label: {
                                    VStack(alignment: .leading, spacing: 4) {
                                        Image(systemName: sc.symbol)
                                            .font(.system(size: 16))
                                            .foregroundStyle(active ? store.mentalState.colorB : .white.opacity(0.65))
                                        Text(sc.name(store.locale))
                                            .font(.system(size: 12, weight: .bold))
                                            .foregroundStyle(.white)
                                        Text(sc.subtitle(store.locale))
                                            .font(.system(size: 10))
                                            .foregroundStyle(.white.opacity(0.55))
                                            .lineLimit(2)
                                    }
                                    .frame(width: 138, alignment: .leading)
                                    .padding(11)
                                    .background(
                                        active ? store.mentalState.colorA.opacity(0.28) : Color.white.opacity(0.05),
                                        in: RoundedRectangle(cornerRadius: 14, style: .continuous)
                                    )
                                    .overlay(
                                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                                            .stroke(active ? store.mentalState.colorB.opacity(0.65) : Color.white.opacity(0.1), lineWidth: 1)
                                    )
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }
                .glassCard()

                // Neural Effect Depth (Low / Medium / High)
                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        Text(store.locale == .ar ? "شدة التأثير العصبي" : (store.locale == .ur ? "نیورل اثر کی شدت" : "Neural Effect Level"))
                            .font(.system(size: 12.5, weight: .semibold))
                            .foregroundStyle(.white)
                        Spacer()
                        Text("\(store.neuralLevel.depthPercent)%")
                            .font(.system(size: 11.5, weight: .bold, design: .monospaced))
                            .foregroundStyle(store.mentalState.colorB)
                    }

                    HStack(spacing: 8) {
                        ForEach(NeuralLevel.allCases) { lvl in
                            let active = store.neuralLevel == lvl
                            Button {
                                store.neuralLevel = lvl
                                store.syncEngine()
                            } label: {
                                Text(lvl.label(store.locale))
                                    .font(.system(size: 12.5, weight: .semibold))
                                    .foregroundStyle(active ? .white : .white.opacity(0.65))
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 10)
                                    .background(active ? store.mentalState.colorA.opacity(0.32) : Color.white.opacity(0.05), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                                    .overlay(RoundedRectangle(cornerRadius: 12, style: .continuous).stroke(active ? store.mentalState.colorB.opacity(0.65) : Color.white.opacity(0.1), lineWidth: 1))
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                .glassCard()

                // Experiment 4 Rate A/B + 40 Hz MIT GENUS
                VStack(alignment: .leading, spacing: 10) {
                    Text(store.locale == .ar ? "تبديل التردد (تجربة 4 + 40 Hz)" : (store.locale == .ur ? "فریکوئنسی ٹیسٹ (تجربہ 4 + 40 Hz)" : "Exp. 4 Rate A/B + 40 Hz Gamma"))
                        .font(.system(size: 12.5, weight: .semibold))
                        .foregroundStyle(.white)

                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 54))], spacing: 8) {
                        ForEach(ModRateOverride.allCases) { opt in
                            let active = store.modRateOverride == opt
                            Button {
                                store.modRateOverride = opt
                                store.syncEngine()
                            } label: {
                                Text(opt.label(store.locale))
                                    .font(.system(size: 11.5, weight: .bold, design: .monospaced))
                                    .foregroundStyle(active ? .white : .white.opacity(0.68))
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 8)
                                    .background(active ? store.mentalState.colorA.opacity(0.32) : Color.white.opacity(0.05), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                                    .overlay(RoundedRectangle(cornerRadius: 10, style: .continuous).stroke(active ? store.mentalState.colorB.opacity(0.65) : Color.white.opacity(0.1), lineWidth: 1))
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                .glassCard()

                // Stochastic Resonance (Nigg et al., JAACAP 2024) + Tone Warmth
                VStack(alignment: .leading, spacing: 12) {
                    HStack {
                        Text(store.locale == .ar ? "الرنين العشوائي (Nigg 2024)" : (store.locale == .ur ? "اسٹوکاسٹک ریزونینس (Nigg 2024)" : "Stochastic Resonance (Nigg 2024)"))
                            .font(.system(size: 12.5, weight: .semibold))
                            .foregroundStyle(.white)
                        Spacer()
                        Text("ADHD")
                            .font(.system(size: 10, weight: .bold, design: .monospaced))
                            .foregroundStyle(store.mentalState.colorB)
                    }

                    HStack(spacing: 8) {
                        ForEach(StochasticNoiseType.allCases) { kind in
                            let active = store.stochasticNoiseType == kind
                            Button {
                                store.stochasticNoiseType = kind
                                store.syncEngine()
                            } label: {
                                Text(kind.label(store.locale))
                                    .font(.system(size: 11.5, weight: .semibold))
                                    .foregroundStyle(active ? .white : .white.opacity(0.65))
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 8)
                                    .background(active ? store.mentalState.colorA.opacity(0.32) : Color.white.opacity(0.05), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                                    .overlay(RoundedRectangle(cornerRadius: 10, style: .continuous).stroke(active ? store.mentalState.colorB.opacity(0.65) : Color.white.opacity(0.1), lineWidth: 1))
                            }
                            .buttonStyle(.plain)
                        }
                    }

                    if store.stochasticNoiseType != .off {
                        Slider(
                            value: Binding(
                                get: { store.stochasticNoiseLevel },
                                set: { store.stochasticNoiseLevel = $0; store.syncEngine() }
                            ),
                            in: 0.05...1.0
                        )
                        .tint(store.mentalState.colorB)
                    }

                    Divider().overlay(Color.white.opacity(0.1))

                    HStack {
                        Text(store.locale == .ar ? "دفء الصوت" : (store.locale == .ur ? "آواز کی نرمی" : "Tone Warmth Filter"))
                            .font(.system(size: 12.5, weight: .semibold))
                            .foregroundStyle(.white)
                        Spacer()
                        Text("\(Int(store.warmth))%")
                            .font(.system(size: 11.5, weight: .bold, design: .monospaced))
                            .foregroundStyle(store.mentalState.colorB)
                    }
                    Slider(
                        value: Binding(
                            get: { store.warmth },
                            set: { store.warmth = $0; store.syncEngine() }
                        ),
                        in: 0...100
                    )
                    .tint(store.mentalState.colorB)
                }
                .glassCard()

                // 6 Peer-Reviewed DSP Switches
                VStack(spacing: 12) {
                    dspToggle(
                        title: store.locale == .ar ? "حصر النطاق 200Hz–1kHz" : (store.locale == .ur ? "200Hz–1kHz محدود بینڈ" : "200 Hz–1 kHz Band Limit"),
                        subtitle: "Woods et al. (2024)",
                        binding: Binding(get: { store.bandLimitedAM }, set: { store.bandLimitedAM = $0; store.syncEngine() })
                    )
                    dspToggle(
                        title: store.locale == .ar ? "خفض البروز السمعي 2.4kHz" : (store.locale == .ur ? "2.4kHz سیلینس کمی" : "Salience Reduction EQ"),
                        subtitle: "US Patent 10,653,857",
                        binding: Binding(get: { store.salienceReduction }, set: { store.salienceReduction = $0; store.syncEngine() })
                    )
                    dspToggle(
                        title: store.locale == .ar ? "موجة النبض 0.1 Hz" : (store.locale == .ur ? "0.1 Hz دل کی لہر" : "0.1 Hz HRV Swell"),
                        subtitle: "Bernardi et al., Circulation (2009)",
                        binding: Binding(get: { store.hrvSwellEnabled }, set: { store.hrvSwellEnabled = $0; store.syncEngine() })
                    )
                    dspToggle(
                        title: store.locale == .ar ? "نبضات النوم الوردية 0.85 Hz" : (store.locale == .ur ? "0.85 Hz نیند پلسز" : "0.85 Hz Pink Pulses"),
                        subtitle: "Ngo et al., Neuron (2013)",
                        binding: Binding(get: { store.slowWavePulsesEnabled }, set: { store.slowWavePulsesEnabled = $0; store.syncEngine() })
                    )
                    dspToggle(
                        title: store.locale == .ar ? "حركة مكانية 3D" : (store.locale == .ur ? "3D فضائی حرکت" : "3D Spatial Drift"),
                        subtitle: "Reduces ear habituation",
                        binding: Binding(get: { store.spatialEnabled }, set: { store.spatialEnabled = $0; store.syncEngine() })
                    )
                    dspToggle(
                        title: store.locale == .ar ? "طبقة ثنائية الأذن" : (store.locale == .ur ? "بائی نیورل لیئر" : "Binaural Headphone Layer"),
                        subtitle: "Stereo L/R Δf carrier",
                        binding: Binding(get: { store.binauralEnabled }, set: { store.binauralEnabled = $0; store.syncEngine() })
                    )
                }
                .glassCard()
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 100)
        }
    }

    private func crossoverBand(_ range: String, title: String, detail: String, active: Bool) -> some View {
        VStack(spacing: 3) {
            Text(range)
                .font(.system(size: 9.5, weight: .semibold, design: .monospaced))
                .foregroundStyle(active ? store.mentalState.colorB : .white.opacity(0.5))
            Text(title)
                .font(.system(size: 12, weight: .bold))
                .foregroundStyle(.white)
            Text(detail)
                .font(.system(size: 9.5))
                .foregroundStyle(.white.opacity(0.65))
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 10)
        .background(active ? store.mentalState.colorA.opacity(0.28) : Color.white.opacity(0.04), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 12, style: .continuous).stroke(active ? store.mentalState.colorB.opacity(0.6) : Color.white.opacity(0.1), lineWidth: 1))
    }

    private func dspToggle(title: String, subtitle: String, binding: Binding<Bool>) -> some View {
        Toggle(isOn: binding) {
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(.white)
                Text(subtitle)
                    .font(.system(size: 10.5))
                    .foregroundStyle(.white.opacity(0.55))
            }
        }
        .tint(store.mentalState.colorA)
    }
}

extension View {
    func glassCard() -> some View {
        self
            .padding(15)
            .background(Color.white.opacity(0.055), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 20, style: .continuous).stroke(Color.white.opacity(0.12), lineWidth: 1))
    }
}
