import React, { useState } from "react";
import { Clock, Repeat, VolumeX } from "lucide-react";
import { DURATION_PRESETS } from "@/audio/catalog";
import { Switch } from "@/components/ui/switch";
import type { TranslationDict } from "@/i18n/translations";

interface TimerPanelProps {
  durationMin: number; // 0 = infinite
  onSelectDuration: (minutes: number) => void;
  pomodoroEnabled: boolean;
  onPomodoroToggle: (enabled: boolean) => void;
  pomodoroFocusMin: number;
  pomodoroBreakMin: number;
  onPomodoroFocusMinChange: (min: number) => void;
  onPomodoroBreakMinChange: (min: number) => void;
  fadeOutEnabled: boolean;
  onFadeOutToggle: (enabled: boolean) => void;
  t: TranslationDict;
}

export const TimerPanel: React.FC<TimerPanelProps> = ({
  durationMin,
  onSelectDuration,
  pomodoroEnabled,
  onPomodoroToggle,
  pomodoroFocusMin,
  pomodoroBreakMin,
  onPomodoroFocusMinChange,
  onPomodoroBreakMinChange,
  fadeOutEnabled,
  onFadeOutToggle,
  t,
}) => {
  const [customInput, setCustomInput] = useState("");
  const tm = t.timer;

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(customInput, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 180) {
      onSelectDuration(parsed);
      setCustomInput("");
    }
  };

  return (
    <div className="space-y-4" aria-label={tm.sessionLength}>
      {/* Duration Pills */}
      <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--state-b)]" aria-hidden="true" />
            <span className="text-xs font-semibold text-white">{tm.sessionLength}</span>
          </div>
          <span className="text-[11px] tabular-nums text-[var(--state-b)]">
            {pomodoroEnabled
              ? tm.pomodoroCycleSummary(pomodoroFocusMin, pomodoroBreakMin)
              : durationMin === 0
                ? tm.infiniteFlow
                : tm.minutesUnit(durationMin)}
          </span>
        </div>

        <div
          className={`grid grid-cols-4 sm:grid-cols-8 gap-2 ${
            pomodoroEnabled ? "opacity-45 pointer-events-none" : ""
          }`}
        >
          {DURATION_PRESETS.map((preset) => {
            const active = !pomodoroEnabled && durationMin === preset.minutes;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onSelectDuration(preset.minutes)}
                className={`py-2.5 px-2 text-xs ltr-tech font-semibold tabular-nums rounded-xl transition-all ${
                  active ? "state-btn-glow text-white" : "glass-tile text-white/75"
                }`}
              >
                {preset.label}
              </button>
            );
          })}

          <form onSubmit={handleCustomSubmit} className="col-span-1">
            <input
              type="number"
              min={1}
              max={180}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder={tm.customPlaceholder}
              aria-label={tm.customPlaceholder}
              className="w-full h-full py-2 px-2 text-xs tabular-nums rounded-xl border border-white/15 bg-white/[0.06] text-white placeholder:text-white/40 text-center"
            />
          </form>
        </div>
      </div>

      {/* Pomodoro Auto-Cycle & Gentle Fade-Out */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Repeat className="w-4 h-4 text-[var(--state-b)] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <label
                  htmlFor="toggle-pomodoro"
                  className="block text-xs font-semibold text-white cursor-pointer"
                >
                  {tm.pomodoroTitle}
                </label>
                <p className="text-[11px] text-white/55 leading-snug mt-0.5">
                  {tm.pomodoroDesc}
                </p>
              </div>
            </div>
            <Switch
              id="toggle-pomodoro"
              checked={pomodoroEnabled}
              onCheckedChange={onPomodoroToggle}
            />
          </div>

          {pomodoroEnabled && (
            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
              <div className="space-y-1.5">
                <span className="block text-[10px] text-white/55">
                  {tm.focusMinLabel}
                </span>
                <div className="flex items-center gap-1">
                  {[25, 45, 50].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => onPomodoroFocusMinChange(v)}
                      className={`flex-1 py-1.5 text-[11px] ltr-tech rounded-lg transition-all ${
                        pomodoroFocusMin === v
                          ? "glass-tile-active text-white font-semibold"
                          : "glass-tile text-white/60"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="block text-[10px] text-white/55">
                  {tm.breakMinLabel}
                </span>
                <div className="flex items-center gap-1">
                  {[5, 10, 15].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => onPomodoroBreakMinChange(v)}
                      className={`flex-1 py-1.5 text-[11px] ltr-tech rounded-lg transition-all ${
                        pomodoroBreakMin === v
                          ? "glass-tile-active text-white font-semibold"
                          : "glass-tile text-white/60"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <VolumeX className="w-4 h-4 text-[var(--state-b)] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <label
                htmlFor="toggle-fadeout"
                className="block text-xs font-semibold text-white cursor-pointer"
              >
                {tm.fadeOutTitle}
              </label>
              <p className="text-[11px] text-white/55 leading-snug mt-0.5">
                {tm.fadeOutDesc}
              </p>
            </div>
          </div>
          <Switch
            id="toggle-fadeout"
            checked={fadeOutEnabled}
            onCheckedChange={onFadeOutToggle}
          />
        </div>
      </div>
    </div>
  );
};
