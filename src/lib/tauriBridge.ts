export type GuardPhase = "idle" | "working" | "relaxing";

export type RelaxPresetId =
  | "gentle25"
  | "deep45"
  | "flow60"
  | "micro20"
  | "custom";

export type RelaxActivityKind =
  | "hrv-resonance"
  | "decompress"
  | "meditate"
  | "recharge"
  | "surah-rahman"
  | "surah-rahman-relax";

export interface RelaxGuardSnapshot {
  phase: GuardPhase;
  running: boolean;
  preset: RelaxPresetId;
  workMinutes: number;
  relaxMinutes: number;
  remainingSecs: number;
  totalPhaseSecs: number;
  completedBreaks: number;
  relaxActivity: RelaxActivityKind;
  autoOpenOnBreak: boolean;
  notifyEnabled: boolean;
  locale: string;
  menuBarTitle: string;
}

export interface PhaseTransitionEvent {
  newPhase: GuardPhase;
  activityId: string;
  durationMinutes: number;
  openBreathPacer: boolean;
  notificationTitle: string;
  notificationBody: string;
}

export function isTauriDesktop(): boolean {
  return (
    typeof window !== "undefined" &&
    ("__TAURI_INTERNALS__" in window || "__TAURI__" in window)
  );
}

async function tauriInvoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(cmd, args);
}

export async function getRelaxStatus(): Promise<RelaxGuardSnapshot | null> {
  if (!isTauriDesktop()) return null;
  return tauriInvoke<RelaxGuardSnapshot>("get_relax_status");
}

export async function startRelaxPreset(
  preset: RelaxPresetId
): Promise<RelaxGuardSnapshot | null> {
  if (!isTauriDesktop()) return null;
  return tauriInvoke<RelaxGuardSnapshot>("start_relax_preset", { preset });
}

export async function startRelaxCustom(
  workMinutes: number,
  relaxMinutes: number,
  activity: RelaxActivityKind
): Promise<RelaxGuardSnapshot | null> {
  if (!isTauriDesktop()) return null;
  return tauriInvoke<RelaxGuardSnapshot>("start_relax_custom", {
    workMinutes,
    relaxMinutes,
    activity,
  });
}

export async function triggerRelaxNow(
  minutes: number,
  activity: RelaxActivityKind
): Promise<RelaxGuardSnapshot | null> {
  if (!isTauriDesktop()) return null;
  return tauriInvoke<RelaxGuardSnapshot>("trigger_relax_now", {
    minutes,
    activity,
  });
}

export async function toggleRelaxPause(): Promise<RelaxGuardSnapshot | null> {
  if (!isTauriDesktop()) return null;
  return tauriInvoke<RelaxGuardSnapshot>("toggle_relax_pause");
}

export async function snoozeRelaxBreak(
  extraMinutes = 5
): Promise<RelaxGuardSnapshot | null> {
  if (!isTauriDesktop()) return null;
  return tauriInvoke<RelaxGuardSnapshot>("snooze_relax_break", {
    extraMinutes,
  });
}

export async function stopRelaxGuard(): Promise<RelaxGuardSnapshot | null> {
  if (!isTauriDesktop()) return null;
  return tauriInvoke<RelaxGuardSnapshot>("stop_relax_guard");
}

export async function setRelaxOptions(opts: {
  locale?: string;
  autoOpenOnBreak?: boolean;
  notifyEnabled?: boolean;
}): Promise<RelaxGuardSnapshot | null> {
  if (!isTauriDesktop()) return null;
  return tauriInvoke<RelaxGuardSnapshot>("set_relax_options", opts);
}

export async function startWindowDrag(): Promise<void> {
  if (!isTauriDesktop()) return;
  try {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow().startDragging();
  } catch {
    // ignore if unavailable
  }
}

export async function toggleWindowMaximize(): Promise<void> {
  if (!isTauriDesktop()) return;
  try {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow().toggleMaximize();
  } catch {
    // ignore if unavailable
  }
}

export async function subscribeRelaxEvents(
  onTick: (snap: RelaxGuardSnapshot) => void,
  onTransition: (ev: PhaseTransitionEvent) => void
): Promise<() => void> {
  if (!isTauriDesktop()) return () => {};
  const { listen } = await import("@tauri-apps/api/event");
  const unTick = await listen<RelaxGuardSnapshot>("sajaa://relax-tick", (e) => {
    onTick(e.payload);
  });
  const unTrans = await listen<PhaseTransitionEvent>(
    "sajaa://relax-transition",
    (e) => {
      onTransition(e.payload);
    }
  );
  return () => {
    unTick();
    unTrans();
  };
}
