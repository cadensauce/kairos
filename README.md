# Kairos · Chess practice

Free chess practice app: play bots (about 250 to full strength) or a friend, then review every game with a coach.
Same design language as Scoreline. Live at https://cadensauce.github.io/kairos/

- Static site, no build step: `index.html`, `css/app.css`, `js/*.js` (ES modules). No server, no accounts.
- Games are saved on the device (localStorage, `kairos:` keys).
- `js/board.js` board (smooth moves, drag/tap, right-click arrows), `js/engine.js` Stockfish worker,
  `js/coach.js` move grading + explanations + tips, `js/bots.js`, `js/sound.js` (Web Audio), `js/net.js` (online play), `js/main.js` screens.

## Open-source parts
- Stockfish 10 (GPL-3.0), browser build from stockfish.js: https://github.com/nmrugg/stockfish.js. Source: https://github.com/official-stockfish/Stockfish
- chess.js 1.4.0 (BSD-2-Clause), https://github.com/jhlywa/chess.js
- PeerJS 1.5.4 (MIT), https://github.com/peers/peerjs, for peer-to-peer online games
- Inter font (SIL OFL). Pieces, sounds and art are original, made for Kairos.
All three libraries are loaded from jsDelivr for now.

Not affiliated with chess.com, Lichess, FIDE or the Stockfish team.

## Next
- Copy the engine and libraries into the repo so it works offline, then add a service worker and a manifest.
- Tauri Android/Windows shells (same setup as Scoreline).
