// The coach: grades each move, explains what was wrong and why the better move is better, grades game phases,
// and spots situations during a game.
import { Chess } from './vendor/chess.js?v=105';

export const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
export const KINDS = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'missedWin', 'blunder'];
export const LABEL = { brilliant: 'Brilliant', great: 'Great', best: 'Best', excellent: 'Excellent', good: 'Good', book: 'Book', inaccuracy: 'Inaccuracy', mistake: 'Mistake', miss: 'Miss', missedWin: 'Missed win', blunder: 'Blunder', forced: 'Forced' };
// Our own simple flat icons (drawn here, not copied from any chess site). Chess's own marks (!!, !, ?!, ?, ??) stay as text.
const ico = (d, stroke) => `<svg class="mi" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" ${stroke ? 'fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"' : 'fill="currentColor"'}/></svg>`;
export const SYM = {
  brilliant: '!!', great: '!', inaccuracy: '?!', mistake: '?', blunder: '??',
  best: ico('M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.9l-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z'),
  excellent: ico('M3.5 10.5h3.5v9H3.5zM8.5 19.5h7.7a2 2 0 002-1.6l1.3-5.6a2 2 0 00-2-2.4H14l.7-3.3a1.8 1.8 0 00-3.3-1.3L8.5 10.5z'),
  good: ico('M5 12.5l4.5 4.5L19 7.5', true),
  book: ico('M2.5 6.2c3.3-1.3 6.5-1.1 9 .9v13c-2.5-1.9-5.7-2.1-9-.9zM12.5 7.1c2.5-2 5.7-2.2 9-.9v13c-3.3-1.2-6.5-1-9 .9z'),
  miss: ico('M7 7l10 10M17 7L7 17', true),
  missedWin: ico('M5 10.4h14v3.2H5z'),
  forced: ico('M3.5 10.2h9.5V5.8l7.5 6.2-7.5 6.2v-4.4H3.5z'),
};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// Win chances (0-100) from the engine score, on the player's own rating scale, like Chess.com's "expected points": an
// advantage counts for a bit less in a newer player's hands. At 1500 it is the standard curve (Lichess's fit).
// Measured Dec 2026 on 93 Chess.com rapid games (400-2400): the slope rises about 45% per 1000 rating points; half of
// that trend is used (the measurement is rough), so a piece given away is still a Blunder at 900.
const K_STD = 0.00368208, K_ELO = [[400, 0.75], [1500, 1], [2400, 1.2]];   // [rating, slope / standard slope]
const kOf = elo => { const e = clamp(+elo || 1500, 400, 2400); const [e0, f0, e1, f1] = e <= 1500 ? [400, .75, 1500, 1] : [1500, 1, 2400, 1.2]; return K_STD * (f0 + (f1 - f0) * (e - e0) / (e1 - e0)); };
export const winPct = (cp, elo = 1500) => 50 + 50 * (2 / (1 + Math.exp(-kOf(elo) * clamp(cp, -1500, 1500))) - 1);
const forMover = (cp, mover, elo) => mover === 'w' ? winPct(cp, elo) : 100 - winPct(cp, elo);
const mateFor = (ev, mover) => ev?.mate == null ? null : ev.mate === 0 ? (forMover(ev.cp, mover) > 50 ? 0 : null) : mover === 'w' ? ev.mate : -ev.mate;
const cpFor = (ev, mover) => (mover === 'w' ? 1 : -1) * clamp(ev.cp, -4000, 4000);
// How much a move hurt, in win% points (like Chess.com's expected points lost, x100). With a forced mate on the board,
// letting it go or making it much slower counts too (missing mate in 1 is a Miss).
// acc = true: the accuracy version: when you're far ahead moves are also compared on a gentler scale, so a given-away
// queen still costs accuracy. Accuracy keeps this so its rating table (ratingFromAcc) stays valid.
export const lossFor = (evB, evA, mover, elo = 1500, acc = false) => {
  let loss = Math.max(0, forMover(evB.cp, mover, elo) - forMover(evA.cp, mover, elo),
    acc ? winPct(cpFor(evB, mover) / 4) - winPct(cpFor(evA, mover) / 4) : 0);
  const mB = mateFor(evB, mover);
  if (mB > 0) {
    const mA = mateFor(evA, mover), slow = mA == null || mA < 0 ? 99 : mA - (mB - 1);
    if (slow > 0) loss = Math.max(loss, mB === 1 || slow >= 99 ? 12 : Math.min(12, 3 * slow));
  }
  return loss;
};
export const accOf = (loss, cls) => ['best', 'great', 'brilliant', 'forced'].includes(cls) ? 100 : clamp(103.1668 * Math.exp(-0.04354 * loss) - 3.1669, 0, 100);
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
    const def = c.attackers(p.square, color);
    // A king can't take a protected piece, so it only counts as an attacker when the piece is unprotected.
    const att = c.attackers(p.square, them).filter(s => c.get(s).type !== 'k' || !def.length);
    if (!att.length) continue;
    const cheapest = Math.min(...att.map(s => VAL[c.get(s).type] || 0.5));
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

