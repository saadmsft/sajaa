import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Bookmark,
  Brain,
  Check,
  Clock,
  Disc3,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Shuffle,
  Sliders,
  Sparkles,
  Trees,
  Volume2,
  VolumeX,
  Wind,
} from "lucide-react";
import {
  type AmbientLayerId,
  DEFAULT_AMBIENT_LEVELS,
  type LandscapeScene,
  MENTAL_STATES,
  type MentalState,
  type ModRateOverride,
  type NeuralLevel,
  SOUNDSCAPES,
  type SavedPreset,
  type SessionRecord,
  type SoundscapeId,
  type StochasticNoiseType,
  type VisualizerMode,
  getActivitiesForState,
  getActivityById,
  getSoundscapeById,
  getTrackMetadata,
} from "@/audio/catalog";
import {
  CadenceAudioEngine,
  type EngineConfig,
  type LayerLoadStatus,
} from "@/audio/engine";
import { AudioVisualizer } from "@/components/cadence/AudioVisualizer";
import { NeuralControlsPanel } from "@/components/cadence/NeuralControlsPanel";
import { TimerPanel } from "@/components/cadence/TimerPanel";
import { AmbientMixerPanel } from "@/components/cadence/AmbientMixerPanel";
import { LibraryModal } from "@/components/cadence/LibraryModal";
import { RelaxCompanionPanel } from "@/components/cadence/RelaxCompanionPanel";
import { Slider } from "@/components/ui/slider";
import {
  LOCALES,
  type Locale,
  TRANSLATIONS,
  detectInitialLocale,
} from "@/i18n/translations";
import {
  type PhaseTransitionEvent,
  type RelaxActivityKind,
  type RelaxGuardSnapshot,
  type RelaxPresetId,
  getRelaxStatus,
  isTauriDesktop,
  setRelaxOptions,
  snoozeRelaxBreak,
  startRelaxPreset,
  startWindowDrag,
  stopRelaxGuard,
  subscribeRelaxEvents,
  toggleRelaxPause,
  toggleWindowMaximize,
  triggerRelaxNow,
} from "@/lib/tauriBridge";

const STORAGE_PRESETS_KEY = "sajaa_saved_presets_v1";
const STORAGE_HISTORY_KEY = "sajaa_session_history_v1";

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const STATE_ICONS: Record<MentalState, React.ReactNode> = {
  focus: <Brain className="w-4 h-4" aria-hidden="true" />,
  relax: <Wind className="w-4 h-4" aria-hidden="true" />,
  sleep: <Moon className="w-4 h-4" aria-hidden="true" />,
  rahman: <BookOpen className="w-4 h-4" aria-hidden="true" />,
};

const SOUNDSCAPE_ART: Record<
  SoundscapeId,
  { bg: string; accent: string; pattern: React.ReactNode }
