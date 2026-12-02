// The coach: grades each move, explains what was wrong and why the better move is better, grades game phases,
// and spots situations during a game.
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/dist/esm/chess.js';

export const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
export const KINDS = ['great', 'best', 'excellent', 'good', 'inaccuracy', 'mistake', 'miss', 'blunder'];
export const LABEL = { great: 'Great', best: 'Best', excellent: 'Excellent', good: 'Good', inaccuracy: 'Inaccuracy', mistake: 'Mistake', miss: 'Miss', blunder: 'Blunder', forced: 'Only move' };
export const SYM = { great: '!', best: '★', excellent: '👍', good: '✓', inaccuracy: '?!', mistake: '?', miss: '✗', blunder: '??', forced: '□' };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

export const winPct = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamp(cp, -1500, 1500))) - 1);
const forMover = (cp, mover) => mover === 'w' ? winPct(cp) : 100 - winPct(cp);
export const lossFor = (evB, evA, mover) => Math.max(0, forMover(evB.cp, mover) - forMover(evA.cp, mover));
export const accOf = (loss, cls) => ['best', 'great', 'forced'].includes(cls) ? 100 : clamp(103.1668 * Math.exp(-0.04354 * loss) - 3.1669, 0, 100);
export const uciOf = m => m.from + m.to + (m.promotion || '');
export function moveOf(fen, uci) {
  if (!uci) return null;
  try { return new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }); } catch { return null; }
}
export function material(fen) {
  const m = { w: 0, b: 0 };
  for (const ch of fen.split(' ')[0]) { const t = ch.toLowerCase(); if (VAL[t]) m[ch === t ? 'b' : 'w'] += VAL[t]; }
  return m;
}
const bal = (fen, color) => { const m = material(fen); return color === 'w' ? m.w - m.b : m.b - m.w; };
// Play a line of uci moves; returns { sans, fen } for the moves that were legal.
export function playLine(fen, ucis, max = 6) {
  const c = new Chess(fen), sans = [];
  for (const u of (ucis || []).slice(0, max)) { try { sans.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san); } catch { break; } }
  return { sans, fen: c.fen() };
}
export function lineText(fen, sans) {
  let [, side, , , , n] = fen.split(' '); n = +n || 1;
  return sans.map((s, k) => { const white = (side === 'w') === (k % 2 === 0), no = n + Math.floor((k + (side === 'b' ? 1 : 0)) / 2); return (white ? `${no}. ` : k === 0 ? `${no}… ` : '') + s; }).join(' ');
}

