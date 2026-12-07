import React from "react";
import {
  Activity,
  AudioLines,
  Filter,
  Headphones,
  HeartPulse,
  MoonStar,
  Orbit,
  SlidersHorizontal,
  Waves,
} from "lucide-react";
import {
  type ActivityProfile,
  MOD_RATE_OVERRIDES,
  type ModRateOverride,
  NEURAL_LEVELS,
  type NeuralLevel,
  type StochasticNoiseType,
  getNeuralLevelConfig,
} from "@/audio/catalog";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import type { TranslationDict } from "@/i18n/translations";

interface NeuralControlsPanelProps {
  activity: ActivityProfile;
  effectiveModHz: number;
  neuralLevel: NeuralLevel;
  onNeuralLevelChange: (level: NeuralLevel) => void;
  modRateOverride: ModRateOverride;
  onModRateOverrideChange: (rate: ModRateOverride) => void;
  bandLimitedAM: boolean;
  onBandLimitedAMChange: (enabled: boolean) => void;
  salienceReduction: boolean;
  onSalienceReductionChange: (enabled: boolean) => void;
  hrvSwellEnabled: boolean;
  onHrvSwellChange: (enabled: boolean) => void;
  slowWavePulsesEnabled: boolean;
  onSlowWavePulsesChange: (enabled: boolean) => void;
  stochasticNoiseType: StochasticNoiseType;
  onStochasticNoiseTypeChange: (type: StochasticNoiseType) => void;
  stochasticNoiseLevel: number;
  onStochasticNoiseLevelChange: (level: number) => void;
  binauralEnabled: boolean;
  onBinauralChange: (enabled: boolean) => void;
  spatialEnabled: boolean;
  onSpatialChange: (enabled: boolean) => void;
  warmth: number;
  onWarmthChange: (value: number) => void;
  dir: "ltr" | "rtl";
  t: TranslationDict;
}

