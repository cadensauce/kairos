# Kairos · Chess practice

Free chess practice app: play 16 bots (about 250 up to full-strength Stockfish), play friends online or on one device,
learn openings, drill skills, and review every game with a coach. Live at https://cadensauce.github.io/kairos/

- Static site, no build step: `index.html`, `css/app.css`, `js/*.js` (ES modules), `engine/` (Stockfish 17.1 lite), `pieces/` (9 sets).
- Two layouts: phones get bottom tabs and an edge-to-edge board; computers (1000 px+) get a side rail, a big board and side panels.
- Saved on the device (localStorage, `kairos:` keys). Optional accounts (username + password, Firebase project `kairos-ad520`)
  keep games, progress and settings in Firestore so they follow you between devices (`js/account.js`). Online play also uses Firebase.
- `js/board.js` board + animations, `js/engine.js` engine worker, `js/coach.js` grading and explanations, `js/learn.js` openings,
  situations and drills, `js/bots.js`, `js/sound.js` (Web Audio), `js/net.js` (online play), `js/main.js` screens.

Licences for all third-party parts: see [NOTICE.md](NOTICE.md). Not affiliated with chess.com, Lichess, FIDE or the Stockfish team.

## Apps
- Installable web app: `manifest.webmanifest`, `sw.js` (offline cache), `icon-192.png`, `icon-512.png`. Phones and tablets get a "Get the app" offer (never computers).
- Android app: Tauri shell in `src-tauri/` that loads the live site; built by `.github/workflows/apps.yml` ("Run workflow") and published as a GitHub Release (`Kairos-Android.apk`). `get.html` is the download page.
- Signing: add repo secrets `ANDROID_KEYSTORE` (base64 PKCS12) and `ANDROID_KEYSTORE_PASSWORD` so updates install over older versions.

## Next
- Windows app (.exe) with the same Tauri shell.
