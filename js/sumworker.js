// Works out a checked game's move-by-move details off the main page, so Kairos never freezes while it does.
// (Each game takes up to a second on a fast computer and several on a slow laptop.)
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/dist/esm/chess.js';
import { analyzeGame, sideAcc } from './coach.js?v=83';

onmessage = ({ data: { id, sans, start, ev, opp, book } }) => {
  try {
    const c = new Chess(start || undefined), fens = [c.fen()], moves = [], legal = [];
    for (const s of sans) { legal.push(c.moves().length); moves.push(c.move(s)); fens.push(c.fen()); }
    const det = analyzeGame(fens, moves, legal, ev, opp, 0, book);
    postMessage({ id, det: JSON.parse(JSON.stringify(det)), acc: sideAcc(det) });
  } catch (e) { postMessage({ id, err: String(e) }); }
};