> = {
  lofi: {
    bg: "from-indigo-500/35 via-fuchsia-500/20 to-slate-900/80",
    accent: "text-cyan-300",
    pattern: (
      <svg viewBox="0 0 120 70" className="w-full h-full opacity-55" fill="none">
        <circle cx="88" cy="34" r="24" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="88" cy="34" r="14" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx="88" cy="34" r="4" fill="currentColor" />
        <path d="M12 46 Q 28 24, 44 46 T 76 46" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  ambient: {
    bg: "from-cyan-500/35 via-blue-600/20 to-slate-900/80",
    accent: "text-sky-300",
    pattern: (
      <svg viewBox="0 0 120 70" className="w-full h-full opacity-55" fill="none">
        <ellipse cx="60" cy="36" rx="46" ry="18" stroke="currentColor" strokeWidth="1.2" />
        <ellipse cx="60" cy="36" rx="30" ry="11" stroke="currentColor" strokeWidth="1.2" />
        <ellipse cx="60" cy="36" rx="14" ry="5" fill="currentColor" fillOpacity="0.4" />
      </svg>
    ),
  },
  piano: {
    bg: "from-amber-400/30 via-rose-500/20 to-slate-900/80",
    accent: "text-amber-200",
    pattern: (
      <svg viewBox="0 0 120 70" className="w-full h-full opacity-55" fill="none">
        {[20, 34, 48, 62, 76, 90].map((x, idx) => (
          <rect
            key={x}
            x={x}
            y={18 + (idx % 3) * 6}
            width="8"
            height={36 - (idx % 3) * 6}
            rx="3"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        ))}
      </svg>
    ),
  },
  cinematic: {
    bg: "from-violet-500/35 via-cyan-500/20 to-slate-900/80",
    accent: "text-violet-300",
    pattern: (
      <svg viewBox="0 0 120 70" className="w-full h-full opacity-55" fill="none">
        <path d="M10 52 L32 22 L54 44 L78 16 L108 48" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="32" cy="22" r="3" fill="currentColor" />
        <circle cx="78" cy="16" r="3" fill="currentColor" />
      </svg>
    ),
  },
  organic: {
    bg: "from-emerald-500/35 via-teal-500/20 to-slate-900/80",
    accent: "text-emerald-300",
    pattern: (
      <svg viewBox="0 0 120 70" className="w-full h-full opacity-55" fill="none">
        <path d="M16 50 C 34 16, 56 16, 72 48 C 84 26, 98 22, 108 44" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="44" cy="28" r="12" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
      </svg>
    ),
  },
};

type StudioTab = "landscapes" | "soundscapes" | "neural" | "timer";

const DEFAULT_RELAX_GUARD: RelaxGuardSnapshot = {
  phase: "idle",
  running: false,
  preset: "deep45",
  workMinutes: 45,
  relaxMinutes: 10,
  remainingSecs: 45 * 60,
  totalPhaseSecs: 45 * 60,
  completedBreaks: 0,
  relaxActivity: "hrv-resonance",
  autoOpenOnBreak: true,
  notifyEnabled: true,
  locale: "en",
  menuBarTitle: "سَجَى",
};

const WEB_PRESET_MAP: Record<
  RelaxPresetId,
  { work: number; relax: number; act: RelaxActivityKind }
> = {
  gentle25: { work: 25, relax: 5, act: "hrv-resonance" },
  deep45: { work: 45, relax: 10, act: "decompress" },
  flow60: { work: 60, relax: 10, act: "meditate" },
  micro20: { work: 20, relax: 2, act: "recharge" },
  custom: { work: 30, relax: 5, act: "hrv-resonance" },
};

export default function App() {
  const isDesktop = useMemo(() => isTauriDesktop(), []);
  const [locale, setLocale] = useState<Locale>(() => detectInitialLocale());
  const [studioTab, setStudioTab] = useState<StudioTab>("landscapes");
  const [relaxGuard, setRelaxGuard] = useState<RelaxGuardSnapshot>(DEFAULT_RELAX_GUARD);

  const t = TRANSLATIONS[locale];
  const dir: "ltr" | "rtl" = locale === "en" ? "ltr" : "rtl";

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem("sajaa_locale_v1", locale);
    } catch {
      // ignore storage errors
    }
    if (isDesktop) {
      void setRelaxOptions({ locale });
    }
  }, [locale, dir, isDesktop]);

  const [mentalState, setMentalState] = useState<MentalState>("focus");
  const [activityId, setActivityId] = useState<string>("deep-work");
  const [soundscape, setSoundscape] = useState<SoundscapeId>("lofi");
  const [neuralLevel, setNeuralLevel] = useState<NeuralLevel>("medium");
  const [modRateOverride, setModRateOverride] = useState<ModRateOverride>("auto");
  const [bandLimitedAM, setBandLimitedAM] = useState<boolean>(true);
  const [salienceReduction, setSalienceReduction] = useState<boolean>(true);
  const [hrvSwellEnabled, setHrvSwellEnabled] = useState<boolean>(false);
  const [slowWavePulsesEnabled, setSlowWavePulsesEnabled] = useState<boolean>(false);
  const [stochasticNoiseType, setStochasticNoiseType] =
    useState<StochasticNoiseType>("off");
  const [stochasticNoiseLevel, setStochasticNoiseLevel] = useState<number>(0.32);
  const [binauralEnabled, setBinauralEnabled] = useState<boolean>(false);
  const [spatialEnabled, setSpatialEnabled] = useState<boolean>(true);
  const [recitationLevel, setRecitationLevel] = useState<number>(1.0);
  const [relaxWaveLevel, setRelaxWaveLevel] = useState<number>(0);
  const [rahmanWaveHz, setRahmanWaveHz] = useState<number>(4.0);
  const [warmth, setWarmth] = useState<number>(36);
  const [volume, setVolume] = useState<number>(0.72);
  const [muted, setMuted] = useState<boolean>(false);
  const [ambientLevels, setAmbientLevels] =
    useState<Record<AmbientLayerId, number>>(DEFAULT_AMBIENT_LEVELS);
  const [layerStatuses, setLayerStatuses] = useState<
    Partial<Record<AmbientLayerId, LayerLoadStatus>>
  >({ "brown-noise": "synth" });
  const [variationSeed, setVariationSeed] = useState<number>(0);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [recitationLoop, setRecitationLoop] = useState<boolean>(true);
  const [recitationPos, setRecitationPos] = useState<{ current: number; duration: number }>({
    current: 0,
    duration: 866,
  });
  const [sanctuaryCueIdx, setSanctuaryCueIdx] = useState<number>(0);
  const [visualizerMode, setVisualizerMode] = useState<VisualizerMode>("wave");
  const [zenMode, setZenMode] = useState<boolean>(false);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalTab, setModalTab] = useState<"presets" | "history" | "guide">("presets");
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const [durationMin, setDurationMin] = useState<number>(45);
  const [remainingSec, setRemainingSec] = useState<number>(45 * 60);
  const [elapsedInfiniteSec, setElapsedInfiniteSec] = useState<number>(0);
  const [fadeOutEnabled, setFadeOutEnabled] = useState<boolean>(true);
  const [pomodoroEnabled, setPomodoroEnabled] = useState<boolean>(false);
  const [pomodoroFocusMin, setPomodoroFocusMin] = useState<number>(25);
  const [pomodoroBreakMin, setPomodoroBreakMin] = useState<number>(5);
  const [pomodoroPhase, setPomodoroPhase] = useState<"focus" | "break">("focus");
  const [pomodoroCycle, setPomodoroCycle] = useState<number>(1);

  const [presets, setPresets] = useState<SavedPreset[]>(() =>
    loadJson<SavedPreset[]>(STORAGE_PRESETS_KEY, [])
  );
  const [history, setHistory] = useState<SessionRecord[]>(() =>
    loadJson<SessionRecord[]>(STORAGE_HISTORY_KEY, [])
  );

  const activity = useMemo(() => getActivityById(activityId), [activityId]);
  const stateActivities = useMemo(
    () => getActivitiesForState(mentalState),
    [mentalState]
  );
  const soundscapeProfile = useMemo(
    () => getSoundscapeById(soundscape),
    [soundscape]
  );

  const totalBlockSec = pomodoroEnabled
    ? (pomodoroPhase === "focus" ? pomodoroFocusMin : pomodoroBreakMin) * 60
    : durationMin * 60;

  // Compute live effective AM rate:
  // - Honors Woods et al. (2024) Exp. 4 rate overrides (Off / 8 / 16 / 32 Hz)
  // - Implements US Patent 10,653,857 progressive sleep descent (e.g. 4.0 -> 1.5 Hz)
  //   and Power Nap wake lift (final 90s -> 10 Hz Alpha)
  const effectiveModHz = useMemo(() => {
    if (mentalState === "rahman") {
      return activity.isFullRelaxation ? rahmanWaveHz : 0;
    }
    if (modRateOverride === "off") return 0;
    if (modRateOverride === "8") return 8;
    if (modRateOverride === "16") return 16;
    if (modRateOverride === "32") return 32;
    if (modRateOverride === "40") return 40;

    if (
      activity.isPowerNap &&
      !pomodoroEnabled &&
      totalBlockSec > 0 &&
      remainingSec <= 90 &&
      remainingSec > 0
    ) {
      const wakeRatio = 1 - remainingSec / 90;
      const baseEnd = activity.endModHz ?? activity.modHz;
      return Number((baseEnd + wakeRatio * (10.0 - baseEnd)).toFixed(2));
    }

    if (typeof activity.endModHz === "number" && activity.descentMinutes) {
      const elapsedSec =
        !pomodoroEnabled && durationMin === 0
          ? elapsedInfiniteSec
          : Math.max(0, totalBlockSec - remainingSec);
      const descentSec = activity.descentMinutes * 60;
      const progress = Math.min(1, Math.max(0, elapsedSec / descentSec));
      return Number(
        (activity.modHz + (activity.endModHz - activity.modHz) * progress).toFixed(2)
      );
    }

    return activity.modHz;
  }, [
    mentalState,
    rahmanWaveHz,
    modRateOverride,
    activity,
    pomodoroEnabled,
    durationMin,
    totalBlockSec,
    remainingSec,
    elapsedInfiniteSec,
  ]);

  const initialConfigRef = useRef<EngineConfig>({
    state: mentalState,
    activity,
    soundscape,
    neuralLevel,
    modRateOverride,
    effectiveModHz,
    bandLimitedAM,
    salienceReduction,
    hrvSwellEnabled,
    slowWavePulsesEnabled,
    stochasticNoiseType,
    stochasticNoiseLevel,
    binauralEnabled,
    spatialEnabled,
    recitationLevel,
    relaxWaveLevel,
    warmth,
    volume,
    muted,
    ambientLevels,
    variationSeed,
  });

  const engineRef = useRef<CadenceAudioEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new CadenceAudioEngine(
      initialConfigRef.current,
      (id, status) => {
        setLayerStatuses((prev) =>
          prev[id] === status ? prev : { ...prev, [id]: status }
        );
      }
    );
  }
  const engine = engineRef.current;

  const activeListenSecRef = useRef<number>(0);
  const lastTickRef = useRef<number>(Date.now());
  const savedFocusActivityRef = useRef<string>("deep-work");
  const savedFocusSoundscapeRef = useRef<SoundscapeId>("lofi");

  const showToast = useCallback((msg: string) => {
    setStatusBanner(msg);
  }, []);

  useEffect(() => {
    if (!statusBanner) return;
    const t = window.setTimeout(() => setStatusBanner(null), 3200);
    return () => window.clearTimeout(t);
  }, [statusBanner]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRESETS_KEY, JSON.stringify(presets));
    } catch {
      // ignore storage errors
    }
  }, [presets]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  useEffect(() => {
    return () => {
      engine.dispose();
    };
  }, [engine]);

  useEffect(() => {
    engine.updateConfig(
      {
        state: mentalState,
        activity,
        soundscape,
        neuralLevel,
        modRateOverride,
        effectiveModHz,
        bandLimitedAM,
        salienceReduction,
        hrvSwellEnabled,
        slowWavePulsesEnabled,
        stochasticNoiseType,
        stochasticNoiseLevel,
        binauralEnabled,
        spatialEnabled,
        recitationLevel,
        relaxWaveLevel,
        warmth,
        volume,
        muted,
        ambientLevels,
        variationSeed,
      },
      true
    );
  }, [
    engine,
    mentalState,
    activity,
    soundscape,
    neuralLevel,
    modRateOverride,
    effectiveModHz,
    bandLimitedAM,
    salienceReduction,
    hrvSwellEnabled,
    slowWavePulsesEnabled,
    stochasticNoiseType,
    stochasticNoiseLevel,
    binauralEnabled,
    spatialEnabled,
    recitationLevel,
    relaxWaveLevel,
    warmth,
    volume,
    muted,
    ambientLevels,
    variationSeed,
  ]);

  const trackMeta = useMemo(() => {
    const base = getTrackMetadata(mentalState, activity, variationSeed);
    const localizedNames = t.trackNames[mentalState];
    const seed = Math.abs(variationSeed);
    return {
      ...base,
      title: localizedNames[seed % localizedNames.length] ?? base.title,
    };
  }, [mentalState, activity, variationSeed, t]);

  const locActivity = t.activities[activity.id] ?? {
    name: activity.name,
    tagline: activity.tagline,
    description: activity.description,
    citation: activity.researchCitation,
  };
  const locSoundscape = t.soundscapes[soundscape] ?? soundscapeProfile;

  const flushSessionRecord = useCallback(
    (forcedDurationSec?: number) => {
      const dur = forcedDurationSec ?? activeListenSecRef.current;
      activeListenSecRef.current = 0;
      if (dur < 55) return;
      const rec: SessionRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        completedAt: Date.now(),
        state: mentalState,
        activityName: activity.name,
        soundscapeName: soundscapeProfile.shortName,
        durationSec: Math.round(dur),
      };
      setHistory((prev) => [rec, ...prev].slice(0, 60));
    },
    [mentalState, activity.name, soundscapeProfile.shortName]
  );

  const togglePlay = useCallback(async () => {
    if (isPlaying) {
      engine.pause();
      setIsPlaying(false);
      flushSessionRecord();
    } else {
      if (!pomodoroEnabled && durationMin > 0 && remainingSec <= 1) {
        setRemainingSec(durationMin * 60);
      }
      lastTickRef.current = Date.now();
      await engine.start();
      setIsPlaying(true);
    }
  }, [
    isPlaying,
    engine,
    flushSessionRecord,
    pomodoroEnabled,
    durationMin,
    remainingSec,
  ]);

  useEffect(() => {
    if (!isPlaying) return;
    lastTickRef.current = Date.now();

    const interval = window.setInterval(() => {
      const now = Date.now();
      const dt = Math.min(2, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;

      activeListenSecRef.current += dt;

      if (mentalState === "rahman") {
        const prog = engine.getRecitationProgress();
        setRecitationPos({ current: prog.currentTime, duration: prog.duration });
      }

      if (!pomodoroEnabled && durationMin === 0) {
        setElapsedInfiniteSec((prev) => prev + dt);
        return;
      }

      setRemainingSec((prev) => {
        const next = Math.max(0, prev - dt);

        if (!pomodoroEnabled && activity.isPowerNap && next <= 90 && next > 0) {
          const liftProgress = 1 - next / 90;
          const liftedWarmth = Math.round(
            activity.defaultWarmth - liftProgress * (activity.defaultWarmth - 28)
          );
          setWarmth(liftedWarmth);
        }

        if (
          fadeOutEnabled &&
          !pomodoroEnabled &&
          !activity.isPowerNap &&
          next <= 15 &&
          next > 0
        ) {
          engine.setFadeMultiplier(next / 15);
        }

        if (next <= 0) {
          if (pomodoroEnabled) {
            if (pomodoroPhase === "focus") {
              flushSessionRecord();
              engine.playTransitionChime("break");
              savedFocusActivityRef.current = activityId;
              savedFocusSoundscapeRef.current = soundscape;
              setPomodoroPhase("break");
              setMentalState("relax");
              setActivityId("recharge");
              setSoundscape("piano");
              setWarmth(45);
              showToast(t.toasts.pomodoroBreakStart(pomodoroCycle, pomodoroBreakMin));
              return pomodoroBreakMin * 60;
            } else {
              flushSessionRecord();
              engine.playTransitionChime("focus");
              const nextCycle = pomodoroCycle + 1;
              setPomodoroPhase("focus");
              setPomodoroCycle(nextCycle);
              setMentalState("focus");
              setActivityId(savedFocusActivityRef.current);
              setSoundscape(savedFocusSoundscapeRef.current);
              setWarmth(
                getActivityById(savedFocusActivityRef.current).defaultWarmth
              );
              showToast(t.toasts.pomodoroFocusStart(nextCycle));
              return pomodoroFocusMin * 60;
            }
          } else {
            flushSessionRecord();
            if (activity.isPowerNap) {
              engine.setFadeMultiplier(1);
              engine.playTransitionChime("wake");
              showToast(t.toasts.powerNapDone);
            } else if (mentalState === "sleep") {
              showToast(t.toasts.sleepDone);
            } else {
              engine.setFadeMultiplier(1);
              engine.playTransitionChime("break");
              showToast(t.toasts.sessionDone(locActivity.name));
            }
            engine.pause();
            setIsPlaying(false);
            return 0;
          }
        }
        return next;
      });
    }, 250);

    return () => window.clearInterval(interval);
  }, [
    isPlaying,
    pomodoroEnabled,
    pomodoroPhase,
    pomodoroCycle,
    pomodoroFocusMin,
    pomodoroBreakMin,
    durationMin,
    fadeOutEnabled,
    activity,
    activityId,
    soundscape,
    mentalState,
    engine,
    flushSessionRecord,
    showToast,
    t,
    locActivity.name,
  ]);

  useEffect(() => {
    if (!isPlaying) {
      document.title = t.docTitleIdle;
      return;
    }
    const clock =
      !pomodoroEnabled && durationMin === 0
        ? formatClock(elapsedInfiniteSec)
        : formatClock(remainingSec);
    document.title = `${clock} · ${locActivity.name} — ${t.brandName}`;
  }, [
    isPlaying,
    pomodoroEnabled,
    durationMin,
    remainingSec,
    elapsedInfiniteSec,
    locActivity.name,
    t.brandName,
    t.docTitleIdle,
  ]);

  // Rotate serene somatic relaxation cues gently every 12 seconds in Surah Rahman Full Relaxation
  useEffect(() => {
    if (mentalState !== "rahman" || (!activity.isFullRelaxation && !zenMode)) return;
    const id = window.setInterval(() => {
      setSanctuaryCueIdx((i) => (i + 1) % t.player.sanctuaryCues.length);
    }, 12000);
    return () => window.clearInterval(id);
  }, [mentalState, activity.isFullRelaxation, zenMode, t.player.sanctuaryCues.length]);

  const handleSelectMentalState = useCallback(
    (nextState: MentalState) => {
      if (nextState === mentalState) return;
      const stateActs = getActivitiesForState(nextState);
      const firstAct = stateActs[0];
      setMentalState(nextState);
      setActivityId(firstAct.id);
      setSoundscape(firstAct.recommendedSoundscape);
      setWarmth(firstAct.defaultWarmth);
      setModRateOverride("auto");
      setHrvSwellEnabled(Boolean(firstAct.recommendedHrvSwell));
      setSlowWavePulsesEnabled(Boolean(firstAct.recommendedSlowWavePulses));
      setStochasticNoiseType(firstAct.recommendedStochasticNoise ?? "off");
      if (firstAct.recommendedAmbient) {
        setAmbientLevels({
          ...DEFAULT_AMBIENT_LEVELS,
          ...firstAct.recommendedAmbient,
        });
      }
      if (firstAct.recommendedNeuralLevel) {
        setNeuralLevel(firstAct.recommendedNeuralLevel);
      }
      if (nextState === "rahman") {
        setStudioTab("landscapes");
        setVisualizerMode(firstAct.isFullRelaxation ? "breath" : "wave");
        if (firstAct.isFullRelaxation) {
          setFadeOutEnabled(true);
          setRecitationLevel(0.42);
          setRelaxWaveLevel(0.68);
          setRahmanWaveHz(4.0);
          setBinauralEnabled(true);
        } else {
          setRecitationLevel(1.0);
          setRelaxWaveLevel(0);
        }
      }
      if (nextState !== "focus" && pomodoroEnabled) {
        setPomodoroEnabled(false);
      }
      if (!pomodoroEnabled) {
        setDurationMin(firstAct.defaultDurationMin);
        setRemainingSec(firstAct.defaultDurationMin * 60);
        setElapsedInfiniteSec(0);
      }
      if (nextState === "sleep" && visualizerMode === "pulse") {
        setVisualizerMode("breath");
      }
    },
    [mentalState, pomodoroEnabled, visualizerMode]
  );

  const handleSelectActivity = useCallback(
    (nextActId: string) => {
      const act = getActivityById(nextActId);
      setActivityId(act.id);
      setMentalState(act.state);
      setSoundscape(act.recommendedSoundscape);
      setWarmth(act.defaultWarmth);
      setModRateOverride("auto");
      setHrvSwellEnabled(Boolean(act.recommendedHrvSwell));
      setSlowWavePulsesEnabled(Boolean(act.recommendedSlowWavePulses));
      setStochasticNoiseType(act.recommendedStochasticNoise ?? "off");
      if (act.recommendedAmbient) {
        setAmbientLevels({
          ...DEFAULT_AMBIENT_LEVELS,
          ...act.recommendedAmbient,
        });
      }
      if (act.isFullRelaxation) {
        setVisualizerMode("breath");
        setFadeOutEnabled(true);
        setRecitationLevel(0.42);
        setRelaxWaveLevel(0.68);
        setRahmanWaveHz(4.0);
        setBinauralEnabled(true);
      } else if (act.state === "rahman") {
        setRecitationLevel(1.0);
        setRelaxWaveLevel(0);
        if (visualizerMode === "breath") {
          setVisualizerMode("wave");
        }
      }
      if (act.recommendedNeuralLevel) {
        setNeuralLevel(act.recommendedNeuralLevel);
      }
      if (!pomodoroEnabled) {
        setDurationMin(act.defaultDurationMin);
        setRemainingSec(act.defaultDurationMin * 60);
        setElapsedInfiniteSec(0);
      }
    },
    [pomodoroEnabled, visualizerMode]
  );

  const applyRelaxTransition = useCallback(
    (ev: PhaseTransitionEvent) => {
      if (ev.newPhase === "relaxing") {
        const targetAct = getActivityById(ev.activityId);
        const isSurah = targetAct.state === "rahman";
        setPomodoroEnabled(false);
        setMentalState(isSurah ? "rahman" : "relax");
        setActivityId(targetAct.id);
        setSoundscape(targetAct.recommendedSoundscape);
        setWarmth(targetAct.defaultWarmth);
        setModRateOverride("auto");
        setHrvSwellEnabled(Boolean(targetAct.recommendedHrvSwell));
        setSlowWavePulsesEnabled(false);
        setStochasticNoiseType("off");
        if (targetAct.recommendedAmbient) {
          setAmbientLevels({
            ...DEFAULT_AMBIENT_LEVELS,
            ...targetAct.recommendedAmbient,
          });
        }
        setDurationMin(ev.durationMinutes);
        setRemainingSec(ev.durationMinutes * 60);
        if (isSurah) {
          setVisualizerMode(targetAct.isFullRelaxation ? "breath" : "wave");
          setStudioTab("landscapes");
          if (targetAct.isFullRelaxation) {
            setZenMode(true);
            setFadeOutEnabled(true);
            setRecitationLevel(0.42);
            setRelaxWaveLevel(0.68);
            setRahmanWaveHz(4.0);
            setBinauralEnabled(true);
          } else {
            setRecitationLevel(1.0);
            setRelaxWaveLevel(0);
          }
        } else if (ev.openBreathPacer) {
          setVisualizerMode("breath");
        }
        if (!isSurah) {
          engine.playTransitionChime("break");
        }
        void engine.start().then(() => setIsPlaying(true));
        showToast(ev.notificationTitle);
      } else if (ev.newPhase === "working") {
        const focusAct = getActivityById("deep-work");
        setMentalState("focus");
        setActivityId(focusAct.id);
        setSoundscape(focusAct.recommendedSoundscape);
        setWarmth(focusAct.defaultWarmth);
        setHrvSwellEnabled(false);
        setVisualizerMode("wave");
        setDurationMin(ev.durationMinutes);
        setRemainingSec(ev.durationMinutes * 60);
        engine.playTransitionChime("focus");
        showToast(ev.notificationTitle);
      }
    },
    [engine, showToast]
  );

  // Sync with Rust Tauri companion backend when running on macOS desktop
  useEffect(() => {
    if (!isDesktop) return;
    let unlisten: (() => void) | null = null;

    void getRelaxStatus().then((snap) => {
      if (snap) setRelaxGuard(snap);
    });
    void setRelaxOptions({ locale });
    void subscribeRelaxEvents(
      (snap) => setRelaxGuard(snap),
      (ev) => applyRelaxTransition(ev)
    ).then((fn) => {
      unlisten = fn;
    });

    return () => {
      unlisten?.();
    };
  }, [isDesktop, locale, applyRelaxTransition]);

  // Web-mode fallback ticker for Relax Break Guard (in macOS app, Rust handles ticking natively)
  useEffect(() => {
    if (isDesktop || !relaxGuard.running || relaxGuard.phase === "idle") return;
    const id = window.setInterval(() => {
      setRelaxGuard((prev) => {
        if (!prev.running || prev.phase === "idle") return prev;
        if (prev.remainingSecs > 1) {
          return { ...prev, remainingSecs: prev.remainingSecs - 1 };
        }
        const nextPhase = prev.phase === "working" ? "relaxing" : "working";
        const nextMins =
          nextPhase === "relaxing" ? prev.relaxMinutes : prev.workMinutes;
        const ev: PhaseTransitionEvent = {
          newPhase: nextPhase,
          activityId: nextPhase === "relaxing" ? prev.relaxActivity : "deep-work",
          durationMinutes: nextMins,
          openBreathPacer: nextPhase === "relaxing",
          notificationTitle:
            nextPhase === "relaxing"
              ? `${t.states.relax.label} — ${t.brandName}`
              : `${t.states.focus.label} — ${t.brandName}`,
          notificationBody: "",
        };
        window.setTimeout(() => applyRelaxTransition(ev), 0);
        return {
          ...prev,
          phase: nextPhase,
          totalPhaseSecs: nextMins * 60,
          remainingSecs: nextMins * 60,
          completedBreaks:
            nextPhase === "working" ? prev.completedBreaks + 1 : prev.completedBreaks,
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isDesktop, relaxGuard.running, relaxGuard.phase, applyRelaxTransition, t]);

  const handleGuardStartPreset = useCallback(
    (preset: RelaxPresetId) => {
      if (isDesktop) {
        void startRelaxPreset(preset).then((s) => s && setRelaxGuard(s));
      } else {
        const cfg = WEB_PRESET_MAP[preset];
        setRelaxGuard((prev) => ({
          ...prev,
          preset,
          phase: "working",
          running: true,
          workMinutes: cfg.work,
          relaxMinutes: cfg.relax,
          relaxActivity: cfg.act,
          totalPhaseSecs: cfg.work * 60,
          remainingSecs: cfg.work * 60,
        }));
      }
    },
    [isDesktop]
  );

  const handleGuardTriggerRelaxNow = useCallback(
    (minutes: number, act: RelaxActivityKind) => {
      if (isDesktop) {
        void triggerRelaxNow(minutes, act).then((s) => s && setRelaxGuard(s));
      } else {
        setRelaxGuard((prev) => ({
          ...prev,
          phase: "relaxing",
          running: true,
          relaxMinutes: minutes,
          relaxActivity: act,
          totalPhaseSecs: minutes * 60,
          remainingSecs: minutes * 60,
        }));
        applyRelaxTransition({
          newPhase: "relaxing",
          activityId:
            act === "surah-rahman-relax"
              ? "rahman-full-relax"
              : act === "surah-rahman"
                ? "rahman-pure"
                : act,
          durationMinutes: minutes,
          openBreathPacer: act !== "surah-rahman",
          notificationTitle:
            act === "surah-rahman-relax" || act === "surah-rahman"
              ? `${t.states.rahman.label} (${minutes}m)`
              : `${t.states.relax.label} (${minutes}m)`,
          notificationBody: "",
        });
      }
    },
    [isDesktop, applyRelaxTransition, t]
  );

  const handleGuardTogglePause = useCallback(() => {
    if (isDesktop) {
      void toggleRelaxPause().then((s) => s && setRelaxGuard(s));
    } else {
      setRelaxGuard((prev) =>
        prev.phase === "idle"
          ? {
              ...prev,
              phase: "working",
              running: true,
              totalPhaseSecs: prev.workMinutes * 60,
              remainingSecs: prev.workMinutes * 60,
            }
          : { ...prev, running: !prev.running }
      );
    }
  }, [isDesktop]);

  const handleGuardSnooze = useCallback(
    (extraMinutes: number) => {
      if (isDesktop) {
        void snoozeRelaxBreak(extraMinutes).then((s) => s && setRelaxGuard(s));
      } else {
        setRelaxGuard((prev) => ({
          ...prev,
          phase: "working",
          running: true,
          totalPhaseSecs: extraMinutes * 60,
          remainingSecs: extraMinutes * 60,
        }));
      }
    },
    [isDesktop]
  );

  const handleGuardStop = useCallback(() => {
    if (isDesktop) {
      void stopRelaxGuard().then((s) => s && setRelaxGuard(s));
    } else {
      setRelaxGuard((prev) => ({
        ...prev,
        phase: "idle",
        running: false,
        totalPhaseSecs: prev.workMinutes * 60,
        remainingSecs: prev.workMinutes * 60,
      }));
    }
  }, [isDesktop]);

  const handleGuardOptions = useCallback(
    (opts: { autoOpenOnBreak?: boolean; notifyEnabled?: boolean }) => {
      if (isDesktop) {
        void setRelaxOptions(opts).then((s) => s && setRelaxGuard(s));
      } else {
        setRelaxGuard((prev) => ({
          ...prev,
          autoOpenOnBreak: opts.autoOpenOnBreak ?? prev.autoOpenOnBreak,
          notifyEnabled: opts.notifyEnabled ?? prev.notifyEnabled,
        }));
      }
    },
    [isDesktop]
  );

  const handleSelectDuration = useCallback((minutes: number) => {
    setPomodoroEnabled(false);
    setDurationMin(minutes);
    setRemainingSec(minutes * 60);
    setElapsedInfiniteSec(0);
  }, []);

  const handlePomodoroToggle = useCallback(
    (enabled: boolean) => {
      setPomodoroEnabled(enabled);
      if (enabled) {
        setPomodoroPhase("focus");
        setPomodoroCycle(1);
        if (mentalState !== "focus") {
          setMentalState("focus");
          setActivityId("deep-work");
          setSoundscape("lofi");
          setWarmth(35);
        }
        setRemainingSec(pomodoroFocusMin * 60);
        showToast(t.toasts.pomodoroEnabled(pomodoroFocusMin, pomodoroBreakMin));
      } else {
        setRemainingSec(durationMin * 60);
      }
    },
    [mentalState, pomodoroFocusMin, pomodoroBreakMin, durationMin, showToast, t]
  );

  const handleResetTimer = useCallback(() => {
    if (pomodoroEnabled) {
      const mins =
        pomodoroPhase === "focus" ? pomodoroFocusMin : pomodoroBreakMin;
      setRemainingSec(mins * 60);
    } else if (durationMin === 0) {
      setElapsedInfiniteSec(0);
    } else {
      setRemainingSec(durationMin * 60);
    }
    engine.setFadeMultiplier(1);
  }, [
    pomodoroEnabled,
    pomodoroPhase,
    pomodoroFocusMin,
    pomodoroBreakMin,
    durationMin,
    engine,
  ]);

  const handleNewVariation = useCallback(() => {
    setVariationSeed((prev) => prev + 1);
    showToast(t.toasts.newVariation);
  }, [showToast, t]);

  const handleSavePreset = useCallback(
    (name: string) => {
      const preset: SavedPreset = {
        id: `${Date.now()}`,
        name,
        createdAt: Date.now(),
        state: mentalState,
        activityId,
        soundscape,
        neuralLevel,
        modRateOverride,
        bandLimitedAM,
        salienceReduction,
        hrvSwellEnabled,
        slowWavePulsesEnabled,
        stochasticNoiseType,
        stochasticNoiseLevel,
        binauralEnabled,
        spatialEnabled,
        warmth,
        durationMin,
        ambientLevels: { ...ambientLevels },
      };
      setPresets((prev) => [preset, ...prev]);
      showToast(t.toasts.savedPreset(name));
    },
    [
      mentalState,
      activityId,
      soundscape,
      neuralLevel,
      modRateOverride,
      bandLimitedAM,
      salienceReduction,
      hrvSwellEnabled,
      slowWavePulsesEnabled,
      stochasticNoiseType,
      stochasticNoiseLevel,
      binauralEnabled,
      spatialEnabled,
      warmth,
      durationMin,
      ambientLevels,
      showToast,
      t,
    ]
  );

  const handleLoadPreset = useCallback(
    (preset: SavedPreset) => {
      setPomodoroEnabled(false);
      setMentalState(preset.state);
      setActivityId(preset.activityId);
      setSoundscape(preset.soundscape);
      setNeuralLevel(preset.neuralLevel);
      setModRateOverride(preset.modRateOverride ?? "auto");
      setBandLimitedAM(preset.bandLimitedAM ?? true);
      setSalienceReduction(preset.salienceReduction ?? true);
      setHrvSwellEnabled(preset.hrvSwellEnabled ?? false);
      setSlowWavePulsesEnabled(preset.slowWavePulsesEnabled ?? false);
      setStochasticNoiseType(preset.stochasticNoiseType ?? "off");
      setStochasticNoiseLevel(preset.stochasticNoiseLevel ?? 0.32);
      setBinauralEnabled(preset.binauralEnabled);
      setSpatialEnabled(preset.spatialEnabled);
      setWarmth(preset.warmth);
      setDurationMin(preset.durationMin);
      setRemainingSec(preset.durationMin * 60);
      setElapsedInfiniteSec(0);
      setAmbientLevels({ ...DEFAULT_AMBIENT_LEVELS, ...preset.ambientLevels });
      showToast(t.toasts.loadedPreset(preset.name));
    },
    [showToast, t]
  );

  const handleApplyLandscapeScene = useCallback(
    (scene: LandscapeScene) => {
      setAmbientLevels({
        ...DEFAULT_AMBIENT_LEVELS,
        ...scene.layers,
      });
      const locSc = t.landscapes.scenes[scene.id] ?? scene;
      showToast(t.toasts.landscapeScene(locSc.name, locSc.subtitle));
    },
    [showToast, t]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        void togglePlay();
      } else if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        handleNewVariation();
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        setMuted((prev) => !prev);
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        setZenMode((prev) => !prev);
      } else if (e.key === "1") {
        handleSelectMentalState("focus");
      } else if (e.key === "2") {
        handleSelectMentalState("relax");
      } else if (e.key === "3") {
        handleSelectMentalState("sleep");
      } else if (e.key === "4") {
        handleSelectMentalState("rahman");
      } else if (e.key === "Escape") {
        if (modalOpen) setModalOpen(false);
        else if (zenMode) setZenMode(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePlay, handleNewVariation, handleSelectMentalState, modalOpen, zenMode]);

  const progressPct =
    totalBlockSec > 0
      ? Math.min(
          100,
          Math.max(0, ((totalBlockSec - remainingSec) / totalBlockSec) * 100)
        )
      : 0;

  const todayTotalMin = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const secs = history
      .filter((r) => r.completedAt >= start.getTime())
      .reduce((acc, r) => acc + r.durationSec, 0);
    return Math.round(secs / 60);
  }, [history]);

  const powerNapStage = useMemo(() => {
    if (!activity.isPowerNap || totalBlockSec <= 0) return null;
    if (remainingSec <= 90) return t.player.powerNapStages.wake;
    if (remainingSec > totalBlockSec * 0.8) return t.player.powerNapStages.descent;
    return t.player.powerNapStages.rest;
  }, [activity.isPowerNap, totalBlockSec, remainingSec, t]);

  const activeLandscapeCount = useMemo(
    () => Object.values(ambientLevels).filter((v) => v > 0.01).length,
    [ambientLevels]
  );

  return (
    <div
      dir={dir}
      data-locale={locale}
      data-state={mentalState}
      className="relative min-h-screen bg-[#050712] text-white flex flex-col overflow-x-hidden"
    >
      {/* Full-Bleed Living Cosmic Aurora Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute -top-40 -left-32 w-[680px] h-[680px] rounded-full blur-[130px] opacity-40 animate-aurora-a transition-colors duration-1000"
          style={{
            background:
              "radial-gradient(circle, var(--state-a) 0%, transparent 68%)",
          }}
        />
        <div
          className="absolute top-1/4 -right-40 w-[620px] h-[620px] rounded-full blur-[130px] opacity-35 animate-aurora-b transition-colors duration-1000"
          style={{
            background:
              "radial-gradient(circle, var(--state-b) 0%, transparent 68%)",
          }}
        />
        <div
          className="absolute -bottom-48 left-1/3 w-[560px] h-[560px] rounded-full blur-[140px] opacity-25 transition-colors duration-1000"
          style={{
            background:
              "radial-gradient(circle, var(--state-c) 0%, transparent 70%)",
          }}
        />
        {/* Subtle dark atmospheric vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 28%, transparent 15%, rgba(5, 7, 18, 0.72) 100%)",
          }}
        />
      </div>

      {/* Dedicated Full-Width macOS Titlebar Drag Strip (native Tauri drag + double-click zoom) */}
      {isDesktop && (
        <div
          data-tauri-drag-region=""
          onDoubleClick={() => void toggleWindowMaximize()}
          className="fixed top-0 inset-x-0 h-9 z-40 select-none cursor-grab active:cursor-grabbing flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="w-10 h-1 rounded-full bg-white/15 pointer-events-none" />
        </div>
      )}

      {/* Floating Glass Top Navigation (also draggable from any empty space on macOS) */}
      <header
        onMouseDown={(e) => {
          if (!isDesktop || e.button !== 0) return;
          const target = e.target as HTMLElement | null;
          if (target?.closest("button, a, input, [role='slider'], [role='switch']")) {
            return;
          }
          if (e.detail === 2) {
            void toggleWindowMaximize();
          } else {
            void startWindowDrag();
          }
        }}
        className={`relative z-30 w-full max-w-5xl mx-auto px-3 sm:px-6 pb-2 ${
          isDesktop ? "pt-10" : "pt-3 sm:pt-4"
        }`}
      >
        <div className="glass-panel rounded-2xl md:rounded-full px-3 sm:px-4 py-2 md:py-0 md:h-14 flex flex-wrap items-center justify-between gap-2">
          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-full state-gradient-bg flex items-center justify-center shadow-[0_0_18px_var(--state-glow)]">
              <div className="flex items-end gap-[2px] h-3.5" aria-hidden="true">
                <span
                  className={`w-[2.5px] rounded-full bg-white ${
                    isPlaying ? "h-full eq-bar-1" : "h-2"
                  }`}
                />
                <span
                  className={`w-[2.5px] rounded-full bg-white ${
                    isPlaying ? "h-full eq-bar-2" : "h-3.5"
                  }`}
                />
                <span
                  className={`w-[2.5px] rounded-full bg-white ${
                    isPlaying ? "h-full eq-bar-3" : "h-2.5"
                  }`}
                />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              {locale === "en" ? (
                <>
                  <span className="font-display text-sm sm:text-base font-bold tracking-tight text-white">
                    Sa&apos;jaa
                  </span>
                  <span
                    lang="ar"
                    dir="rtl"
                    className="font-arabic text-base sm:text-lg leading-none text-[var(--state-b)] opacity-90"
                  >
                    سَجَى
                  </span>
                </>
              ) : (
                <>
                  <span className="font-arabic text-xl sm:text-2xl font-bold leading-none text-white">
                    سَجَى
                  </span>
                  <span
                    dir="ltr"
                    className="hidden sm:inline font-display text-xs font-semibold text-[var(--state-b)] opacity-85"
                  >
                    Sa&apos;jaa
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Mental State Switcher Pill (Focus / Relax / Sleep / Surah Rahman) */}
          <nav
            aria-label="Mental state"
            className="inline-flex flex-wrap items-center justify-center p-1 rounded-2xl sm:rounded-full bg-white/[0.06] border border-white/10"
          >
            {MENTAL_STATES.map((st) => {
              const active = mentalState === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectMentalState(st.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? "state-btn-glow text-white"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  {STATE_ICONS[st.id]}
                  <span>{t.states[st.id].label}</span>
                </button>
              );
            })}
          </nav>

          {/* Language Switcher (EN | عربي | اردو) + Compact Glass Utilities */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div
              dir="ltr"
              role="group"
              aria-label="Language"
              className="inline-flex items-center p-0.5 rounded-full bg-white/[0.06] border border-white/10"
            >
              {LOCALES.map((loc) => {
                const active = locale === loc.code;
                return (
                  <button
                    key={loc.code}
                    type="button"
                    onClick={() => setLocale(loc.code)}
                    aria-pressed={active}
                    title={loc.nativeName}
                    className={`px-2 py-1 rounded-full text-[11px] font-semibold leading-none transition-all ${
                      active
                        ? "bg-white text-slate-950"
                        : "text-white/65 hover:text-white"
                    }`}
                  >
                    {loc.shortLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setModalTab("history");
                setModalOpen(true);
              }}
              title={t.header.todayTooltip}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-xs text-white/80 hover:bg-white/12 transition-colors"
            >
              <Clock className="w-3.5 h-3.5 text-[var(--state-b)]" aria-hidden="true" />
              <span className="ltr-tech tabular-nums">{todayTotalMin}m</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setModalTab("presets");
                setModalOpen(true);
              }}
              title={t.header.presets}
              className="inline-flex items-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-xs text-white/80 hover:bg-white/12 transition-colors"
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">{t.header.presets}</span>
              {presets.length > 0 && (
                <span className="ltr-tech text-[10px] px-1.5 rounded-full bg-white/15 text-white">
                  {presets.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setModalTab("guide");
                setModalOpen(true);
              }}
              title={t.header.researchTooltip}
              aria-label={t.header.researchTooltip}
              className="p-2 rounded-full bg-white/[0.06] border border-white/10 text-white/75 hover:text-white hover:bg-white/12 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setZenMode((prev) => !prev)}
              title={zenMode ? t.header.zenExit : t.header.zenEnter}
              aria-label={zenMode ? t.header.zenExit : t.header.zenEnter}
              className={`p-2 rounded-full border transition-all ${
                zenMode
                  ? "state-btn-glow border-transparent text-white"
                  : "bg-white/[0.06] border-white/10 text-white/75 hover:text-white hover:bg-white/12"
              }`}
            >
              {zenMode ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Transient Glass Toast */}
      {statusBanner && (
        <div className="fixed bottom-5 right-5 z-40">
          <div className="glass-panel rounded-full px-4 py-2.5 flex items-center gap-2 text-xs font-medium text-white border-[var(--state-b)]/40">
            <Check className="w-3.5 h-3.5 text-[var(--state-b)] shrink-0" aria-hidden="true" />
            <span>{statusBanner}</span>
          </div>
        </div>
      )}

      {/* Main Immersive Stage */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-3 pb-8 space-y-5">
        {/* Horizontal Activity Selector Pills */}
        {!zenMode && (
          <section aria-label="Activity profile">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {stateActivities.map((act) => {
                const active = act.id === activity.id;
                const aText = t.activities[act.id];
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => handleSelectActivity(act.id)}
                    aria-pressed={active}
                    className={`group inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs transition-all ${
                      active
                        ? "glass-tile-active text-white font-semibold"
                        : "glass-tile text-white/70 hover:text-white"
                    }`}
                  >
                    <span>{aText?.name ?? act.name}</span>
                    <span
                      className={`ltr-tech text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${
                        active
                          ? "bg-white/15 text-[var(--state-b)]"
                          : "bg-white/[0.07] text-white/50"
                      }`}
                    >
                      {act.isFullRelaxation
                        ? `${rahmanWaveHz}Hz`
                        : act.isRecitation
                          ? "14:26"
                          : `${act.modHz}Hz`}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* HERO CENTERPIECE STAGE: Living Audio Orb + Timer + Transport */}
        <section
          aria-label="Audio player"
          className={`glass-panel rounded-[28px] p-5 sm:p-7 relative overflow-hidden ${
            zenMode ? "max-w-2xl mx-auto my-6" : ""
          }`}
        >
          {/* Ambient inner top glow */}
          <div
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-[200px] rounded-full blur-[90px] opacity-30 transition-colors duration-700"
            style={{ background: "var(--state-a)" }}
            aria-hidden="true"
          />

          <div className="relative space-y-4">
            {/* Interactive Living Audio Orb Visualizer (with central Play/Pause) */}
            <AudioVisualizer
              engine={engine}
              isPlaying={isPlaying}
              mentalState={mentalState}
              activity={activity}
              effectiveModHz={effectiveModHz}
              bandLimitedAM={bandLimitedAM}
              neuralLevel={neuralLevel}
              mode={visualizerMode}
              progressPct={progressPct}
              zenMode={zenMode}
              locale={locale}
              t={t}
              onTogglePlay={() => void togglePlay()}
              onModeChange={setVisualizerMode}
            />

            {/* Centered Track Identity + Countdown Clock */}
            <div className="text-center space-y-2">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/10 text-[var(--state-b)] border border-white/10">
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  {locActivity.name}
                </span>

                {hrvSwellEnabled && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] bg-white/10 border border-white/15 text-white/90">
                    {t.player.hrvBadge}
                  </span>
                )}

                {slowWavePulsesEnabled && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] bg-white/10 border border-white/15 text-white/90">
                    {t.player.slowWaveBadge}
                  </span>
                )}

                {stochasticNoiseType !== "off" && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] bg-white/10 border border-white/15 text-white/90">
                    {stochasticNoiseType === "pink"
                      ? t.player.pinkSrBadge
                      : t.player.whiteSrBadge}
                  </span>
                )}

                {pomodoroEnabled && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] bg-white/10 border border-white/15 text-white">
                    {pomodoroPhase === "focus"
                      ? t.player.pomodoroFocus(pomodoroCycle)
                      : t.player.pomodoroBreak(pomodoroCycle)}
                  </span>
                )}

                {powerNapStage && isPlaying && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] bg-white/10 border border-white/15 text-white">
                    {powerNapStage}
                  </span>
                )}
              </div>

              <h1
                className={`${
                  mentalState === "rahman"
                    ? "font-arabic text-3xl sm:text-4xl leading-normal"
                    : "font-display text-2xl sm:text-3xl"
                } font-bold tracking-tight text-white`}
              >
                {trackMeta.title}
              </h1>

              {mentalState === "rahman" ? (
                <div className="space-y-2.5 max-w-md mx-auto">
                  <p
                    lang="ar"
                    dir="rtl"
                    className="font-arabic text-base sm:text-lg text-[var(--state-b)]/90"
                  >
                    {t.player.surahRefrain}
                  </p>
                  <p className="text-xs text-white/60">{t.player.surahSubtitle}</p>

                  {/* Gentle Somatic Relaxation Cue when in Full Relaxation / Sanctuary */}
                  {(activity.isFullRelaxation || zenMode) && (
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-[var(--state-b)]/30 text-xs text-white/90">
                      <Wind className="w-3.5 h-3.5 text-[var(--state-b)] shrink-0" aria-hidden="true" />
                      <span>
                        {
                          t.player.sanctuaryCues[
                            sanctuaryCueIdx % t.player.sanctuaryCues.length
                          ]
                        }
                      </span>
                    </div>
                  )}

                  {/* Relaxation Wave Band + Dimmed Surah Mix Panel (Full Relaxation Mode) */}
                  {activity.isFullRelaxation && (
                    <div className="mt-2 p-3.5 rounded-2xl bg-white/[0.05] border border-white/12 space-y-3 text-start">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-white">
                          {t.player.relaxWaveTitle}
                        </span>
                        <span className="ltr-tech text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-[var(--state-b)]">
                          {rahmanWaveHz.toFixed(1)} Hz AM + Binaural
                        </span>
                      </div>

                      {/* 2 Hz / 4 Hz / 6 Hz / 8 Hz Wave Pills */}
                      <div
                        className="grid grid-cols-4 gap-1.5"
                        role="radiogroup"
                        aria-label={t.player.waveLevelLabel}
                      >
                        {t.player.waveBands.map((band) => {
                          const active = rahmanWaveHz === band.hz;
                          return (
                            <button
                              key={band.hz}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setRahmanWaveHz(band.hz)}
                              className={`py-1.5 px-1.5 rounded-xl text-center transition-all ${
                                active
                                  ? "glass-tile-active text-white"
                                  : "glass-tile text-white/65 hover:text-white"
                              }`}
                            >
                              <div className="ltr-tech text-[11px] font-semibold">
                                {band.label}
                              </div>
                              <div className="text-[9.5px] opacity-75">
                                {band.tag}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Independent Dimmed Surah vs Relaxation Waves Balance */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-white/80 font-medium">
                              {t.player.surahLevelLabel}{" "}
                              {recitationLevel <= 0.65 && (
                                <span className="text-[10px] text-[var(--state-b)]">
                                  ({t.player.dimmedTag})
                                </span>
                              )}
                            </span>
                            <span className="ltr-tech text-white/65 tabular-nums">
                              {Math.round(recitationLevel * 100)}%
                            </span>
                          </div>
                          <Slider
                            dir={dir}
                            value={[Math.round(recitationLevel * 100)]}
                            min={10}
                            max={100}
                            step={1}
                            aria-label={t.player.surahLevelLabel}
                            onValueChange={(v) =>
                              setRecitationLevel((v[0] ?? 42) / 100)
                            }
                          />
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-white/80 font-medium">
                              {t.player.waveLevelLabel}
                            </span>
                            <span className="ltr-tech text-white/65 tabular-nums">
                              {Math.round(relaxWaveLevel * 100)}%
                            </span>
                          </div>
                          <Slider
                            dir={dir}
                            value={[Math.round(relaxWaveLevel * 100)]}
                            min={0}
                            max={100}
                            step={1}
                            aria-label={t.player.waveLevelLabel}
                            onValueChange={(v) =>
                              setRelaxWaveLevel((v[0] ?? 68) / 100)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Interactive Surah Recitation Scrubber */}
                  <div className="pt-1 space-y-1.5 px-2">
                    <Slider
                      dir="ltr"
                      value={[Math.floor(recitationPos.current)]}
                      min={0}
                      max={Math.max(1, Math.floor(recitationPos.duration))}
                      step={1}
                      aria-label="Surah Ar-Rahman playback position"
                      onValueChange={(v) => {
                        const nextSec = v[0] ?? 0;
                        engine.seekRecitation(nextSec);
                        setRecitationPos((p) => ({ ...p, current: nextSec }));
                      }}
                    />
                    <div className="flex justify-between ltr-tech text-[11px] text-white/55 tabular-nums">
                      <span>{formatClock(recitationPos.current)}</span>
                      <span>{formatClock(recitationPos.duration)}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-white/60 flex flex-wrap items-center justify-center gap-1.5">
                  <span>{locSoundscape.name}</span>
                  <span>·</span>
                  <span className="ltr-tech text-white/75">
                    {trackMeta.keyName} · {trackMeta.bpm} BPM · {t.player.variationShort} #{trackMeta.variationNumber}
                  </span>
                </p>
              )}

              {/* Big Luminous Countdown + Inline Quick Timer Chips */}
              <div className="pt-2 flex flex-col items-center gap-2">
                <div className="flex items-baseline gap-3">
                  <span
                    className="ltr-tech text-4xl sm:text-5xl font-semibold tabular-nums tracking-tight text-white"
                    aria-live="off"
                  >
                    {!pomodoroEnabled && durationMin === 0
                      ? formatClock(elapsedInfiniteSec)
                      : formatClock(remainingSec)}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetTimer}
                    title={t.player.resetTimer}
                    aria-label={t.player.resetTimer}
                    className="p-1.5 rounded-full bg-white/[0.07] border border-white/10 text-white/60 hover:text-white hover:bg-white/15 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {!zenMode && (
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {[15, 25, 30, 45, 60, 0].map((m) => {
                      const active = !pomodoroEnabled && durationMin === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => handleSelectDuration(m)}
                          className={`px-2.5 py-1 rounded-full ltr-tech text-[11px] tabular-nums transition-all ${
                            active
                              ? "bg-white text-slate-950 font-semibold"
                              : "bg-white/[0.06] text-white/65 hover:text-white hover:bg-white/12"
                          }`}
                        >
                          {m === 0 ? "∞" : `${m}m`}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => handlePomodoroToggle(!pomodoroEnabled)}
                      className={`px-2.5 py-1 rounded-full text-[11px] transition-all ${
                        pomodoroEnabled
                          ? "state-btn-glow text-white font-semibold"
                          : "bg-white/[0.06] text-white/65 hover:text-white hover:bg-white/12"
                      }`}
                    >
                      {t.player.pomodoro}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Sleek Floating Transport & Volume Dock */}
            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void togglePlay()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full state-btn-glow text-white font-semibold text-xs"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      {t.player.pause}
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      {t.player.startSession}
                    </>
                  )}
                </button>

                {mentalState === "rahman" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        if (!zenMode) {
                          handleSelectActivity("rahman-full-relax");
                          setVisualizerMode("breath");
                          setZenMode(true);
                          if (!isPlaying) {
                            void togglePlay();
                          }
                        } else {
                          setZenMode(false);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs font-semibold transition-all ${
                        zenMode
                          ? "state-btn-glow text-white"
                          : "glass-tile-active text-white"
                      }`}
                    >
                      <Wind className="w-3.5 h-3.5 text-[var(--state-b)]" aria-hidden="true" />
                      <span>
                        {zenMode ? t.player.fullRelaxExit : t.player.fullRelaxEnter}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const nextLoop = !recitationLoop;
                        setRecitationLoop(nextLoop);
                        engine.setRecitationLoop(nextLoop);
                      }}
                      aria-pressed={recitationLoop}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs font-medium transition-all ${
                        recitationLoop
                          ? "glass-tile-active text-white"
                          : "glass-tile text-white/75"
                      }`}
                    >
                      <Repeat className="w-3.5 h-3.5 text-[var(--state-b)]" aria-hidden="true" />
                      <span>{t.player.loopRecitation}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        engine.seekRecitation(0);
                        setRecitationPos((p) => ({ ...p, current: 0 }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full glass-tile text-xs font-medium text-white/85"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[var(--state-b)]" aria-hidden="true" />
                      <span>{t.player.restartRecitation}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleNewVariation}
                    title={t.player.newTrack}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full glass-tile text-xs font-medium text-white/85"
                  >
                    <Shuffle className="w-3.5 h-3.5 text-[var(--state-b)]" aria-hidden="true" />
                    <span>{t.player.newTrack}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setModalTab("presets");
                    setModalOpen(true);
                  }}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full glass-tile text-xs font-medium text-white/85"
                >
                  <Bookmark className="w-3.5 h-3.5 text-[var(--state-b)]" aria-hidden="true" />
                  {t.player.saveMix}
                </button>
              </div>

              {/* Master Volume */}
              <div className="flex items-center gap-2.5 flex-1 sm:flex-initial min-w-[165px]">
                <button
                  type="button"
                  onClick={() => setMuted((prev) => !prev)}
                  aria-label={muted ? "Unmute audio" : "Mute audio"}
                  title="Mute / Unmute (M)"
                  className="p-2 rounded-full bg-white/[0.06] border border-white/10 text-white/75 hover:text-white transition-colors"
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="w-4 h-4 text-[var(--state-b)]" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <Slider
                  dir={dir}
                  value={[muted ? 0 : Math.round(volume * 100)]}
                  min={0}
                  max={100}
                  step={1}
                  aria-label="Master volume"
                  className="w-28 sm:w-32"
                  onValueChange={(v) => {
                    const next = (v[0] ?? 70) / 100;
                    setVolume(next);
                    if (muted && next > 0) setMuted(false);
                  }}
                />
                <span className="ltr-tech text-[11px] tabular-nums text-white/65 w-8 text-end">
                  {muted ? "0%" : `${Math.round(volume * 100)}%`}
                </span>
              </div>
            </div>

            {/* Compact Research Citation Pill */}
            {!zenMode && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/55 pt-1">
                <span className="truncate">{locActivity.citation}</span>
                <button
                  type="button"
                  onClick={() => {
                    setModalTab("guide");
                    setModalOpen(true);
                  }}
                  className="text-[var(--state-b)] hover:underline shrink-0"
                >
                  {t.player.scienceLink}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* TABBED STUDIO DOCK: Stock Landscapes | Soundscapes | Neural Lab | Timer */}
        {!zenMode && (
          <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-5">
            {/* Sleek Studio Tab Bar */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4"
              role="tablist"
              aria-label="Studio controls"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  {
                    id: "landscapes" as StudioTab,
                    label: t.dockTabs.landscapes,
                    icon: <Trees className="w-3.5 h-3.5" />,
                    badge: activeLandscapeCount > 0 ? String(activeLandscapeCount) : "HD",
                  },
                  {
                    id: "soundscapes" as StudioTab,
                    label: t.dockTabs.soundscapes,
                    icon: <Disc3 className="w-3.5 h-3.5" />,
                  },
                  {
                    id: "neural" as StudioTab,
                    label: t.dockTabs.neural,
                    icon: <Sliders className="w-3.5 h-3.5" />,
                    badge:
                      effectiveModHz <= 0.05
                        ? "OFF"
                        : `${effectiveModHz.toFixed(0)}Hz`,
                  },
                  {
                    id: "timer" as StudioTab,
                    label: t.dockTabs.timer,
                    icon: <Clock className="w-3.5 h-3.5" />,
                    badge:
                      relaxGuard.phase !== "idle"
                        ? formatClock(relaxGuard.remainingSecs)
                        : undefined,
                  },
                ].map((tabItem) => {
                  const active = studioTab === tabItem.id;
                  return (
                    <button
                      key={tabItem.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStudioTab(tabItem.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                        active
                          ? "state-btn-glow text-white"
                          : "glass-tile text-white/70 hover:text-white"
                      }`}
                    >
                      {tabItem.icon}
                      <span>{tabItem.label}</span>
                      {tabItem.badge && (
                        <span
                          className={`ltr-tech text-[10px] px-1.5 py-0.5 rounded-full ${
                            active
                              ? "bg-black/25 text-white"
                              : "bg-white/10 text-[var(--state-b)]"
                          }`}
                        >
                          {tabItem.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab Panel Content */}
            {studioTab === "landscapes" && (
              <AmbientMixerPanel
                levels={ambientLevels}
                layerStatuses={layerStatuses}
                dir={dir}
                t={t}
                onLevelChange={(id, val) =>
                  setAmbientLevels((prev) => ({ ...prev, [id]: val }))
                }
                onApplyScene={handleApplyLandscapeScene}
                onResetAll={() => setAmbientLevels(DEFAULT_AMBIENT_LEVELS)}
              />
            )}

            {studioTab === "soundscapes" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {SOUNDSCAPES.map((sc) => {
                  const active = soundscape === sc.id;
                  const art = SOUNDSCAPE_ART[sc.id];
                  const locSc = t.soundscapes[sc.id];
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setSoundscape(sc.id)}
                      aria-pressed={active}
                      className={`group relative text-start overflow-hidden rounded-2xl p-4 transition-all ${
                        active ? "glass-tile-active" : "glass-tile"
                      }`}
                    >
                      <div
                        className={`relative h-20 rounded-xl mb-3 overflow-hidden bg-gradient-to-br ${art.bg} border border-white/10 flex items-center justify-center ${art.accent}`}
                      >
                        {art.pattern}
                        {active && isPlaying && (
                          <div
                            className="absolute top-2.5 end-2.5 flex items-end gap-0.5 h-3.5 px-2 py-1 rounded-full bg-black/45 backdrop-blur-sm"
                            aria-hidden="true"
                          >
                            <span className="w-0.5 h-full rounded-full bg-[var(--state-b)] eq-bar-1" />
                            <span className="w-0.5 h-full rounded-full bg-[var(--state-b)] eq-bar-2" />
                            <span className="w-0.5 h-full rounded-full bg-[var(--state-b)] eq-bar-3" />
                          </div>
                        )}
                        <span className="absolute bottom-2 start-2.5 text-[10px] px-2 py-0.5 rounded-full bg-black/45 text-white/85 backdrop-blur-sm">
                          {locSc.textureTag}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-white">
                          {locSc.name}
                        </span>
                        {active && (
                          <span className="w-2 h-2 rounded-full bg-[var(--state-b)] shadow-[0_0_8px_var(--state-b)]" />
                        )}
                      </div>
                      <p className="text-[11px] text-white/60 mt-1 leading-relaxed">
                        {locSc.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {studioTab === "neural" && (
              <NeuralControlsPanel
                activity={activity}
                effectiveModHz={effectiveModHz}
                neuralLevel={neuralLevel}
                onNeuralLevelChange={setNeuralLevel}
                modRateOverride={modRateOverride}
                onModRateOverrideChange={setModRateOverride}
                bandLimitedAM={bandLimitedAM}
                onBandLimitedAMChange={setBandLimitedAM}
                salienceReduction={salienceReduction}
                onSalienceReductionChange={setSalienceReduction}
                hrvSwellEnabled={hrvSwellEnabled}
                onHrvSwellChange={setHrvSwellEnabled}
                slowWavePulsesEnabled={slowWavePulsesEnabled}
                onSlowWavePulsesChange={setSlowWavePulsesEnabled}
                stochasticNoiseType={stochasticNoiseType}
                onStochasticNoiseTypeChange={setStochasticNoiseType}
                stochasticNoiseLevel={stochasticNoiseLevel}
                onStochasticNoiseLevelChange={setStochasticNoiseLevel}
                binauralEnabled={binauralEnabled}
                onBinauralChange={setBinauralEnabled}
                spatialEnabled={spatialEnabled}
                onSpatialChange={setSpatialEnabled}
                warmth={warmth}
                onWarmthChange={setWarmth}
                dir={dir}
                t={t}
              />
            )}

            {studioTab === "timer" && (
              <div className="space-y-4">
                <RelaxCompanionPanel
                  isDesktop={isDesktop}
                  snapshot={relaxGuard}
                  locale={locale}
                  onStartPreset={handleGuardStartPreset}
                  onTriggerRelaxNow={handleGuardTriggerRelaxNow}
                  onTogglePause={handleGuardTogglePause}
                  onSnooze={handleGuardSnooze}
                  onStop={handleGuardStop}
                  onToggleAutoOpen={(val) =>
                    handleGuardOptions({ autoOpenOnBreak: val })
                  }
                  onToggleNotify={(val) =>
                    handleGuardOptions({ notifyEnabled: val })
                  }
                />

                <TimerPanel
                  durationMin={durationMin}
                  onSelectDuration={handleSelectDuration}
                  pomodoroEnabled={pomodoroEnabled}
                  onPomodoroToggle={handlePomodoroToggle}
                  pomodoroFocusMin={pomodoroFocusMin}
                  pomodoroBreakMin={pomodoroBreakMin}
                  onPomodoroFocusMinChange={(m) => {
                    setPomodoroFocusMin(m);
                    if (pomodoroEnabled && pomodoroPhase === "focus") {
                      setRemainingSec(m * 60);
                    }
                  }}
                  onPomodoroBreakMinChange={(m) => {
                    setPomodoroBreakMin(m);
                    if (pomodoroEnabled && pomodoroPhase === "break") {
                      setRemainingSec(m * 60);
                    }
                  }}
                  fadeOutEnabled={fadeOutEnabled}
                  onFadeOutToggle={setFadeOutEnabled}
                  t={t}
                />
              </div>
            )}
          </section>
        )}
      </main>

      {/* Subtle Minimal Footer */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-5 pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/45">
        <span>{t.footer.left}</span>
        <span className="ltr-tech">{t.footer.right}</span>
      </footer>

      {/* Library / History / Research Modal */}
      <LibraryModal
        open={modalOpen}
        initialTab={modalTab}
        onClose={() => setModalOpen(false)}
        presets={presets}
        onSaveCurrentPreset={handleSavePreset}
        onLoadPreset={handleLoadPreset}
        onDeletePreset={(id) =>
          setPresets((prev) => prev.filter((p) => p.id !== id))
        }
        history={history}
        onClearHistory={() => setHistory([])}
        t={t}
      />
    </div>
  );
}
