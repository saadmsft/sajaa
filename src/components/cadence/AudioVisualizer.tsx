import React, { useEffect, useRef } from "react";
import { Pause, Play } from "lucide-react";
import {
  type ActivityProfile,
  type MentalState,
  type NeuralLevel,
  type VisualizerMode,
  getNeuralLevelConfig,
} from "@/audio/catalog";
import { CadenceAudioEngine } from "@/audio/engine";
import type { Locale, TranslationDict } from "@/i18n/translations";

interface AudioVisualizerProps {
  engine: CadenceAudioEngine;
  isPlaying: boolean;
  mentalState: MentalState;
  activity: ActivityProfile;
  effectiveModHz: number;
  bandLimitedAM: boolean;
  neuralLevel: NeuralLevel;
  mode: VisualizerMode;
  progressPct: number;
  zenMode?: boolean;
  locale: Locale;
  t: TranslationDict;
  onTogglePlay: () => void;
  onModeChange: (mode: VisualizerMode) => void;
}

const MODE_IDS: VisualizerMode[] = ["wave", "pulse", "breath", "still"];

const STATE_PALETTES: Record<
  MentalState,
  { a: [number, number, number]; b: [number, number, number]; c: [number, number, number] }
> = {
  focus: {
    a: [99, 102, 241], // indigo
    b: [34, 211, 238], // cyan
    c: [168, 85, 247], // violet
  },
  relax: {
    a: [16, 185, 129], // emerald
    b: [45, 212, 191], // teal
    c: [245, 158, 11], // warm amber
  },
  sleep: {
    a: [124, 58, 237], // deep violet
    b: [236, 72, 153], // rose twilight
    c: [59, 130, 246], // midnight blue
  },
  rahman: {
    a: [16, 185, 129], // deep emerald
    b: [245, 158, 11], // celestial gold
    c: [20, 184, 166], // luminous jade
  },
};

