//! Kairos native app: a small Rust/Tauri shell around the live Kairos website,
//! so every website update reaches the app straight away.
//! On Windows the shell itself also updates: it checks GitHub Releases in the background,
//! downloads a newer installer quietly, and installs it silently when you close the app.

#[cfg(windows)]
mod updater {
    use std::{fs, io, path::PathBuf, sync::Mutex};

    const LATEST: &str = "https://api.github.com/repos/cadensauce/kairos/releases/latest";
    const ASSET: &str = "Kairos-Windows-Setup.exe";
    /// Installer waiting to run when the app closes.
    pub static READY: Mutex<Option<PathBuf>> = Mutex::new(None);

    /// Our build number is the patch part of the app version (major.minor.<build run>).
    pub fn check(current_build: u64) {
        std::thread::spawn(move || {
            if let Err(e) = try_update(current_build) {
                eprintln!("Kairos update check skipped: {e}");
            }
        });
    }

    fn try_update(current_build: u64) -> Result<(), Box<dyn std::error::Error>> {
        let agent = ureq::AgentBuilder::new().timeout(std::time::Duration::from_secs(120)).build();
        let rel: serde_json::Value = agent.get(LATEST).set("User-Agent", "Kairos-App").set("Accept", "application/vnd.github+json").call()?.into_json()?;
        // Releases are tagged build-N. Anything else (or not newer) means nothing to do.
        let tag = rel["tag_name"].as_str().unwrap_or("");
        let latest: u64 = match tag.strip_prefix("build-").and_then(|n| n.parse().ok()) { Some(n) => n, None => return Ok(()) };
        if latest <= current_build { return Ok(()); }
        let url = rel["assets"].as_array().into_iter().flatten()
            .find(|a| a["name"].as_str() == Some(ASSET))
            .and_then(|a| a["browser_download_url"].as_str())
            .ok_or("no Windows installer in the latest release")?;
        // Only ever download from GitHub itself.
        if !url.starts_with("https://github.com/cadensauce/kairos/releases/download/") { return Err("unexpected download address".into()); }
        let dir = std::env::temp_dir().join("KairosUpdate");
        fs::create_dir_all(&dir)?;
        let path = dir.join(format!("Kairos-Setup-{latest}.exe"));
        let part = dir.join(format!("Kairos-Setup-{latest}.part"));
        let mut file = fs::File::create(&part)?;
        let n = io::copy(&mut agent.get(url).set("User-Agent", "Kairos-App").call()?.into_reader(), &mut file)?;
        drop(file);
        if n < 1_000_000 { let _ = fs::remove_file(&part); return Err("download too small".into()); }
        fs::rename(&part, &path)?;
        *READY.lock().unwrap() = Some(path);
        Ok(())
    }

    /// Called as the app closes: run the downloaded installer silently (per-user install, no admin prompt).
    pub fn install_if_ready() {
        if let Some(path) = READY.lock().unwrap().take() {
            let _ = std::process::Command::new(path).arg("/S").spawn();
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|_app| {
            #[cfg(windows)]
            updater::check(_app.package_info().version.patch);
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while running Kairos")
        .run(|_app, _event| {
            #[cfg(windows)]
            if let tauri::RunEvent::Exit = _event {
                updater::install_if_ready();
            }
        });
}
