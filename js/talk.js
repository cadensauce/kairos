// Bot chat: what bots say during a game. About 300 lines per personality (js/lines/*.js), never repeated until a
// whole list is used, plus a line hunt: rare and epic lines turn up by chance, legendary ones are unlocked, and each
// personality has its own signature moments. Everything you hear is saved in your Line collection.
import own from './lines/own.js?v=100';
import funny from './lines/funny.js?v=100';
import rude from './lines/rude.js?v=100';
import motivating from './lines/motivating.js?v=100';
import cocky from './lines/cocky.js?v=100';
import ego from './lines/ego.js?v=100';
import kind from './lines/kind.js?v=100';

export const CHAT = { own, funny, rude, motivating, cocky, ego, kind };

// What makes each personality iconic: a nickname, the first thing it ever says to you, its finisher (said when it
// checkmates you), and its big moment (when you take its queen).
export const SIG = {
  own: { nick: 'The Regular', first: "Hey, nice to meet you! I'm just a regular chess player. Let's have a good game.", finish: 'And that is checkmate. Good game, friend.', queen: "My queen! Okay, okay. Now it's a real fight." },
  funny: { nick: 'The Joker', first: "Oh, a new friend! Let me introduce the team. That's Steve, my knight. He's nervous. Say hi, Steve.", finish: "Checkmate! Steve, cue the confetti cannon! Steve? STEVE!", queen: "MY QUEEN! She was the only one who laughed at my jokes!" },
  rude: { nick: 'The Roaster', first: "Fresh meat, huh? Listen up: I roast everyone. Don't cry. Okay, cry a little. Let's go.", finish: "Checkmate. Sit down.", queen: "You took my QUEEN? Oh, it's ON now." },
  motivating: { nick: 'The Mentor', first: "Welcome. I'll be honest with you: I won't go easy. But I'll always tell you the truth about your game. Let's grow.", finish: 'Checkmate. Rise from this. You will.', queen: "You took my queen. That's what courage and focus look like. Remember it." },
  cocky: { nick: 'The Champ', first: "So you're the new one. Cute. I've never lost to a first-timer. Let's keep that streak going.", finish: 'Checkmate. Told you. I always do.', queen: "My queen?! Lucky. Very, very lucky. Okay. Gloves off." },
  ego: { nick: 'His Majesty', first: "Ah. You must be my newest admirer. You may call me the Greatest. Everyone else does. Mostly me.", finish: 'Checkmate. You may now bow.', queen: "You took MY queen? Do you have any idea how expensive she was?" },
  kind: { nick: 'The Friend', first: "Hi! I'm so happy to meet you. I hope we play lots of games together. Good luck!", finish: "Checkmate! That was such a fun game. Thank you for playing with me.", queen: "Oh wow, you got my queen! That was amazing. Well done!" },
};

// Hints for the hunt (shown on locked lines).
export const HUNT = {
  first: 'Meet this personality for the first time',
  finish: 'Get checkmated by this personality',
  queen: "Take this personality's queen",
  boss: 'Beat a Very hard bot with this personality',
  streak: 'Win 5 games in a row against this personality',
};
export const RARITY = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' };

const h = s => { let x = 7; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x.toString(36); };
const LS = (k, d) => { try { return JSON.parse(localStorage.getItem('kairos:' + k)) ?? d; } catch { return d; } };
const SV = (k, v) => { try { localStorage.setItem('kairos:' + k, JSON.stringify(v)); } catch {} };

// Shuffle-bag: every line in a list is used (in random order) before any comes back. Remembered across games.
let bags = null;
export function nextLine(key, list) {
  if (!list?.length) return '';
  bags ??= LS('talkbag', {});
  const ids = list.map(h);
  let used = (bags[key] || []).filter(id => ids.includes(id));
  let left = list.filter((_, i) => !used.includes(ids[i]));
  if (!left.length) { const last = used[used.length - 1]; used = last ? [last] : []; left = list.filter((_, i) => ids[i] !== last); if (!left.length) left = list; }
  const line = left[Math.floor(Math.random() * left.length)];
  used.push(h(line)); bags[key] = used; SV('talkbag', bags);
  return line;
}

// The collection: { pers: { ids: [...found line ids], games, wins, streak } }.
let dex = null;
const D = p => { dex ??= LS('linedex', {}); return (dex[p] ??= { ids: [], games: 0, wins: 0, streak: 0 }); };
const keepDex = () => SV('linedex', dex);
export function found(p, text) { const d = D(p), id = h(text); if (d.ids.includes(id)) return false; d.ids.push(id); keepDex(); return true; }
export const hasFound = (p, text) => D(p).ids.includes(h(text));
export const dexOf = p => D(p);

// A line for a moment. Small talk (open, move, mid) sometimes turns up a rare line, and after 10 games with a
// personality an epic one. Returns { t: text, r: rarity, isNew }.
export function talk(p, kind, extra = []) {
  const L = CHAT[p] || CHAT.own;
  if (['open', 'move', 'mid'].includes(kind)) {
    const r = Math.random();
    if (r < .015 && D(p).games >= 10 && L.epic?.length) return mark(p, nextLine(p + ':epic', L.epic), 'epic');
    if (r < .07 && L.rare?.length) return mark(p, nextLine(p + ':rare', L.rare), 'rare');
  }
  return mark(p, nextLine(p + ':' + kind, [...(L[kind] || []), ...extra]), 'common');
}
function mark(p, t, r) { const isNew = t ? found(p, t) : false; if (isNew && r !== 'common') bumpNew(); return { t, r, isNew }; }
// Rare, epic and legendary lines found since you last opened the collection (shown as a dot on Progress).
const bumpNew = () => SV('lineNew', LS('lineNew', 0) + 1);
export const newLines = () => LS('lineNew', 0);
export const seenLines = () => SV('lineNew', 0);

// A signature moment (first, finish, queen): legendary collectibles.
export function signature(p, k) { const s = (SIG[p] || SIG.own)[k]; return s ? mark(p, s, 'legendary') : null; }
export const metBefore = p => D(p).games > 0 || D(p).ids.length > 0;

// After a game: count it and unlock legendary lines. Returns the lines newly unlocked.
export function gameDone(p, { won, boss }) {
  const d = D(p), L = CHAT[p] || CHAT.own, out = [];
  d.games++; if (won) { d.wins++; d.streak++; } else d.streak = 0;
  for (const x of L.legendary || []) if (((x.k === 'boss' && won && boss) || (x.k === 'streak' && won && d.streak >= 5)) && found(p, x.t)) { out.push({ t: x.t, r: 'legendary', isNew: true }); bumpNew(); }
  keepDex();
  return out;
}

// Every collectible line for a personality, with its rarity and how to find it.
export function allLines(p) {
  const L = CHAT[p] || CHAT.own, S = SIG[p] || SIG.own, out = [];
  for (const k of ['first', 'finish', 'queen']) out.push({ t: S[k], r: 'legendary', how: HUNT[k] });
  for (const [k, v] of Object.entries(L)) {
    if (k === 'legendary') for (const x of v) out.push({ t: x.t, r: 'legendary', how: HUNT[x.k] });
    else for (const t of v) out.push({ t, r: k === 'rare' || k === 'epic' ? k : 'common', how: k === 'epic' ? 'Turns up by chance after 10 games with this personality' : k === 'rare' ? 'Turns up by chance during small talk' : '' });
  }
  return out;
}