// Pieces of `color` that can be taken for free or for less than they are worth.
export function hanging(c, color) {
  if (typeof c.attackers !== 'function') return [];
  const them = color === 'w' ? 'b' : 'w', out = [];
  for (const row of c.board()) for (const p of row) {
    if (!p || p.color !== color || p.type === 'k' || p.type === 'p') continue;
    const att = c.attackers(p.square, them);
    if (!att.length) continue;
    const def = c.attackers(p.square, color), cheapest = Math.min(...att.map(s => VAL[c.get(s).type] || 0.5));
    if (!def.length || cheapest < VAL[p.type]) out.push(p);
  }
  return out.sort((a, b) => VAL[b.type] - VAL[a.type]);
}
// Can `color` give checkmate in one move from this position (as if it were their turn)?
export function mateThreat(fen, color) {
  const f = fen.split(' '); f[1] = color; f[3] = '-';
  try { const c = new Chess(f.join(' ')); return c.moves({ verbose: true }).find(m => m.san.includes('#')) || null; } catch { return null; }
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

// A short idea behind a move, for hints.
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

// Plain reasons why a (good) move is good.
export function whyGood(fen, m, ev, ply) {
  if (!m) return [];
  const R = [], me = m.color, sign = me === 'w' ? 1 : -1;
  const mateFor = ev && ev.mate != null && ev.cp * sign > 0 ? Math.abs(ev.mate) : null;
  if (m.san.includes('#')) return ['It is checkmate.'];
  if (mateFor) R.push(`It leads to checkmate in ${mateFor}.`);
  const before = new Chess(fen), after = new Chess(fen); after.move(m.san);
  // material over the expected line
  if (ev?.pv?.length) {
    const end = playLine(fen, ev.pv, 6).fen, gain = bal(end, me) - bal(fen, me);
    if (gain >= 2 && !mateFor) R.push(`Over the next few moves it wins about ${gain} points of material.`);
  } else if (m.captured && VAL[m.captured] >= 3) R.push(`It wins a ${NAME[m.captured]}.`);
  if (m.promotion) R.push(`The pawn becomes a ${NAME[m.promotion]}.`);
  if (m.san.includes('+') && !mateFor) R.push('It is a check, so your opponent has to deal with it first.');
  // escapes or defends
  const hb = hanging(before, me), ha = hanging(after, me);
  if (hb.some(p => p.square === m.from)) R.push(`It moves your ${NAME[m.piece]} out of danger.`);
  else { const saved = hb.find(p => !ha.some(q => q.square === p.square) && p.square !== m.from); if (saved) R.push(`It protects your ${NAME[saved.type]} on ${saved.square}.`); }
  // new threats
  if (typeof after.attackers === 'function') {
    const them = me === 'w' ? 'b' : 'w', hits = [];
    for (const row of after.board()) for (const p of row)
      if (p && p.color === them && p.type !== 'p' && after.attackers(p.square, me).includes(m.to) && (VAL[p.type] > VAL[m.piece] || !after.attackers(p.square, them).length)) hits.push(p);
    const fork = hits.filter(p => p.type === 'k' || VAL[p.type] >= 3);
    if (fork.length >= 2) R.push(`It attacks two pieces at once (a fork): the ${NAME[fork[0].type]} and the ${NAME[fork[1].type]}.`);
    else if (hits.length && hits[0].type !== 'k') R.push(`It attacks the ${NAME[hits[0].type]} on ${hits[0].square}.`);
  }
  if (m.flags.includes('k') || m.flags.includes('q')) R.push('Castling keeps your king safe and brings a rook into the game.');
  else if (ply < 20 && (m.piece === 'n' || m.piece === 'b') && /[18]/.test(m.from[1])) R.push('It develops a piece: knights and bishops belong in the game early.');
  else if (ply < 20 && m.piece === 'p' && ['d4', 'e4', 'd5', 'e5', 'c4', 'c5'].includes(m.to)) R.push('It grabs space in the center.');
  if (!R.length) R.push('It keeps your position solid without giving anything away.');
  return R.slice(0, 3);
}

// Why the played move was a problem (and a "kind" for the game tips).
export function whyBad({ fen, fenAfter, move, best, reply, evB, evA, cls, loss, ply, opp }) {
  const me = move.color, sign = me === 'w' ? 1 : -1;
  const mv = e => e.mate == null ? null : (e.cp * sign > 0 ? 1 : -1) * Math.abs(e.mate);
  const mateB = mv(evB), mateA = mv(evA), bm = moveOf(fen, best), rm = moveOf(fenAfter, reply);
  if (mateB > 0 && !(mateA > 0)) return { text: `You had checkmate in ${mateB} and missed it. Always look at every check first.`, kind: 'missedMate' };
  if (mateA != null && mateA < 0 && !(mateB != null && mateB < 0)) return { text: `This lets ${opp} checkmate you in ${-mateA}${rm ? `, starting with ${rm.san}` : ''}. Watch the squares around your king.`, kind: 'allowedMate' };
  // material lost over the opponent's best line
  let lost = 0;
  if (evA.pv?.length) lost = bal(fenAfter, me) - bal(playLine(fenAfter, evA.pv, 5).fen, me);
  if (rm && rm.captured && VAL[rm.captured] >= 3 && loss >= 10) return { text: `It leaves your ${NAME[rm.captured]} on ${rm.to} open. ${cap(opp)} can take it with ${rm.san}${lost >= 3 ? ` and you lose about ${lost} points` : ''}.`, kind: 'hang' };
  if (bm && bm.captured && VAL[bm.captured] >= 3 && !move.captured && loss >= 5) return { text: `You missed a free ${NAME[bm.captured]}: ${bm.san} would have won it.`, kind: 'missedWin' };
  if (bm && loss >= 5) { const f = forkOf(fen, bm); if (f) return { text: `You missed a fork: ${bm.san} would have attacked the ${NAME[f[0]]} and ${NAME[f[1]]} together.`, kind: 'missedFork' }; }
  if (lost >= 2 && loss >= 10) return { text: `After this, ${opp} can win about ${lost} points of material${rm ? `, starting with ${rm.san}` : ''}.`, kind: 'hang' };
  const pieces = (fen.split(' ')[0].match(/[nbrqNBRQ]/g) || []).length;
  const kind = loss >= 10 ? (ply < 20 ? 'opening' : pieces <= 6 ? 'endgame' : 'middle') : null;
  if (rm && loss >= 5) return { text: `It gives ${opp} a strong reply: ${rm.san}.`, kind };
  return { text: cls === 'good' ? 'A fine move, just not the most accurate.' : 'It lets your position slip a little.', kind };
}

export function classify(loss, uci, best, legal, gap, kind) {
  if (legal === 1) return 'forced';
  if (uci === best) return gap >= 10 ? 'great' : 'best';
  if (loss < 2) return 'excellent';
  if (loss < 5) return 'good';
  if (loss < 10) return 'inaccuracy';
  if (['missedWin', 'missedMate', 'missedFork'].includes(kind)) return 'miss';
  return loss < 15 ? 'mistake' : 'blunder';
}

const phaseOf = (fen, ply) => {
  const npm = (fen.split(' ')[0].match(/[nbrqNBRQ]/g) || []).reduce((s, ch) => s + VAL[ch.toLowerCase()], 0);
  return npm <= 26 ? 'endgame' : ply < 20 ? 'opening' : 'middlegame';
};

// Grade and explain every move of a finished game.
export function analyzeGame(fens, moves, legal, ev, opp, firstPly = 0) {
  return moves.map((m, i) => {
    const loss = lossFor(ev[i], ev[i + 1], m.color), uci = uciOf(m), ply = firstPly + i;
    const gap = ev[i].second ? Math.max(0, forMover(ev[i].cp, m.color) - forMover(ev[i].second.cp, m.color)) : 0;
    const bad = uci === ev[i].best ? { text: '', kind: null } : whyBad({ fen: fens[i], fenAfter: fens[i + 1], move: m, best: ev[i].best, reply: ev[i + 1].best, evB: ev[i], evA: ev[i + 1], loss, ply, opp });
    const cls = classify(loss, uci, ev[i].best, legal[i], gap, bad.kind);
    const bm = moveOf(fens[i], ev[i].best);
    const bestLine = playLine(fens[i], ev[i].pv?.length ? ev[i].pv : ev[i].best ? [ev[i].best] : [], 5);
    const replyLine = playLine(fens[i + 1], ev[i + 1].pv, 4);
    return {
      mover: m.color, loss, cls, acc: accOf(loss, cls), kind: bad.kind, phase: phaseOf(fens[i], ply),
      bad: bad.text, bestSan: bm?.san || '', bestUci: ev[i].best,
      goodWhy: ['best', 'great'].includes(cls) ? whyGood(fens[i], m, ev[i], ply)
        : ['excellent', 'forced'].includes(cls) ? whyGood(fens[i], m, { cp: ev[i + 1].cp, mate: ev[i + 1].mate }, ply)
        : whyGood(fens[i], bm, ev[i], ply),
      bestLine: bestLine.sans, replyLine: replyLine.sans,
    };
  });
}
export function sideAcc(det) {
  const o = {};
  for (const c of ['w', 'b']) { const a = det.filter(d => d.mover === c); o[c] = a.length ? a.reduce((x, d) => x + d.acc, 0) / a.length : null; }
  return o;
}
// A rough game rating from accuracy (shown as an estimate only).
export function ratingFromAcc(a) {
  if (a == null) return null;
  const P = [[0, 100], [40, 400], [55, 700], [65, 1000], [75, 1350], [82, 1650], [88, 1950], [92, 2250], [95, 2500], [97, 2700], [99, 2900], [100, 3000]];
  for (let i = 1; i < P.length; i++) if (a <= P[i][0]) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; return Math.round((y0 + (a - x0) / (x1 - x0) * (y1 - y0)) / 50) * 50; }
  return 3000;
}
export function phaseGrades(det, color) {
  const o = {};
  for (const ph of ['opening', 'middlegame', 'endgame']) {
    const a = det.filter(d => d.mover === color && d.phase === ph);
    o[ph] = a.length ? a.reduce((x, d) => x + d.acc, 0) / a.length : null;
  }
  return o;
}
export const gradeOf = a => a == null ? null : a >= 90 ? 'best' : a >= 80 ? 'excellent' : a >= 68 ? 'good' : a >= 55 ? 'inaccuracy' : 'mistake';

