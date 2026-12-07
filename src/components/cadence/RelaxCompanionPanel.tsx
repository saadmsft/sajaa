import React from "react";
import {
  Bell,
  Coffee,
  Download,
  Laptop,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Wind,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import type {
  RelaxActivityKind,
  RelaxGuardSnapshot,
  RelaxPresetId,
} from "@/lib/tauriBridge";
import type { Locale } from "@/i18n/translations";

interface RelaxCompanionPanelProps {
  isDesktop: boolean;
  snapshot: RelaxGuardSnapshot;
  locale: Locale;
  onStartPreset: (preset: RelaxPresetId) => void;
  onTriggerRelaxNow: (minutes: number, activity: RelaxActivityKind) => void;
  onTogglePause: () => void;
  onSnooze: (minutes: number) => void;
  onStop: () => void;
  onToggleAutoOpen: (val: boolean) => void;
  onToggleNotify: (val: boolean) => void;
}

function fmtClock(secs: number): string {
  const s = Math.max(0, Math.floor(secs));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

const COPY: Record<
  Locale,
  {
    title: string;
    desktopBadge: string;
    webBadge: string;
    subtitle: string;
    phaseIdle: string;
    phaseWorking: string;
    phaseRelaxing: string;
    breaksDone: (n: number) => string;
    quickRelaxTitle: string;
    autoGuardTitle: string;
    pause: string;
    resume: string;
    snooze5: string;
    stop: string;
    notifyLabel: string;
    notifyDesc: string;
    autoOpenLabel: string;
    autoOpenDesc: string;
    downloadMac: string;
    presets: { id: RelaxPresetId; label: string; detail: string }[];
    quickBreaks: { minutes: number; activity: RelaxActivityKind; label: string; tag: string }[];
  }
> = {
  en: {
    title: "Relax Break Guard",
    desktopBadge: "RUST MENU BAR ACTIVE",
    webBadge: "MACOS COMPANION READY",
    subtitle:
      "Background countdown reminds you to step back, breathe at 0.1 Hz HRV, and relax on schedule.",
    phaseIdle: "Standby",
    phaseWorking: "Next Relax Break In",
    phaseRelaxing: "Relax Break Active",
    breaksDone: (n) => `${n} breaks today`,
    quickRelaxTitle: "Relax Right Now (1-Tap)",
    autoGuardTitle: "Automatic Work → Relax Cadence",
    pause: "Pause",
    resume: "Resume",
    snooze5: "Snooze +5m",
    stop: "Stop",
    notifyLabel: "Native Break Notifications",
    notifyDesc: "Gentle macOS / browser alert when it's time to unwind.",
    autoOpenLabel: "Reveal Window on Break",
    autoOpenDesc: "Brings Sa'jaa forward with the Breath Pacer when a break starts.",
    downloadMac: "Get macOS Rust App (.dmg)",
    presets: [
      { id: "gentle25", label: "25m → 5m", detail: "HRV Breath" },
      { id: "deep45", label: "45m → 10m", detail: "Decompress" },
      { id: "flow60", label: "60m → 10m", detail: "Meditate" },
      { id: "micro20", label: "20m → 2m", detail: "Eye & Mind" },
    ],
    quickBreaks: [
      { minutes: 5, activity: "hrv-resonance", label: "5m HRV Reset", tag: "0.1 Hz" },
      { minutes: 10, activity: "decompress", label: "10m Decompress", tag: "8 Hz α" },
      { minutes: 15, activity: "meditate", label: "15m Meditate", tag: "6 Hz θ" },
      { minutes: 15, activity: "surah-rahman-relax", label: "Surah Rahman Relax", tag: "0.1 Hz" },
    ],
  },
  ar: {
    title: "مؤقت استراحات الاسترخاء",
    desktopBadge: "شريط القوائم (Rust) نشط",
    webBadge: "تطبيق ماك المرافق",
    subtitle:
      "عدّاد يعمل في الخلفية ليذكّرك بأخذ استراحة هادئة للتنفس العميق وتهدئة الأعصاب في وقتها.",
    phaseIdle: "في الانتظار",
    phaseWorking: "الاستراحة القادمة خلال",
    phaseRelaxing: "استراحة استرخاء جارية",
    breaksDone: (n) => `${n} استراحات اليوم`,
    quickRelaxTitle: "استرخِ الآن (بضغطة واحدة)",
    autoGuardTitle: "جدول العمل ← الاسترخاء التلقائي",
    pause: "إيقاف مؤقت",
    resume: "استئناف",
    snooze5: "تأجيل +5د",
    stop: "إيقاف",
    notifyLabel: "تنبيهات الاستراحة الأصلية",
    notifyDesc: "إشعار لطيف عند حلول وقت الاستراحة.",
    autoOpenLabel: "إظهار النافذة عند الاستراحة",
    autoOpenDesc: "يفتح سَجَى تلقائياً مع مرشد التنفس عند بدء الاستراحة.",
    downloadMac: "تحميل تطبيق ماك (.dmg)",
    presets: [
      { id: "gentle25", label: "25د ← 5د", detail: "توازن النبض" },
      { id: "deep45", label: "45د ← 10د", detail: "تصفية الذهن" },
      { id: "flow60", label: "60د ← 10د", detail: "تأمل" },
      { id: "micro20", label: "20د ← 2د", detail: "راحة العين" },
    ],
    quickBreaks: [
      { minutes: 5, activity: "hrv-resonance", label: "5د تنفس قلبي", tag: "0.1 Hz" },
      { minutes: 10, activity: "decompress", label: "10د تصفية ذهن", tag: "8 Hz" },
      { minutes: 15, activity: "meditate", label: "15د تأمل عميق", tag: "6 Hz" },
      { minutes: 15, activity: "surah-rahman-relax", label: "الرحمن · استرخاء كامل", tag: "0.1 Hz" },
    ],
  },
  ur: {
    title: "سکون اور آرام کا ٹائمر",
    desktopBadge: "میک مینیو بار (Rust) فعال",
    webBadge: "میک ساتھی ایپ دستیاب",
    subtitle:
      "پس منظر میں چلنے والا ٹائمر جو آپ کو وقت پر آرام، گہری سانس اور ذہنی سکون کی یاد دلاتا ہے۔",
    phaseIdle: "تیار",
    phaseWorking: "اگلا آرام کا وقفہ",
    phaseRelaxing: "سکون کا وقفہ جاری ہے",
    breaksDone: (n) => `آج کے ${n} وقفے`,
    quickRelaxTitle: "ابھی سکون لیں (ایک کلک)",
    autoGuardTitle: "خودکار کام ← آرام کا شیڈول",
    pause: "روکیں",
    resume: "جاری رکھیں",
    snooze5: "5 منٹ مؤخر",
    stop: "بند کریں",
    notifyLabel: "وقفے کے نوٹیفیکیشنز",
    notifyDesc: "آرام کا وقت ہونے پر نرم اطلاع۔",
    autoOpenLabel: "وقفے پر ونڈو سامنے لائیں",
    autoOpenDesc: "آرام شروع ہوتے ہی سانس کی مشق کے ساتھ سَجَى کھولے۔",
    downloadMac: "میک رسٹ ایپ (.dmg)",
    presets: [
      { id: "gentle25", label: "25م ← 5م", detail: "دل کی لہر" },
      { id: "deep45", label: "45م ← 10م", detail: "ذہنی راحت" },
      { id: "flow60", label: "60م ← 10م", detail: "مراقبہ" },
      { id: "micro20", label: "20م ← 2م", detail: "آنکھ کا آرام" },
    ],
    quickBreaks: [
      { minutes: 5, activity: "hrv-resonance", label: "5م گہری سانس", tag: "0.1 Hz" },
      { minutes: 10, activity: "decompress", label: "10م ذہنی راحت", tag: "8 Hz" },
      { minutes: 15, activity: "meditate", label: "15م مراقبہ", tag: "6 Hz" },
      { minutes: 15, activity: "surah-rahman-relax", label: "سورۃ الرحمٰن مکمل سکون", tag: "0.1 Hz" },
    ],
  },
};

export const RelaxCompanionPanel: React.FC<RelaxCompanionPanelProps> = ({
  isDesktop,
  snapshot,
  locale,
  onStartPreset,
  onTriggerRelaxNow,
  onTogglePause,
  onSnooze,
  onStop,
  onToggleAutoOpen,
  onToggleNotify,
}) => {
  const c = COPY[locale];
  const isActive = snapshot.phase !== "idle";

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.045] border border-white/15 space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl state-gradient-bg flex items-center justify-center text-white shadow-[0_0_16px_var(--state-glow)]">
            <Coffee className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xs sm:text-sm font-semibold text-white">{c.title}</h3>
              <span className="ltr-tech text-[9.5px] px-2 py-0.5 rounded-full bg-white/10 text-[var(--state-b)] border border-white/10">
                {isDesktop ? c.desktopBadge : c.webBadge}
              </span>
            </div>
            <p className="text-[11px] text-white/55 mt-0.5">{c.subtitle}</p>
          </div>
        </div>

        {!isDesktop && (
          <a
            href="https://github.com/saadmsft/sajaa/actions/workflows/build-macos.yml"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-tile text-[11px] font-semibold text-white/90 hover:text-white"
          >
            <Download className="w-3.5 h-3.5 text-[var(--state-b)]" aria-hidden="true" />
            <span>{c.downloadMac}</span>
          </a>
        )}
      </div>

      {/* Live Guard Status Banner */}
      <div
        className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3 transition-all ${
          snapshot.phase === "relaxing"
            ? "glass-tile-active"
            : "bg-white/[0.03] border-white/10"
        }`}
      >
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-[11px] text-white/65">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: isActive
                  ? snapshot.phase === "relaxing"
                    ? "#2dd4bf"
                    : "var(--state-b)"
                  : "rgba(255,255,255,0.35)",
              }}
            />
            <span>
              {snapshot.phase === "idle"
                ? c.phaseIdle
                : snapshot.phase === "working"
                  ? c.phaseWorking
                  : c.phaseRelaxing}
            </span>
            <span>·</span>
            <span>{c.breaksDone(snapshot.completedBreaks)}</span>
          </div>
          <div className="ltr-tech text-2xl sm:text-3xl font-semibold tabular-nums text-white">
            {fmtClock(snapshot.remainingSecs)}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePause}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full state-btn-glow text-xs font-semibold text-white"
          >
            {snapshot.running ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                {c.pause}
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                {c.resume}
              </>
            )}
          </button>

          {isActive && (
            <>
              <button
                type="button"
                onClick={() => onSnooze(5)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full glass-tile text-xs text-white/85"
              >
                <RotateCcw className="w-3 h-3 text-[var(--state-b)]" aria-hidden="true" />
                {c.snooze5}
              </button>
              <button
                type="button"
                onClick={onStop}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full glass-tile text-xs text-white/70 hover:text-white"
              >
                <Square className="w-3 h-3" aria-hidden="true" />
                {c.stop}
              </button>
            </>
          )}
        </div>
      </div>

      {/* 1-Tap Instant Relax Breaks */}
      <div className="space-y-2">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white/65">
          <Wind className="w-3.5 h-3.5 text-[var(--state-b)]" aria-hidden="true" />
          {c.quickRelaxTitle}
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {c.quickBreaks.map((brk) => (
            <button
              key={brk.activity}
              type="button"
              onClick={() => onTriggerRelaxNow(brk.minutes, brk.activity)}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl glass-tile text-xs font-semibold text-white hover:border-[var(--state-b)]/60"
            >
              <span>{brk.label}</span>
              <span className="ltr-tech text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-[var(--state-b)]">
                {brk.tag}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Automatic Work -> Relax Guard Presets */}
      <div className="space-y-2">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white/65">
          <Sparkles className="w-3.5 h-3.5 text-[var(--state-b)]" aria-hidden="true" />
          {c.autoGuardTitle}
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {c.presets.map((p) => {
            const selected = isActive && snapshot.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onStartPreset(p.id)}
                className={`p-2.5 rounded-xl text-start transition-all ${
                  selected ? "glass-tile-active" : "glass-tile"
                }`}
              >
                <div className="text-xs font-semibold text-white">{p.label}</div>
                <div className="text-[10.5px] text-white/55 mt-0.5">{p.detail}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Companion Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-start gap-2 min-w-0">
            <Bell className="w-4 h-4 text-[var(--state-b)] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <label
                htmlFor="toggle-guard-notify"
                className="block text-xs font-semibold text-white cursor-pointer"
              >
                {c.notifyLabel}
              </label>
              <p className="text-[10.5px] text-white/55">{c.notifyDesc}</p>
            </div>
          </div>
          <Switch
            id="toggle-guard-notify"
            checked={snapshot.notifyEnabled}
            onCheckedChange={onToggleNotify}
          />
        </div>

        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-start gap-2 min-w-0">
            <Laptop className="w-4 h-4 text-[var(--state-b)] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <label
                htmlFor="toggle-guard-autoopen"
                className="block text-xs font-semibold text-white cursor-pointer"
              >
                {c.autoOpenLabel}
              </label>
              <p className="text-[10.5px] text-white/55">{c.autoOpenDesc}</p>
            </div>
          </div>
          <Switch
            id="toggle-guard-autoopen"
            checked={snapshot.autoOpenOnBreak}
            onCheckedChange={onToggleAutoOpen}
          />
        </div>
      </div>
    </div>
  );
};