// ---------- Reasons behind a move ----------
const FILES = 'abcdefgh';
const sqAt = (f, r) => f >= 0 && f < 8 && r >= 1 && r <= 8 ? FILES[f] + r : null;
const DIRS = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] };
DIRS.q = [...DIRS.b, ...DIRS.r];
// How many squares the piece on `sq` could move to if it were its side's turn.
function mobility(fen, sq, color) {
  const f = fen.split(' '); f[1] = color; f[3] = '-';
  try { return new Chess(f.join(' ')).moves({ square: sq }).length; } catch { return null; }
}
// A pin made by the slider on `sq`: it attacks an enemy piece that shields a more valuable one behind it.
function pinBy(c, sq, me) {
  const p = c.get(sq); if (!p || !DIRS[p.type]) return null;
  for (const [df, dr] of DIRS[p.type]) {
    let f = FILES.indexOf(sq[0]) + df, r = +sq[1] + dr, first = null;
    for (let s = sqAt(f, r); s; f += df, r += dr, s = sqAt(f, r)) {
      const q = c.get(s); if (!q) continue;
      if (q.color === me) break;
      if (!first) { first = q; continue; }
      if ((q.type === 'k' || VAL[q.type] > VAL[first.type]) && (first.type !== 'p' || q.type === 'k' || q.type === 'q')) return { pinned: first, behind: q };
      break;
    }
  }
  return null;
}
const isEndgame = fen => (fen.split(' ')[0].match(/[nbrqNBRQ]/g) || []).reduce((s, ch) => s + VAL[ch.toLowerCase()], 0) <= 26;

