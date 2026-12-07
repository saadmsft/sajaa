import React, { useState } from "react";
import { Bookmark, Clock, Keyboard, Play, Trash2, X } from "lucide-react";
import {
  type MentalState,
  type SavedPreset,
  type SessionRecord,
  getActivityById,
  getSoundscapeById,
} from "@/audio/catalog";
import type { TranslationDict } from "@/i18n/translations";

interface LibraryModalProps {
  open: boolean;
  initialTab: "presets" | "history" | "guide";
  onClose: () => void;
  presets: SavedPreset[];
  onSaveCurrentPreset: (name: string) => void;
  onLoadPreset: (preset: SavedPreset) => void;
  onDeletePreset: (id: string) => void;
  history: SessionRecord[];
  onClearHistory: () => void;
  t: TranslationDict;
}

function formatDurationShort(sec: number): string {
  const mins = Math.max(1, Math.round(sec / 60));
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${h}h ${rem}m` : `${h}h`;
}

export const LibraryModal: React.FC<LibraryModalProps> = ({
  open,
  initialTab,
  onClose,
  presets,
  onSaveCurrentPreset,
  onLoadPreset,
  onDeletePreset,
  history,
  onClearHistory,
  t,
}) => {
  const [tab, setTab] = useState<"presets" | "history" | "guide">(initialTab);
  const [presetName, setPresetName] = useState("");
  const m = t.modal;

  React.useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayRecords = history.filter((r) => r.completedAt >= todayStart.getTime());

  const totalsByState: Record<MentalState, number> = {
    focus: 0,
    relax: 0,
    sleep: 0,
    rahman: 0,
  };
  todayRecords.forEach((r) => {
    totalsByState[r.state] += r.durationSec;
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetName.trim();
    if (!trimmed) return;
    onSaveCurrentPreset(trimmed);
    setPresetName("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Sa'jaa library and research"
      onClick={onClose}
    >
      <div
        className="glass-panel rounded-3xl w-full max-w-2xl max-h-[84vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-1 p-1 rounded-full bg-white/[0.06] border border-white/10">
            <button
              type="button"
              onClick={() => setTab("presets")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full transition-all ${
                tab === "presets"
                  ? "bg-white text-slate-950 font-semibold"
                  : "text-white/65 hover:text-white"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              {m.presetsTab} ({presets.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("history")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full transition-all ${
                tab === "history"
                  ? "bg-white text-slate-950 font-semibold"
                  : "text-white/65 hover:text-white"
              }`}
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {m.statsTab}
            </button>
            <button
              type="button"
              onClick={() => setTab("guide")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full transition-all ${
                tab === "guide"
                  ? "bg-white text-slate-950 font-semibold"
                  : "text-white/65 hover:text-white"
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
              {m.researchTab}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-full bg-white/[0.06] text-white/70 hover:text-white hover:bg-white/15 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {tab === "presets" && (
            <>
              <form onSubmit={handleSave} className="flex gap-2">
                <input
                  type="text"
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  placeholder={m.presetPlaceholder}
                  maxLength={48}
                  className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-white/15 bg-white/[0.06] text-white placeholder:text-white/40"
                />
                <button
                  type="submit"
                  disabled={!presetName.trim()}
                  className="px-5 py-2.5 text-xs font-semibold rounded-xl state-btn-glow text-white disabled:opacity-40"
                >
                  {m.saveMix}
                </button>
              </form>

              {presets.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-dashed border-white/15 bg-white/[0.03]">
                  <p className="text-sm font-semibold text-white">
                    {m.noPresetsTitle}
                  </p>
                  <p className="text-xs text-white/55 mt-1">{m.noPresetsDesc}</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {presets.map((p) => {
                    const act = getActivityById(p.activityId);
                    const sc = getSoundscapeById(p.soundscape);
                    const actLabel = t.activities[act.id]?.name ?? act.name;
                    const scLabel = t.soundscapes[sc.id]?.shortName ?? sc.shortName;
                    const activeLayers = Object.entries(p.ambientLevels)
                      .filter(([, v]) => v > 0.01)
                      .map(([k]) => k);
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/[0.05] border border-white/10"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-white/55 mt-0.5 truncate">
                            {t.states[p.state].label} · {actLabel} · {scLabel} ·{" "}
                            {t.neuralLab.levels[p.neuralLevel].label}
                            {activeLayers.length > 0
                              ? ` · +${activeLayers.length}`
                              : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onLoadPreset(p);
                              onClose();
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl state-btn-glow text-white"
                          >
                            <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                            {m.load}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeletePreset(p.id)}
                            aria-label={`Delete preset ${p.name}`}
                            className="p-2 rounded-xl text-white/50 hover:text-rose-400 hover:bg-white/10 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === "history" && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(["focus", "relax", "sleep", "rahman"] as MentalState[]).map((st) => (
                  <div
                    key={st}
                    className="p-4 rounded-2xl border border-white/10 bg-white/[0.04]"
                  >
                    <span className="block text-[11px] text-white/55">
                      {m.todayLabel(t.states[st].label)}
                    </span>
                    <span className="block ltr-tech text-2xl font-bold tabular-nums text-white mt-1">
                      {Math.round(totalsByState[st] / 60)}m
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-semibold text-white">
                  {m.recentSessions(history.length)}
                </span>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="text-[11px] text-white/50 hover:text-rose-400 transition-colors"
                  >
                    {m.clearLog}
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-dashed border-white/15 bg-white/[0.03]">
                  <p className="text-sm font-semibold text-white">
                    {m.noSessionsTitle}
                  </p>
                  <p className="text-xs text-white/55 mt-1">{m.noSessionsDesc}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {history.slice(0, 20).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl border border-white/10 bg-white/[0.04] text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-white">
                          {item.activityName}
                        </span>
                        <span className="text-white/55">
                          {" "}
                          · {item.soundscapeName}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ltr-tech text-[11px] tabular-nums text-white/60">
                        <span className="text-[var(--state-b)] font-semibold">
                          {formatDurationShort(item.durationSec)}
                        </span>
                        <span>
                          {new Date(item.completedAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === "guide" && (
            <div className="space-y-4 text-xs leading-relaxed text-white/70">
              <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.04] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-white">
                    {m.researchHeading}
                  </h3>
                  <span className="font-mono-tech text-[10px] text-[var(--state-b)] shrink-0">
                    {m.studiesBadge}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {m.studies.map((study) => (
                    <div
                      key={study.title}
                      className="p-3 rounded-xl bg-white/[0.03] border border-white/10"
                    >
                      <div className="font-semibold text-white">{study.title}</div>
                      <div className="ltr-tech text-[10px] text-[var(--state-b)] mt-0.5">
                        {study.meta}
                      </div>
                      <p className="mt-1">{study.body}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-sm font-semibold text-white">
                  {m.shortcutsHeading}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {m.shortcuts.map(([key, label]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/[0.04]"
                    >
                      <span>{label}</span>
                      <kbd className="ltr-tech text-[11px] px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-white">
                        {key}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