function rgba(rgb: [number, number, number], alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  engine,
  isPlaying,
  mentalState,
  activity,
  effectiveModHz,
  bandLimitedAM,
  neuralLevel,
  mode,
  progressPct,
  zenMode = false,
  locale,
  t: tr,
  onTogglePlay,
  onModeChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    isPlaying,
    mentalState,
    activity,
    effectiveModHz,
    bandLimitedAM,
    neuralLevel,
    mode,
    progressPct,
    locale,
    tr,
  });
  stateRef.current = {
    isPlaying,
    mentalState,
    activity,
    effectiveModHz,
    bandLimitedAM,
    neuralLevel,
    mode,
    progressPct,
    locale,
    tr,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = container.clientWidth;
    let height = container.clientHeight;

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = container.clientWidth;
      const nextH = container.clientHeight;
      const targetPxW = Math.max(1, Math.floor(nextW * dpr));
      const targetPxH = Math.max(1, Math.floor(nextH * dpr));
      width = nextW;
      height = nextH;
      if (canvas.width !== targetPxW || canvas.height !== targetPxH) {
        canvas.width = targetPxW;
        canvas.height = targetPxH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    const timeData = new Uint8Array(512);
    const freqData = new Uint8Array(128);

    // Deterministic gentle floating orb particles
    const particles = Array.from({ length: 28 }, (_, i) => ({
      angle: (i / 28) * Math.PI * 2,
      radiusOffset: 1.08 + ((i * 37) % 100) / 145,
      speed: (i % 2 === 0 ? 1 : -1) * (0.12 + ((i * 19) % 10) * 0.025),
      size: 1.2 + ((i * 13) % 10) * 0.16,
      phase: i * 1.1,
    }));

    const draw = (nowMs: number) => {
      const {
        isPlaying: playing,
        mentalState: mState,
        activity: act,
        effectiveModHz: modHz,
        neuralLevel: nLevel,
        mode: visMode,
        progressPct: pctVal,
        locale: curLocale,
        tr: curTr,
      } = stateRef.current;

      const neuralCfg = getNeuralLevelConfig(nLevel);
      const palette = STATE_PALETTES[mState];
      const t = nowMs / 1000;
      ctx.clearRect(0, 0, width, height);

      const analyser = engine.getAnalyser();
      let rms = 0;
      let bass = 0;
      let mid = 0;

      if (analyser && playing) {
        analyser.getByteTimeDomainData(timeData);
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < timeData.length; i++) {
          const v = (timeData[i] - 128) / 128;
          sum += v * v;
        }
        rms = Math.sqrt(sum / timeData.length);
        for (let i = 1; i < 8; i++) bass += freqData[i] / 255;
        bass /= 7;
        for (let i = 8; i < 32; i++) mid += freqData[i] / 255;
        mid /= 24;
      }

      const cx = width / 2;
      const cy = height / 2;
      const baseR = Math.min(width, height) * 0.285;
      const modPulse =
        playing && modHz > 0.05
          ? (Math.cos(t * Math.min(10, modHz * 0.55) * Math.PI) * 0.5 + 0.5) *
            neuralCfg.amDepth
          : 0;

      if (visMode === "wave") {
        // 1. Deep volumetric halo bloom behind orb
        const haloR = baseR * (2.05 + bass * 0.35 + modPulse * 0.16);
        const halo = ctx.createRadialGradient(cx, cy, baseR * 0.2, cx, cy, haloR);
        halo.addColorStop(0, rgba(palette.b, playing ? 0.34 : 0.18));
        halo.addColorStop(0.45, rgba(palette.a, playing ? 0.22 : 0.11));
        halo.addColorStop(0.78, rgba(palette.c, playing ? 0.09 : 0.04));
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
        ctx.fill();

        // 2. Orbiting tilted luminous rings (acoustic spatial field)
        for (let ring = 0; ring < 3; ring++) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * (0.18 + ring * 0.09) * (ring % 2 === 0 ? 1 : -1) + ring * 1.05);
          ctx.scale(1, 0.42 + ring * 0.14);
          const rr = baseR * (1.28 + ring * 0.16 + mid * 0.18);
          ctx.beginPath();
          ctx.arc(0, 0, rr, 0, Math.PI * 2);
          ctx.strokeStyle = rgba(
            ring === 1 ? palette.b : ring === 2 ? palette.c : palette.a,
            playing ? 0.38 - ring * 0.07 : 0.16 - ring * 0.03
          );
          ctx.lineWidth = ring === 0 ? 1.6 : 1.1;
          ctx.stroke();
          ctx.restore();
        }

        // 3. Organic morphing fluid plasma membranes
        for (let layer = 0; layer < 3; layer++) {
          ctx.beginPath();
          const pts = 96;
          const layerR = baseR * (1.06 + layer * 0.09 + bass * 0.22);
          for (let i = 0; i <= pts; i++) {
            const ang = (i / pts) * Math.PI * 2;
            const bin = Math.min(48, Math.floor((i / pts) * 36) + 2);
            const fVal = playing ? (freqData[bin] / 255) * 14 : 0;
            const wobble =
              Math.sin(ang * (3 + layer) + t * (1.3 + layer * 0.4)) *
                (playing ? 8 + rms * 34 : 4.5) +
              Math.cos(ang * (5 - layer) - t * 0.9) * (playing ? 4.5 + modPulse * 9 : 2.5);
            const r = layerR + wobble + fVal * (layer === 0 ? 0.8 : 0.45);
            const x = cx + Math.cos(ang) * r;
            const y = cy + Math.sin(ang) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();

          const grad = ctx.createLinearGradient(
            cx - layerR,
            cy - layerR,
            cx + layerR,
            cy + layerR
          );
          grad.addColorStop(0, rgba(palette.a, 0.28 - layer * 0.06));
          grad.addColorStop(0.5, rgba(palette.b, 0.24 - layer * 0.05));
          grad.addColorStop(1, rgba(palette.c, 0.22 - layer * 0.05));
          ctx.fillStyle = grad;
          ctx.fill();

          ctx.strokeStyle = rgba(
            layer === 0 ? palette.b : palette.a,
            playing ? 0.72 - layer * 0.18 : 0.34 - layer * 0.08
          );
          ctx.lineWidth = layer === 0 ? 1.8 : 1.1;
          ctx.stroke();
        }

        // 4. Floating stardust light motes
        particles.forEach((p) => {
          const a = p.angle + t * p.speed * (playing ? 1.5 : 0.5);
          const dist = baseR * p.radiusOffset + Math.sin(t * 1.4 + p.phase) * 8 + bass * 14;
          const x = cx + Math.cos(a) * dist;
          const y = cy + Math.sin(a) * dist;
          const alpha = (0.28 + 0.45 * (Math.sin(t * 2 + p.phase) * 0.5 + 0.5)) * (playing ? 1 : 0.55);
          ctx.fillStyle = rgba(palette.b, alpha);
          ctx.beginPath();
          ctx.arc(x, y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });

        // 5. Crisp circular progress arc around orb
        const arcR = baseR * 0.9;
        ctx.beginPath();
        ctx.arc(cx, cy, arcR, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        const pct = Math.max(0, Math.min(100, pctVal));
        if (pct > 0.2) {
          const startAng = -Math.PI / 2;
          const endAng = startAng + (pct / 100) * Math.PI * 2;
          const arcGrad = ctx.createLinearGradient(cx - arcR, cy, cx + arcR, cy);
          arcGrad.addColorStop(0, rgba(palette.a, 1));
          arcGrad.addColorStop(1, rgba(palette.b, 1));
          ctx.beginPath();
          ctx.arc(cx, cy, arcR, startAng, endAng);
          ctx.strokeStyle = arcGrad;
          ctx.lineWidth = 3.2;
          ctx.lineCap = "round";
          ctx.stroke();
        }
      } else if (visMode === "pulse") {
        // 360° Radial FFT Spectrum + Sculpted AM Entrainment Ring
        const haloR = baseR * 2.0;
        const halo = ctx.createRadialGradient(cx, cy, baseR * 0.3, cx, cy, haloR);
        halo.addColorStop(0, rgba(palette.a, 0.28));
        halo.addColorStop(0.6, rgba(palette.b, 0.08));
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
        ctx.fill();

        const rayCount = 72;
        const innerR = baseR * 0.86;
        for (let i = 0; i < rayCount; i++) {
          const ang = (i / rayCount) * Math.PI * 2 - Math.PI / 2;
          const mirrorBin = i < rayCount / 2 ? i : rayCount - i;
          const bin = Math.min(60, Math.floor((mirrorBin / (rayCount / 2)) * 46) + 1);
          const mag =
            analyser && playing
              ? freqData[bin] / 255
              : 0.14 + 0.1 * Math.sin((i / rayCount) * Math.PI * 6 + t * 1.4);
          const len = 8 + mag * (baseR * 0.92);
          const x1 = cx + Math.cos(ang) * innerR;
          const y1 = cy + Math.sin(ang) * innerR;
          const x2 = cx + Math.cos(ang) * (innerR + len);
          const y2 = cy + Math.sin(ang) * (innerR + len);

          const mix = i / rayCount;
          const col: [number, number, number] = [
            Math.round(palette.a[0] + (palette.b[0] - palette.a[0]) * mix),
            Math.round(palette.a[1] + (palette.b[1] - palette.a[1]) * mix),
            Math.round(palette.a[2] + (palette.b[2] - palette.a[2]) * mix),
          ];
          ctx.strokeStyle = rgba(col, 0.35 + mag * 0.65);
          ctx.lineWidth = 2.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        if (modHz > 0.05) {
          const lobes = Math.max(4, Math.min(20, Math.round(modHz)));
          ctx.beginPath();
          const steps = 180;
          const ringR = baseR * 1.55;
          for (let i = 0; i <= steps; i++) {
            const ang = (i / steps) * Math.PI * 2;
            const theta = ang * lobes - t * (playing ? 3.2 : 0.8);
            const sculpted = (Math.cos(theta) + 0.16 * Math.cos(2 * theta)) / 1.16;
            const r = ringR + sculpted * (6 + neuralCfg.amDepth * 14);
            const x = cx + Math.cos(ang) * r;
            const y = cy + Math.sin(ang) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.strokeStyle = rgba(palette.b, 0.72);
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      } else if (visMode === "breath") {
        const pattern = act.breathPattern ?? {
          label: "4–4–4–4 Box Breathing",
          inhaleSec: 4,
          holdSec: 4,
          exhaleSec: 4,
          restSec: 4,
        };
        const cycle =
          pattern.inhaleSec + pattern.holdSec + pattern.exhaleSec + pattern.restSec;
        const pos = t % cycle;

        let phaseLabel = curTr.visualizer.breathPhases.inhale;
        let progress = 0;
        let phaseRemaining = 0;

        if (pos < pattern.inhaleSec) {
          phaseLabel = curTr.visualizer.breathPhases.inhale;
          progress = pos / pattern.inhaleSec;
          phaseRemaining = Math.ceil(pattern.inhaleSec - pos);
        } else if (pos < pattern.inhaleSec + pattern.holdSec) {
          phaseLabel = curTr.visualizer.breathPhases.hold;
          progress = 1;
          phaseRemaining = Math.ceil(pattern.inhaleSec + pattern.holdSec - pos);
        } else if (pos < pattern.inhaleSec + pattern.holdSec + pattern.exhaleSec) {
          phaseLabel = curTr.visualizer.breathPhases.exhale;
          const ePos = pos - pattern.inhaleSec - pattern.holdSec;
          progress = 1 - ePos / pattern.exhaleSec;
          phaseRemaining = Math.ceil(pattern.exhaleSec - ePos);
        } else {
          phaseLabel = curTr.visualizer.breathPhases.rest;
          progress = 0;
          phaseRemaining = Math.ceil(cycle - pos);
        }

        const eased = 0.5 - 0.5 * Math.cos(progress * Math.PI);
        const minR = baseR * 0.72;
        const maxR = baseR * 1.48;
        const r = minR + (maxR - minR) * eased;

        const glow = ctx.createRadialGradient(cx, cy, minR * 0.4, cx, cy, maxR * 1.35);
        glow.addColorStop(0, rgba(palette.b, 0.36));
        glow.addColorStop(0.55, rgba(palette.a, 0.18));
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * 1.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.arc(cx, cy, r * (1 - k * 0.12), 0, Math.PI * 2);
          ctx.fillStyle = rgba(k === 0 ? palette.a : palette.b, 0.12 + k * 0.06);
          ctx.fill();
          ctx.strokeStyle = rgba(palette.b, 0.75 - k * 0.2);
          ctx.lineWidth = k === 0 ? 2.2 : 1.2;
          ctx.stroke();
        }

        const localizedBreathLabel =
          curTr.activities[act.id]?.breathLabel ?? pattern.label;
        const phaseFont =
          curLocale === "ur"
            ? '600 17px "Noto Nastaliq Urdu", "IBM Plex Sans Arabic", serif'
            : curLocale === "ar"
              ? '600 18px "IBM Plex Sans Arabic", sans-serif'
              : '600 18px "Sora", "DM Sans", sans-serif';

        ctx.fillStyle = "#ffffff";
        ctx.font = phaseFont;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(phaseLabel, cx, cy - 10);

        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.font = '500 14px "IBM Plex Mono", monospace';
        ctx.fillText(`${phaseRemaining}s`, cx, cy + 16);

        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.font =
          curLocale === "en"
            ? '500 11px "IBM Plex Mono", monospace'
            : '500 12px "IBM Plex Sans Arabic", sans-serif';
        ctx.fillText(localizedBreathLabel, cx, height - 14);
      } else {
        const midY = height * 0.5;
        for (let layer = 0; layer < 3; layer++) {
          ctx.beginPath();
          const segs = 140;
          for (let i = 0; i <= segs; i++) {
            const norm = i / segs;
            const x = 18 + norm * (width - 36);
            const taper = Math.pow(Math.sin(norm * Math.PI), 1.3);
            let sample = 0;
            if (analyser && playing) {
              const idx = Math.floor(norm * (timeData.length - 1));
              sample = ((timeData[idx] - 128) / 128) * (120 - layer * 26);
            } else {
              sample = Math.sin(norm * Math.PI * (3 + layer) + t * (1 + layer * 0.35)) * (18 - layer * 4);
            }
            const silk =
              Math.sin(norm * Math.PI * (2 + layer * 1.5) + t * (1.8 - layer * 0.3)) *
              (playing ? 18 + modPulse * 24 : 8);
            const y = midY + (sample + silk) * taper;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          const grad = ctx.createLinearGradient(0, 0, width, 0);
          grad.addColorStop(0, rgba(palette.a, 0.1));
          grad.addColorStop(0.3, rgba(palette.a, 0.85 - layer * 0.22));
          grad.addColorStop(0.7, rgba(palette.b, 0.9 - layer * 0.22));
          grad.addColorStop(1, rgba(palette.c, 0.1));
          ctx.strokeStyle = grad;
          ctx.lineWidth = layer === 0 ? 2.8 : 1.5;
          ctx.lineCap = "round";
          ctx.stroke();
        }
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [engine]);

  const showCenterPlayButton = mode === "wave" || mode === "pulse";

  return (
    <div className="relative flex flex-col items-center">
      {/* Top live telemetry bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-1">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10">
          <span
            className={`w-2 h-2 rounded-full transition-all ${
              isPlaying ? "scale-110 shadow-[0_0_10px_var(--state-b)]" : "opacity-50"
            }`}
            style={{
              backgroundColor: isPlaying ? "var(--state-b)" : "rgba(255,255,255,0.45)",
            }}
          />
          <span className="text-[11px] text-white/85 flex items-center gap-1.5">
            <span className="font-semibold">
              {isPlaying ? tr.visualizer.live : tr.visualizer.ready}
            </span>
            <span className="opacity-45">·</span>
            <span className="ltr-tech tabular-nums">
              {mentalState === "rahman"
                ? effectiveModHz > 0.05
                  ? `Surah 55 · ${effectiveModHz.toFixed(1)} Hz Relax Waves`
                  : "Surah 55 · Pure Recitation"
                : effectiveModHz <= 0.05
                  ? tr.visualizer.controlLabel
                  : `${effectiveModHz.toFixed(1)} Hz ${bandLimitedAM ? "200Hz–1kHz AM" : "BROADBAND"}`}
            </span>
          </span>
        </div>

        <div
          className="inline-flex items-center p-0.5 rounded-full bg-white/[0.06] border border-white/10"
          role="tablist"
          aria-label="Visualizer mode"
        >
          {MODE_IDS.map((modeId) => {
            const active = mode === modeId;
            return (
              <button
                key={modeId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onModeChange(modeId)}
                className={`px-3 py-1 text-[11px] font-medium rounded-full transition-all ${
                  active
                    ? "bg-white text-slate-950 font-semibold shadow-sm"
                    : "text-white/65 hover:text-white"
                }`}
              >
                {tr.visualizer.modes[modeId]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Canvas Stage */}
      <div
        ref={containerRef}
        className={`relative w-full ${zenMode ? "h-[360px]" : "h-[285px] sm:h-[310px]"}`}
      >
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* Interactive Glass Heart Play/Pause Button centered via flex (zero transform collision) */}
        {showCenterPlayButton && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pause session" : "Start session"}
              className="pointer-events-auto w-16 h-16 sm:w-[78px] sm:h-[78px] rounded-full flex items-center justify-center text-white state-btn-glow will-change-transform group"
            >
              {isPlaying ? (
                <Pause
                  className="w-6 h-6 sm:w-7 sm:h-7 fill-current transition-transform group-hover:scale-110"
                  aria-hidden="true"
                />
              ) : (
                <Play
                  className="w-6 h-6 sm:w-7 sm:h-7 fill-current ms-0.5 transition-transform group-hover:scale-110"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
