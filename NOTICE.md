# Third-party parts and licences

| Part | Author | Licence |
| --- | --- | --- |
| `engine/` Stockfish 17.1 lite (WebAssembly) | The Stockfish developers; browser build by nmrugg/stockfish.js | GPL-3.0 (`engine/Copying.txt`). Source: https://github.com/official-stockfish/Stockfish and https://github.com/nmrugg/stockfish.js |
| Stockfish 10 (backup, `engine/stockfish-10.asm.js`) | The Stockfish developers; browser build by nmrugg/stockfish.js | GPL-3.0 (`engine/Copying.txt`) |
| chess.js 1.4.0 (`js/vendor/chess.js`) | Jeff Hlywa | BSD-2-Clause (`js/vendor/chess.js.LICENSE`) |
| PeerJS 1.5.4 (loaded from jsDelivr) | PeerJS contributors | MIT |
| Kokoro-82M voice model (loaded from Hugging Face when "Bots talk out loud" is on) | hexgrad | Apache-2.0. Some training audio is CC BY; credits on https://huggingface.co/hexgrad/Kokoro-82M |
| kokoro-js 1.2.1 with Transformers.js (loaded from jsDelivr) | hexgrad, Xenova / Hugging Face | Apache-2.0 |
| `pieces/cburnett` (Classic) | Colin M.L. Burnett | GPLv2+ |
| `pieces/merida` | Armando Hernandez Marroquin | GPLv2+ |
| `pieces/mpchess` (Bold) | Maxime Chupin | GPLv3+ |
| `pieces/chessnut` (Rounded) | Alexis Luengas | Apache 2.0 |
| `pieces/spatial` (Glass), `pieces/fantasy`, `pieces/celtic` | Maurizio Monge | MIT |
| `pieces/rhosgfx` (Toy) | RhosGFX | CC0 1.0 |
| `pieces/kiwen` (Kiwen, "kiwen-suwi") | neverRare. Changed for Kairos: black pieces made lighter grey with a dark outline, black knight eyes filled in | CC BY 4.0 |
| `pieces/shapes` | flugsio | CC BY-SA 4.0 |
| Inter font (Google Fonts) | Rasmus Andersson | SIL OFL 1.1 |

Piece files (apart from the change noted for Kiwen) were taken from the open-source Lichess project (lila, `public/piece/`), whose COPYING.md lists the authors and licences above.
Everything else (code, sounds, bots, lessons, situations) was made for Kairos.

## Opening names

`data/openings.json` is built from the Lichess chess-openings list (https://github.com/lichess-org/chess-openings), released under CC0 1.0 (public domain). Kairos only reformats it (move list to name and ECO code).