// Plain reasons why a move was played (works for any move, either side). Up to `max` reasons, best first.
export function whyGood(fen, m, ev, ply, max = 3) {
  if (!m) return [];
  if (m.san.includes('#')) return ['It is checkmate.'];
  const R = [], me = m.color, them = me === 'w' ? 'b' : 'w', sign = me === 'w' ? 1 : -1;
  const mateFor = ev && ev.mate != null && ev.cp * sign > 0 ? Math.abs(ev.mate) : null;
  const before = new Chess(fen), after = new Chess(fen); after.move(m.san);
  const fenA = after.fen(), canAtt = typeof after.attackers === 'function', P = NAME[m.piece];
  if (mateFor) R.push(`It leads to checkmate in ${mateFor}.`);
  // material
  if (ev?.pv?.length) {
    const gain = bal(playLine(fen, ev.pv, 6).fen, me) - bal(fen, me);
    if (gain >= 2 && !mateFor) R.push(`Over the next few moves it wins about ${gain} points of material.`);
    else if (m.captured && gain >= 1) R.push(`It wins a ${NAME[m.captured]}.`);
    else if (m.captured && gain === 0) R.push(VAL[m.captured] >= VAL[m.piece] ? `It trades on ${m.to}, keeping material level.` : `It takes the ${NAME[m.captured]} on ${m.to}; the other side can win it back, so material stays level.`);
  } else if (m.captured) {
    const recapture = canAtt && after.attackers(m.to, them).length;
    if (VAL[m.captured] > VAL[m.piece] || !recapture) R.push(`It wins a ${NAME[m.captured]}${recapture ? '' : ' for free'}.`);
    else R.push(`It trades a ${P} for a ${NAME[m.captured]}. Even trades are good when you're ahead in material, or when the piece you take was doing important work.`);
  }
  if (m.promotion) R.push(`The pawn becomes a ${NAME[m.promotion]}.`);
  // threats it stops
  const threatB = mateThreat(fen, them);
  if (threatB && !before.inCheck() && !mateThreat(fenA, them)) R.push(`It stops the threat of ${threatB.san}, which would be checkmate.`);
  if (before.inCheck()) R.push(m.piece === 'k' ? 'It steps the king out of check.' : m.captured ? 'It gets out of check by taking the attacker.' : 'It blocks the check.');
  // safety of its own pieces
  const hb = hanging(before, me), ha = hanging(after, me);
  if (hb.some(p => p.square === m.from)) R.push(`It moves the ${P} out of danger: it was under attack and could have been taken for free.`);
  else { const saved = hb.find(p => !ha.some(q => q.square === p.square) && p.square !== m.from); if (saved) R.push(`It protects the ${NAME[saved.type]} on ${saved.square}, so if they take it, you can take back and lose nothing.`); }
  // threats it creates
  if (m.san.includes('+') && !mateFor) R.push('It gives check, so the other side has to deal with it before anything else. That takes away their time to carry out their own plans.');
  const mt = mateThreat(fenA, me);
  if (mt && !after.inCheck()) R.push(`It threatens checkmate with ${mt.san}.`);
  if (canAtt) {
    const hits = [];
    for (const row of after.board()) for (const p of row)
      if (p && p.color === them && p.type !== 'k' && (p.type !== 'p' || !after.attackers(p.square, them).length) && after.attackers(p.square, me).includes(m.to) && !before.attackers(p.square, me).includes(m.from) && (VAL[p.type] > VAL[m.piece] || !after.attackers(p.square, them).length)) hits.push(p);
    const kingHit = m.san.includes('+');
    if (hits.length + (kingHit ? 1 : 0) >= 2) R.push(`It attacks two things at once (a fork): ${[kingHit ? 'the king' : null, ...hits.map(p => `the ${NAME[p.type]}`)].filter(Boolean).slice(0, 2).join(' and ')}.`);
    else if (hits.length) R.push(`It attacks the ${NAME[hits[0].type]} on ${hits[0].square}${!after.attackers(hits[0].square, them).length ? ', which has no defender' : ''}. They now have to spend a move saving it.`);
    const pin = pinBy(after, m.to, me);
    if (pin) R.push(`It pins the ${NAME[pin.pinned.type]} to the ${NAME[pin.behind.type]} behind it: if the ${NAME[pin.pinned.type]} moves, the ${NAME[pin.behind.type]} gets taken, so it's stuck.`);
  }
  // plans and structure
  const fullEnd = isEndgame(fen);
  if (m.flags.includes('k') || m.flags.includes('q')) R.push('Castling tucks the king behind a wall of pawns, away from the open middle where attacks happen, and brings a rook toward the center where it can help. Try to castle within your first 10 moves.');
  else if (ply < 24 && (m.piece === 'n' || m.piece === 'b') && /[18]/.test(m.from[1])) R.push(`It develops the ${P}: it leaves its starting square and joins the game. In the opening, try to bring out a new knight or bishop with most moves, so your army is ready before the fighting starts.`);
  if (m.piece === 'p' && ply < 24 && ['d4', 'e4', 'd5', 'e5', 'c4', 'c5', 'f4', 'f5'].includes(m.to)) R.push("It grabs space in the center. Pawns in the middle give your pieces room to move and keep the other side's pieces off good squares.");
  if (m.piece === 'p') {
    const f = FILES.indexOf(m.to[0]), r = +m.to[1], dir = me === 'w' ? 1 : -1;
    let passed = true;
    for (let rr = r + dir; rr >= 1 && rr <= 8; rr += dir) for (const ff of [f - 1, f, f + 1]) { const s = sqAt(ff, rr); const q = s && after.get(s); if (q && q.type === 'p' && q.color === them) passed = false; }
    if (passed && (me === 'w' ? r >= 4 : r <= 5)) R.push('It pushes a passed pawn: no enemy pawn can stop it, so it is racing to become a queen.');
    for (const df of [-1, 1]) { const s = sqAt(f + df, r + dir), q = s && after.get(s); if (q && q.color === them && q.type === 'p' && !m.captured) { R.push(`It challenges the pawn on ${s}. Now the pawns can take each other, which opens lines for your pieces and can loosen the other side's position.`); break; } }
  }
  if (m.piece === 'r' && !/[pP]/.test(fen.split(' ')[0].split('/').map(row => row.replace(/\d/g, d => '.'.repeat(+d))[FILES.indexOf(m.to[0])]).join(''))) R.push("It puts the rook on an open file (no pawns in the way), so it can reach deep into the other side's position.");
  if (m.piece === 'k' && fullEnd && !before.inCheck()) {
    const d = s => Math.abs(FILES.indexOf(s[0]) - 3.5) + Math.abs(+s[1] - 4.5);
    if (d(m.to) < d(m.from)) R.push('In the endgame the king is a strong piece; it walks toward the center to help.');
  }
  if (m.piece === 'n' && (me === 'w' ? ['c3', 'f3', 'd4', 'e4', 'd5', 'e5'] : ['c6', 'f6', 'd5', 'e5', 'd4', 'e4']).includes(m.to) && !R.some(x => x.startsWith('It develops'))) R.push('The knight is strongest near the center, where it reaches the most squares. On the edge of the board a knight can only reach a few.');
  if (m.piece === 'b' && ['g2', 'b2', 'g7', 'b7'].includes(m.to)) R.push('The bishop sits on the long diagonal, aiming across the whole board.');
  if (m.captured && !R.length) { const d = bal(fen, me); if (d >= 2) R.push('Trading pieces helps when you are ahead in material.'); }
  // mobility as a last, still specific, reason
  if (R.length < 2 && m.piece !== 'k' && m.piece !== 'p') {
    const a = mobility(fen, m.from, me), b2 = mobility(fenA, m.to, me);
    if (a != null && b2 != null && b2 > a) R.push(`It makes the ${P} more active: it now reaches ${b2} squares instead of ${a}.`);
  }
  // lines it opens for other pieces (e.g. a pawn move that frees a bishop)
  if (R.length < 2) {
    let gain = 1, best = null;
    for (const row of after.board()) for (const p of row) {
      if (!p || p.color !== me || !'bqr'.includes(p.type) || p.square === m.to) continue;
      const a = mobility(fen, p.square, me), b2 = mobility(fenA, p.square, me);
      if (a != null && b2 != null && b2 - a > gain) { gain = b2 - a; best = { p, a, b2 }; }
    }
    if (best) R.push(`It opens a line for the ${NAME[best.p.type]} on ${best.p.square}: it now reaches ${best.b2} squares instead of ${best.a}.`);
  }
  if (!R.length) R.push(m.piece === 'p' ? 'It makes room for the other pieces and gains a little space.' : m.piece === 'k' ? 'It tucks the king onto a safer square.' : `It moves the ${P} to a safer, more useful square.`);
  return [...new Set(R)].slice(0, max);
}

