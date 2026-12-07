mod relax_timer;

use std::sync::{Arc, Mutex};
use std::time::Duration;

use relax_timer::{
    GuardPhase, PhaseTransitionEvent, RelaxActivityKind, RelaxGuardSnapshot, RelaxPresetId,
    RelaxTimerEngine,
};
use tauri::image::Image;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::{AppHandle, Emitter, Manager, State};
use tauri_plugin_notification::NotificationExt;

const TRAY_ID: &str = "sajaa-tray";

struct SharedRelaxState(Arc<Mutex<RelaxTimerEngine>>);

fn reveal_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn sync_tray_and_emit(app: &AppHandle, snapshot: &RelaxGuardSnapshot) {
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        let _ = tray.set_title(Some(&snapshot.menu_bar_title));
    }
    let _ = app.emit("sajaa://relax-tick", snapshot);
}

fn dispatch_transition(
    app: &AppHandle,
    event: &PhaseTransitionEvent,
    notify_enabled: bool,
    auto_open_on_break: bool,
) {
    if notify_enabled {
        let _ = app
            .notification()
            .builder()
            .title(&event.notification_title)
            .body(&event.notification_body)
            .show();
    }
    if auto_open_on_break && event.new_phase == GuardPhase::Relaxing {
        reveal_main_window(app);
    }
    let _ = app.emit("sajaa://relax-transition", event);
}

#[tauri::command]
fn get_relax_status(state: State<'_, SharedRelaxState>) -> RelaxGuardSnapshot {
    let guard = state.0.lock().expect("relax state lock poisoned");
    guard.snapshot()
}

#[tauri::command]
fn start_relax_preset(
    app: AppHandle,
    state: State<'_, SharedRelaxState>,
    preset: RelaxPresetId,
) -> RelaxGuardSnapshot {
    let snapshot = {
        let mut guard = state.0.lock().expect("relax state lock poisoned");
        guard.start_preset(preset);
        guard.snapshot()
    };
    sync_tray_and_emit(&app, &snapshot);
    snapshot
}

#[tauri::command]
fn start_relax_custom(
    app: AppHandle,
    state: State<'_, SharedRelaxState>,
    work_minutes: u32,
    relax_minutes: u32,
    activity: RelaxActivityKind,
) -> RelaxGuardSnapshot {
    let snapshot = {
        let mut guard = state.0.lock().expect("relax state lock poisoned");
        guard.start_custom(work_minutes, relax_minutes, activity);
        guard.snapshot()
    };
    sync_tray_and_emit(&app, &snapshot);
    snapshot
}

#[tauri::command]
fn trigger_relax_now(
    app: AppHandle,
    state: State<'_, SharedRelaxState>,
    minutes: u32,
    activity: RelaxActivityKind,
) -> RelaxGuardSnapshot {
    let (snapshot, transition, notify, auto_open) = {
        let mut guard = state.0.lock().expect("relax state lock poisoned");
        let ev = guard.trigger_relax_now(minutes, activity);
        (
            guard.snapshot(),
            ev,
            guard.notify_enabled,
            guard.auto_open_on_break,
        )
    };
    sync_tray_and_emit(&app, &snapshot);
    dispatch_transition(&app, &transition, notify, auto_open);
    snapshot
}

#[tauri::command]
fn toggle_relax_pause(
    app: AppHandle,
    state: State<'_, SharedRelaxState>,
) -> RelaxGuardSnapshot {
    let snapshot = {
        let mut guard = state.0.lock().expect("relax state lock poisoned");
        guard.toggle_pause();
        guard.snapshot()
    };
    sync_tray_and_emit(&app, &snapshot);
    snapshot
}

#[tauri::command]
fn snooze_relax_break(
    app: AppHandle,
    state: State<'_, SharedRelaxState>,
    extra_minutes: u32,
) -> RelaxGuardSnapshot {
    let snapshot = {
        let mut guard = state.0.lock().expect("relax state lock poisoned");
        guard.snooze_break(extra_minutes);
        guard.snapshot()
    };
    sync_tray_and_emit(&app, &snapshot);
    snapshot
}

#[tauri::command]
fn stop_relax_guard(
    app: AppHandle,
    state: State<'_, SharedRelaxState>,
) -> RelaxGuardSnapshot {
    let snapshot = {
        let mut guard = state.0.lock().expect("relax state lock poisoned");
        guard.stop();
        guard.snapshot()
    };
    sync_tray_and_emit(&app, &snapshot);
    snapshot
}

