import React, { useState } from "react";
import {
  Bird,
  CloudLightning,
  CloudRain,
  Droplets,
  Flame,
  Loader2,
  MoonStar,
  Mountain,
  RotateCcw,
  Sparkles,
  Trees,
  Waves,
  Wind,
} from "lucide-react";
import {
  AMBIENT_LAYERS,
  type AmbientLayerId,
  LANDSCAPE_SCENES,
  type LandscapeScene,
} from "@/audio/catalog";
import type { LayerLoadStatus } from "@/audio/engine";
import { Slider } from "@/components/ui/slider";
import type { TranslationDict } from "@/i18n/translations";

interface AmbientMixerPanelProps {
  levels: Record<AmbientLayerId, number>; // 0..1
  layerStatuses: Partial<Record<AmbientLayerId, LayerLoadStatus>>;
  dir: "ltr" | "rtl";
  t: TranslationDict;
  onLevelChange: (id: AmbientLayerId, value: number) => void;
  onApplyScene: (scene: LandscapeScene) => void;
  onResetAll: () => void;
}

const LAYER_VISUALS: Record<
  AmbientLayerId,
  { icon: React.ReactNode; gradient: string }
> = {
  "forest-rain": {
    icon: <Trees className="w-4 h-4" />,
    gradient: "from-emerald-500/25 via-teal-500/10 to-transparent",
  },
  "light-rain": {
    icon: <CloudRain className="w-4 h-4" />,
    gradient: "from-sky-500/25 via-indigo-500/10 to-transparent",
  },
  "ocean-waves": {
    icon: <Waves className="w-4 h-4" />,
    gradient: "from-cyan-500/25 via-blue-500/10 to-transparent",
  },
  "mountain-river": {
    icon: <Droplets className="w-4 h-4" />,
    gradient: "from-teal-400/25 via-sky-500/10 to-transparent",
  },
  "pine-wind": {
    icon: <Wind className="w-4 h-4" />,
    gradient: "from-emerald-400/20 via-cyan-500/10 to-transparent",
  },
  "dawn-birds": {
    icon: <Bird className="w-4 h-4" />,
    gradient: "from-amber-400/25 via-emerald-500/10 to-transparent",
  },
  "night-crickets": {
    icon: <MoonStar className="w-4 h-4" />,
    gradient: "from-violet-500/25 via-indigo-500/10 to-transparent",
  },
  campfire: {
    icon: <Flame className="w-4 h-4" />,
    gradient: "from-orange-500/30 via-rose-500/10 to-transparent",
  },
  thunder: {
    icon: <CloudLightning className="w-4 h-4" />,
    gradient: "from-indigo-500/30 via-purple-500/10 to-transparent",
  },
  "brown-noise": {
    icon: <Mountain className="w-4 h-4" />,
    gradient: "from-amber-600/25 via-stone-500/10 to-transparent",
  },
};

type CategoryFilter = "all" | "water" | "woodland" | "atmosphere";

