# Kairos · Chess practice

Free chess practice app: play 16 bots (about 250 up to full-strength Stockfish), play friends online or on one device,
learn openings, drill skills, and review every game with a coach. Live at https://cadensauce.github.io/kairos/

- Static site, no build step: `index.html`, `css/app.css`, `js/*.js` (ES modules), `engine/` (Stockfish 17.1 lite), `pieces/` (9 sets).
- Two layouts: phones get bottom tabs and an edge-to-edge board; computers (1000 px+) get a side rail, a big board and side panels.
- Saved on the device only (localStorage, `kairos:` keys). No server, no accounts.
- `js/board.js` board + animations, `js/engine.js` engine worker, `js/coach.js` grading and explanations, `js/learn.js` openings,
  situations and drills, `js/bots.js`, `js/sound.js` (Web Audio), `js/net.js` (online play), `js/main.js` screens.

Licences for all third-party parts: see [NOTICE.md](NOTICE.md). Not affiliated with chess.com, Lichess, FIDE or the Stockfish team.

## Next
- Copy chess.js and PeerJS into the repo, add a service worker so it works offline.
- Tauri Android and Windows (.exe) apps, same setup as Scoreline.