// Why the played move was a problem (and a "kind" for the game tips). Compares where the played move leads with
// where the best move leads (material at the end of both engine lines), names the reply that punishes it, says what
// that reply does, and how much the winning chances dropped.
const RULE = {
  hang: 'Before every move, ask: "After this, what can they take?" Check each piece your move leaves without a guard.',
  missedWin: 'Every turn, look at every capture you can make. A piece with no defender is free.',
  missedMate: 'Look at every check first. Checks are the moves that can end the game.',
  allowedMate: 'Before you move, look at the checks your opponent will have, especially near your king.',
  missedFork: 'Knights and queens can hit two things at once. Look for squares that attack two pieces or the king.',
  opening: 'In the opening: develop a new piece each move, fight for the center, castle early, and don\'t grab pawns if it costs time.',
  middle: 'Look at your opponent\'s best reply before you move, not only at your own plan.',
  endgame: 'In the endgame, every pawn and every tempo counts. Activate your king and count the moves in pawn races.',
};
export function whyBad({ fen, fenAfter, move, best, reply, evB, evA, loss, ply, opp }) {
  const me = move.color, sign = me === 'w' ? 1 : -1;
  const mv = e => e.mate == null ? null : (e.cp * sign > 0 ? 1 : -1) * Math.abs(e.mate);
  const mateB = mv(evB), mateA = mv(evA), bm = moveOf(fen, best), rm = moveOf(fenAfter, reply);
  const bestL = playLine(fen, evB.pv?.length ? evB.pv : best ? [best] : [], 7), playL = playLine(fenAfter, evA.pv || [], 6);
  const lost = bal(bestL.fen, me) - bal(playL.fen, me);
  const won = bal(bestL.fen, me) - bal(fen, me);
  const replyTxt = playL.sans.length ? lineText(fenAfter, playL.sans.slice(0, 4)) : '';
  const bestTxt = bestL.sans.length ? lineText(fen, bestL.sans.slice(0, 4)) : '';
  const pB = Math.round(forMover(evB.cp, me)), pA = Math.round(forMover(evA.cp, me));
  const chances = loss >= 8 && pB !== pA ? ` Your winning chances drop from ${pB}% to ${pA}%.` : '';
  const rWhy = rm ? whyGood(fenAfter, rm, { cp: evA.cp, mate: evA.mate, pv: evA.pv }, ply + 1, 2).filter(t => !/^It (develops|grabs|makes room|moves the)/.test(t)) : [];
  const answer = rm ? ` ${cap(opp)}'s best answer is ${rm.san}${rWhy.length ? ': ' + rWhy[0].replace(/^It /, 'it ').replace(/\.$/, '') : ''}.` : '';
  const out = (head, kind, tail = answer) => ({ text: `${head}${tail}${replyTxt && !tail.includes(replyTxt) ? ` A likely line: ${replyTxt}.` : ''}${chances}`, kind, rule: RULE[kind] || '' });
  if (mateB > 0 && !(mateA > 0)) return out(`You had checkmate in ${mateB}${bestTxt ? `: ${bestTxt}` : ''}, and this move misses it.`, 'missedMate', '');
  if (mateA != null && mateA < 0 && !(mateB != null && mateB < 0)) return out(`This lets ${opp} checkmate you in ${-mateA}${rm ? `, starting with ${rm.san}` : ''}.`, 'allowedMate', '');
  // material the move gives away (compared with the best move, not just this turn)
  if (lost >= 2 && rm?.captured && VAL[rm.captured] >= 3 && !move.captured)
    return out(`It leaves your ${NAME[rm.captured]} on ${rm.to} without enough protection. ${cap(opp)} takes it with ${rm.san}${lost >= 3 ? `, and you end up about ${lost} points worse off than after ${bm ? bm.san : 'the best move'}` : ''}.`, 'hang', '');
  if (bm && won >= 2 && lost >= 2 && (bm.captured || bm.san.includes('+')))
    return out(`You missed winning material: ${bm.san} wins about ${won} point${won > 1 ? 's' : ''}${bestTxt ? ` (${bestTxt})` : ''}.`, 'missedWin');
  if (bm && loss >= 5) { const f = forkOf(fen, bm); if (f) return out(`You missed a fork: ${bm.san} attacks the ${NAME[f[0]]} and the ${NAME[f[1]]} at the same time, and one of them falls.`, 'missedFork'); }
  if (lost >= 2) return out(`After this, ${opp} comes out about ${lost} points of material ahead of where the best move would leave you${rm ? `, starting with ${rm.san}` : ''}.`, 'hang', rWhy.length ? ` ${rm.san}: ${rWhy[0].replace(/^It /, 'it ')}` : '');
  if (lost >= 1 && rm?.captured && !move.captured && loss >= 5) return out(`It leaves your ${NAME[rm.captured]} on ${rm.to} unprotected: ${opp} can take it with ${rm.san}.`, loss >= 10 ? 'hang' : null, rWhy.length > 1 ? ` Then ${rWhy[1].replace(/^It /, 'it ').replace(/\.$/, '')}.` : '');
  const pieces = (fen.split(' ')[0].match(/[nbrqNBRQ]/g) || []).length;
  const kind = loss >= 10 ? (ply < 20 ? 'opening' : pieces <= 6 ? 'endgame' : 'middle') : null;
  if (rm && loss >= 5) {
    // Say what the reply actually does when we can tell: a passed pawn running, the king coming in, or a check.
    const what = pieces <= 6 && rm.piece === 'p' ? `it lets ${opp}'s pawn on ${rm.from} run toward promotion`
      : pieces <= 6 && rm.piece === 'k' ? `it lets ${opp}'s king walk in and get active`
      : rm.san.includes('+') ? `it lets ${opp} start with a check, ${rm.san}`
      : `it gives ${opp} a strong reply`;
    return out(lost <= 0 ? `No material is lost right away, but ${what}.` : `${cap(what)}.`, kind);
  }
  return out(loss >= 2 ? 'A playable move, but it lets your position slip a little.' : 'A fine move, just not the most accurate.', kind, '');
}