#[tauri::command]
fn set_relax_options(
    app: AppHandle,
    state: State<'_, SharedRelaxState>,
    locale: Option<String>,
    auto_open_on_break: Option<bool>,
    notify_enabled: Option<bool>,
) -> RelaxGuardSnapshot {
    let snapshot = {
        let mut guard = state.0.lock().expect("relax state lock poisoned");
        if let Some(loc) = locale {
            if matches!(loc.as_str(), "en" | "ar" | "ur") {
                guard.locale = loc;
            }
        }
        if let Some(auto_open) = auto_open_on_break {
            guard.auto_open_on_break = auto_open;
        }
        if let Some(notify) = notify_enabled {
            guard.notify_enabled = notify;
        }
        guard.snapshot()
    };
    sync_tray_and_emit(&app, &snapshot);
    snapshot
}

fn build_tray_menu(app: &AppHandle) -> tauri::Result<Menu<tauri::Wry>> {
    let show_item = MenuItem::with_id(app, "show", "Open Sa'jaa (سَجَى)", true, None::<&str>)?;
    let sep1 = PredefinedMenuItem::separator(app)?;

    let relax_5 = MenuItem::with_id(
        app,
        "relax-5",
        "Relax Now · 5m HRV Breath (0.1 Hz)",
        true,
        None::<&str>,
    )?;
    let relax_10 = MenuItem::with_id(
        app,
        "relax-10",
        "Relax Now · 10m Decompress (8 Hz)",
        true,
        None::<&str>,
    )?;
    let relax_15 = MenuItem::with_id(
        app,
        "relax-15",
        "Relax Now · 15m Meditate (6 Hz)",
        true,
        None::<&str>,
    )?;
    let surah_rahman = MenuItem::with_id(
        app,
        "surah-rahman",
        "Surah Ar-Rahman · Pure Recitation (15m)",
        true,
        None::<&str>,
    )?;
    let surah_rahman_relax = MenuItem::with_id(
        app,
        "surah-rahman-relax",
        "Surah Ar-Rahman · 4 Hz Waves + Dimmed (سورة الرحمن)",
        true,
        None::<&str>,
    )?;
    let sep2 = PredefinedMenuItem::separator(app)?;

    let guard_25 = MenuItem::with_id(
        app,
        "guard-25",
        "Relax Guard · 25m Work → 5m Break",
        true,
        None::<&str>,
    )?;
    let guard_45 = MenuItem::with_id(
        app,
        "guard-45",
        "Relax Guard · 45m Deep → 10m Break",
        true,
        None::<&str>,
    )?;
    let guard_60 = MenuItem::with_id(
        app,
        "guard-60",
        "Relax Guard · 60m Flow → 10m Meditate",
        true,
        None::<&str>,
    )?;
    let guard_20 = MenuItem::with_id(
        app,
        "guard-20",
        "Relax Guard · 20m Eye & Mind Rest",
        true,
        None::<&str>,
    )?;
    let sep3 = PredefinedMenuItem::separator(app)?;

    let pause_item = MenuItem::with_id(app, "toggle-pause", "Pause / Resume Timer", true, None::<&str>)?;
    let snooze_item = MenuItem::with_id(app, "snooze-5", "Snooze Break (+5m)", true, None::<&str>)?;
    let stop_item = MenuItem::with_id(app, "stop-guard", "Stop Relax Timer", true, None::<&str>)?;
    let sep4 = PredefinedMenuItem::separator(app)?;

    let quit_item = MenuItem::with_id(app, "quit", "Quit Sa'jaa", true, None::<&str>)?;

    Menu::with_items(
        app,
        &[
            &show_item,
            &sep1,
            &relax_5,
            &relax_10,
            &relax_15,
            &surah_rahman,
            &surah_rahman_relax,
            &sep2,
            &guard_25,
            &guard_45,
            &guard_60,
            &guard_20,
            &sep3,
            &pause_item,
            &snooze_item,
            &stop_item,
            &sep4,
            &quit_item,
        ],
    )
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let shared_engine = Arc::new(Mutex::new(RelaxTimerEngine::default()));

    let app = tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .manage(SharedRelaxState(Arc::clone(&shared_engine)))
        .invoke_handler(tauri::generate_handler![
            get_relax_status,
            start_relax_preset,
            start_relax_custom,
            trigger_relax_now,
            toggle_relax_pause,
            snooze_relax_break,
            stop_relax_guard,
            set_relax_options,
        ])
        .setup(move |app| {
            let menu = build_tray_menu(app.handle())?;
            let tray_icon = Image::from_bytes(include_bytes!("../icons/tray-icon.png"))?;

            let tray_state = Arc::clone(&shared_engine);
            TrayIconBuilder::with_id(TRAY_ID)
                .icon_templated(tray_icon)
                .title("سَجَى")
                .tooltip("Sa'jaa (سَجَى) — Neuro-Acoustic Relax Companion")
                .menu(&menu)
                .show_menu_on_left_click(true)
                .on_menu_event(move |app_handle, event| {
                    let id = event.id().as_ref();
                    match id {
                        "show" => reveal_main_window(app_handle),
                        "relax-5"
                        | "relax-10"
                        | "relax-15"
                        | "surah-rahman"
                        | "surah-rahman-relax" => {
                            let (mins, kind) = match id {
                                "relax-5" => (5, RelaxActivityKind::HrvResonance),
                                "relax-10" => (10, RelaxActivityKind::Decompress),
                                "surah-rahman" => (15, RelaxActivityKind::SurahRahman),
                                "surah-rahman-relax" => (15, RelaxActivityKind::SurahRahmanRelax),
                                _ => (15, RelaxActivityKind::Meditate),
                            };
                            let (snap, tr, notify, auto_open) = {
                                let mut g = tray_state.lock().expect("relax state lock poisoned");
                                let ev = g.trigger_relax_now(mins, kind);
                                (g.snapshot(), ev, g.notify_enabled, g.auto_open_on_break)
                            };
                            sync_tray_and_emit(app_handle, &snap);
                            dispatch_transition(app_handle, &tr, notify, auto_open);
                        }
                        "guard-25" | "guard-45" | "guard-60" | "guard-20" => {
                            let preset = match id {
                                "guard-25" => RelaxPresetId::Gentle25,
                                "guard-45" => RelaxPresetId::Deep45,
                                "guard-60" => RelaxPresetId::Flow60,
                                _ => RelaxPresetId::Micro20,
                            };
                            let snap = {
                                let mut g = tray_state.lock().expect("relax state lock poisoned");
                                g.start_preset(preset);
                                g.snapshot()
                            };
                            sync_tray_and_emit(app_handle, &snap);
                        }
                        "toggle-pause" => {
                            let snap = {
                                let mut g = tray_state.lock().expect("relax state lock poisoned");
                                g.toggle_pause();
                                g.snapshot()
                            };
                            sync_tray_and_emit(app_handle, &snap);
                        }
                        "snooze-5" => {
                            let snap = {
                                let mut g = tray_state.lock().expect("relax state lock poisoned");
                                g.snooze_break(5);
                                g.snapshot()
                            };
                            sync_tray_and_emit(app_handle, &snap);
                        }
                        "stop-guard" => {
                            let snap = {
                                let mut g = tray_state.lock().expect("relax state lock poisoned");
                                g.stop();
                                g.snapshot()
                            };
                            sync_tray_and_emit(app_handle, &snap);
                        }
                        "quit" => {
                            app_handle.exit(0);
                        }
                        _ => {}
                    }
                })
                .build(app)?;

            // Background 1-second Rust scheduler keeps menu bar countdown & break reminders alive even when hidden
            let ticker_handle = app.handle().clone();
            let ticker_state = Arc::clone(&shared_engine);
            std::thread::spawn(move || loop {
                std::thread::sleep(Duration::from_secs(1));
                let (maybe_snap, maybe_transition, notify, auto_open) = {
                    let mut g = ticker_state.lock().expect("relax state lock poisoned");
                    if !g.running || g.phase == GuardPhase::Idle {
                        (None, None, false, false)
                    } else {
                        let ev = g.tick();
                        (Some(g.snapshot()), ev, g.notify_enabled, g.auto_open_on_break)
                    }
                };

                if let Some(snap) = maybe_snap {
                    sync_tray_and_emit(&ticker_handle, &snap);
                }
                if let Some(ev) = maybe_transition {
                    dispatch_transition(&ticker_handle, &ev, notify, auto_open);
                }
            });

            Ok(())
        })
        .on_window_event(|window, event| {
            // On macOS, closing the window keeps Sa'jaa running silently in the menu bar
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .build(tauri::generate_context!())
        .expect("failed to build Sa'jaa macOS companion app");

    app.run(|app_handle, event| {
        #[cfg(target_os = "macos")]
        if let tauri::RunEvent::Reopen {
            has_visible_windows,
            ..
        } = event
        {
            if !has_visible_windows {
                reveal_main_window(app_handle);
            }
        }
        #[cfg(not(target_os = "macos"))]
        let _ = (app_handle, event);
    });
}
