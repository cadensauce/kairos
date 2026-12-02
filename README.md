# Kairos · Chess practice

Free chess practice app: play bots (about 250 to full strength) and review every game move by move
(accuracy, best move arrows, inaccuracies, mistakes and blunders, an advantage graph). Same look as Scoreline.

- One static file: `index.html` (HTML + CSS + vanilla JS). No server, no accounts. Games are saved in localStorage (`kairos:` keys).
- The engine runs on the device in a Web Worker.

## Open-source parts
- Stockfish 10 (GPL-3.0), browser build from stockfish.js: https://github.com/nmrugg/stockfish.js. Source: https://github.com/official-stockfish/Stockfish
  It is currently loaded from jsDelivr (`stockfish@10.0.2/src/stockfish.asm.js`).
- chess.js 1.4.0 (BSD-2-Clause), https://github.com/jhlywa/chess.js, loaded from jsDelivr.
- Inter font (SIL OFL). The chess pieces are original drawings made for Kairos.

Not affiliated with chess.com, Lichess, FIDE or the Stockfish team.

## Next
- Copy the engine and chess.js into the repo so the app works offline, then add a service worker and a manifest.
- GitHub Pages, then Tauri Android/Windows shells (same setup as Scoreline).
