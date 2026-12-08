import SwiftUI

struct LivingOrbView: View {
    @ObservedObject var store: SajaaStore
    var compact: Bool = false

    var body: some View {
        VStack(spacing: 10) {
            // Telemetry badge + Mode selector
            HStack(spacing: 8) {
                HStack(spacing: 6) {
                    Circle()
                        .fill(store.isPlaying ? store.mentalState.colorB : Color.white.opacity(0.4))
                        .frame(width: 7, height: 7)
                        .shadow(color: store.isPlaying ? store.mentalState.colorB : .clear, radius: 6)
                    Text(telemetryText)
                        .font(.system(size: 10.5, weight: .semibold, design: .monospaced))
                        .foregroundStyle(.white.opacity(0.85))
                        .lineLimit(1)
                        .minimumScaleFactor(0.8)
                }
                .padding(.horizontal, 10)
                .padding(.vertical, 5)
                .background(Color.white.opacity(0.07), in: Capsule())
                .overlay(Capsule().stroke(Color.white.opacity(0.12), lineWidth: 1))

                Spacer(minLength: 4)

                HStack(spacing: 2) {
                    ForEach(VisualizerMode.allCases) { mode in
                        let active = store.visualizerMode == mode
                        Button {
                            withAnimation(.easeOut(duration: 0.2)) {
                                store.visualizerMode = mode
                            }
                        } label: {
                            Text(mode.label(store.locale))
                                .font(.system(size: 10.5, weight: active ? .bold : .medium))
                                .foregroundStyle(active ? Color.black : Color.white.opacity(0.68))
                                .padding(.horizontal, 8)
                                .padding(.vertical, 4)
                                .background(active ? Color.white : Color.clear, in: Capsule())
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(2)
                .background(Color.white.opacity(0.07), in: Capsule())
                .overlay(Capsule().stroke(Color.white.opacity(0.12), lineWidth: 1))
            }

            // 60fps Audio-Reactive Canvas + Centered Play/Pause Orb Core
            ZStack {
                TimelineView(.animation(minimumInterval: 1.0 / 30.0)) { timeline in
                    let t = timeline.date.timeIntervalSinceReferenceDate
                    Canvas { ctx, size in
                        drawStage(ctx: ctx, size: size, t: t)
                    }
                }

                if store.visualizerMode == .wave || store.visualizerMode == .pulse {
                    Button {
                        store.togglePlay()
                    } label: {
                        ZStack {
                            Circle()
                                .fill(
                                    LinearGradient(
                                        colors: [store.mentalState.colorA, store.mentalState.colorB],
                                        startPoint: .topLeading,
                                        endPoint: .bottomTrailing
                                    )
                                )
                                .frame(width: compact ? 66 : 74, height: compact ? 66 : 74)
                                .shadow(color: store.mentalState.colorA.opacity(0.65), radius: 22, y: 6)
                                .overlay(
                                    Circle().stroke(Color.white.opacity(0.28), lineWidth: 1.5)
                                )

                            Image(systemName: store.isPlaying ? "pause.fill" : "play.fill")
                                .font(.system(size: compact ? 24 : 26, weight: .bold))
                                .foregroundStyle(.white)
                                .offset(x: store.isPlaying ? 0 : 2)
                        }
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(store.isPlaying ? "Pause" : "Play")
                } else if store.visualizerMode == .breath {
                    Button {
                        store.togglePlay()
                    } label: {
                        VStack(spacing: 6) {
                            BreathCenterReadout(
                                pattern: store.activity.breathPattern,
                                locale: store.locale
                            )
                            HStack(spacing: 5) {
                                Image(systemName: store.isPlaying ? "pause.fill" : "play.fill")
                                    .font(.system(size: 11, weight: .bold))
                                Text(
                                    store.isPlaying
                                        ? (store.locale == .ar ? "إيقاف" : (store.locale == .ur ? "توقف" : "Pause"))
                                        : (store.locale == .ar ? "تشغيل" : (store.locale == .ur ? "چلائیں" : "Play"))
                                )
                                .font(.system(size: 11, weight: .semibold))
                            }
                            .foregroundStyle(.white)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 5)
                            .background(Color.white.opacity(store.isPlaying ? 0.14 : 0.24), in: Capsule())
                            .overlay(Capsule().stroke(Color.white.opacity(0.25), lineWidth: 1))
                        }
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(store.isPlaying ? "Pause" : "Play")
                } else {
                    Button {
                        store.togglePlay()
                    } label: {
                        ZStack {
                            Circle()
                                .fill(
                                    LinearGradient(
                                        colors: [store.mentalState.colorA.opacity(0.85), store.mentalState.colorB.opacity(0.85)],
                                        startPoint: .topLeading,
                                        endPoint: .bottomTrailing
                                    )
                                )
                                .frame(width: 58, height: 58)
                                .overlay(Circle().stroke(Color.white.opacity(0.28), lineWidth: 1))
                            Image(systemName: store.isPlaying ? "pause.fill" : "play.fill")
                                .font(.system(size: 22, weight: .bold))
                                .foregroundStyle(.white)
                                .offset(x: store.isPlaying ? 0 : 2)
                        }
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(store.isPlaying ? "Pause" : "Play")
                }
            }
            .frame(height: compact ? 215 : 250)
        }
    }

    private var telemetryText: String {
        let liveWord = store.isPlaying
            ? (store.locale == .ar ? "مباشر" : (store.locale == .ur ? "جاری" : "LIVE"))
            : (store.locale == .ar ? "جاهز" : (store.locale == .ur ? "تیار" : "READY"))

        if store.mentalState == .rahman {
            if store.effectiveModHz > 0.05 {
                return "\(liveWord) · \(String(format: "%.1f", store.effectiveModHz)) Hz Relax"
            }
            return "\(liveWord) · Surah 55"
        }
        if store.effectiveModHz <= 0.05 {
            return "\(liveWord) · 0 Hz Control"
        }
        return "\(liveWord) · \(String(format: "%.1f", store.effectiveModHz)) Hz AM"
    }

    private func drawStage(ctx: GraphicsContext, size: CGSize, t: Double) {
        let cx = size.width / 2
        let cy = size.height / 2
        let baseR = min(size.width, size.height) * 0.29
        let rms = Double(store.liveRMS)
        let bass = Double(store.liveBass)
        let playing = store.isPlaying
        let colA = store.mentalState.colorA
        let colB = store.mentalState.colorB
        let colC = store.mentalState.colorC

        let modPulse: Double = (playing && store.effectiveModHz > 0.05)
            ? (cos(t * min(10.0, store.effectiveModHz * 0.5) * .pi) * 0.5 + 0.5) * Double(store.neuralLevel.amDepth)
            : 0.0

        switch store.visualizerMode {
        case .wave:
            // Volumetric halo bloom
            let haloR = baseR * (2.0 + bass * 0.35 + modPulse * 0.14)
            let haloRect = CGRect(x: cx - haloR, y: cy - haloR, width: haloR * 2, height: haloR * 2)
            ctx.fill(
                Path(ellipseIn: haloRect),
                with: .radialGradient(
                    Gradient(colors: [
                        colB.opacity(playing ? 0.34 : 0.18),
                        colA.opacity(playing ? 0.22 : 0.10),
                        colC.opacity(0.06),
                        .clear,
                    ]),
                    center: CGPoint(x: cx, y: cy),
                    startRadius: baseR * 0.2,
                    endRadius: haloR
                )
            )

            // 3 Organic fluid plasma membranes
            for layer in 0..<3 {
                var path = Path()
                let pts = 72
                let layerR = baseR * (1.06 + Double(layer) * 0.10 + bass * 0.22)
                for i in 0...pts {
                    let ang = (Double(i) / Double(pts)) * Double.pi * 2.0
                    let wobble =
                        sin(ang * Double(3 + layer) + t * (1.2 + Double(layer) * 0.35)) * (playing ? 7.5 + rms * 28.0 : 4.0) +
                        cos(ang * Double(5 - layer) - t * 0.85) * (playing ? 4.0 + modPulse * 9.0 : 2.2)
                    let r = layerR + wobble
                    let pt = CGPoint(x: cx + cos(ang) * r, y: cy + sin(ang) * r)
                    if i == 0 { path.move(to: pt) } else { path.addLine(to: pt) }
                }
                path.closeSubpath()
                ctx.fill(
                    path,
                    with: .linearGradient(
                        Gradient(colors: [colA.opacity(0.24 - Double(layer) * 0.05), colB.opacity(0.18 - Double(layer) * 0.04)]),
                        startPoint: CGPoint(x: cx - layerR, y: cy - layerR),
                        endPoint: CGPoint(x: cx + layerR, y: cy + layerR)
                    )
                )
                ctx.stroke(
                    path,
                    with: .color((layer == 0 ? colB : colA).opacity(playing ? 0.72 - Double(layer) * 0.18 : 0.32)),
                    lineWidth: layer == 0 ? 1.8 : 1.0
                )
            }

            // Floating stardust light motes
            for i in 0..<22 {
                let speed = (i % 2 == 0 ? 1.0 : -1.0) * (0.14 + Double((i * 19) % 10) * 0.02)
                let ang = (Double(i) / 22.0) * Double.pi * 2.0 + t * speed * (playing ? 1.4 : 0.5)
                let dist = baseR * (1.14 + Double((i * 37) % 100) / 160.0) + sin(t * 1.4 + Double(i)) * 6.0
                let sz = 2.0 + Double(i % 3) * 0.8
                let dotRect = CGRect(x: cx + cos(ang) * dist - sz / 2, y: cy + sin(ang) * dist - sz / 2, width: sz, height: sz)
                ctx.fill(Path(ellipseIn: dotRect), with: .color(colB.opacity(playing ? 0.65 : 0.32)))
            }

            // Crisp progress ring
            let arcR = baseR * 0.88
            let trackRect = CGRect(x: cx - arcR, y: cy - arcR, width: arcR * 2, height: arcR * 2)
            ctx.stroke(Path(ellipseIn: trackRect), with: .color(.white.opacity(0.14)), lineWidth: 2.5)

            if store.progressPct > 0.3 {
                var prog = Path()
                prog.addArc(
                    center: CGPoint(x: cx, y: cy),
                    radius: arcR,
                    startAngle: .degrees(-90),
                    endAngle: .degrees(-90 + (store.progressPct / 100.0) * 360.0),
                    clockwise: false
                )
                ctx.stroke(
                    prog,
                    with: .linearGradient(
                        Gradient(colors: [colA, colB]),
                        startPoint: CGPoint(x: cx - arcR, y: cy),
                        endPoint: CGPoint(x: cx + arcR, y: cy)
                    ),
                    style: StrokeStyle(lineWidth: 3.2, lineCap: .round)
                )
            }

        case .pulse:
            // 360° Radial Spectrum Rays + Sculpted AM Cosine Outer Ring
            let rays = 60
            let innerR = baseR * 0.86
            for i in 0..<rays {
                let ang = (Double(i) / Double(rays)) * Double.pi * 2.0 - Double.pi / 2.0
                let waveVal = sin(Double(i) * 0.45 + t * (playing ? 3.5 : 1.0)) * 0.5 + 0.5
                let mag = playing ? (0.2 + rms * 1.8 + waveVal * (0.25 + bass * 0.65)) : (0.12 + waveVal * 0.14)
                let len = 8.0 + min(1.0, mag) * baseR * 0.85
                var ray = Path()
                ray.move(to: CGPoint(x: cx + cos(ang) * innerR, y: cy + sin(ang) * innerR))
                ray.addLine(to: CGPoint(x: cx + cos(ang) * (innerR + len), y: cy + sin(ang) * (innerR + len)))
                ctx.stroke(
                    ray,
                    with: .color((i % 2 == 0 ? colB : colA).opacity(0.45 + min(0.55, mag * 0.5))),
                    style: StrokeStyle(lineWidth: 2.5, lineCap: .round)
                )
            }

            if store.effectiveModHz > 0.05 {
                let lobes = max(4.0, min(16.0, round(store.effectiveModHz)))
                var ring = Path()
                let ringR = baseR * 1.48
                for i in 0...140 {
                    let ang = (Double(i) / 140.0) * Double.pi * 2.0
                    let theta = ang * lobes - t * (playing ? 2.8 : 0.7)
                    let sculpted = (cos(theta) + 0.16 * cos(2.0 * theta)) / 1.16
                    let r = ringR + sculpted * (6.0 + Double(store.neuralLevel.amDepth) * 14.0)
                    let pt = CGPoint(x: cx + cos(ang) * r, y: cy + sin(ang) * r)
                    if i == 0 { ring.move(to: pt) } else { ring.addLine(to: pt) }
                }
                ring.closeSubpath()
                ctx.stroke(ring, with: .color(colB.opacity(0.75)), lineWidth: 1.6)
            }

        case .breath:
            let p = store.activity.breathPattern
            let cycle = max(1, p.inhaleSec + p.holdSec + p.exhaleSec + p.restSec)
            let pos = t.truncatingRemainder(dividingBy: cycle)
            let progress: Double
            if pos < p.inhaleSec {
                progress = pos / max(0.1, p.inhaleSec)
            } else if pos < p.inhaleSec + p.holdSec {
                progress = 1.0
            } else if pos < p.inhaleSec + p.holdSec + p.exhaleSec {
                progress = 1.0 - (pos - p.inhaleSec - p.holdSec) / max(0.1, p.exhaleSec)
            } else {
                progress = 0.0
            }
            let eased = 0.5 - 0.5 * cos(progress * Double.pi)
            let minR = baseR * 0.72
            let maxR = baseR * 1.48
            let r = minR + (maxR - minR) * eased

            // Dashed guide
            let outerRect = CGRect(x: cx - maxR, y: cy - maxR, width: maxR * 2, height: maxR * 2)
            ctx.stroke(
                Path(ellipseIn: outerRect),
                with: .color(.white.opacity(0.16)),
                style: StrokeStyle(lineWidth: 1.2, dash: [4, 6])
            )

            // 3 Concentric breathing glow rings
            for k in 0..<3 {
                let rk = r * (1.0 - Double(k) * 0.13)
                let rect = CGRect(x: cx - rk, y: cy - rk, width: rk * 2, height: rk * 2)
                ctx.fill(Path(ellipseIn: rect), with: .color((k == 0 ? colA : colB).opacity(0.14 + Double(k) * 0.05)))
                ctx.stroke(Path(ellipseIn: rect), with: .color(colB.opacity(0.78 - Double(k) * 0.22)), lineWidth: k == 0 ? 2.2 : 1.1)
            }

        case .still:
            // Neon silk ribbon waveform
            for layer in 0..<3 {
                var path = Path()
                let segs = 100
                for i in 0...segs {
                    let norm = Double(i) / Double(segs)
                    let x = 16.0 + norm * (size.width - 32.0)
                    let taper = pow(sin(norm * Double.pi), 1.3)
                    let amp = playing ? (24.0 + rms * 85.0 - Double(layer) * 8.0) : (12.0 - Double(layer) * 3.0)
                    let y = cy + sin(norm * Double.pi * Double(3 + layer) + t * (1.5 + Double(layer) * 0.35)) * amp * taper
                    if i == 0 { path.move(to: CGPoint(x: x, y: y)) } else { path.addLine(to: CGPoint(x: x, y: y)) }
                }
                ctx.stroke(
                    path,
                    with: .linearGradient(
                        Gradient(colors: [colA.opacity(0.1), colA, colB, colC.opacity(0.1)]),
                        startPoint: CGPoint(x: 0, y: cy),
                        endPoint: CGPoint(x: size.width, y: cy)
                    ),
                    style: StrokeStyle(lineWidth: layer == 0 ? 2.8 : 1.4, lineCap: .round)
                )
            }
        }
    }
}

private struct BreathCenterReadout: View {
    let pattern: BreathPattern
    let locale: AppLocale

    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.2)) { timeline in
            let t = timeline.date.timeIntervalSinceReferenceDate
            let cycle = max(1, pattern.inhaleSec + pattern.holdSec + pattern.exhaleSec + pattern.restSec)
            let pos = t.truncatingRemainder(dividingBy: cycle)
            let info = phaseInfo(pos: pos, cycle: cycle)

            VStack(spacing: 4) {
                Text(info.label)
                    .font(.system(size: 18, weight: .bold))
                    .foregroundStyle(.white)
                Text("\(info.remaining)s")
                    .font(.system(size: 14, weight: .semibold, design: .monospaced))
                    .foregroundStyle(.white.opacity(0.8))
                Text(pattern.label(locale))
                    .font(.system(size: 10.5, weight: .medium))
                    .foregroundStyle(.white.opacity(0.6))
                    .padding(.top, 16)
            }
        }
    }

    private func phaseInfo(pos: Double, cycle: Double) -> (label: String, remaining: Int) {
        if pos < pattern.inhaleSec {
            let l = locale == .ar ? "شهيق" : (locale == .ur ? "سانس اندر" : "Inhale")
            return (l, max(1, Int(ceil(pattern.inhaleSec - pos))))
        } else if pos < pattern.inhaleSec + pattern.holdSec {
            let l = locale == .ar ? "حبس" : (locale == .ur ? "روکیں" : "Hold")
            return (l, max(1, Int(ceil(pattern.inhaleSec + pattern.holdSec - pos))))
        } else if pos < pattern.inhaleSec + pattern.holdSec + pattern.exhaleSec {
            let l = locale == .ar ? "زفير" : (locale == .ur ? "سانس باہر" : "Exhale")
            return (l, max(1, Int(ceil(pattern.inhaleSec + pattern.holdSec + pattern.exhaleSec - pos))))
        } else {
            let l = locale == .ar ? "راحة" : (locale == .ur ? "وقفہ" : "Rest")
            return (l, max(1, Int(ceil(cycle - pos))))
        }
    }
}