// Move labels follow Chess.com's published rules (Help Center, "How are moves classified?", read Dec 2026).
// How much the move lowered your chances to win (win% points, like Chess.com's "expected points"):
//   best = the engine's move (or as good), excellent < 2, good < 5, inaccuracy < 10, mistake < 20, blunder 20+.
// Like Chess.com, moves are judged on the player's rating: newer players get more room, and smaller sacrifices count.
// Brilliant: a good sacrifice that is the best or nearly best move. You aren't in a bad position after it, and you
//   wouldn't be completely winning without it. A piece counts, and so does a poisoned pawn (see sacOf).
// Great: critical to the game: the only good move, or the move that turns losing into equal, or equal into winning.
//   (Not a plain recapture, a way out of check or taking a piece just given away: those are usually obvious.)
// Miss: you didn't punish your opponent's mistake (a winning chance, a free piece or a mate they allowed).
// Book: a known opening move. Forced: the only legal move.
export function classify(loss, uci, best, legal, gap, kind, o = {}) {
  if (legal === 1) return 'forced';
  if (o.book && loss < 5) return 'book';
  const solid = uci === best || loss < 0.5, elo = o.elo ?? 1500, winS = o.winS ?? o.winB;   // winS: your chances with the next-best move
  if (loss < 2 && (o.sacPts || 0) >= (elo >= 1800 ? 3 : elo >= 1000 ? 2 : 1) && o.winA >= 45 && winS < 90) return 'brilliant';
  if (solid && loss < 0.5 && !o.recapture && !o.inCheck) {
    const zone = w => w >= 70 ? 2 : w > 30 ? 1 : 0;   // winning, about equal, losing
    // (Not when the next-best move would still win: then it was one good move among several.)
    if ((o.raw ?? loss) < 0.5 && ((gap >= (elo < 1200 ? 10 : elo < 2000 ? 12 : 14) && winS < 70) || (gap >= (elo < 1200 ? 7 : elo < 2000 ? 8 : 10) && zone(o.winB) > zone(winS)))) return 'great';   // raw: before the engine's-move rule below
  }
  if (solid) return 'best';
  if (loss < 2) return 'excellent';
  if (loss < 5) return 'good';
  if (loss < 10) return 'inaccuracy';
  if (kind === 'missedMate' || ['missedWin', 'missedFork'].includes(kind) || (o.oppErr >= 10 && o.winB >= 70 && o.winA < 60)) return 'miss';
  return loss < 20 ? 'mistake' : 'blunder';
}
export const BAD = ['inaccuracy', 'mistake', 'miss', 'missedWin', 'blunder'];
// What the side to move wins by trading on `sq`: both sides take with their cheapest piece first and either may stop
// (a static exchange). 0 = the piece there is safe. Catches pieces that are protected but still lost in the trade,
// like a knight attacked by a rook and a queen with only one rook guarding it.
function tradeWin(fen, sq) {
  const c = new Chess(fen), worth = t => t === 'k' ? 99 : VAL[t] || 0, gains = [];
  for (let on = c.get(sq), n = 0; on && n < 16; on = c.get(sq), n++) {
    const caps = c.moves({ verbose: true }).filter(x => x.to === sq);
    if (!caps.length) break;
    gains.push(worth(on.type)); c.move(caps.reduce((a, b) => worth(b.piece) < worth(a.piece) ? b : a));
  }
  let s = 0; for (let i = gains.length - 1; i >= 0; i--) s = Math.max(0, gains[i] - s);
  return s;
}
// The same position with the other side to move (to ask "could they win this piece right now?").
const passTurn = fen => { const f = fen.split(' '); f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-'; return f.join(' '); };
// Pieces of `color` (knight or bigger) the opponent, on move in `fen`, wins material from by trading on their square.
const lostInTrade = (fen, color) => new Chess(fen).board().flat().filter(p => p && p.color === color && VAL[p.type] >= 3).map(p => ({ ...p, lose: tradeWin(fen, p.square) })).filter(p => p.lose > 0);
// A sacrifice, in points offered (0 = none). A piece for a pawn is 2, a full knight 3, a rook 5, a lone pawn 1.
//  - a piece (knight or bigger) you newly leave to be won, minus anything this move took;
//  - what the best line costs you (3+ points);
//  - a poisoned offer: the opponent can take the piece you moved
//    with an equal or cheaper piece, but taking is a mistake: the engine's best reply
//    doesn't take it. (Chess.com example: 25.f3!! at 468: ...exf3 opens the e-file and Rxe7 wins a bishop.)
function sacOf(fen, fenAfter, m, pv) {
  try {
    const before = new Set(hanging(new Chess(fen), m.color).map(p => p.square)), now = hanging(new Chess(fenAfter), m.color);
    const took = m.captured ? VAL[m.captured] || 0 : 0;
    // Also by trade: a piece that is protected but still lost when both sides keep taking (newly, not already before).
    let tradeBefore = new Set(); try { tradeBefore = new Set(lostInTrade(passTurn(fen), m.color).map(p => p.square)); } catch {}
    const drop = (pv || []).length >= 2 ? bal(fen, m.color) - bal(playLine(fenAfter, pv, 4).fen, m.color) : 0;
    // Poisoned offers. The reply the engine expects is pv[0]; it must not capture on the offered square.
    const after = new Chess(fenAfter), caps = after.moves({ verbose: true }).filter(x => x.captured), reply = pv?.[0] || '';
    // ...and taking really is a mistake: after the cheapest capture, you win back a piece worth more than the offer.
    const offered = sq => { const on = after.get(sq); if (!on || on.color !== m.color || on.type === 'k' || reply.slice(2, 4) === sq) return 0;
      const by = caps.filter(x => x.to === sq); if (!by.length) return 0;
      const cheap = by.reduce((a, b) => (VAL[b.piece] || 0) < (VAL[a.piece] || 0) ? b : a); if ((VAL[cheap.piece] || 0) > VAL[on.type]) return 0;
      const t = new Chess(fenAfter); t.move(cheap);
      const back = Math.max(0, ...lostInTrade(t.fen(), cheap.color).map(p => p.lose)), base = Math.max(0, ...lostInTrade(passTurn(fenAfter), cheap.color).map(p => p.lose));
      const worth = m.promotion && sq === m.to ? 1 : VAL[on.type];   // a piece that just promoted was a pawn a moment ago
      return back > worth && back > base ? worth : 0; };   // the win-back must come from the capture, not be there already
    const poison = offered(m.to) - took;
    // Other offers count from a piece for a pawn (2 points) up; a lone pawn only counts when it's poisoned.
    const other = Math.max(0, drop >= 3 ? drop : 0,
      ...now.filter(p => !before.has(p.square) && VAL[p.type] >= 3 && !(m.promotion && p.square === m.to)).map(p => tradeWin(fenAfter, p.square) - took),   // what the trade really loses (a defended queen swapped for a queen is no sacrifice)
      ...lostInTrade(fenAfter, m.color).filter(p => !tradeBefore.has(p.square) && !before.has(p.square) && !(m.promotion && p.square === m.to)).map(p => p.lose - took));
    // If the best reply takes it, you must really be down material a few moves later (else it was just a trade).
    const accepts = !!reply && after.get(reply.slice(2, 4))?.color === m.color;
    return Math.max(poison, other >= 2 && (!accepts || drop >= 2) ? other : 0);
  } catch { return 0; }
}

// One move's label, shared by the game review and the coach during a game so both always agree. loss comes from
// lossFor(evB, evA, color) and kind from whyBad. recapture: it took back on the square just captured on.
export function moveLabel({ fen, fenAfter, m, evB, evA, legal, loss, kind = null, elo = 1500, recapture = false, inCheck = false, oppErr = 0, book = false }) {
  // The engine's own move loses nothing (as on Chess.com): a lower score after it is only search noise.
  const uci = uciOf(m), top = uci === evB.best, winB = forMover(evB.cp, m.color, elo), winA = top ? winB : forMover(evA.cp, m.color, elo);
  const raw = loss; if (top) loss = 0;
  const win2 = evB.second ? forMover(evB.second.cp, m.color, elo) : null, gap = win2 == null ? 0 : Math.max(0, winB - win2);
  // Your chances without this move: the next-best move if you played the best one, otherwise the best one.
  const winS = top ? (win2 ?? winB) : winB;
  // Taking back is a plain recapture only when it doesn't give anything away; a recapture that leaves the piece to be
  // won (like Nxd5 when a rook and the queen can take it) is a sacrifice.
  const sacPts = loss < 2 && !m.san.includes('#') ? sacOf(fen, fenAfter, m, evA.pv) : 0;
  // Taking a piece the opponent just gave away is the obvious move, not a Great one.
  const free = !!m.captured && VAL[m.captured] >= 3 && oppErr >= 10;
  return classify(loss, uci, evB.best, legal, gap, kind, { book, winB, winA, winS, elo, sacPts, oppErr, raw, recapture: (!sacPts && recapture) || free, inCheck });
}

const phaseOf = (fen, ply) => {
  const npm = (fen.split(' ')[0].match(/[nbrqNBRQ]/g) || []).reduce((s, ch) => s + VAL[ch.toLowerCase()], 0);
  return npm <= 26 ? 'endgame' : ply < 20 ? 'opening' : 'middlegame';
};

// Grade and explain every move of a finished game.
export function analyzeGame(fens, moves, legal, ev, opp, firstPly = 0, book = 0, elo = null) {
  return moves.map((m, i) => {
    const ply = firstPly + i, uci = uciOf(m), me = elo?.[m.color] || 1500;   // each side is judged on its own rating, like Chess.com
    // Labels use the plain win% drop (as Chess.com does); accuracy uses its own version (see lossFor).
    const loss = lossFor(ev[i], ev[i + 1], m.color, me), lossStd = lossFor(ev[i], ev[i + 1], m.color, 1500, true);
    const bad = uci === ev[i].best ? { text: '', kind: null } : whyBad({ fen: fens[i], fenAfter: fens[i + 1], move: m, best: ev[i].best, reply: ev[i + 1].best, evB: ev[i], evA: ev[i + 1], loss, ply, opp });
    // Did the opponent's last move hand you a chance (it lowered their chances by 10+)? Missing it is a Miss.
    const oppErr = i > 0 && ev[i - 1] ? lossFor(ev[i - 1], ev[i], moves[i - 1].color, elo?.[moves[i - 1].color] || 1500) : 0;
    const cls = moveLabel({ fen: fens[i], fenAfter: fens[i + 1], m, evB: ev[i], evA: ev[i + 1], legal: legal[i], loss, kind: bad.kind, elo: me, oppErr, book: ply < book,
      recapture: !!(m.captured && i > 0 && moves[i - 1].to === m.to && moves[i - 1].captured), inCheck: i > 0 && /[+#]/.test(moves[i - 1].san) });
    if (!BAD.includes(cls)) bad.kind = null;
    const bm = moveOf(fens[i], ev[i].best);
    const bestLine = playLine(fens[i], ev[i].pv?.length ? ev[i].pv : ev[i].best ? [ev[i].best] : [], 5);
    const replyLine = playLine(fens[i + 1], ev[i + 1].pv, 4);
    const isBest = uci === ev[i].best;
    // idea = why this move was played (every move); goodWhy = why the engine's choice is good (same as idea when it was played).
    const idea = isBest ? whyGood(fens[i], m, ev[i], ply) : whyGood(fens[i], m, { cp: ev[i + 1].cp, mate: ev[i + 1].mate }, ply);
    return {
      mover: m.color, loss, cls, acc: accOf(lossStd, cls), wb: Math.round(forMover(ev[i].cp, m.color) * 10) / 10, kind: bad.kind, phase: phaseOf(fens[i], ply),
      bad: bad.text, rule: bad.rule || "", bestSan: bm?.san || '', bestUci: ev[i].best, isBest, idea,
      goodWhy: isBest ? idea : whyGood(fens[i], bm, ev[i], ply),
      bestLine: bestLine.sans, replyLine: replyLine.sans,
    };
  });
}
export function sideAcc(det) {
  const o = {};
  for (const c of ['w', 'b']) { const a = det.filter(d => d.mover === c); o[c] = a.length ? a.reduce((x, d) => x + d.acc, 0) / a.length : null; }
  return o;
}
// Accuracy for working out a rating: skips moves made when that player was already lost (under 5% to win). In a lost
// position almost any move "costs" nothing, so a player getting crushed scored near-perfect accuracy on them and
// their rating went UP after heavy losses. Returns the average and how many moves counted (n).
export const LOST_PCT = 5;
export function rateAcc(det, mine) {
  const a = det.filter(d => mine.has(d.mover) && (d.wb == null || d.wb >= LOST_PCT));
  return { acc: a.length ? a.reduce((x, d) => x + d.acc, 0) / a.length : null, n: a.length };
}
// A rough rating from accuracy (shown as an estimate only). Fitted to 306 real Chess.com rapid games (players rated
// 100 to 2700, Dec 2026) checked with this same review: the typical accuracy at each rating level.
// Rechecked 12 Dec 2026 with 308 more players (154 games), counting only moves made before a player was lost: the
// typical accuracy per 200 points was 300: 82.5, 500: 84, 700: 84.5, 900-1500: about 87.5, 1700: 90.5, 2100: 91, 2300: 92.5,
// 2500: 93, 2700: 95. That lands within about 150 points of this table everywhere, so it stays as it is. Below ~1500
// accuracy changes little, which is why it gets so little weight next to results.
// Accuracy is only a weak clue: one game's guess is off by about 600 points (10 games: about 400), so the Elo
// predictor gives it little weight next to real results (ACC_SD per game, ACC_SYS that never averages away).
export const ACC_SD = 750, ACC_SYS = 250;
export function ratingFromAcc(a) {
  if (a == null) return null;
  const P = [[0, 100], [75, 150], [82, 300], [85, 550], [87, 850], [88, 1150], [89, 1500], [90, 1850], [91.5, 2100], [93, 2350], [95, 2600], [97, 2800], [99, 2950], [100, 3000]];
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