// Turn a game into up to three plain tips.
export function gameTips(det, mine) {
  const my = det.filter(d => mine.has(d.mover)), n = k => my.filter(d => d.kind === k).length, s = x => x === 1 ? '' : 's';
  const T = [], add = (count, title, text) => count && T.push({ count, title, text });
  add(n('hang'), 'Guard your pieces', `You left a piece open ${n('hang')} time${s(n('hang'))}. Before every move, ask: "What can my opponent take now?"`);
  add(n('missedWin'), 'Look for free pieces', `You missed winning material ${n('missedWin')} time${s(n('missedWin'))}. Each turn, check every capture you can make.`);
  add(n('missedMate') * 3, 'Checks first', 'You missed a checkmate. Look at every check you can give before anything else.');
  add(n('allowedMate') * 3, 'King safety', 'Your king got trapped. Castle early and keep a few pawns in front of it.');
  add(n('missedFork') * 2, 'Watch for forks', 'There was a fork you could have used. Knights are great at hitting two pieces at once.');
  add(n('opening'), 'Opening basics', 'You lost ground early. Bring out knights and bishops, fight for the center, and castle by move 10. The Openings section can help.');
  add(n('middle'), 'Slow down in the middlegame', "A few moves cost you in the middlegame. Look at your opponent's threats before making your own plans.");
  add(n('endgame'), 'Endgame technique', 'Things slipped in the endgame. With fewer pieces left, bring your king forward and push passed pawns.');
  T.sort((a, b) => b.count - a.count);
  if (!T.length) {
    const acc = my.length ? my.reduce((x, d) => x + d.acc, 0) / my.length : 0;
    T.push(acc >= 85 ? { title: 'Great game', text: 'Very accurate play. Try a stronger bot next.' } : { title: 'Keep it up', text: 'No big mistakes. Keep checking what your opponent threatens each move.' });
  }
  return T.slice(0, 3);
}
