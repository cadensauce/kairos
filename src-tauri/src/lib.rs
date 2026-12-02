//! Kairos native app (Android, later Windows): a small Rust/Tauri shell around the live Kairos website,
//! so every website update reaches the app straight away.

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running Kairos");
}
