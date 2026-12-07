use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GuardPhase {
    Idle,
    Working,
    Relaxing,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum RelaxPresetId {
    Gentle25,
    Deep45,
    Flow60,
    Micro20,
    Custom,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum RelaxActivityKind {
    HrvResonance,
    Decompress,
    Meditate,
    Recharge,
    SurahRahman,
    SurahRahmanRelax,
}

impl RelaxActivityKind {
    pub fn as_activity_id(self) -> &'static str {
        match self {
            RelaxActivityKind::HrvResonance => "hrv-resonance",
            RelaxActivityKind::Decompress => "decompress",
            RelaxActivityKind::Meditate => "meditate",
            RelaxActivityKind::Recharge => "recharge",
            RelaxActivityKind::SurahRahman => "rahman-pure",
            RelaxActivityKind::SurahRahmanRelax => "rahman-full-relax",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RelaxGuardSnapshot {
    pub phase: GuardPhase,
    pub running: bool,
    pub preset: RelaxPresetId,
    pub work_minutes: u32,
    pub relax_minutes: u32,
    pub remaining_secs: u64,
    pub total_phase_secs: u64,
    pub completed_breaks: u32,
    pub relax_activity: RelaxActivityKind,
    pub auto_open_on_break: bool,
    pub notify_enabled: bool,
    pub locale: String,
    pub menu_bar_title: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PhaseTransitionEvent {
    pub new_phase: GuardPhase,
    pub activity_id: String,
    pub duration_minutes: u32,
    pub open_breath_pacer: bool,
    pub notification_title: String,
    pub notification_body: String,
}

#[derive(Debug, Clone)]
pub struct RelaxTimerEngine {
    pub phase: GuardPhase,
    pub running: bool,
    pub preset: RelaxPresetId,
    pub work_minutes: u32,
    pub relax_minutes: u32,
    pub remaining_secs: u64,
    pub total_phase_secs: u64,
    pub completed_breaks: u32,
    pub relax_activity: RelaxActivityKind,
    pub auto_open_on_break: bool,
    pub notify_enabled: bool,
    pub locale: String,
}

impl Default for RelaxTimerEngine {
    fn default() -> Self {
        Self {
            phase: GuardPhase::Idle,
            running: false,
            preset: RelaxPresetId::Deep45,
            work_minutes: 45,
            relax_minutes: 10,
            remaining_secs: 45 * 60,
            total_phase_secs: 45 * 60,
            completed_breaks: 0,
            relax_activity: RelaxActivityKind::HrvResonance,
            auto_open_on_break: true,
            notify_enabled: true,
            locale: "en".to_string(),
        }
    }
}

pub fn format_mm_ss(total_secs: u64) -> String {
    let mins = total_secs / 60;
    let secs = total_secs % 60;
    format!("{:02}:{:02}", mins, secs)
}

impl RelaxTimerEngine {
    pub fn preset_config(preset: RelaxPresetId) -> (u32, u32, RelaxActivityKind) {
        match preset {
            RelaxPresetId::Gentle25 => (25, 5, RelaxActivityKind::HrvResonance),
            RelaxPresetId::Deep45 => (45, 10, RelaxActivityKind::Decompress),
            RelaxPresetId::Flow60 => (60, 10, RelaxActivityKind::Meditate),
            RelaxPresetId::Micro20 => (20, 2, RelaxActivityKind::Recharge),
            RelaxPresetId::Custom => (30, 5, RelaxActivityKind::HrvResonance),
        }
    }

    pub fn start_preset(&mut self, preset: RelaxPresetId) {
        let (work_min, relax_min, activity) = Self::preset_config(preset);
        self.preset = preset;
        self.work_minutes = work_min;
        self.relax_minutes = relax_min;
        self.relax_activity = activity;
        self.phase = GuardPhase::Working;
        self.total_phase_secs = u64::from(work_min) * 60;
        self.remaining_secs = self.total_phase_secs;
        self.running = true;
    }

    pub fn start_custom(
        &mut self,
        work_minutes: u32,
        relax_minutes: u32,
        activity: RelaxActivityKind,
    ) {
        let w = work_minutes.clamp(1, 180);
        let r = relax_minutes.clamp(1, 60);
        self.preset = RelaxPresetId::Custom;
        self.work_minutes = w;
        self.relax_minutes = r;
        self.relax_activity = activity;
        self.phase = GuardPhase::Working;
        self.total_phase_secs = u64::from(w) * 60;
        self.remaining_secs = self.total_phase_secs;
        self.running = true;
    }

    pub fn trigger_relax_now(
        &mut self,
        minutes: u32,
        activity: RelaxActivityKind,
    ) -> PhaseTransitionEvent {
        let r = minutes.clamp(1, 60);
        self.relax_minutes = r;
        self.relax_activity = activity;
        self.phase = GuardPhase::Relaxing;
        self.total_phase_secs = u64::from(r) * 60;
        self.remaining_secs = self.total_phase_secs;
        self.running = true;
        self.build_transition_event(GuardPhase::Relaxing, r)
    }

    pub fn toggle_pause(&mut self) {
        if self.phase == GuardPhase::Idle {
            self.start_preset(self.preset);
        } else {
            self.running = !self.running;
        }
    }

    pub fn snooze_break(&mut self, extra_minutes: u32) {
        let extra = u64::from(extra_minutes.clamp(1, 30)) * 60;
        self.phase = GuardPhase::Working;
        self.remaining_secs = extra;
        self.total_phase_secs = extra;
        self.running = true;
    }

    pub fn stop(&mut self) {
        self.phase = GuardPhase::Idle;
        self.running = false;
        self.total_phase_secs = u64::from(self.work_minutes) * 60;
        self.remaining_secs = self.total_phase_secs;
    }

    pub fn menu_bar_title(&self) -> String {
        match self.phase {
            GuardPhase::Idle => "سَجَى".to_string(),
            GuardPhase::Working => {
                let clock = format_mm_ss(self.remaining_secs);
                if self.running {
                    format!("سَجَى {}", clock)
                } else {
                    format!("⏸ {}", clock)
                }
            }
            GuardPhase::Relaxing => {
                let clock = format_mm_ss(self.remaining_secs);
                let label = if matches!(
                    self.relax_activity,
                    RelaxActivityKind::SurahRahman | RelaxActivityKind::SurahRahmanRelax
                ) {
                    match self.locale.as_str() {
                        "ar" | "ur" => "الرحمن",
                        _ => "Rahman",
                    }
                } else {
                    match self.locale.as_str() {
                        "ar" => "استرخاء",
                        "ur" => "سکون",
                        _ => "Relax",
                    }
                };
                if self.running {
                    format!("{} {}", label, clock)
                } else {
                    format!("⏸ {}", clock)
                }
            }
        }
    }

    pub fn snapshot(&self) -> RelaxGuardSnapshot {
        RelaxGuardSnapshot {
            phase: self.phase,
            running: self.running,
            preset: self.preset,
            work_minutes: self.work_minutes,
            relax_minutes: self.relax_minutes,
            remaining_secs: self.remaining_secs,
            total_phase_secs: self.total_phase_secs,
            completed_breaks: self.completed_breaks,
            relax_activity: self.relax_activity,
            auto_open_on_break: self.auto_open_on_break,
            notify_enabled: self.notify_enabled,
            locale: self.locale.clone(),
            menu_bar_title: self.menu_bar_title(),
        }
    }

    pub fn tick(&mut self) -> Option<PhaseTransitionEvent> {
        if !self.running || self.phase == GuardPhase::Idle {
            return None;
        }
        if self.remaining_secs > 1 {
            self.remaining_secs -= 1;
            return None;
        }

        // Phase completed -> transition cleanly
        match self.phase {
            GuardPhase::Working => {
                self.phase = GuardPhase::Relaxing;
                self.total_phase_secs = u64::from(self.relax_minutes) * 60;
                self.remaining_secs = self.total_phase_secs;
                Some(self.build_transition_event(GuardPhase::Relaxing, self.relax_minutes))
            }
            GuardPhase::Relaxing => {
                self.completed_breaks += 1;
                self.phase = GuardPhase::Working;
                self.total_phase_secs = u64::from(self.work_minutes) * 60;
                self.remaining_secs = self.total_phase_secs;
                Some(self.build_transition_event(GuardPhase::Working, self.work_minutes))
            }
            GuardPhase::Idle => None,
        }
    }

    fn build_transition_event(
        &self,
        new_phase: GuardPhase,
        duration_minutes: u32,
    ) -> PhaseTransitionEvent {
        let (title, body) = match (new_phase, self.locale.as_str()) {
            (GuardPhase::Relaxing, "ar") => (
                "وقت الاسترخاء — سَجَى".to_string(),
                format!(
                    "خذ استراحة هادئة لمدة {} دقائق للتنفس وتهدئة الأعصاب.",
                    duration_minutes
                ),
            ),
            (GuardPhase::Relaxing, "ur") => (
                "سکون کا وقت — سَجَى".to_string(),
                format!(
                    "آرام سے {} منٹ کا وقفہ لیں اور گہری سانس کے ساتھ ذہن کو تازہ کریں۔",
                    duration_minutes
                ),
            ),
            (GuardPhase::Relaxing, _) => (
                "Time to Relax — Sa'jaa (سَجَى)".to_string(),
                format!(
                    "Step back for a {}m calm breathing & alpha reset.",
                    duration_minutes
                ),
            ),
            (GuardPhase::Working, "ar") => (
                "انتهت الاستراحة — سَجَى".to_string(),
                format!(
                    "العودة للتركيز العميق ({} دقيقة) بنظام 16 Hz.",
                    duration_minutes
                ),
            ),
            (GuardPhase::Working, "ur") => (
                "وقفہ مکمل — سَجَى".to_string(),
                format!(
                    "اب {} منٹ کے گہرے کام (16 Hz) کے لیے تیار ہو جائیں۔",
                    duration_minutes
                ),
            ),
            _ => (
                "Break Complete — Sa'jaa (سَجَى)".to_string(),
                format!(
                    "Refreshed and ready for a {}m deep focus block.",
                    duration_minutes
                ),
            ),
        };

        let activity_id = match new_phase {
            GuardPhase::Relaxing => self.relax_activity.as_activity_id().to_string(),
            _ => "deep-work".to_string(),
        };

        PhaseTransitionEvent {
            new_phase,
            activity_id,
            duration_minutes,
            open_breath_pacer: new_phase == GuardPhase::Relaxing
                && self.relax_activity != RelaxActivityKind::SurahRahman,
            notification_title: title,
            notification_body: body,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn preset_starts_working_phase_with_expected_clock() {
        let mut engine = RelaxTimerEngine::default();
        engine.start_preset(RelaxPresetId::Gentle25);
        assert_eq!(engine.phase, GuardPhase::Working);
        assert!(engine.running);
        assert_eq!(engine.remaining_secs, 25 * 60);
        assert_eq!(engine.menu_bar_title(), "سَجَى 25:00");
    }

    #[test]
    fn tick_transitions_work_to_relax_and_back_with_break_count() {
        let mut engine = RelaxTimerEngine::default();
        engine.start_custom(1, 1, RelaxActivityKind::HrvResonance);
        engine.remaining_secs = 2;

        assert!(engine.tick().is_none());
        assert_eq!(engine.remaining_secs, 1);

        let ev = engine.tick().expect("should transition to Relaxing");
        assert_eq!(ev.new_phase, GuardPhase::Relaxing);
        assert_eq!(ev.activity_id, "hrv-resonance");
        assert!(ev.open_breath_pacer);
        assert_eq!(engine.phase, GuardPhase::Relaxing);
        assert_eq!(engine.remaining_secs, 60);

        engine.remaining_secs = 1;
        let back = engine.tick().expect("should transition back to Working");
        assert_eq!(back.new_phase, GuardPhase::Working);
        assert_eq!(back.activity_id, "deep-work");
        assert_eq!(engine.completed_breaks, 1);
    }

    #[test]
    fn snooze_extends_work_phase_and_localizes_arabic_and_urdu() {
        let mut engine = RelaxTimerEngine::default();
        engine.locale = "ar".to_string();
        let ev_ar = engine.trigger_relax_now(5, RelaxActivityKind::Meditate);
        assert!(ev_ar.notification_title.contains("الاسترخاء"));
        assert_eq!(engine.menu_bar_title(), "استرخاء 05:00");

        engine.locale = "ur".to_string();
        let ev_ur = engine.trigger_relax_now(10, RelaxActivityKind::Decompress);
        assert!(ev_ur.notification_title.contains("سکون"));
        assert_eq!(engine.menu_bar_title(), "سکون 10:00");

        engine.snooze_break(5);
        assert_eq!(engine.phase, GuardPhase::Working);
        assert_eq!(engine.remaining_secs, 300);
    }

    #[test]
    fn pause_and_stop_prevent_ticks() {
        let mut engine = RelaxTimerEngine::default();
        engine.start_preset(RelaxPresetId::Micro20);
        engine.toggle_pause();
        assert!(!engine.running);
        let before = engine.remaining_secs;
        assert!(engine.tick().is_none());
        assert_eq!(engine.remaining_secs, before);

        engine.stop();
        assert_eq!(engine.phase, GuardPhase::Idle);
        assert_eq!(engine.menu_bar_title(), "سَجَى");
    }

    #[test]
    fn surah_rahman_mode_routes_to_pure_recitation_and_menu_title() {
        let mut engine = RelaxTimerEngine::default();
        let ev = engine.trigger_relax_now(15, RelaxActivityKind::SurahRahman);
        assert_eq!(ev.activity_id, "rahman-pure");
        assert!(!ev.open_breath_pacer);
        assert_eq!(engine.menu_bar_title(), "Rahman 15:00");

        engine.locale = "ar".to_string();
        let ev_full = engine.trigger_relax_now(15, RelaxActivityKind::SurahRahmanRelax);
        assert_eq!(ev_full.activity_id, "rahman-full-relax");
        assert!(ev_full.open_breath_pacer);
        assert_eq!(engine.menu_bar_title(), "الرحمن 15:00");
    }
}