export const NeuralControlsPanel: React.FC<NeuralControlsPanelProps> = ({
  activity,
  effectiveModHz,
  neuralLevel,
  onNeuralLevelChange,
  modRateOverride,
  onModRateOverrideChange,
  bandLimitedAM,
  onBandLimitedAMChange,
  salienceReduction,
  onSalienceReductionChange,
  hrvSwellEnabled,
  onHrvSwellChange,
  slowWavePulsesEnabled,
  onSlowWavePulsesChange,
  stochasticNoiseType,
  onStochasticNoiseTypeChange,
  stochasticNoiseLevel,
  onStochasticNoiseLevelChange,
  binauralEnabled,
  onBinauralChange,
  spatialEnabled,
  onSpatialChange,
  warmth,
  onWarmthChange,
  dir,
  t,
}) => {
  const currentNeural = getNeuralLevelConfig(neuralLevel);
  const nl = t.neuralLab;

  const isDescentActive =
    modRateOverride === "auto" &&
    typeof activity.endModHz === "number" &&
    activity.endModHz !== activity.modHz;

  return (
    <div className="space-y-5" aria-label={nl.crossoverTitle}>
      {/* Live 3-Band Crossover Diagram (Woods et al. 2024) */}
      <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Waves className="w-4 h-4 text-[var(--state-b)]" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-wide text-white">
              {nl.crossoverTitle}
            </span>
          </div>
          <span className="ltr-tech text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-[var(--state-b)] tabular-nums">
            {effectiveModHz <= 0.05
              ? nl.offControl
              : `${effectiveModHz.toFixed(1)} Hz AM${isDescentActive ? " ↓" : ""}`}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div
            className={`rounded-xl p-2.5 border transition-all ${
              !bandLimitedAM && effectiveModHz > 0.05
                ? "glass-tile-active"
                : "bg-white/[0.03] border-white/10"
            }`}
          >
            <div className="ltr-tech text-[10px] text-white/50">&lt; 200 Hz</div>
            <div className="text-xs font-semibold text-white mt-0.5">{nl.subBass}</div>
            <div className="text-[10px] text-white/55 mt-0.5">
              {!bandLimitedAM && effectiveModHz > 0.05 ? nl.amActive : nl.steadyDry}
            </div>
          </div>

          <div
            className={`rounded-xl p-2.5 border transition-all ${
              effectiveModHz > 0.05 ? "glass-tile-active" : "bg-white/[0.03] border-white/10"
            }`}
          >
            <div className="ltr-tech text-[10px] text-[var(--state-b)]">
              200 Hz – 1 kHz
            </div>
            <div className="text-xs font-semibold text-white mt-0.5">{nl.entrainment}</div>
            <div className="text-[10px] text-white/80 mt-0.5">
              {effectiveModHz > 0.05
                ? nl.cosineAm(currentNeural.depthPercent)
                : nl.bypassed}
            </div>
          </div>

          <div
            className={`rounded-xl p-2.5 border transition-all ${
              !bandLimitedAM && effectiveModHz > 0.05
                ? "glass-tile-active"
                : "bg-white/[0.03] border-white/10"
            }`}
          >
            <div className="ltr-tech text-[10px] text-white/50">&gt; 1 kHz</div>
            <div className="text-xs font-semibold text-white mt-0.5">{nl.airKeys}</div>
            <div className="text-[10px] text-white/55 mt-0.5">
              {salienceReduction ? nl.salienceSmooth : nl.unfiltered}
            </div>
          </div>
        </div>
      </div>

      {/* Neural Effect Depth + Parametric Rate A/B */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">{nl.neuralEffectLevel}</span>
            <span className="ltr-tech tabular-nums text-[var(--state-b)]">
              {effectiveModHz <= 0.05 ? "0%" : nl.depthLabel(currentNeural.depthPercent)}
            </span>
          </div>

          <div
            className={`grid grid-cols-3 gap-2 ${effectiveModHz <= 0.05 ? "opacity-45" : ""}`}
            role="radiogroup"
            aria-label={nl.neuralEffectLevel}
          >
            {NEURAL_LEVELS.map((lvl, idx) => {
              const active = neuralLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onNeuralLevelChange(lvl.id)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                    active ? "glass-tile-active text-white" : "glass-tile text-white/65"
                  }`}
                >
                  <div className="flex items-end gap-0.5 h-3">
                    {[0, 1, 2].map((b) => (
                      <span
                        key={b}
                        className="w-1 rounded-full transition-all"
                        style={{
                          height: `${45 + b * 27}%`,
                          backgroundColor:
                            b <= idx
                              ? active
                                ? "var(--state-b)"
                                : "rgba(255,255,255,0.45)"
                              : "rgba(255,255,255,0.12)",
                        }}
                      />
                    ))}
                  </div>
                  <span>{nl.levels[lvl.id].label}</span>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-white/60 leading-relaxed">
            {nl.levels[neuralLevel].note}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">{nl.rateTitle}</span>
            <span className="ltr-tech text-[10px] text-white/55">
              {activity.metricalRatioLabel}
            </span>
          </div>

          <div
            className="grid grid-cols-3 sm:grid-cols-6 gap-1.5"
            role="radiogroup"
            aria-label={nl.rateTitle}
          >
            {MOD_RATE_OVERRIDES.map((opt) => {
              const active = modRateOverride === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onModRateOverrideChange(opt.id)}
                  className={`py-2 px-1 text-[11px] font-semibold rounded-xl transition-all ${
                    opt.hz !== null && opt.hz > 0 ? "ltr-tech" : ""
                  } ${
                    active ? "glass-tile-active text-white" : "glass-tile text-white/65"
                  }`}
                >
                  {nl.rates[opt.id].label}
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-white/60 leading-relaxed">
            {nl.rates[modRateOverride].note} · {nl.rateSubnote}
          </p>
        </div>
      </div>

      {/* Stochastic Resonance Bed + Tone Warmth */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-white">
              <Activity className="w-3.5 h-3.5 text-[var(--state-b)]" aria-hidden="true" />
              {nl.stochasticTitle}
            </span>
            <span className="text-[10px] text-white/55">{nl.stochasticTag}</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label={nl.stochasticTitle}>
            {(["off", "pink", "white"] as StochasticNoiseType[]).map((id) => {
              const active = stochasticNoiseType === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onStochasticNoiseTypeChange(id)}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-semibold transition-all ${
                    active ? "glass-tile-active text-white" : "glass-tile text-white/65"
                  }`}
                >
                  {nl.stochasticTypes[id]}
                </button>
              );
            })}
          </div>

          <div className={stochasticNoiseType === "off" ? "opacity-40 pointer-events-none space-y-1" : "space-y-1"}>
            <div className="flex justify-between text-[10px] text-white/55">
              <span>{nl.snrLabel}</span>
              <span className="ltr-tech">{Math.round(stochasticNoiseLevel * 100)}%</span>
            </div>
            <Slider
              dir={dir}
              value={[Math.round(stochasticNoiseLevel * 100)]}
              min={5}
              max={100}
              step={1}
              aria-label={nl.snrLabel}
              onValueChange={(v) => onStochasticNoiseLevelChange((v[0] ?? 32) / 100)}
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 font-semibold text-white">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--state-b)]" aria-hidden="true" />
              {nl.warmthTitle}
            </span>
            <span className="text-white/75 flex items-center gap-1.5">
              <span>
                {warmth < 35
                  ? nl.warmthCrisp
                  : warmth < 70
                    ? nl.warmthWarm
                    : nl.warmthDark}
              </span>
              <span className="ltr-tech">· {warmth}%</span>
            </span>
          </div>
          <Slider
            dir={dir}
            value={[warmth]}
            min={0}
            max={100}
            step={1}
            aria-label={nl.warmthTitle}
            onValueChange={(val) => onWarmthChange(val[0] ?? warmth)}
          />
          <div className="flex justify-between text-[10px] text-white/50">
            <span>{nl.warmthLeft}</span>
            <span>{nl.warmthRight}</span>
          </div>
        </div>
      </div>

      {/* 6 Peer-Reviewed DSP Protocol Switches */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {[
          {
            id: "toggle-bandlimit",
            icon: <Filter className="w-4 h-4 text-[var(--state-b)]" />,
            title: nl.toggles.bandLimit.title,
            desc: nl.toggles.bandLimit.desc,
            checked: bandLimitedAM,
            onChange: onBandLimitedAMChange,
          },
          {
            id: "toggle-salience",
            icon: <AudioLines className="w-4 h-4 text-[var(--state-b)]" />,
            title: nl.toggles.salience.title,
            desc: nl.toggles.salience.desc,
            checked: salienceReduction,
            onChange: onSalienceReductionChange,
          },
          {
            id: "toggle-hrv",
            icon: <HeartPulse className="w-4 h-4 text-[var(--state-b)]" />,
            title: nl.toggles.hrv.title,
            desc: nl.toggles.hrv.desc,
            checked: hrvSwellEnabled,
            onChange: onHrvSwellChange,
          },
          {
            id: "toggle-slowwave",
            icon: <MoonStar className="w-4 h-4 text-[var(--state-b)]" />,
            title: nl.toggles.slowWave.title,
            desc: nl.toggles.slowWave.desc,
            checked: slowWavePulsesEnabled,
            onChange: onSlowWavePulsesChange,
          },
          {
            id: "toggle-spatial",
            icon: <Orbit className="w-4 h-4 text-[var(--state-b)]" />,
            title: nl.toggles.spatial.title,
            desc: nl.toggles.spatial.desc,
            checked: spatialEnabled,
            onChange: onSpatialChange,
          },
          {
            id: "toggle-binaural",
            icon: <Headphones className="w-4 h-4 text-[var(--state-b)]" />,
            title: nl.toggles.binaural.title,
            desc: nl.toggles.binaural.desc,
            checked: binauralEnabled,
            onChange: onBinauralChange,
          },
        ].map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-2.5 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <span className="mt-0.5 shrink-0">{item.icon}</span>
              <div className="min-w-0">
                <label
                  htmlFor={item.id}
                  className="block text-xs font-semibold text-white cursor-pointer"
                >
                  {item.title}
                </label>
                <p className="text-[10.5px] text-white/55 leading-snug mt-0.5">
                  {item.desc}
                </p>
              </div>
            </div>
            <Switch
              id={item.id}
              checked={item.checked}
              onCheckedChange={item.onChange}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
