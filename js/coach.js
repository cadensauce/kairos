// The coach: grades each move, explains it in plain words, and turns a whole game into tips.
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/dist/esm/chess.js';

export const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
export const LABEL = { best: 'Best', good: 'Good', inaccuracy: 'Inaccuracy', mistake: 'Mistake', blunder: 'Blunder', forced: 'Only move' };
export const SYM = { best: '★', good: '✓', inaccuracy: '?!', mistake: '?', blunder: '??', forced: '□' };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const winPct = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamp(cp, -1500, 1500))) - 1);
export function lossFor(evB, evA, mover) {
  let wb = winPct(evB.cp), wa = winPct(evA.cp);
  if (mover === 'b') { wb = 100 - wb; wa = 100 - wa; }
  return Math.max(0, wb - wa);
}
export const classify = (loss, uci, best, legal) =>
  legal === 1 ? 'forced' : uci === best ? 'best' : loss >= 15 ? 'blunder' : loss >= 10 ? 'mistake' : loss >= 5 ? 'inaccuracy' : 'good';
export const accOf = (loss, cls) => cls === 'best' || cls === 'forced' ? 100 : clamp(103.1668 * Math.exp(-0.04354 * loss) - 3.1669, 0, 100);
export const uciOf = m => m.from + m.to + (m.promotion || '');
export function moveOf(fen, uci) {
  if (!uci) return null;
  try { return new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }); } catch { return null; }
}

function forkOf(fen, m) {
  try {
    const c = new Chess(fen); c.move(m.san);
    if (typeof c.attackers !== 'function') return null;
    const them = m.color === 'w' ? 'b' : 'w', hits = [];
    for (const row of c.board()) for (const p of row)
      if (p && p.color === them && (p.type === 'k' || VAL[p.type] >= 3) && c.attackers(p.square, m.color).includes(m.to)) hits.push(p.type);
    return hits.length >= 2 ? hits : null;
  } catch { return null; }
}

// A short idea behind a good move, for hints and explanations.
export function ideaOf(m, ply) {
  if (!m) return '';
  if (m.flags.includes('k') || m.flags.includes('q')) return 'Castling tucks your king away and brings a rook into the game.';
  if (m.san.includes('#')) return "It's checkmate!";
  if (m.captured && VAL[m.captured] >= 3) return `It wins a ${NAME[m.captured]}.`;
  if (m.san.includes('+')) return 'A check keeps your opponent busy.';
  if (ply < 20 && (m.piece === 'n' || m.piece === 'b') && /[18]/.test(m.from[1])) return 'Bring your knights and bishops out early.';
  if (ply < 20 && m.piece === 'p' && ['d4', 'e4', 'd5', 'e5', 'c4', 'c5'].includes(m.to)) return 'Pawns in the center give your pieces room.';
  if (m.captured) return `Taking on ${m.to} was better.`;
  return '';
}

