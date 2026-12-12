// Works out a checked game's move-by-move details off the main page, so Kairos never freezes while it does.
// (Each game takes up to a second on a fast computer and several on a slow laptop.)
import { Chess } from './vendor/chess.js?v=104';
import { analyzeGame, sideAcc } from './coach.js?v=104';

onmessage = ({ data: { id, sans, start, ev, opp, book, elo } }) => {
  try {
    const c = new Chess(start || undefined), fens = [c.fen()], moves = [], legal = [];
    for (const s of sans) { legal.push(c.moves().length); moves.push(c.move(s)); fens.push(c.fen()); }
    const det = analyzeGame(fens, moves, legal, ev, opp, 0, book, elo);
    postMessage({ id, det: JSON.parse(JSON.stringify(det)), acc: sideAcc(det) });
  } catch (e) { postMessage({ id, err: String(e) }); }
};