export const AmbientMixerPanel: React.FC<AmbientMixerPanelProps> = ({
  levels,
  layerStatuses,
  dir,
  t,
  onLevelChange,
  onApplyScene,
  onResetAll,
}) => {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const ls = t.landscapes;

  const activeCount = Object.values(levels).filter((v) => v > 0.01).length;
  const visibleLayers =
    category === "all"
      ? AMBIENT_LAYERS
      : AMBIENT_LAYERS.filter((l) => l.category === category);

  return (
    <div className="space-y-4" aria-label={t.dockTabs.landscapes}>
      {/* Curated One-Tap Scenes */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-white/55 me-1">
            <Sparkles className="w-3.5 h-3.5 text-[var(--state-b)]" aria-hidden="true" />
            {ls.scenesLabel}
          </span>
          {LANDSCAPE_SCENES.map((scene) => {
            const isMatching =
              Object.entries(scene.layers).every(
                ([k, v]) =>
                  Math.abs((levels[k as AmbientLayerId] ?? 0) - (v ?? 0)) < 0.04
              ) && activeCount === Object.keys(scene.layers).length;
            const locScene = ls.scenes[scene.id] ?? scene;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => onApplyScene(scene)}
                title={locScene.subtitle}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  isMatching
                    ? "state-btn-glow text-white"
                    : "glass-tile text-white/75 hover:text-white"
                }`}
              >
                {locScene.name}
              </button>
            );
          })}
        </div>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/[0.06] border border-white/10 text-white/75 hover:text-white hover:border-white/25 transition-colors"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            {ls.clear(activeCount)}
          </button>
        )}
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex items-center p-1 rounded-full bg-white/[0.05] border border-white/10"
          role="tablist"
          aria-label={t.dockTabs.landscapes}
        >
          {(
            [
              ["all", ls.categories.all],
              ["water", ls.categories.water],
              ["woodland", ls.categories.woodland],
              ["atmosphere", ls.categories.atmosphere],
            ] as [CategoryFilter, string][]
          ).map(([id, label]) => {
            const active = category === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(id)}
                className={`px-3 py-1 text-[11px] font-medium rounded-full transition-all ${
                  active
                    ? "bg-white text-slate-950 font-semibold"
                    : "text-white/65 hover:text-white"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <span className="hidden sm:inline-block text-[10.5px] text-white/50">
          {ls.researchNote}
        </span>
      </div>

      {/* Visual Scenic Tile Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {visibleLayers.map((layer) => {
          const val = levels[layer.id] ?? 0;
          const pct = Math.round(val * 100);
          const isOn = pct > 0;
          const status = layerStatuses[layer.id];
          const vis = LAYER_VISUALS[layer.id];
          const locLayer = ls.layers[layer.id];

          return (
            <div
              key={layer.id}
              className={`relative overflow-hidden rounded-2xl p-3.5 transition-all ${
                isOn ? "glass-tile-active" : "glass-tile"
              }`}
            >
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${vis.gradient} ${
                  isOn ? "opacity-100" : "opacity-45"
                } transition-opacity`}
              />

              <div className="relative space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onLevelChange(layer.id, isOn ? 0 : 0.48)}
                    className="flex items-center gap-3 text-start min-w-0 group"
                  >
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                        isOn
                          ? "state-gradient-bg border-white/30 text-white shadow-[0_0_16px_var(--state-glow)]"
                          : "bg-white/[0.08] border-white/10 text-white/75 group-hover:text-white"
                      }`}
                    >
                      {status === "loading" ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        vis.icon
                      )}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-semibold text-white truncate">
                          {locLayer.name}
                        </span>
                        {isOn && status === "stock" && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/15 text-[var(--state-b)]">
                            {ls.badges.stock}
                          </span>
                        )}
                        {isOn && status === "loading" && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/10 text-white/70">
                            {ls.badges.loading}
                          </span>
                        )}
                        {isOn && status === "synth" && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/10 text-white/65">
                            {ls.badges.synth}
                          </span>
                        )}
                      </div>
                      <span className="block text-[11px] text-white/55 truncate mt-0.5">
                        {locLayer.description}
                      </span>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    {isOn && (
                      <div className="flex items-end gap-0.5 h-3" aria-hidden="true">
                        <span className="w-0.5 h-full rounded-full bg-[var(--state-b)] eq-bar-1" />
                        <span className="w-0.5 h-full rounded-full bg-[var(--state-b)] eq-bar-2" />
                        <span className="w-0.5 h-full rounded-full bg-[var(--state-b)] eq-bar-3" />
                      </div>
                    )}
                    <span className="ltr-tech text-[11px] tabular-nums text-white/75 w-8 text-end">
                      {pct}%
                    </span>
                  </div>
                </div>

                <Slider
                  dir={dir}
                  value={[pct]}
                  min={0}
                  max={100}
                  step={1}
                  aria-label={locLayer.name}
                  onValueChange={(v) => onLevelChange(layer.id, (v[0] ?? 0) / 100)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
