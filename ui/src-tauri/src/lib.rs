mod calls;
mod commands;
mod config;
mod files;
mod identity;
mod net;
mod peer;
mod state;

use state::AppState;
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Emitter, Manager, WindowEvent,
};
use tauri_plugin_autostart::MacosLauncher;
use tracing_subscriber::EnvFilter;

fn sync_autostart(app: &tauri::AppHandle, enabled: bool) {
    use tauri_plugin_autostart::ManagerExt;
    let launcher = app.autolaunch();
    let _ = if enabled {
        launcher.enable()
    } else {
        launcher.disable()
    };
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let _ = tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::from_default_env().add_directive("blip=info".parse().unwrap()))
        .try_init();

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            None,
        ))
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.show();
                let _ = w.set_focus();
            }
        }))
        .setup(|app| {
            let app_data = app
                .path()
                .app_data_dir()
                .unwrap_or_else(|_| std::path::PathBuf::from(".blip-data"));
            let state = AppState::boot(app_data);
            let launch_at_login = {
                let cfg = state.config.blocking_read();
                cfg.launch_at_login
            };
            sync_autostart(app.handle(), launch_at_login);

            let discovery = state.discovery.clone();
            let mesh = state.mesh.clone();
            let mut inbound = mesh.subscribe();
            let mut peers_rx = discovery.subscribe();
            let handle_mesh = app.handle().clone();
            let handle_peers = app.handle().clone();
            app.manage(state);

            let show_i = MenuItem::with_id(app, "show", "Show BLIP", true, None::<&str>)?;
            let quit_i = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_i, &quit_i])?;
            let _tray = TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .tooltip("BLIP")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(w) = app.get_webview_window("main") {
                            let _ = w.show();
                            let _ = w.set_focus();
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(w) = app.get_webview_window("main") {
                            let _ = w.show();
                            let _ = w.set_focus();
                        }
                    }
                })
                .build(app)?;

            let discovery_mdns = discovery.clone();
            tauri::async_runtime::spawn(async move {
                discovery.run().await;
            });
            tauri::async_runtime::spawn(async move {
                crate::net::mdns::run_mdns(discovery_mdns).await;
            });
            tauri::async_runtime::spawn(async move {
                mesh.run_listener().await;
            });
            tauri::async_runtime::spawn(async move {
                while let Ok(msg) = inbound.recv().await {
                    let _ = calls::route_inbound_call(&handle_mesh, &msg);
                    let _ = handle_mesh.emit("tcp-message", &msg);
                }
            });
            tauri::async_runtime::spawn(async move {
                while let Ok(peers) = peers_rx.recv().await {
                    let _ = handle_peers.emit("peers-updated", peers);
                }
            });
            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                if window.label() != "main" {
                    return;
                }
                let close_to_tray = window
                    .app_handle()
                    .try_state::<AppState>()
                    .and_then(|s| s.config.blocking_read().close_to_tray.then_some(true))
                    .unwrap_or(false);
                if close_to_tray {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_config,
            commands::save_config_cmd,
            commands::factory_reset_cmd,
            commands::get_peers,
            commands::get_app_metadata,
            commands::dial_peer,
            commands::ping_peer,
            commands::check_id_conflict,
            commands::send_tcp_message,
            commands::get_network_diagnostics,
            commands::window_minimize,
            commands::window_maximize,
            commands::window_close,
            commands::receive_file_begin,
            commands::receive_file_chunk,
            commands::receive_file_finish,
            commands::receive_file_abort,
            commands::read_outgoing_chunk,
            commands::new_id,
            calls::open_call_outgoing,
            calls::close_call_window,
            calls::report_call_window_ready,
            calls::is_voice_call_active,
            calls::initiate_call,
            calls::call_accept,
            calls::call_reject,
            calls::call_candidate,
            calls::call_hangup,
            calls::call_state,
            calls::call_renegotiate,
            calls::call_renegotiate_answer,
            calls::report_call_local_state,
            calls::report_missed_call,
            calls::call_window_toggle_fullscreen,
            calls::call_window_is_fullscreen,
        ])
        .run(tauri::generate_context!())
        .expect("error while running BLIP");
}
