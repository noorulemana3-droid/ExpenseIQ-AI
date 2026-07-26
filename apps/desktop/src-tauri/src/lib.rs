//! Tauri desktop shell for AI Expense Tracker.
//!
//! In development, `tauri.conf.json` points `devUrl` at the Next.js app
//! (`http://localhost:3000`). Login, CRUD, and Realtime all run in that web UI.

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            // Prefer navigating the main window to the running Next.js server.
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.eval(
                    "if (!location.href.includes('localhost:3000')) { window.location.replace('http://localhost:3000'); }",
                );
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Tauri application");
}