// Explain one move. Returns { text, kind } where kind feeds the game tips.
export function explain({ fen, fenAfter, move, best, reply, evB, evA, cls, loss, ply, opp = 'your opponent' }) {
  const sign = move.color === 'w' ? 1 : -1;
  // Mate counts from the mover's side: positive = the mover mates, negative = the mover gets mated.
  const mv = e => e.mate == null ? null : (e.cp * sign > 0 ? 1 : -1) * Math.abs(e.mate);
  const mateB = mv(evB), mateA = mv(evA);
  const bm = moveOf(fen, best), rm = moveOf(fenAfter, reply);
  if (cls === 'forced') return { text: 'That was the only legal move.', kind: null };
  if (move.san.includes('#')) return { text: 'Checkmate! Nicely finished.', kind: null };
  if (cls === 'best') {
    if (mateA > 0) return { text: `Strong. You have checkmate in ${mateA} now.`, kind: null };
    return { text: ['Top move. Exactly what the engine wanted.', 'Spot on, that was the best move.', 'Strong. You found the best move.'][ply % 3], kind: null };
  }
  let text = '', kind = null;
  if (mateB > 0 && !(mateA > 0)) { text = `You had checkmate in ${mateB}! ${bm ? bm.san + ' starts it. ' : ''}Always look at every check first.`; kind = 'missedMate'; }
  else if (mateA != null && mateA < 0 && !(mateB != null && mateB < 0)) { text = `This lets ${opp} checkmate you in ${-mateA}${rm ? `, starting with ${rm.san}` : ''}. Watch the squares around your king.`; kind = 'allowedMate'; }
  else if (rm && rm.captured && VAL[rm.captured] >= 3 && loss >= 10) { text = `This leaves your ${NAME[rm.captured]} on ${rm.to} open. ${cap(opp)} can take it with ${rm.san}.`; kind = 'hang'; }
  else if (bm && bm.captured && VAL[bm.captured] >= 3 && !move.captured && loss >= 5) { text = `You could have won a ${NAME[bm.captured]} with ${bm.san}.`; kind = 'missedWin'; }
  else if (bm && loss >= 5) { const f = forkOf(fen, bm); if (f) { text = `${bm.san} would have forked the ${NAME[f[0]]} and ${NAME[f[1]]}.`; kind = 'missedFork'; } }
  if (!text && bm) {
    const idea = ideaOf(bm, ply);
    text = cls === 'good' ? `Solid. ${bm.san} was a bit better.${idea ? ' ' + idea : ''}` : `${bm.san} was stronger.${idea ? ' ' + idea : ''}`;
  } else if (bm && !text.includes(bm.san)) text += ` Better was ${bm.san}.`;
  if (!kind && loss >= 10) {
    const pieces = (fen.split(' ')[0].match(/[nbrqNBRQ]/g) || []).length;
    kind = ply < 20 ? 'opening' : pieces <= 6 ? 'endgame' : 'middle';
  }
  return { text: text || 'Not the best move here.', kind };
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// Grade and explain every move of a finished game.
export function analyzeGame(fens, moves, legal, ev, opp) {
  return moves.map((m, i) => {
    const loss = lossFor(ev[i], ev[i + 1], m.color), cls = classify(loss, uciOf(m), ev[i].best, legal[i]);
    const ex = explain({ fen: fens[i], fenAfter: fens[i + 1], move: m, best: ev[i].best, reply: ev[i + 1].best, evB: ev[i], evA: ev[i + 1], cls, loss, ply: i, opp });
    const bm = moveOf(fens[i], ev[i].best);
    return { mover: m.color, loss, cls, acc: accOf(loss, cls), text: ex.text, kind: ex.kind, bestSan: bm?.san || '' };
  });
}
export function sideAcc(det) {
  const o = {};
  for (const c of ['w', 'b']) { const a = det.filter(d => d.mover === c); o[c] = a.length ? a.reduce((x, d) => x + d.acc, 0) / a.length : null; }
  return o;
}

// Turn a game into up to three plain tips.
export function gameTips(det, mine) {
  const my = det.filter(d => mine.has(d.mover)), n = k => my.filter(d => d.kind === k).length, s = x => x === 1 ? '' : 's';
  const T = [];
  const add = (count, title, text) => count && T.push({ count, title, text });
  add(n('hang'), 'Guard your pieces', `You left a piece open ${n('hang')} time${s(n('hang'))}. Before every move, ask: "What can my opponent take now?"`);
  add(n('missedWin'), 'Look for free pieces', `You missed winning material ${n('missedWin')} time${s(n('missedWin'))}. Each turn, check every capture you can make.`);
  add(n('missedMate') * 3, 'Checks first', 'You missed a checkmate. Look at every check you can give before anything else.');
  add(n('allowedMate') * 3, 'King safety', 'Your king got trapped. Castle early and keep a few pawns in front of it.');
  add(n('missedFork') * 2, 'Watch for forks', 'There was a fork you could have used. Knights are great at hitting two pieces at once.');
  add(n('opening'), 'Opening basics', 'You lost ground early. Bring out knights and bishops, fight for the center, and castle by move 10.');
  add(n('middle'), 'Slow down in the middlegame', 'A few moves cost you in the middlegame. Look at your opponent\'s threats before making your own plans.');
  add(n('endgame'), 'Endgame technique', 'Things slipped in the endgame. With fewer pieces left, bring your king forward and push passed pawns.');
  T.sort((a, b) => b.count - a.count);
  if (!T.length) {
    const acc = my.length ? my.reduce((x, d) => x + d.acc, 0) / my.length : 0;
    T.push(acc >= 85 ? { title: 'Great game', text: 'Very accurate play. Try a stronger bot next.' } : { title: 'Keep it up', text: 'No big mistakes. Keep checking what your opponent threatens each move.' });
  }
  return T.slice(0, 3);
}
