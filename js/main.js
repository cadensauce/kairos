import { Chess } from './vendor/chess.js?v=106';
import { Board, pieceSvg, PREFS, PIECE_SETS, refreshBoards } from './board.js?v=106';
import { engine, botEngine, evaluate } from './engine.js?v=106';
import { sound, SOUND_THEMES } from './sound.js?v=106';
import { BOTS, LEVELS, LINES, VOICE, BOT_ICON, eloText, pick } from './bots.js?v=106';
import { ACC_SD, ACC_SYS, winPct, lossFor, classify, moveLabel, BAD, whyBad, whyGood, ideaOf, analyzeGame, sideAcc, rateAcc, gameTips, moveOf, uciOf, hanging, mateThreat, material, playLine, lineText, ratingFromAcc, accOf, phaseGrades, gradeOf, KINDS, LABEL, SYM, NAME, VAL } from './coach.js?v=106';
import { Link, newCode, fmtCode, fire, linkPath, parsePath, readGame, gameIdOk } from './net.js?v=106';
const BASE = () => location.origin + location.pathname.replace(/[^/]*$/, '');
import { OPENINGS, BOOK_LINES, matchOpening, SITUATIONS, countingDrill, freePieceDrill, mateDrill, checksDrill } from './learn.js?v=106';
import { WORDS, WORD_GROUPS } from './words.js?v=106';
import { PUZZLES } from './puzzles.js?v=106';
import { ENDGAMES } from './endgames.js?v=106';
import { CLASSICS } from './classics.js?v=106';
import { sendFeedback, device, logEv, bugReport } from './feedback.js?v=106';
import { CHAT, SIG, RARITY, talk, signature, metBefore, gameDone, allLines, dexOf, hasFound, newLines, seenLines } from './talk.js?v=106';
import { rudeName, account, setHooks, touched, signUp, signIn, signOut, changePassword, deleteAccount, nameProblem, pwProblem, nameTaken, syncNow, pushNow, findPlayer, getProfile, isOnline, friendState, addFriend, removeFriend, friendList, sendChallenge, dropChallenge } from './account.js?v=106';

// ---------- Helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const store = {
  get(k, d) { try { const v = localStorage.getItem('kairos:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('kairos:' + k, JSON.stringify(v)); } catch {} touched(k); },   // touched: sync to the account, if signed in
};
const P = {
  check: 'M5 12.5l4.5 4.5L19 7', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', down: 'M6 9l6 6 6-6',
  flame: 'M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.2 1.6 1 2.5 2 3 .5-3-.5-5.5 1-8.5z', medal: 'M8 3l2.5 5M16 3l-2.5 5M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 12.5l1 2 2 .3-1.5 1.4.4 2L12 17.2l-1.9 1 .4-2L9 14.8l2-.3z',
  back: 'M15 18l-6-6 6-6', save: 'M6 3h12v18l-6-4-6 4V3z', next: 'M9 18l6-6-6-6', first: 'M18 18l-6-6 6-6M6 6v12', last: 'M6 18l6-6-6-6M18 6v12',
  sound: 'M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14', mute: 'M11 5L6 9H2v6h4l5 4V5zM22 9l-6 6M16 9l6 6',
  expand: 'M8 3H3v5M21 8V3h-5M3 16v5h5M16 21h5v-5', shrink: 'M3 8h5V3M16 3v5h5M8 21v-5H3M21 16h-5v5',
  flip: 'M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4', info: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 16v-4M12 8h.01',
  home: 'M3 11l9-8 9 8M5 9v12h14V9', play: 'M6 4l14 8-14 8z', pause: 'M8 5v14M16 5v14', book: 'M4 4h6a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6a3 3 0 00-3 3v13a2 2 0 012-2h7z',
  open: 'M12 2l3 6 6 1-4.5 4 1 6.5L12 16l-5.5 3.5 1-6.5L3 9l6-1z', brush: 'M9 15l-4 4a2 2 0 01-3-3l4-4M14 4l6 6-8 8-6-6z',
  bulb: 'M9 18h6M10 22h4M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z', undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 010 10h-4', redo: 'M15 14l5-5-5-5M20 9H9a5 5 0 000 10h4',
  flag: 'M4 22V4M4 4h13l-2 4 2 4H4', share: 'M4 12v8h16v-8M16 6l-4-4-4 4M12 2v13', copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  users: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8',
  bot: 'M5 8h14v11H5zM12 4v4M9 13h.01M15 13h.01M9 16h6', chart: 'M3 3v18h18M7 14l4-4 3 3 5-6', trend: "M3 17l6-6 4 4 8-8M15 7h6v6", retry: 'M1 4v6h6M3.5 15a9 9 0 102.1-9.4L1 10',
  half: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 2v20', target: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 18a6 6 0 100-12 6 6 0 000 12zM12 14a2 2 0 100-4 2 2 0 000 4z',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12zM12 15a3 3 0 100-6 3 3 0 000 6z', x: 'M18 6L6 18M6 6l12 12',
  scale: 'M12 3v18M7 21h10M4 7h16M7 7l-3 7a3 3 0 006 0zM17 7l-3 7a3 3 0 006 0z', crown: 'M3 19h18M4 8l4 4 4-7 4 7 4-4-2 11H6z', bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
};
const I = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const KN = () => pieceSvg('n', 'w', 'kn');
const avatar = (b, cls = '') => BOT_ICON[b.icon || b.name] ? `<span class="av bi ${cls}" style="--h:${b.hue}"><svg viewBox="0 0 24 24" aria-hidden="true">${BOT_ICON[b.icon || b.name]}</svg></span>` : `<span class="av ${cls}" style="--h:${b.hue}">${b.name[0]}</span>`;
// What the bot you're playing says: its own lines when it has them, otherwise the shared ones.
// A bot's personality: the rival's from its Customize sheet, any other bot's from Game settings ('own' = its own lines).
const persOf = g => g?.bot === RIV ? (RPERS[pkey(rival().pers)] ? pkey(rival().pers) : 'funny') : pkey(S.bpers?.[botAt(g)?.name] || 'own');
// A line for this moment. A bot with a personality always stays in character (never a generic line); a bot with its
// own voice mixes its lines with friendly ones. nextLine never repeats a line until the whole list has been used.
let heard = null; // the last line picked, with its rarity, for the speech card
const botLine = (kind, shared = []) => {
  const pp = persOf(G), b = botAt(G), P = RPERS[pp];
  heard = talk(P ? pp : 'own', kind, P ? (P[2][kind] || []) : [...(VOICE[b?.name]?.[kind] || []), ...shared]);
  return heard.t;
};
const sayLine = x => { if (!x) return; heard = x; say(x.t); };
const huntKey = () => RPERS[persOf(G)] ? persOf(G) : 'own';
// Talk during the game like a person across the table: small talk early, comments on your moves, who's ahead,
// the endgame. Spaced out so it doesn't talk over itself.
function chatter() {
  if (!G || G.mode !== 'bot' || G.result) return;
  const ply = G.sans.length, gap = ply - (G.lastTalk ?? -99);
  if (gap < 3 || (gap < 7 && Math.random() > .5)) return;
  const bot = G.user === 'w' ? 'b' : 'w', m = material(C.fen()), d = bot === 'w' ? m.w - m.b : m.b - m.w;
  const pieces = C.fen().split(' ')[0].replace(/[^a-zA-Z]/g, '').length;
  let k = ply < 12 ? 'open' : pieces <= 12 && !G.saidEnd ? 'endgame' : Math.abs(d) >= 3 && Math.random() < .5 ? (d > 0 ? 'ahead' : 'behind') : Math.random() < .6 ? 'move' : 'mid';
  if (k === 'endgame') G.saidEnd = 1;
  say(botLine(k));
}
// If you think a long time, the bot says something (once per move).
function thinkTalk() {
  clearTimeout(G?.thinkT); if (!G || G.mode !== 'bot') return;
  const at = G.sans.length;
  G.thinkT = setTimeout(() => { if (G && !G.result && G.sans.length === at && C.turn() === G.user && view === 'game') say(botLine('think')); }, 25000 + Math.random() * 15000);
}
const cleanName = n => { const s = String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20); return !s ? 'Friend' : rudeName(s) ? 'Player' : s; };   // name filter
// The coach is a knight. Its name can be changed in Theme › More.
const coachName = () => cleanName(S.coachName || 'Kai').replace(/^(Friend|Player)$/, 'Kai').slice(0, 14);
// Coach voice (off by default): the device's own built-in voice reads coach notes. Nothing is downloaded or sent.
function speak(html) {
  if (!S.voice || !window.speechSynthesis) return;
  const d = document.createElement('div'); d.innerHTML = html; d.querySelectorAll('button, .cact').forEach(x => x.remove());
  const t = d.textContent.replace(/\s+/g, ' ').replace(/\?\?|!!/g, '').trim(); if (!t) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.slice(0, 400)); u.rate = 1.02; speechSynthesis.speak(u);
}
// Things that need internet say so right away when offline, instead of spinning.
const OFFLINE_OK = 'Bots, puzzles, lessons and game reviews still work offline.';
function needNet(what) { if (navigator.onLine) return false; toast(`${what} needs internet. ${OFFLINE_OK}`); return true; }
addEventListener('offline', () => toast(`You're offline. ${OFFLINE_OK}`));
addEventListener('online', () => toast("You're back online."));
// act: optional [button label, what it does], e.g. a "new games" message that opens Games.
function toast(msg, act) {
  $('.toast')?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  if (act) { t.classList.add('act'); const b = document.createElement('button'); b.className = 'lnk'; b.textContent = act[0]; b.onclick = () => { t.remove(); act[1](); }; t.append(' ', b); }
  document.body.append(t); setTimeout(() => t.remove(), act ? 7000 : 3500);
}
// Sheets work from the keyboard: focus moves into the sheet (so Tab starts there), Escape closes it like a tap outside
// does, and focus goes back to the button that opened it.
let sheetRet = null;
function openSheet(inner, cls = '') {
  closeSheet();
  const d = document.createElement('div'); d.className = 'scrim';
  d.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true" tabindex="-1">${inner}</div>`;
  d.addEventListener('click', e => { if (e.target === d) closeSheet(); });
  sheetRet = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
  document.body.append(d); const sh = d.querySelector('.sheet');
  requestAnimationFrame(() => { if (sh.isConnected && !sh.contains(document.activeElement)) sh.focus({ preventScroll: true }); });
  return sh;
}
function closeSheet() { const s = $('.scrim'); if (!s) return; const h = s.querySelector('.sheet')?._onClose; s.remove(); try { h?.(); } catch {} if (sheetRet?.isConnected) sheetRet.focus?.({ preventScroll: true }); sheetRet = null; }
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented || !$('.scrim') || $('#tour') || $('#onb')) return;
  e.preventDefault(); const dd = $('.dd-list') && $('.open > .dd-btn'); if (dd) { dd.click(); dd.focus(); } else closeSheet();   // an open dropdown closes first
});
function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#efc75e', '#ffffff', '#8fd9b0', '#f0a0a8', '#8fc3f0'];
  box.innerHTML = Array.from({ length: 60 }, () => `<i style="left:${Math.random() * 100}%;background:${cols[Math.floor(Math.random() * cols.length)]};--dx:${(Math.random() - .5) * 240}px;--r:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * .4}s"></i>`).join('');
  document.body.append(box); setTimeout(() => box.remove(), 2600);
}
function kingSq(c, color) { for (const row of c.board()) for (const p of row) if (p && p.type === 'k' && p.color === color) return p.square; }
const checkOf = c => c.inCheck() ? kingSq(c, c.turn()) : null;
// A tiny buzz on phones that support it (Android): a light tap for a move, a firmer one for captures and checks.
// Phones block vibration until the page has been tapped once (and log an error), e.g. when a saved game resumes on load.
const buzz = ms => { if (S.buzz !== false && IS_MOBILE && !document.hidden && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(ms); } catch {} };
function moveSound(mv, c) { buzz(c.isCheckmate() ? [25, 60, 25] : c.inCheck() || mv.captured ? 22 : 10); sound.play(c.isCheckmate() ? 'capture' : c.inCheck() ? 'check' : mv.promotion ? 'promote' : mv.flags.includes('k') || mv.flags.includes('q') ? 'castle' : mv.captured ? 'capture' : 'move'); }
function capsHtml(fen, color) {
  const start = { p: 8, n: 2, b: 2, r: 2, q: 1 }, cnt = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
  for (const ch of fen.split(' ')[0]) { const t = ch.toLowerCase(); if (cnt.w[t] != null) cnt[ch === t ? 'b' : 'w'][t]++; }
  const m = material(fen), opp = color === 'w' ? 'b' : 'w', adv = color === 'w' ? m.w - m.b : m.b - m.w;
  return ['q', 'r', 'b', 'n', 'p'].flatMap(t => Array(Math.max(0, start[t] - cnt[opp][t])).fill(t)).map(t => pieceSvg(t, opp, 'mini')).join('') + (adv > 0 ? `<span class="adv">+${adv}</span>` : '');
}
function lastOf(c) { const h = c.history({ verbose: true }); const l = h[h.length - 1]; return l ? { from: l.from, to: l.to } : null; }
// How many moves from the start follow a known opening line (those moves are labelled Book). Uses the full
// opening list (data/openings.json, about 3,400 named lines); until it has loaded, the built-in openings.
let BOOK = null;
function bookPly(g) {
  const s = g?.sans || []; if (g?.start) return 0;
  if (!BOOK && ECO_DB) { BOOK = new Set(); for (const k of Object.keys(ECO_DB)) { const p = k.split(' '); for (let i = 1; i <= p.length; i++) BOOK.add(p.slice(0, i).join(' ')); } }
  if (!BOOK) { loadEco(); return matchOpening(s)?.k || 0; }
  let k = 0; while (k < s.length && BOOK.has(s.slice(0, k + 1).join(' '))) k++;
  return k;
}
function replay(sans, start) {
  const c = new Chess(start || undefined), fens = [c.fen()], moves = [], legal = [];
  for (const s of sans) { legal.push(c.moves().length); moves.push(c.move(s)); fens.push(c.fen()); }
  return { fens, moves, legal };
}

// ---------- Settings ----------
const BOARDS = {
  walnut: ['Walnut', '#ead8b9', '#b48a62'], sand: ['Sand', '#f0e2c4', '#c29b63'], slate: ['Slate', '#b5b5bb', '#6f6f78'], sea: ['Sea', '#dce5ea', '#7f9cad'],
  meadow: ['Meadow', '#e4e8cf', '#7f9a62'], mint: ['Mint', '#e3f1ea', '#6fa89a'], ice: ['Ice', '#e8eef4', '#8aa4bf'], plum: ['Plum', '#ece0ed', '#9c7fa4'],
  coral: ['Coral', '#f3ddd2', '#c97f6b'], rose: ['Rose', '#f4dede', '#c48b95'], stone: ['Stone', '#d8d4cc', '#8c857a'], night: ['Night', '#6b7080', '#454956'],
};
const BGS = { charcoal: ['Charcoal', '#101012'], midnight: ['Midnight', '#0d1220'], forest: ['Forest', '#0e1511'], wine: ['Wine', '#170e12'], slate: ['Slate', '#13161b'], mocha: ['Mocha', '#17120f'], black: ['Pure black', '#000000'], graphite: ['Graphite', '#1c1c20'], ocean: ['Ocean', '#081a1f'], navy: ['Navy', '#0a1430'], twilight: ['Twilight', '#140f2a'], plum: ['Plum', '#1c0f22'], ember: ['Ember', '#1f0f0b'], olive: ['Olive', '#14170b'], rose: ['Rose', '#220d17'], steel: ['Steel', '#16202a'] };
const ANIM = { off: 0, fast: 120, normal: 240, slow: 480, vslow: 800 };
const BOTWAIT = { fast: [150, 250], normal: [350, 450], slow: [1100, 900] };
const DEF = { whatsNew: true, voice: false, coachName: '', bpers: {}, look: 'minimal', accent: 'blue', rated: true, gtype: "practice", bot: 2, bstyle: 'normal', c960: false, buzz: true, color: 'w', coach: true, theme: 'walnut', bg: 'charcoal', set: 'cburnett', name: '', time: 'none', autoFlip: true, coords: true, dots: true, last: true, anim: 'normal', botSpeed: 'normal', autoQueen: false, explain: true, size: 100, snd: 'wood', vol: 80, soundOn: true, ts: 'normal', hc: false, hl: 'theme', btime: 'none', bcm: 5, bci: 3 };
// Saves from v0.2 used an 8-bot list; map them onto the new list once.
if (store.get('botsV', 1) < 2) {
  const map = [0, 1, 2, 4, 6, 8, 10, 15], fix = g => { if (g && g.mode === 'bot' && map[g.bot] != null) g.bot = map[g.bot]; return g; };
  store.set('games', store.get('games', []).map(fix)); store.set('current', fix(store.get('current', null)));
  const ob = store.get('bot', null); if (ob != null && map[ob] != null) store.set('prefs', { ...store.get('prefs', {}), bot: map[ob] });
  store.set('botsV', 2);
}
// First visit: nothing saved yet. The welcome setup shows once (it can be skipped; skipping keeps the Minimal look).
const FIRST_VISIT = !store.get('prefs', null) && !store.get('games', []).length && !store.get('onb', 0);
const S = { ...DEF, ...store.get('prefs', {}), flip: false };
// One-time tidy-up of old saved settings (0.62): piece movement back to Normal for everyone, once.
if (!store.get('mig62', 0)) { S.anim = 'normal'; store.set('prefs', { ...store.get('prefs', {}), anim: 'normal' }); store.set('mig62', 1); }
// Board size: 100% is the biggest board that fits the screen (the same on every screen). Older versions went up to 170%,
// which ran off the edge, so those come back to 100%.
S.size = Math.min(100, Math.max(60, +S.size || 100));
// 0.26: the old default piece set looked blocky on phones; move people who never picked a set to Classic (once).
if (!store.get('setMig', 0)) { const p = store.get('prefs', {}); if (S.set === 'mpchess') { S.set = p.set = 'cburnett'; store.set('prefs', p); } store.set('setMig', 1); }
if (!(S.bot >= 0 && S.bot < BOTS.length)) S.bot = DEF.bot;
if (!BOARDS[S.theme]) S.theme = DEF.theme;
if (!PIECE_SETS[S.set]) S.set = DEF.set;
// Anti-cheat: during a game, hide the pieces whenever Kairos isn't in front (a snipping tool, another app or tab)
// and when a screenshot shortcut starts: Windows key (Win+Shift+S), Ctrl+Shift together (Chromebook partial
// screenshot), Print Screen / Show windows if the system passes them on. Chromebook screen capture also takes focus. Browsers can't see phone
// screenshots or the Print Screen key before the picture is taken, so this is a deterrent, not a lock.
const guarded = () => view === 'game' && G && !G.result && G.mode !== 'local' && G.viewPly == null;
let unhideT = null;
// Admin tools (Theme › More) exist only for the owner's account. Sign-in is checked against the real login when the
// app starts, so the name can't just be typed in. "Allow screenshots" turns the hiding off on that device.
const ADMIN_NAMES = ['caden'];
const isAdmin = () => ADMIN_NAMES.includes((account()?.name || '').toLowerCase());
const adminShots = () => isAdmin() && !!store.get('admin', null)?.shots;
const hidePcs = on => { clearTimeout(unhideT); document.body.classList.toggle('nopcs', !!on && guarded() && !adminShots()); };
addEventListener('blur', () => hidePcs(true));
addEventListener('focus', () => { unhideT = setTimeout(() => hidePcs(false), 150); });
document.addEventListener('visibilitychange', () => { if (document.hidden) hidePcs(true); });
const SHOT_KEYS = ['Meta', 'OS', 'PrintScreen', 'LaunchApplication1'];
const shotKey = e => SHOT_KEYS.includes(e.key) || (e.ctrlKey && e.shiftKey) || (e.ctrlKey && e.key === 'F5');
addEventListener('keydown', e => { if (shotKey(e)) hidePcs(true); }, true);
addEventListener('keyup', e => { if (SHOT_KEYS.includes(e.key) || e.key === 'Control' || e.key === 'Shift') unhideT = setTimeout(() => { if (document.hasFocus()) hidePcs(false); }, 1200); }, true);
document.addEventListener('pointerdown', () => { if (document.body.classList.contains('nopcs') && document.hasFocus()) hidePcs(false); }, true);
// Board resize handle (computer screens): drag the board's bottom-right corner. Same setting as Board size in Settings.
document.addEventListener('pointerdown', e => {
  const hd = e.target.closest?.('.bsz'); if (!hd || e.button !== 0) return;
  e.preventDefault(); const b = document.querySelector('#board'), w0 = b.getBoundingClientRect().width, s0 = S.size, x0 = e.clientX, y0 = e.clientY;
  const max = 100; document.body.classList.add('resizing');
  const mv = ev => { const d = Math.max(ev.clientX - x0, ev.clientY - y0); S.size = clamp(Math.round(s0 * (w0 + d) / w0), 60, max); document.documentElement.style.setProperty('--bscale', S.size / 100); };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); document.body.classList.remove('resizing'); save(); board?.refresh?.(); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up);
});
document.addEventListener('dblclick', e => { if (!e.target.closest?.('.bsz')) return; S.size = 100; document.documentElement.style.setProperty('--bscale', 1); save(); });
function save() { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; store.set('prefs', o); }
// Main color for the Colorful look (buttons, menu, highlights).
const ACCENTS = { blue: ['Blue', '#4aa3ff'], green: ['Green', '#6cc551'], purple: ['Purple', '#a87bff'], orange: ['Orange', '#ff9d3a'], pink: ['Pink', '#ff6f9c'], teal: ['Teal', '#2fcfbf'], red: ['Red', '#f25c54'] };
let lookKey = null;
function apply() {
  const h = document.documentElement;
  { const k = [S.look, S.accent, S.bg, S.theme].join('|'); if (lookKey && k !== lookKey) { h.classList.add('lookfx'); clearTimeout(apply.t); apply.t = setTimeout(() => h.classList.remove('lookfx'), 600); } lookKey = k; }
  h.dataset.look = S.look === 'minimal' ? 'minimal' : 'colorful'; h.dataset.accent = ACCENTS[S.accent] ? S.accent : 'blue'; h.dataset.theme = S.theme; h.dataset.bg = S.bg; h.dataset.ts = S.ts; h.dataset.hl = S.hl; h.toggleAttribute('data-hc', !!S.hc);
  Object.assign(PREFS, { set: S.set, coords: S.coords, dots: S.dots, last: S.last, autoQueen: S.autoQueen, ms: ANIM[S.anim] ?? 220 });
  h.style.setProperty('--move-ms', PREFS.ms + 'ms'); h.style.setProperty('--bscale', S.size / 100);
  sound.config(S.snd, S.vol / 100, S.soundOn);
  refreshBoards(); chrome();
}
// ---------- Device: the "Get the app" offer only appears on phones and tablets, never on computers ----------
const UA = navigator.userAgent;
const IOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ANDROID = /Android/i.test(UA);
const IS_APP = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || !!window.__TAURI__ || !!window.__TAURI_INTERNALS__;
if (IS_APP && /android/i.test(navigator.userAgent)) document.documentElement.classList.add('droid');
const IS_MOBILE = IOS || ANDROID || (matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches && Math.min(screen.width, screen.height) < 820);
const showGetApp = () => IS_MOBILE && !IS_APP;
// The Windows app is offered quietly (a button in Theme > More), only in a Windows browser, never as a pop-up.
const showWinApp = () => !IS_MOBILE && !IS_APP && /Windows/i.test(UA);
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
addEventListener('appinstalled', () => { installEvt = null; store.set('appDismissed', 1); toast('Kairos is installed'); });
function appSheet() {
  const body = IOS
    ? `<p>Put Kairos on your home screen. It opens full screen like any other app and works offline.</p>
      <ol class="steps"><li><b>Tap Share</b><span>The square with an arrow, in Safari's toolbar.</span></li><li><b>Tap Add to Home Screen</b><span>Scroll down the list if you don't see it.</span></li><li><b>Tap Add</b><span>Kairos shows up on your home screen.</span></li></ol>
      <p class="tiny">Use Safari. Other iPhone browsers may not offer Add to Home Screen.</p>`
    : `<p>Two ways to get Kairos on your phone:</p>
      <div class="stack" style="margin-top:0">${installEvt ? `<button class="btn primary big" id="inst">Install from the browser</button>` : `<div class="card"><b>From the browser</b><p class="sub" style="margin:4px 0 0">Open the browser menu (⋮) and tap <b>Install app</b> or <b>Add to Home screen</b>.</p></div>`}
      ${ANDROID ? `<a class="btn big" href="get.html">Download the Android app (APK)</a>` : ''}</div>
      <p class="tiny" style="margin-top:12px">The browser install is quickest and updates itself.${ANDROID ? ' The APK is a full Android app.' : ''}</p>`;
  const sh = openSheet(`<h2>Get the Kairos app</h2>${body}<div class="stack"><button class="btn big" id="cl">Close</button></div>`);
  sh.querySelector('#cl').onclick = closeSheet;
  sh.querySelector('#inst')?.addEventListener('click', async () => {
    const e = installEvt; if (!e) return; e.prompt();
    const r = await e.userChoice.catch(() => null); installEvt = null; closeSheet();
    if (r?.outcome === 'accepted') toast('Installing Kairos…');
  });
}


const TIMES = { none: null, '1+0': { base: 60000, inc: 0 }, '2+1': { base: 120000, inc: 1000 }, '3+2': { base: 180000, inc: 2000 }, '5+0': { base: 300000, inc: 0 }, '10+0': { base: 600000, inc: 0 } };
const TIME_LABEL = { none: 'No clock', '1+0': '1 min', '2+1': '2 | 1', '3+2': '3 | 2', '5+0': '5 min', '10+0': '10 min' };
// Label for any clock, including custom ones that aren't in the list above (5.5 min, 7 | 3).
const tcLabel = t => { const k = Object.keys(TIMES).find(k => TIMES[k] && TIMES[k].base === t.base && TIMES[k].inc === t.inc); if (k) return TIME_LABEL[k]; const m = +(t.base / 60000).toFixed(2), s = (t.inc || 0) / 1000; return s ? `${m} | ${s}` : `${m} min`; };
const BCLOCK = [['none', 'Off'], ['1+0', '1 min'], ['2+1', '2 | 1'], ['3+2', '3 | 2'], ['10+0', '10 min'], ['custom', 'Custom']];
// The clock for a bot game: a preset, or your own minutes + seconds added per move.
const botTime = () => S.btime === 'custom' ? { base: Math.round(S.bcm * 60000), inc: Math.round(S.bci * 1000) } : TIMES[S.btime] || null;
const speedName = t => { const s = t.base / 1000 + 40 * t.inc / 1000; return s < 180 ? 'Bullet' : s < 480 ? 'Blitz' : s < 1500 ? 'Rapid' : 'Classical'; };
const DEMO = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'cxd4', 'Bb4+', 'Nc3', 'Nxe4', 'O-O'];
let view = 'home', G = null, C = null, board = null, R = null, link = null, timers = [], thinking = null, D = null, L = null;

// ---------- Shell + screens ----------
const NAV = [['home', 'Home', 'home'], ['bots', 'Play', 'play'], ['learn', 'Learn', 'book'], ["games", "Games", "chart"], ["progress", "Progress", "trend"], ["theme", "Theme", "brush"]];
const TABS = ["home", "bots", "learn", "games", "progress", "theme"];
function shell() {
  $('#side').innerHTML = `<i class="navind" aria-hidden="true"></i><button class="brand" data-nav="home" aria-label="Home"><span class="mark">${KN()}</span><b>Kairos</b></button>` +
    NAV.map(([k, l, ic]) => `<button class="nv" data-nav="${k}">${I(ic)}<span>${l}</span></button>`).join('') +
    `<div class="grow"></div><button class="nv" data-sound>${I('sound')}<span>Sound</span></button>`;
  $('#tabs').innerHTML = '<i class="navind" aria-hidden="true"></i>' + TABS.map(k => { const [, l, ic] = NAV.find(n => n[0] === k); return `<button class="nv" data-nav="${k}">${I(ic)}<span>${l}</span></button>`; }).join('');
  $$('[data-nav]').forEach(b => b.onclick = () => go(b.dataset.nav));
  addEventListener('resize', () => moveNavInd(false)); document.fonts?.ready.then(() => moveNavInd(false));
}
// Tapping what's already picked (the menu button for the page you're on, the current tab, bot, color or option) does
// nothing, instead of redrawing the page and replaying its animations and sound. The menu button scrolls back to the top.
document.addEventListener('click', e => {
  const b = e.target.closest?.('#side [data-nav], #tabs [data-nav], [data-v], [data-bot], [data-tab]'); if (!b || b.disabled) return;
  const nav = b.matches('[data-nav]'), on = nav ? b.dataset.nav === view : b.getAttribute('aria-pressed') === 'true' || (b.matches('[data-tab]') && b.classList.contains('on'));
  if (!on) return;
  e.stopPropagation(); e.preventDefault();
  if (nav) window.scrollTo({ top: 0, behavior: 'smooth' });
}, true);
// The highlight behind the current menu button slides from the old button to the new one.
function moveNavInd(animate = true) {
  for (const box of [$('#side'), $('#tabs')]) {
    const ind = box?.querySelector('.navind'), b = box?.querySelector('.nv.on');
    if (!ind) continue;
    if (!b || !b.offsetWidth) { ind.style.opacity = 0; continue; }
    if (!animate || ind.style.opacity !== '1') ind.style.transition = 'none';
    ind.style.width = b.offsetWidth + 'px'; ind.style.height = b.offsetHeight + 'px';
    ind.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`; ind.style.opacity = 1;
    if (ind.style.transition === 'none') { ind.offsetWidth; ind.style.transition = ''; }
  }
}
function go(k) {
  if (view === 'game' && G?.mode === 'online' && !G.result) return goBack(() => go(k));
  ({ home: showHome, bots: showBots, friend: showFriend, learn: showLearn, puzzles: showPuzzles, openings: showOpenings, games: showGames, progress: showProgress, theme: showTheme, account: () => showAccount(), friends: showFriends })[k]?.();
}
let lastScreen = 'home';
function screen(name, html, { wide = false, focus = false, nav = name } = {}) {
  navPush(); timers.forEach(clearInterval); timers = []; closeSheet(); board = null;
  if (name !== 'drill') D = null;
  if (name !== 'lesson') L = null;
  nav = { friend: 'bots', invite: 'bots', join: 'bots', friends: 'bots', account: 'theme', profile: 'games', openings: 'learn', lesson: 'learn', puzzles: 'learn', puzzle: 'learn' }[nav] || nav;
  if (name !== view) logEv('screen ' + name); if (name !== 'feedback') lastScreen = name;
  view = name; app.className = 'app' + (wide ? ' wide' : '');
  $$('[data-nav="progress"]').forEach(b => b.classList.toggle('hasnew', newLines() > 0));
  document.body.classList.toggle('focus', focus);
  app.innerHTML = `<div class="screen">${html.includes('<header class="top"') ? '' : `<header class="top appbar phone-only"><span class="mark">${KN()}</span><b class="grow">Kairos</b><button class="ib" data-sound aria-label="Sound"></button></header>`}${html}</div>`; window.scrollTo(0, 0);
  $$('.nv[data-nav]').forEach(b => b.classList.toggle('on', b.dataset.nav === nav)); moveNavInd();
  $$('#app [data-home]').forEach(b => b.onclick = () => (navStack.length && !(view === 'game' && G?.mode === 'online' && !G.result) ? history.back() : goBack()));
  chrome();
  requestAnimationFrame(fitBoard); fitObs();
}
// Computer screens: size the board so the board, name bars and buttons fit on one screen without scrolling. It measures
// what's really above and below the board on each screen (game, review, replay, lessons). Board size above 100% in
// Settings (or the corner handle) can still make it bigger than the screen on purpose.
function fitBoard() {
  const root = document.documentElement;
  if (innerWidth < 1000) { root.style.setProperty('--fitH', 'initial'); return; }
  const st = document.querySelector('#app .stage') || document.querySelector('#app .lboard'), bd = st && st.querySelector('#board');
  if (!st || !bd) return;
  const r = st.getBoundingClientRect(), b = bd.getBoundingClientRect(); if (!b.height) return;
  const extra = r.height - b.height, top = r.top + scrollY, pad = (parseFloat(getComputedStyle(app).paddingBottom) || 0) + 8;
  const fit = Math.max(300, Math.floor(innerHeight - top - extra - pad));
  if (Math.abs((parseFloat(root.style.getPropertyValue('--fitH')) || 0) - fit) > 1) root.style.setProperty('--fitH', fit + 'px');
  for (const sd of document.querySelectorAll('#app .side, #app .lside')) { const t = sd.getBoundingClientRect().top + scrollY; sd.style.maxHeight = Math.max(300, innerHeight - t - pad) + 'px'; }
}
let fitRO = null;
function fitObs() {
  if (fitRO) fitRO.disconnect();
  if (typeof ResizeObserver !== 'function') return;
  const st = document.querySelector('#app .stage') || document.querySelector('#app .lboard'); if (!st) return;
  fitRO = new ResizeObserver(() => requestAnimationFrame(fitBoard)); fitRO.observe(st); for (const s of st.children) if (s.id !== 'board') fitRO.observe(s);
}
addEventListener('resize', () => requestAnimationFrame(fitBoard));
function chrome() {
  $$('[data-sound]').forEach(b => { const s = b.querySelector('span'); b.querySelector('svg')?.remove(); b.insertAdjacentHTML('afterbegin', I(sound.on ? 'sound' : 'mute')); if (s) s.textContent = sound.on ? 'Sound' : 'Muted'; b.setAttribute('aria-label', sound.on ? 'Mute sounds' : 'Turn sounds on'); b.onclick = () => { S.soundOn = !S.soundOn; save(); apply(); }; });
  $$('[data-fs]').forEach(b => { const s = b.querySelector('span'); b.querySelector('svg')?.remove(); b.insertAdjacentHTML('afterbegin', I(document.fullscreenElement ? 'shrink' : 'expand')); if (s) s.textContent = document.fullscreenElement ? 'Exit full' : 'Full screen'; b.setAttribute('aria-label', 'Full screen'); b.onclick = toggleFS; });
}
function topbar(title, extra = '') {
  return `<header class="top"><button class="ib" data-home aria-label="Back">${I('back')}</button><div class="grow title">${title}</div>${extra}<button class="ib phone-only" data-sound></button>${document.fullscreenEnabled ? '<button class="ib" data-fs></button>' : ''}</header>`;
}
function pageHead(title, sub = '') { return `<header class="phead"><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</header>`; }
function toggleFS() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => toast("Full screen isn't available here"));
}
document.addEventListener('fullscreenchange', chrome);
function seg(name, opts, val) { return `<div class="seg" data-seg="${name}">${opts.map(([k, l]) => `<button class="btn" data-v="${k}" aria-pressed="${k === val}">${l}</button>`).join('')}</div>`; }
function bindSeg(name, fn) { const el = $(`[data-seg="${name}"]`); el?.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { el.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); sound.play('pop'); fn(b.dataset.v); }); }
const sw = (id, title, sub, on) => `<label class="switch-row"><span class="grow"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><i class="sw"></i></label>`;
function goBack(after) {
  if (view === 'game' && G && G.mode === 'online' && !G.result) {
    const sh = openSheet(`<h2>Leave this game?</h2><p>Leaving counts as resigning.</p><div class="stack"><button class="btn primary big" id="y">Resign and leave</button><button class="btn big" id="n">Stay</button></div>`);
    sh.querySelector('#n').onclick = closeSheet;
    sh.querySelector('#y').onclick = () => { link?.send({ t: 'resign' }); finish(G.user === 'w' ? '0-1' : '1-0', 'Resigned', true); closeLink(); (after || showHome)(); };
    return;
  }
  if (view === 'watch') { W = null; closeLink(); return showHome(); }
  if (view === 'invite') closeLink();
  if (view === 'lesson') return showOpenings();
  if (view === "analysis" || view === "coords") return showLearn();
  if (view === 'situation' || view === 'drill' || view === 'words' || view === 'endgame') return showLearn();
  if (view === 'puzzle') return showPuzzles();
  if (view === 'replay') return showGames();
  if (view === 'openings' || view === 'puzzles') return showLearn();
  if (view === 'friend') return showBots();
  if (view === 'word' || view === 'wquiz') return showWords();
  showHome();
}
function closeLink() { link?.close(); link = null; if (CH) { dropChallenge(CH); CH = null; } }

// ---------- Home ----------
function outcome(g) {
  if (g.result === '1/2-1/2') return 'draw';
  if (g.mode === 'local') return g.result === '1-0' ? 'white' : 'black';
  return (g.result === '1-0') === (g.user === 'w') ? 'win' : 'loss';
}
const oppNameOf = g => g.mode === "import" ? String(g.oppName || "Opponent").replace(/[<>]/g, "").slice(0, 30) : g.mode === 'bot' ? botAt(g)?.name || 'Bot' : g.mode === 'online' ? cleanName(g.oppName) : 'Two players';
const mvN = n => n + (n === 1 ? ' move' : ' moves');
function gameRow(g) {
  const o = outcome(g), acc = g.acc && (g.mode === 'local' ? null : g.acc[g.user]);
  const word = { win: 'W', loss: 'L', draw: '½', white: 'W', black: 'B' }[o];
  const title = g.mode === 'local' ? `${o === 'draw' ? 'Draw' : o === 'white' ? 'White won' : 'Black won'} · two players` : `${o === 'win' ? 'Won' : o === 'loss' ? 'Lost' : 'Drew'} vs ${esc(oppNameOf(g))}`;
  return `<button class="row" data-game="${g.id}"><span class="res ${o}">${word}</span><span class="grow"><b>${title}</b><small>${g.src ? SRC[g.src] + " · " : ""}${esc(g.reason)} · ${(n => n + (n === 1 ? ' move' : ' moves'))(Math.ceil(g.sans.length / 2))} · ${new Date(g.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small></span>${acc != null ? `<span class="acc-pill">${Math.round(acc)}%</span>` : `<span class="sub">Review</span>`}${I('next')}</button>`;
}
function bindGames() { $$('[data-game]').forEach(el => el.onclick = () => openReview(+el.dataset.game)); }
function showHome() {
  checkBadges();
  const games = store.get('games', []), cur = store.get('current', null);
  ensureSummaries(games);
  const wins = games.filter(g => outcome(g) === 'win').length;
  const h = new Date().getHours(), hi = h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const curName = cur ? (cur.mode === 'bot' ? 'vs ' + (BOTS[cur.bot]?.name || 'bot') : 'Two-player game') : '';
  const b = BOTS[S.bot], elo = games.length ? projectElo(ownGames(games).slice(0, 15), true) : null;
  // One clear thing to do: play (or carry on with your game). Everything else is one tap away.
  const main = cur
    ? `<button class="btn primary big" id="cont">${I('play')} Continue ${esc(curName)} <span class="chip dark">move ${Math.floor(cur.sans.length / 2) + 1}</span></button>
       <div class="cta2"><button class="btn" id="qPlay">New game</button><button class="btn" id="qFriend">${I('users')} Play a friend</button></div>`
    : `<button class="btn primary big" id="qPlay">${I('play')} Play ${b.name} <span class="chip dark">${eloText(b)}</span></button>
       <div class="cta2"><button class="btn" data-nav2="bots">${I('bot')} Choose a bot</button><button class="btn" id="qFriend">${I('users')} Play a friend</button></div>`;
  screen('home', `
    ${showGetApp() && !store.get('appDismissed', 0) ? `<div class="card getapp"><span class="mark">${KN()}</span><span class="grow"><b>Get the Kairos app</b><small>Full screen, works offline.</small></span><button class="btn primary sm" id="getApp">Get it</button><button class="ib" id="noApp" aria-label="Not now">${I('x')}</button></div>` : ''}
    ${showWinApp() && !store.get('winDismissed', 0) ? `<div class="card getapp winapp"><span class="mark">${KN()}</span><span class="grow"><b>Kairos for Windows</b><small>Updates itself. Free.</small></span><a class="btn sm" href="get.html?windows">Download</a><button class="ib" id="noWin" aria-label="Don't show again">${I('x')}</button></div>` : ''}
    <div class="home2">
      <section class="card hero2">
        <div class="hcopy"><p class="eyebrow">${hi}${S.name ? ', ' + esc(S.name) : ''}</p><h1>${cur ? 'Your game is waiting' : 'Ready for a game?'}</h1>
          <div class="cta">${main}</div></div>
        <div class="hb"><div id="hb"></div></div>
      </section>
      <div class="hlinks">
        ${games.length || streakInfo().n ? (s => `<button class="card hsum hstrk" id="toStreak"><span class="sfl${s.today ? ' on' : ''}">${I('flame')}</span><span class="grow"><b>${s.n ? `${s.n}-day streak` : 'Start a streak'}</b><small>${s.today ? 'Done for today' : 'Play or solve a puzzle today'} · ${Object.keys(store.get('badgesGot', {})).length} of ${BADGES.length} badges</small></span>${I('next')}</button>`)(streakInfo()) : ''}
        ${(n => `<button class="card hsum" id="toDaily"><span class="ti">${I('bulb')}</span><span class="grow"><b>Daily</b><small>Puzzle, opening and game · ${n === 3 ? 'all done today' : `${n} of 3 done`}${streakInfo().n > 1 ? ` · ${streakInfo().n}-day streak` : ''}</small></span>${n < 3 ? '<span class="chip">New</span>' : ''}${I('next')}</button>`)(dailyCount())}
        ${!store.get('fbAsk', false) && allDays().length >= 3 ? `<div class="card fbask"><span class="cav">${KN()}</span><span class="grow"><b>Enjoying Kairos?</b><small>Tell us one thing to make it better. It takes a minute.</small><span class="dlbtns"><button class="btn sm primary" id="fbaGo">Tell us</button><button class="btn sm" id="fbaNo">Not now</button></span></span></div>` : ''}
        ${games.length ? `<button class="card hsum" id="toProg"><span class="ti">${I('trend')}</span><span class="grow"><b>${games.length} game${games.length > 1 ? 's' : ''} · ${wins} win${wins === 1 ? '' : 's'}</b><small>Projected Elo ${elo?.elo == null ? '–' : elo.elo + (elo.n < ELO_STEADY ? '?' : '')}</small></span>${I('next')}</button>` : ''}
        ${(w => w ? `<button class="card hsum" id="toFocus"><span class="ti">${I('target')}</span><span class="grow"><b>Focus: ${esc((w.A || AREAS[w.k]).title)}</b><small>${esc(w.stat)}</small></span>${I('next')}</button>` : '')(homeFocus(games))}
        <div class="card hnav">
          <button data-nav2="puzzles"><span class="ti">${I('target')}</span><span class="grow"><b>Puzzles</b><small>Daily puzzle and more at your level</small></span>${I('next')}</button>
          <button data-nav2="learn"><span class="ti">${I('book')}</span><span class="grow"><b>Learn</b><small>Openings, drills and endgames</small></span>${I('next')}</button>
          <button data-nav2="games"><span class="ti">${I('chart')}</span><span class="grow"><b>Your games</b><small>${games.length ? 'Review and see what to fix' : 'Finished games show up here'}</small></span>${I('next')}</button>
          <button data-nav2="${account() ? 'friends' : 'account'}"><span class="ti">${I('users')}</span><span class="grow"><b>${account() ? 'Friends' : 'Account'}</b><small>${account() ? 'See who\'s online and challenge them' : 'Optional: keep your games on every device'}</small></span>${I('next')}</button>
        </div>
      </div>
    </div>
    <p class="foot">Kairos is free and runs on your device. Not affiliated with any chess site or federation. <button id="abt">About &amp; licences</button> · <button id="fbHome">Report a bug or suggest an idea</button></p>`, { wide: true });
  $('#fbHome')?.addEventListener('click', () => showFeedback('idea'));
  const hb = new Board($('#hb'), { static: true });
  // With a game in progress the board shows that game; otherwise a short demo game plays on a loop.
  let shown = false;
  if (cur) try { const c = new Chess(cur.start || undefined); let m = null; for (const s of cur.sans) m = c.move(s); hb.setFlip(cur.mode === 'bot' && cur.user === 'b'); hb.set(c.fen(), { animate: false, last: m ? { from: m.from, to: m.to } : null, check: checkOf(c) }); shown = true; } catch {}
  if (!shown) {
    let c = new Chess(), i = 0; hb.set(c.fen(), { animate: false }); hb.deal();
    timers.push(setInterval(() => {
      if (i >= DEMO.length) { c = new Chess(); i = 0; hb.set(c.fen(), { animate: false }); hb.deal(); return; }
      const m = c.move(DEMO[i++]); hb.set(c.fen(), { last: { from: m.from, to: m.to }, check: checkOf(c) });
    }, 1300));
  }
  $$('[data-nav2]').forEach(el => el.onclick = () => go(el.dataset.nav2));
  $('#qPlay').onclick = () => startGame({ mode: 'bot', bot: S.bot, user: S.color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : S.color, time: botTime(), ...c960Cfg() });
  $('#qFriend').onclick = showFriend;
  $('#cont')?.addEventListener('click', resumeGame);
  $('#abt').onclick = about;
  $('#toProg')?.addEventListener('click', showProgress); $('#toDaily')?.addEventListener('click', showDaily);
  $('#fbaGo')?.addEventListener('click', () => { store.set('fbAsk', Date.now()); showFeedback('idea'); });
  $('#fbaNo')?.addEventListener('click', () => { store.set('fbAsk', Date.now()); $('.fbask')?.remove(); });
  $('#toStreak')?.addEventListener('click', () => { ptab = 'overview'; showProgress(); requestAnimationFrame(() => $('#streakH')?.scrollIntoView({ block: 'start' })); });
  $('#getApp')?.addEventListener('click', appSheet);
  $('#noApp')?.addEventListener('click', () => { store.set('appDismissed', 1); $('.getapp:not(.winapp)')?.remove(); });
  $('#noWin')?.addEventListener('click', () => { store.set('winDismissed', 1); $('.winapp')?.remove(); toast('Hidden. You can still get it in Theme > More.'); });
}
function showGames() {
  const games = store.get('games', []);
  screen('games', `${pageHead('Your games', games.length ? 'Tap a game to see the full review.' : '')}<div class="gacts"><button class="btn sm" id="toImport">${I("share")} Import from Lichess or Chess.com</button><button class="btn sm" id="toPaste">${I("copy")} Paste a game (PGN)</button><button class="btn sm" id="toAnalysis">${I("flip")} Analysis board</button><button class="btn sm" id="toLookup">${I("users")} Look up a player</button></div>${linkedHtml()}<div class="list">${games.length ? games.map(gameRow).join('') : '<p class="sub" style="padding:24px 0">No games yet. Finished games show up here so you can review them.</p>'}</div>${watchedList()}`);
  bindGames();
  $$('[data-wg]').forEach(b => b.onclick = () => showReplay(+b.dataset.wg, true));
  $("#toImport").onclick = importSheet; $("#toPaste").onclick = pasteSheet; $("#toAnalysis").onclick = () => showAnalysis(); $('#toLookup').onclick = () => showLookup();
  $$('[data-unlink]').forEach(b => b.onclick = () => { linkAccount(b.dataset.unlink, '', false); toast('Stopped. Import again any time to turn it back on.'); showGames(); });
  autoImport();
}

// Chess960: the back-rank pieces start in a random order (bishops on opposite colors, king between the rooks), the
// same for both sides. Openings you know don't help, so it's all thinking. No castling in this version, and these
// games don't count toward your Elo.
function fen960() {
  for (;;) {
    const r = Array(8).fill(null), rnd = a => a[Math.floor(Math.random() * a.length)], free = () => r.map((x, i) => x ? -1 : i).filter(i => i >= 0);
    r[rnd([0, 2, 4, 6])] = 'b'; r[rnd([1, 3, 5, 7])] = 'b'; r[rnd(free())] = 'q'; r[rnd(free())] = 'n'; r[rnd(free())] = 'n';
    const [a, b, c] = free(); r[a] = 'r'; r[b] = 'k'; r[c] = 'r';
    const back = r.join(''); if (back !== 'rnbqkbnr') return `${back}/pppppppp/8/8/8/8/PPPPPPPP/${back.toUpperCase()} w - - 0 1`;
  }
}
const c960Cfg = () => S.c960 ? { fen: fen960(), c960: true, rated: false } : {};

// ---------- Bot ladder: beat each bot to unlock the next one, from the weakest up to the final boss. Only wins count;
// a draw or a loss just means try again. Saved on this device (and synced with your account like other progress).
const ladder = () => store.get('ladder', { rung: 0 });
function ladderWin(i) {
  const l = ladder();
  if (i === l.rung) { if (i < BOTS.length - 1) l.rung = i + 1; else l.done = 1; store.set('ladder', l); return true; }
  return false;
}
const ladderNext = () => Math.min(ladder().rung, BOTS.length - 1);
const playLadder = () => startGame({ mode: 'bot', bot: ladderNext(), user: Math.random() < .5 ? 'w' : 'b', time: botTime(), ladder: true });
function showLadder() {
  const l = ladder(), cur = ladderNext();
  screen('ladder', `${topbar('Bot ladder')}<p class="sub pgsub">Beat each bot to unlock the next one, all the way up to ${BOTS[BOTS.length - 1].name}. Only wins count. You get a random color each game.</p>
    <div class="card ladhead"><div class="grow"><span class="opl">${l.done ? 'Ladder complete' : `Rung ${cur + 1} of ${BOTS.length}`}</span><b>${l.done ? 'You beat every bot!' : `Up next: ${BOTS[cur].name} (${eloText(BOTS[cur])})`}</b></div><button class="btn primary" id="ladGo">${I('play')} Play ${BOTS[cur].name}</button></div>
    <div class="list lad">${BOTS.map((b, i) => { const st = i < l.rung || l.done ? 'beat' : i === cur ? 'now' : 'lock';
      return `<div class="row lad-${st}">${avatar(b)}<span class="grow"><b>${b.name}</b><small>${eloText(b)}</small></span>${st === 'beat' ? '<span class="chip ok">Beaten</span>' : st === 'now' ? '<span class="chip">Up next</span>' : '<span class="chip">Locked</span>'}</div>`; }).join('')}</div>`, { wide: true, nav: 'bots' });
  $('#ladGo').onclick = playLadder;
}

// ---------- Rival: a bot that plays at your level. Three placement games find that level without any help (no hints,
// no take-backs, no restarts; the coach only marks each move and explains it in the review). After that the rival gets
// stronger when you win and easier when you lose, so games stay close. Rival games are bot games with bot = RIV and the
// rival's rating saved in the game (relo), so old games keep the strength they were played at.
const RIV = 100, RLIM = elo => ({ MultiPV: 1, 'Skill Level': 20, UCI_LimitStrength: 'true', UCI_Elo: elo });
const rival = () => ({ place: [], elo: null, start: null, w: 0, l: 0, d: 0, hist: [], ...store.get('rival', {}) });
function rivalBot(elo, place) {
  elo = clamp(Math.round(+elo || 1200), 150, 3100);
  const b = { name: rname(), icon: 'Rival', elo, lvl: -1, hue: 0, blurb: 'Plays at your level', greet: place ? `Placement game ${place} of 3. Let's see where you stand.` : rivalHello() };
  if (elo >= 1350) return { ...b, opts: RLIM(elo), go: `movetime ${Math.round(500 + Math.min(1, (elo - 1350) / 1750) * 1500)}` };
  // Below that it plays like the human-like bots (Io to Helios), with its settings blended between the two nearest.
  const P = [[150, 260, .45], [250, 170, .65], [400, 110, .8], [800, 70, .88], [1000, 42], [1200, 24], [1350, 14]];
  let i = 1; while (i < P.length - 1 && elo > P[i][0]) i++;
  const [e0, t0, s0] = P[i - 1], [e1, t1, s1] = P[i], f = clamp((elo - e0) / (e1 - e0), 0, 1);
  return { ...b, t: Math.round(t0 * (t1 / t0) ** f), ...(s0 && s1 ? { see: s0 + (s1 - s0) * f } : s0 ? { see: s0 } : {}) };
}
// Your rival's personality: what it says during games. {p} is a piece name. Quiet says nothing.
const RPERS = {
  funny: ['Funny', 'Jokes around the whole game.', { greet: ['Ready? I stretched my pawns and everything.', 'I had coffee. My pieces are very awake.', "Let's play! Loser has to explain how the horse moves."], win: ['I won! Someone call my mom.', "Victory dance! You can't see it, but it's happening.", 'Good game! My pieces would like a raise.'], lose: ['I lost? I demand a recount.', "Well played! I'll be in my corner, sulking.", 'You win! I let you. Definitely. Probably.'], take: ['Your {p}? Finders keepers!', "Ooh, a {p}! I'm starting a collection.", 'That {p} looked lonely. I gave it a home.'], lost: ['My {p}! It had a family!', 'Hey! I was using that {p}!', 'Goodbye, {p}. You were too beautiful for this board.'], oops: ["Oh! Is that a gift? You shouldn't have!", 'Did your cat just walk on the board?', 'Interesting move. Very... interesting.'], wow: ['Whoa! Did you practice that in a mirror?', "Okay, that was cool. Don't tell anyone I said that."], check: ['Check! Knock knock.', 'Check! Your king should call a lawyer.'] }],
  rude: ['Rude', 'Funny-rude: laughs and brags when you slip up. All in fun.', { greet: ['Oh good, my favorite punching bag.', 'Back for another lesson? Take notes.', 'Try to last more than 20 moves this time.'], win: ['Ha! Too easy. Want me to play blindfolded next time?', "And that's why I'm the main character.", 'GG. Mostly G for me.'], lose: ["Ugh. Fine. Enjoy it, it won't happen again.", 'Lucky. Pure luck. Rematch. Now.', 'I was testing you. You passed. Barely.'], take: ['Yoink! Thanks for the {p}.', 'Your {p} is mine now. Say bye-bye.', "Forgot about your {p}? I didn't."], lost: ["Whatever, I didn't even like that {p}.", 'Okay, okay. One lucky {p}.', "Enjoy the {p}. It's the last thing you'll get."], oops: ['HAHA! Did you mean to do that?', "LOL. I'll take that, thanks!", 'Wow. Bold move. Bad, but bold.', "Hahaha! Okay, now I'm awake."], wow: ['Hmph. Even a broken clock is right twice a day.', "Okay, fine, that was good. Don't get used to it."], check: ['Check! Run, little king.', 'Check! Scared yet?'] }],
  motivating: ['Motivating', 'Deep, calm words that push you to grow.', { greet: ["The board doesn't care how you played yesterday. Only this move matters.", "Champions aren't made in the wins. They're made in moments like this.", 'Play with patience. Strength is quiet before it shows.'], win: ["I won today. But what you learned, I can't take from you.", "A loss is a lesson you haven't finished reading. The review has the rest."], lose: ['You earned that. Remember this feeling, and chase it again.', 'That win was built from every game you lost before it.'], take: ['You lost a {p}. Not the game. Keep fighting.', "A {p} is gone. Your fight isn't."], lost: ["You saw my {p}. That's what focus looks like.", 'Taking my {p} was earned, not given.'], oops: ['Every great player has made that move. What matters is the next one.', "Breathe. One mistake doesn't write the ending."], wow: ["That's the move of someone who's growing.", 'Yes! Trust that part of you.'], check: ['Check. Pressure shows what we are made of.'] }],
  cocky: ['Cocky', 'Sure it will win. Every time.', { greet: ["Don't worry, I'll go easy on you. Maybe.", 'Ah, a challenger. How cute.', "You know I'm going to win, right?"], win: ["As expected. I'm just that good.", "Another win for the champion. That's me."], lose: ['Huh. I must have been distracted.', "Enjoy it. It won't happen twice."], take: ['Your {p}? Way too easy.', "Thanks for the {p}. Knew you'd hand it over."], lost: ["I let you have that {p}. It's called strategy.", 'My {p}? All part of my plan.'], oops: ['Ha! Saw that coming a mile away.', "Called it. I knew you'd do that."], wow: ['Not bad. For you.', "Okay, that was decent. I'd have found it faster."], check: ['Check. Obviously.', "Check. I'm just too good."] }],
  ego: ['Egotistical', 'Thinks it is better than you at everything. Beating it feels amazing.', { greet: ["Ah, you again. I'm better than you at chess. And everything else, honestly.", "I don't practice. I don't need to. I was born this good.", "I'll try to make this look hard, so you don't feel bad."], win: ['Obviously. I am simply superior. At chess, at life, at everything.', "Don't be sad. Not everyone can be me.", 'Another win. I should charge you for these lessons.'], lose: ['What?! No. NO. This is impossible. I am perfect!', "I... lost? To YOU? I need to lie down.", "This never happened. If anyone asks, I won."], take: ['Your {p}? Even your pieces want to be on my side.', 'I took your {p}. Effortlessly. Like everything I do.'], lost: ['You took my {p}? I allowed it. Out of pity.', 'My {p}... a tiny sacrifice for someone as great as me.'], oops: ['Hah! I would never make a move like that. Ever.', 'Did you think that was good? Adorable.'], wow: ['Impressive. For a non-genius.', "A good move. Almost as good as the ones I play every turn."], check: ['Check. Bow before me.', 'Check. Bask in my brilliance.'] }],
  kind: ['Kind', 'Gentle and encouraging.', { greet: ['Hi! I hope you have a fun game.', "Good luck! Let's both play our best."], win: ['Good game! You played some really nice moves.', "Thanks for the game! You're getting better."], lose: ['Well played! You deserved that win.', 'Great game! You beat me fair and square.'], take: ['Sorry about your {p}!', "I took your {p}. Keep going, you're doing fine!"], lost: ['Nice job taking my {p}!', 'Good eye! My {p} is gone.'], oops: ["Oh no! Don't worry, it happens to everyone.", 'Hmm, you might want to look at that one in the review.'], wow: ['What a lovely move!', 'That was really clever!'], check: ['Check! Careful with your king.'] }],
};
// Earlier names (0.63) map onto these.
const PALIAS = { friendly: 'kind', cheeky: 'cocky', calm: 'kind', dramatic: 'funny', quiet: 'own' };
const pkey = k => PALIAS[k] || k;
const rpers = () => RPERS[pkey(rival().pers)] || RPERS.funny;
const rname = () => cleanName(rival().name || '').replace(/^Friend$/, 'Rival').slice(0, 16) || 'Rival';
function rivalCustomize() {
  const r = rival(), placed = r.place.length >= 3;
  const sh = openSheet(`<h2>Customize your rival</h2>
    <label class="field"><span>Name</span><input id="rvName" maxlength="16" value="${esc(r.name || 'Rival')}" placeholder="Rival"></label>
    <div class="h">Personality</div>${seg('rvPers', Object.entries(RPERS).map(([k, v]) => [k, v[0]]), persOf({ bot: RIV }))}<p class="sub" id="rvPersT"></p>
    <div class="h">Play style</div>${seg('rvStyle', Object.entries(STYLES).map(([k, v]) => [k, v[0]]), r.style || 'normal')}<p class="sub" id="rvStyleT"></p>
    ${placed ? '' : '<p class="sub tiny">Play style starts after placement, so placement games stay fair.</p>'}
    <div class="stack"><button class="btn primary big" id="rvSave">Save</button></div>`);
  let pers = persOf({ bot: RIV }), style = r.style || 'normal';
  const show = () => { const p = RPERS[pers], line = p[2].greet?.[0]; sh.querySelector('#rvPersT').innerHTML = `${esc(p[1])}${line ? ` <i>“${esc(line)}”</i>` : ''}`; sh.querySelector('#rvStyleT').textContent = STYLES[style][1]; };
  bindSeg('rvPers', v => { pers = v; show(); }); bindSeg('rvStyle', v => { style = v; show(); }); show();
  sh.querySelector('#rvSave').onclick = () => { if (rudeName(sh.querySelector('#rvName').value)) { toast("That name isn't allowed. Try another."); return; } const nm = cleanName(sh.querySelector('#rvName').value).slice(0, 16); store.set('rival', { ...rival(), name: nm === 'Friend' ? 'Rival' : nm, pers, style }); closeSheet(); toast('Rival saved'); if (view === 'rival') showRival(); };
}
// Your rival remembers your games: results, and the kinds of blunders you make. Each personality brings them up its own way.
// {what} = the blunder in words, {when} = 'last game' / '3 games ago', {w} {l} = your wins and losses vs it, {w5} {n5} = of the last 5.
const RMEM = {
  funny: { won: ["You beat me last time. I've been practicing. Mostly in my dreams.", 'Last game you won. I told everyone it was a draw.'], lost: ["I won last time! I'm still doing the victory dance.", 'Remember last game? Because I do. Fondly.'], drew: ['We drew last time. Today someone wins. Probably me. Maybe.'], score: ["Our score: you {w}, me {l}. I'm counting, obviously."], habit: ["Fun fact: you keep {what}. Let's see if today's different!"],
    again: ['{What} again? Is this a tradition now? You did it {when} too!', 'Déjà vu! {What}, just like {when}.'],
    good: ['{What} again! Did you bring notes from {when}?', 'Okay, show-off. {What}, just like {when}.'], best: ['Remember your {what} {when}? I still have nightmares.'] },
  rude: { won: ["You won last time. Enjoy the memory, it's all you've got.", 'Last game was a fluke. Today I fix that.'], lost: ['Remember last game? I do. HAHA.', 'Back after last time? Brave. Or forgetful.'], drew: ['A draw last time. Today I actually try.'], score: ["You've won {w5} of our last {n5}. Don't get comfy."], habit: ["Still {what}? Let's find out. I'm ready to laugh."],
    again: ['HAHAHA! {What} AGAIN?! You did the exact same thing {when}!', 'Oh, this is a classic. {What}, just like {when}. Never change.', '{What} again. I remember {when}. Do you?'],
    good: ["Of course you'd play that. You did the same thing {when}.", 'Ugh, {what} again? Yeah, yeah, I remember {when}.', 'Of course. {What} again. Showing off since {when}.'], best: ["You got lucky with {what} {when}. Won't happen again."] },
  motivating: { won: ["You won last time. Don't defend that victory. Build on it.", 'Last time you rose. Today, rise higher.'], lost: ['Last game didn\'t go your way. Every master was once beaten by someone they later passed.', "You lost last time. That's not where your story ends. It's where it turns."], drew: ['We drew last time. Balance is where growth begins. Tip the scale.'], score: ["{w} wins, {l} losses. The record doesn't define you. What you learn from it does."], habit: ["{What} has cost you before. Notice it today, and you've already won something."],
    again: ["{What} again, like {when}. That's not failure. It's a signpost: your next level is hiding right here.", 'You did this {when} too. The mistakes we repeat are lessons still waiting for us. Find this one in the review.'],
    good: ["{What}, just like {when}. This isn't luck anymore. It's who you're becoming.", 'You found it again. What you practice, you become.'], best: ['{When}, you found {what}. That player is still in you. Bring them out.'] },
  cocky: { won: ['You won last time? Must have been my day off.', "Last game was a gift. Don't expect another."], lost: ['Remember last time? Same thing today.', 'I won last game. Spoiler: I win this one too.'], drew: ['A draw last time. I was being generous.'], score: ["Our record: {w} for you, {l} for me. Numbers don't lie."], habit: ['I know your weakness: {what}. Just saying.'],
    again: ["{What}? Again? I remember it from {when}. Clearly you don't.", 'Predictable. {What}, same as {when}.'],
    good: ['{What}? I saw you do it {when}. I was ready. Mostly.', "Fine. {What} again. I'll admit it, you're learning."], best: ["Your {what} {when}? Beginner's luck."] },
  ego: { won: ["You beat me last time. I've decided it didn't count.", 'Last game was a glitch in the universe. Today, order returns.'], lost: ['I won last time. As I do. As I always will.', 'Remember last game? A masterpiece. By me, obviously.'], drew: ['A draw last time? I was clearly holding back.'], score: ["You {w}, me {l}. Numbers can't capture my greatness anyway."], habit: ["I've noticed you love {what}. I never do that. Ever."],
    again: ['{What} again? Just like {when}? I would never. I am flawless.', 'Ah, {what}. You did it {when} too. Some of us learn. Well, I never had to.'],
    good: ['{What} again, like {when}? Fine. You may have learned it from watching me.', "{What}. You did it {when} too. I'm almost impressed. Almost."], best: ["Your {what} {when}? Cute. I do that in my sleep."] },
  kind: { won: ["You won last time! I've been looking forward to our rematch.", "Great game last time. Let's have another good one."], lost: ['Last game was a tough one. I think today could be different!'], drew: ['We drew last time. Such a close match!'], score: ["We've played {n} games now. Thanks for being my rival!"], habit: ['{What} was tricky for you before. Keep an eye out for it today!'],
    again: ["Oh no, {what} again, like {when}. You're close to beating this habit!", "This happened {when} too. Let's look at it in the review."],
    good: ["{What} again! You did that {when} too. You're really getting good at this!", 'I remember that from {when}. So proud of you!'], best: ['I still remember your {what} {when}. That was amazing!'] },
};
const RWHAT = { 'hang:q': 'hanging your queen', 'hang:r': 'hanging a rook', 'hang:b': 'hanging a bishop', 'hang:n': 'hanging a knight', hang: 'leaving pieces hanging', missedWin: 'missing free material', missedMate: 'missing checkmate', allowedMate: 'walking into checkmate', missedFork: 'missing a fork', 'g:brilliant': 'a brilliant move', 'g:great': 'the one move that worked', 'g:fork': 'a fork', 'g:mate': 'a checkmate' };
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => { const lk = k[0].toLowerCase() + k.slice(1), v = o[k] ?? o[lk]; return v == null ? m : k !== lk ? String(v)[0].toUpperCase() + String(v).slice(1) : v; });
const rmemLines = () => RMEM[persOf({ bot: RIV })] || RMEM.funny;
// The rival's greeting: often about your history together, otherwise its usual hello.
function rivalHello() {
  const r = rival(), m = r.mem || [], L = rmemLines();
  if (!m.length || Math.random() < .35) return pick(rpers()[2].greet || ['']);
  const last5 = m.slice(0, 5), o = { w: m.filter(g => g.s === 1).length, l: m.filter(g => g.s === 0).length, n: m.length, w5: last5.filter(g => g.s === 1).length, n5: last5.length };
  const cnt = {}; m.slice(0, 10).forEach(g => (g.bl || []).forEach(k => cnt[k] = (cnt[k] || 0) + 1));
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
  const opts = [L[m[0].s === 1 ? 'won' : m[0].s ? 'drew' : 'lost']];
  if (m.length >= 3) opts.push(L.score);
  if (top && top[1] >= 2 && RWHAT[top[0]]) opts.push(L.habit.map(t => fill(t, { what: RWHAT[top[0]] })));
  const gi = m.findIndex(g => (g.gd || []).some(k => k === 'g:brilliant' || k === 'g:mate' || k === 'g:fork'));
  if (gi >= 0) { const k = ['g:brilliant', 'g:mate', 'g:fork'].find(x => m[gi].gd.includes(x)); opts.push(L.best.map(t => fill(t, { what: RWHAT[k], when: gi === 0 ? 'last game' : `${gi + 1} games ago` }))); }
  return fill(pick(pick(opts)), o);
}
// During a rival game: you just made a blunder of this kind. If you made it in an earlier game, the rival brings it up (once per kind per game).
function rivalRepeat(key) {
  if (!RWHAT[key] || (G.repSaid ||= []).includes(key)) return false;
  const m = rival().mem || [], ago = m.findIndex(g => [...(g.bl || []), ...(g.gd || [])].includes(key));
  if (ago < 0) return false;
  G.repSaid.push(key);
  say(fill(pick(rmemLines()[key.startsWith('g:') ? 'good' : 'again']), { what: RWHAT[key], when: ago === 0 ? 'last game' : `${ago + 1} games ago` })); return true;
}
// Rival stats: win rate, streaks, last 5, its rating over time, biggest comeback and closest game.
function rivalStats(r) {
  const h = r.hist || [], n = r.w + r.l + r.d; if (!n) return '';
  let cur = 0; const c0 = h[0]?.s; if (c0 != null && c0 !== .5) for (const x of h) { if (x.s === c0) cur++; else break; }
  const res = s => s === 1 ? 'W' : s ? 'D' : 'L', row = (l, v) => `<div><span class="opl">${l}</span><b>${v}</b></div>`;
  const cb = h.filter(x => x.cb).sort((a, b) => b.cb - a.cb)[0], cl = h.filter(x => x.sw != null).sort((a, b) => a.sw - b.sw)[0];
  const pts = [r.start, ...h.slice().reverse().map(x => x.after)].filter(x => x != null);
  const day = d => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return `<div class="card rvstats"><b>Your record</b><div class="rvmemg">
      ${row('Win rate', `${Math.round((r.w + r.d / 2) / n * 100)}% <small class="sub">(${n} game${n === 1 ? '' : 's'})</small>`)}
      ${row('Current streak', cur ? `${cur} ${c0 === 1 ? (cur === 1 ? 'win' : 'wins') : (cur === 1 ? 'loss' : 'losses')}` : '–')}
      ${row('Longest win streak', r.best || (r.w ? 1 : 0))}
      ${row('Last 5', `<span class="rvl5">${h.slice(0, 5).map(x => `<i class="r${res(x.s)}">${res(x.s)}</i>`).join('')}</span>`)}
      ${row('Biggest comeback', cb ? `Won from ${cb.cb} pawns down <small class="sub">(${day(cb.date)})</small>` : 'Not yet')}
      ${row('Closest game', cl ? `Never more than ${cl.sw} pawns apart <small class="sub">(${day(cl.date)})</small>` : 'Not yet')}</div>
    ${pts.length > 1 ? `<div class="rvchart"><span class="opl">Rival's rating over time</span>${lineChart([{ v: pts[0], label: 'Start' }, ...h.slice().reverse().filter(x => x.after != null).map((x, i) => ({ v: x.after, label: `Game ${i + 1}${x.date ? ', ' + new Date(x.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''}` }))], { cls: 'small', pad: 25, aria: `Rival's rating from ${pts[0]} to ${pts[pts.length - 1]}` })}</div>` : ''}</div>`;
}
// What your rival remembers about you, shown on the Rival screen.
function rivalMemCard(r) {
  const m = r.mem || []; if (!m.length) return '';
  const cnt = (f) => { const c = {}; m.forEach(g => (g[f] || []).forEach(k => RWHAT[k] && (c[k] = (c[k] || 0) + 1))); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
  const good = cnt('gd'), bad = cnt('bl');
  let st = 0; for (const g of m) { if (g.s === 1) st++; else break; }
  const row = (l, v) => `<div><span class="opl">${l}</span><b>${v}</b></div>`;
  return `<div class="card rvmem"><b>What ${esc(rname())} remembers</b><div class="rvmemg">
    ${row('Games together', r.w + r.l + r.d + r.place.length)}
    ${row('Your best moments', good.length ? esc(good.slice(0, 2).map(([k, n]) => `${RWHAT[k]} (${n}×)`).join(', ')) : 'Not yet')}
    ${row('Habit to watch', bad.length && bad[0][1] >= 2 ? esc(`${RWHAT[bad[0][0]]} (${bad[0][1]}×)`) : 'None yet')}</div></div>`;
}
function rivalRemember(rec, bl, gd) {
  const r = rival(), o = outcome(rec);
  r.mem = [{ d: rec.date, s: o === 'win' ? 1 : o === 'draw' ? .5 : 0, bl: [...new Set(bl || [])], gd: [...new Set(gd || [])] }, ...(r.mem || [])].slice(0, 30);
  store.set('rival', r);
}
const botAt = g => g?.bot === RIV ? rivalBot(g.relo, g.place) : BOTS[g?.bot];
// The next rival game: placement 1 is at ~1200, then each one is set by how you played so far.
function rivalNext(r = rival()) {
  const n = r.place.length, rnd = Math.random() < .5 ? 'w' : 'b';
  if (n >= 3) return { elo: r.elo, place: 0, user: rnd };
  return { elo: n ? clamp(Math.round(r.place.reduce((a, p) => a + p.est, 0) / n / 50) * 50, 150, 3100) : 1200, place: n + 1, user: ['w', 'b', rnd][n] };
}
// After a rival game: placement games each give an estimate (mostly the result against that strength, partly your
// accuracy); after three, the rival starts at their weighted average. Later games move it up or down.
function rivalAfter(rec, accs) {
  const r = rival(), o = outcome(rec), s = o === 'win' ? 1 : o === 'draw' ? .5 : 0;
  const acc = accs?.length >= 8 ? accs.reduce((a, c) => a + c, 0) / accs.length : null;
  let msg;
  if (rec.place) {
    if (r.place.length >= rec.place) return null;
    const opp = rec.relo, aR = acc == null ? null : accRating(acc), resR = opp + (s - .5) * 700;
    const est = Math.round(clamp(aR == null ? resR : .65 * resR + .35 * aR, opp - 500, opp + 500));
    r.place.push({ opp, s, acc: acc == null ? null : Math.round(acc), est, date: rec.date });
    if (r.place.length < 3) msg = `<b>Placement ${r.place.length} of 3 done.</b> The next game is set by how you played.`;
    else { const [a, b, c] = r.place.map(p => p.est); r.elo = r.start = clamp(Math.round((a * .25 + b * .35 + c * .4) / 50) * 50, 250, 3100); msg = `<b>Placement done!</b> Your rival starts at ~${r.elo}. It gets stronger when you win and easier when you lose.`; }
  } else {
    if (r.elo == null) return null;
    const k = r.w + r.l + r.d < 10 ? 60 : 40, before = r.elo;
    r[s === 1 ? 'w' : s ? 'd' : 'l']++;
    // Catch-up: three or more wins (or losses) in a row and it moves faster, so it keeps up if you improve quickly.
    let run = 1; if (s !== .5) for (const h of r.hist) { if (h.s === s) run++; else break; }
    const step = s === .5 ? 0 : run >= 3 ? 100 : k;
    r.elo = clamp(Math.round((r.elo + (s === 1 ? step : -step)) / 10) * 10, 150, 3100);
    if (s === 1) r.best = Math.max(r.best || 0, run);
    // For the stats: how far behind you were in a game you won (comeback), and how far apart it ever got (closest game).
    const long = (rec.sans?.length || 0) >= 20;
    r.hist = [{ s, before, after: r.elo, date: rec.date, cb: s === 1 && long && rec.rmin <= -150 ? Math.round(-rec.rmin / 10) / 10 : null, sw: long && rec.rmax != null ? Math.round(rec.rmax / 10) / 10 : null }, ...r.hist].slice(0, 60);
    msg = run >= 3 && s === 1 ? `<b>${run} wins in a row!</b> Your rival steps up fast: ~${before} to ~${r.elo}.` : run >= 3 && s === 0 ? `<b>Tough run.</b> Your rival eases off more: ~${before} to ~${r.elo}.`
      : s === 1 ? `<b>Your rival levels up:</b> ~${before} to ~${r.elo}.` : s ? `<b>Even match.</b> Your rival stays at ~${r.elo}.` : `<b>Your rival eases off:</b> ~${before} to ~${r.elo}.`;
  }
  store.set('rival', r); return msg;
}
// Leaving an unfinished placement game counts as a loss, so it can't be restarted for a better result.
function rivalForfeit(pc) {
  const rec = { id: pc.id, mode: 'bot', bot: RIV, relo: pc.relo, place: pc.place, user: pc.user, sans: pc.sans, start: null, result: pc.user === 'w' ? '0-1' : '1-0', reason: 'Resigned', date: Date.now(), hints: 0, undos: 0, mt: [] };
  const games = store.get('games', []); games.unshift(rec); store.set('games', games.slice(0, 150)); store.set('current', null);
  rivalAfter(rec, pc.accs); rivalRemember(rec, pc.rblun, pc.rgood); toast('Placement game counted as a loss.');
}
function playRival() {
  const cur = store.get('current', null);
  if (cur?.mode === 'bot' && cur.bot === RIV) return resumeGame();
  const nx = rivalNext(), go = () => startGame({ mode: 'bot', bot: RIV, relo: nx.elo, place: nx.place, user: nx.user, ...(nx.place ? { help: false, rated: true } : { time: botTime(), style: rival().style || 'normal' }) });
  if (cur && cur.sans.length > 1 && !cur.place) return confirmSheet('Start a new game?', `Your unfinished game${cur.oppName ? ' vs ' + esc(cur.oppName) : ''} will be lost.`, 'Start new game', go, 'Cancel');
  go();
}
const rivalTag = (r = rival()) => r.place.length >= 3 ? '~' + r.elo : `Placement ${r.place.length}/3`;
function showRival() {
  const r = rival(), cur = store.get('current', null), going = cur?.mode === 'bot' && cur.bot === RIV, n = r.place.length, placed = n >= 3;
  const res = s => s === 1 ? 'Win' : s ? 'Draw' : 'Loss';
  const steps = `<div class="rvsteps">${[0, 1, 2].map(i => { const p = r.place[i]; return `<div class="${p ? 'done' : i === n ? 'now' : ''}"><span class="opl">Game ${i + 1}</span><b>${p ? res(p.s) : i === n ? (going ? 'Playing' : 'Next') : '–'}</b>${p?.acc != null ? `<small>${p.acc}% accuracy</small>` : ''}</div>`; }).join('')}</div>`;
  const body = placed
    ? `<div class="card rvhead">${avatar(rivalBot(r.elo), 'xl')}<div class="grow"><span class="opl">Your rival</span><b class="rvelo">~${r.elo}</b><small class="sub">Started at ~${r.start} · ${r.w} won, ${r.l} lost, ${r.d} drawn</small></div></div>
      ${rivalStats(r)}${rivalMemCard(r)}
      ${r.hist.length ? '' : `<p class="sub">Win and it levels up. Lose and it eases off. Close games mean you're well matched.</p>`}`
    : `<div class="card rvplace"><b>Placement: ${n} of 3 played</b><p class="sub">Three games find your level. Each opponent is set by how you played the game before.</p>${steps}
      <ul class="rvrules"><li>No hints and no take-backs.</li><li>The coach marks each move (like Blunder or Brilliant) but explains nothing until the review.</li><li>No restarts: leaving a placement game counts as a loss.</li></ul></div>`;
  screen('rival', `${topbar(esc(rname()))}<p class="sub pgsub">A bot that plays at your level and keeps up as you improve.</p>${body}
    <button class="btn rvcust" id="rvCust">Customize name, personality and style</button>
    <div class="sticky"><button class="btn primary big" id="rvgo">${going ? 'Continue your game' : placed ? 'Play your rival' : `Start placement game ${n + 1}`}</button></div>`);
  $('#rvgo').onclick = playRival; $('#rvCust').onclick = rivalCustomize;
}
// ---------- Bot picker ----------
// Line collection: every line a bot has said to you, by personality and rarity. Locked ones show how to find them.
const HUNT_P = ['own', ...Object.keys(RPERS)];
const pname = p => p === 'own' ? 'Normal' : RPERS[p][0];
function linesTag() { let n = 0, t = 0; for (const p of HUNT_P) { const a = allLines(p); t += a.length; n += a.filter(x => hasFound(p, x.t)).length; } return `${n}/${t}`; }
document.addEventListener('click', e => { if (e.target.closest?.('[data-golines]')) showLines(); });
function showLines(p = S.linesP || 'own') {
  seenLines();
  if (!HUNT_P.includes(p)) p = 'own';
  const all = allLines(p), d = dexOf(p), got = x => hasFound(p, x.t), sig = SIG[p];
  const by = r => all.filter(x => x.r === r), cnt = r => `${by(r).filter(got).length}/${by(r).length}`;
  const row = x => got(x) ? `<li class="ln ${x.r}"><p>${esc(x.t.replace(/\{p\}/g, 'piece'))}</p></li>` : `<li class="ln ${x.r} lock"><p>${x.how ? esc(x.how) : '???'}</p></li>`;
  const commons = by('common'), cg = commons.filter(got);
  const list = r => { const a = by(r), g = a.filter(got), n = a.length - g.length; return g.map(row).join('') + (n ? `<li class="ln ${r} lock"><p>${n} more ${r} line${n === 1 ? '' : 's'} to find. ${esc(a[0].how)}.</p></li>` : ''); };
  screen('lines', `${topbar('Line collection')}<p class="sub pgsub">Every line a bot has said to you. Rare and epic lines turn up by chance. Legendary ones you have to earn.</p>
    <div class="lseg">${HUNT_P.map(k => `<button data-lp="${k}" aria-pressed="${k === p}">${esc(pname(k))}</button>`).join('')}</div>
    <div class="card lhead"><div class="grow"><b>${esc(pname(p))}</b><small>${esc(sig.nick)} · ${d.games} game${d.games === 1 ? '' : 's'} · ${d.wins} win${d.wins === 1 ? '' : 's'}</small></div>
      <div class="lcount">${['legendary', 'epic', 'rare', 'common'].map(r => `<span class="rtag ${r}">${RARITY[r]} ${cnt(r)}</span>`).join('')}</div></div>
    <h3 class="lh">Legendary</h3><ul class="lnlist">${by('legendary').map(row).join('')}</ul>
    <h3 class="lh">Epic</h3><ul class="lnlist">${list('epic')}</ul>
    <h3 class="lh">Rare</h3><ul class="lnlist">${list('rare')}</ul>
    <h3 class="lh">Common <small>${cg.length}/${commons.length}</small></h3><ul class="lnlist">${cg.map(row).join('') || '<li class="ln lock"><p>Play this personality to start finding lines.</p></li>'}</ul>`, { nav: 'progress' });
  document.querySelectorAll('[data-lp]').forEach(b => b.onclick = () => { S.linesP = b.dataset.lp; save(); showLines(b.dataset.lp); });
}
function showBots() {
  engine.start().catch(() => {}); botEngine.start().catch(() => {});
  screen('bots', `${pageHead('Play', 'Pick a bot to play.')}
    <div class="playlinks"><button class="btn" id="toRival">${I('target')}<span>Rival</span><small>${rivalTag()}</small></button><button class="btn" id="toLadder">${I('medal')}<span>Bot ladder</span><small>${ladder().done ? 'Done' : `${ladderNext() + 1}/${BOTS.length}`}</small></button><button class="btn" id="toFriend">${I('users')}<span>Play a friend</span></button></div>
    <div class="botwrap">
      <div class="botcol">
        <div class="card botstage" id="stage"></div>
        <button class="card gsum" id="gset"><span class="grow"><b>Game settings</b><small id="gsumT">${esc(gsText())}</small></span>${I('next')}</button>
        <div class="sticky"><button class="btn primary big" id="play"></button></div>
      </div>
      <div class="botlist">${LEVELS.map((lv, li) => `<div class="botlvl"><div class="h">${lv}</div><div class="botgrid">${BOTS.map((b, i) => b.lvl === li ? `<button class="botpick" data-bot="${i}" aria-pressed="${i === S.bot}">${avatar(b)}<b>${b.name}</b><small>${eloText(b)}</small>${b.lvl === 5 ? '<small class="vhard">Very hard</small>' : ''}</button>` : '').join('')}</div></div>`).join('')}</div>
    </div>`, { wide: true });
  $('#toFriend').onclick = showFriend; $('#toLadder').onclick = showLadder; $('#toRival').onclick = showRival;
  const stage = () => {
    const b = BOTS[S.bot];
    $('#stage').innerHTML = `${avatar(b, 'xl')}<div class="grow"><div class="bname">${b.name} <span class="chip">${b.elo || (b.tag && b.tag !== 'Max') ? 'Rating ' + eloText(b) : 'Strongest bot'}</span></div><div class="sub">${b.blurb}</div>${(() => { const vs = store.get('games', []).filter(g => g.mode === 'bot' && g.bot === S.bot && g.result), w = vs.filter(g => outcome(g) === 'win').length, d = vs.filter(g => outcome(g) === 'draw').length, l = vs.length - w - d; return vs.length ? `<p class="vsrec">Your record: <b>${w}</b> win${w === 1 ? '' : 's'}, <b>${l}</b> loss${l === 1 ? '' : 'es'}${d ? `, <b>${d}</b> draw${d === 1 ? '' : 's'}` : ''}</p>` : ''; })()}${(() => { const pe = projectElo(ownGames(store.get('games', [])).slice(0, 15), true), me = pe && pe.n >= 3 ? pe.elo : null, t = me != null ? nearBot(me) : 2, gap = me != null && b.elo ? b.elo - me : 0, alt = t !== S.bot && BOTS[t] ? `<button class="btn sm" id="tryNear" data-to="${t}">${I('play')} Try ${BOTS[t].name} instead <span class="chip">${eloText(BOTS[t])}</span></button>` : ''; return b.lvl === 5 ? `<p class="vhnote"><b>Very hard.</b> Almost nobody beats ${b.name}, even strong players. New here? Start with a bot near your level${me != null ? ` (you\u2019re about ${me})` : ''}, or try your Rival.</p>${alt}` : gap >= 600 ? `<p class="vhnote"><b>Big jump.</b> ${b.name} plays about ${Math.round(gap / 100) * 100} points above you. Go for it, or warm up first.</p>${alt}` : ''; })()}<div class="bubble pop">${esc(b.greet)}</div></div>`;
    { const tn = $('#tryNear'); if (tn) tn.onclick = () => { const el = $(`[data-bot="${tn.dataset.to}"]`); el?.click(); el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; }
    $('#play').textContent = 'Play ' + b.name;
  };
  stage();
  $$('[data-bot]').forEach(el => el.onclick = () => { S.bot = +el.dataset.bot; save(); $$('[data-bot]').forEach(x => x.setAttribute('aria-pressed', x === el)); sound.play('pop'); stage(); if (innerWidth < 1000) $('#stage').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
  $('#gset').onclick = gameSettings;
  $('#play').onclick = () => {
    const cur = store.get('current', null), go = () => startGame({ mode: 'bot', bot: S.bot, user: S.color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : S.color, time: botTime(), ...c960Cfg() });
    if (cur && cur.sans.length > 1 && !cur.place) return confirmSheet('Start a new game?', `Your unfinished game${cur.oppName ? ' vs ' + esc(cur.oppName) : ''} will be lost.`, 'Start new game', go, 'Cancel');
    go();
  };
}
// Game settings for bot games, in one sheet; the Play screen shows them as one short line.
const gsText = () => [{ w: 'White', b: 'Black', r: 'Random color' }[S.color] || 'White', !S.btime || S.btime === 'none' ? 'No clock' : S.btime === 'custom' ? `${S.bcm} min${S.bci ? ` + ${S.bci}s` : ''}` : BCLOCK.find(x => x[0] === S.btime)?.[1],
  S.gtype === 'real' ? 'Real game' : S.coach ? 'Practice with coach' : 'Practice', S.bstyle && S.bstyle !== 'normal' ? STYLES[S.bstyle][0] : null, S.c960 ? 'Chess960' : null, S.rated === false && !S.c960 ? "Doesn't count toward Elo" : null].filter(Boolean).join(' · ');
function gameSettings() {
  openSheet(`<h2>Game settings</h2>
        <section class="gsg"><h3>The game</h3>
        <div class="h">You play</div>${seg('color', [['w', 'White'], ['r', 'Random'], ['b', 'Black']], S.color)}
        <div class="h">Clock</div>${seg('btime', BCLOCK, S.btime || 'none')}<div class="ctime" id="ctime" hidden><label class="field"><span>Minutes each</span><input id="bcm" type="number" inputmode="decimal" min="0.5" max="180" step="0.5" value="${S.bcm}"></label><label class="field"><span>Seconds per move</span><input id="bci" type="number" inputmode="numeric" min="0" max="60" step="1" value="${S.bci}"></label></div><p class="sub gtnote" id="btnote"></p>
        <div class="h">Game type</div>${seg("gtype", [["practice", "Practice"], ["real", "Real game"]], S.gtype)}<p class="sub gtnote" id="gtnote"></p>
        <div id="coachRow">${sw("coach", "Coach", "Tells you after each move whether it was good or not, and why", S.coach)}</div></section>
        <section class="gsg"><h3>${esc(BOTS[S.bot].name)}</h3>
        <div class="h">Personality</div><select id="bpSel" class="sel">${[['own', 'Its own way of talking'], ...Object.entries(RPERS).map(([k, v]) => [k, v[0]])].map(([k, l]) => `<option value="${k}"${k === pkey(S.bpers?.[BOTS[S.bot].name] || 'own') ? ' selected' : ''}>${l}</option>`).join('')}</select>
        <p class="sub gtnote" id="bpnote"></p><button class="linkbtn" id="bpAll">Use this personality for every bot</button>
        <div class="h">Play style</div>${seg('bstyle', Object.entries(STYLES).map(([k, [l]]) => [k, l]), S.bstyle || 'normal')}<p class="sub gtnote" id="bsnote"></p></section>
        <details class="gsg gsmore"${S.c960 || S.rated === false ? ' open' : ''}><summary><h3>More options</h3>${I('next')}</summary>
        ${sw("c960", "Chess960", "The pieces start in a random order, so there are no openings to learn. No castling, and it doesn't count toward your Elo", S.c960)}
        ${sw("rated", "Counts toward my Elo", "Turn off to try things out: the game is still saved and reviewed, but your Projected Elo ignores it", S.rated !== false)}</details>
        <button class="btn primary big gsdone" id="gsDone">Done</button>`, 'gsheet');
  const sum = () => { const t = $('#gsumT'); if (t) t.textContent = gsText(); };
  $('#gsDone').onclick = () => { closeSheet(); sum(); };
  $('.scrim').addEventListener('click', e => { if (e.target.classList.contains('scrim')) sum(); });
  bindSeg("color", v => { S.color = v; save(); sum(); });
  function bs() { $('#bsnote').textContent = STYLES[S.bstyle || 'normal'][1] + (BOTS[S.bot].max && S.bstyle && S.bstyle !== 'normal' ? ` ${BOTS[S.bot].name} ignores styles.` : ''); }
  bs(); bindSeg('bstyle', v => { S.bstyle = v; save(); bs(); sum(); });
  const bp = () => { const b = BOTS[S.bot], p = RPERS[pkey(S.bpers?.[b.name])]; $('#bpnote').innerHTML = p ? `${esc(p[1])}${p[2].greet ? ` <i>“${esc(p[2].greet[0])}”</i>` : ''}` : `How ${esc(b.name)} normally talks. <i>“${esc(b.greet)}”</i>`; };
  bp(); $('#bpSel').onchange = e => { S.bpers = { ...(S.bpers || {}), [BOTS[S.bot].name]: e.target.value }; save(); bp(); };
  $('#bpAll').onclick = () => { const v = pkey(S.bpers?.[BOTS[S.bot].name] || 'own'); S.bpers = Object.fromEntries(BOTS.map(b => [b.name, v])); save(); toast(v === 'own' ? 'Every bot talks its own way again' : `Every bot is now ${RPERS[v][0]}`); };
  const bt = () => { $('#btnote').textContent = { '1+0': 'Bullet: one minute each. The bot plays fast too.', '2+1': 'Bullet: two minutes each, plus one second per move.', '3+2': 'Blitz: three minutes each, plus two seconds per move.', '10+0': 'Rapid: ten minutes each.' }[S.btime] || (S.btime === 'custom' ? `${speedName(botTime())}: ${S.bcm} min each${S.bci ? `, plus ${S.bci} second${S.bci === 1 ? '' : 's'} per move` : ''}.` : 'No clock: take as long as you like.'); $('#ctime').hidden = S.btime !== 'custom'; };
  bt(); bindSeg('btime', v => { S.btime = v; save(); bt(); sum(); });
  const num = (id, k, lo, hi) => $('#' + id).addEventListener('change', e => { const v = Math.min(hi, Math.max(lo, +e.target.value || lo)); S[k] = v; e.target.value = v; save(); bt(); sum(); });
  num('bcm', 'bcm', .5, 180); num('bci', 'bci', 0, 60);
  const gt = () => { $("#gtnote").textContent = S.gtype === "real" ? "No hints, no coach and no move explanations while you play. Everything shows up in the review afterwards." : "Hints, a coach after every move, and why the bot played each move."; $("#coachRow").style.display = S.gtype === "real" ? "none" : ""; };
  gt(); bindSeg("gtype", v => { S.gtype = v; save(); gt(); sum(); });
  $('#coach').onchange = e => { S.coach = e.target.checked; save(); sum(); };
  $('#rated').onchange = e => { S.rated = e.target.checked; save(); sum(); };
  $('#c960').onchange = e => { S.c960 = e.target.checked; save(); sum(); };
}

// ---------- Friend ----------
function showFriend() {
  screen('friend', `${topbar('Play a friend')}<p class="sub pgsub">Online with a 6-digit code, or two people on one device.</p>
    <div class="h">Clock</div>${seg('time', Object.entries(TIME_LABEL), S.time)}
    <div class="two">
      <div class="card opt"><div class="opt-h">${I('share')}<b>Online</b></div>
        <p class="sub">Get a 6-digit code for your friend. They type it in (or open the link) and you play live, each on your own device.</p>
        <div class="h" style="margin-top:0">You play</div>${seg('ocolor', [['w', 'White'], ['r', 'Random'], ['b', 'Black']], S.color)}
        <div style="margin-top:12px"><button class="btn primary big" id="invite">Get a game code</button></div></div>
      <div class="card opt"><div class="opt-h">${I('users')}<b>Same device</b></div>
        <p class="sub">Pass the phone or sit across the table.</p>
        ${sw('af', 'Turn the board each move', '', S.autoFlip)}
        <button class="btn big" id="local">Start a two-player game</button></div>
    </div>
    <div id="fstrip"></div>
    <form class="card jcode" id="jform"><div class="opt-h">${I('users')}<b>Have a code?</b></div><p class="sub">Type the 6 digits your friend sent you.</p>
      <div class="lform"><input id="jcode" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="123 456" aria-label="Game code"><button class="btn primary" type="submit">Join</button></div><p class="sub" id="jmsg" aria-live="polite"></p></form>
    <p class="foot">Online games run through Kairos's server, so players never see each other's IP address.</p>`);
  fire().catch(() => {});   // get ready in the background so creating or joining a game is quick
  friendStrip();
  const jin = $('#jcode');
  jin.oninput = () => { const v = jin.value.replace(/\D/g, '').slice(0, 6); jin.value = v.length > 3 ? v.slice(0, 3) + ' ' + v.slice(3) : v; $('#jmsg').textContent = ''; if (v.length === 6) showJoin(v); };
  $('#jform').onsubmit = e => { e.preventDefault(); const v = jin.value.replace(/\D/g, ''); if (v.length !== 6) { $('#jmsg').textContent = 'Codes have 6 digits.'; jin.focus(); return; } showJoin(v); };
  bindSeg('time', v => { S.time = v; save(); });
  bindSeg('ocolor', v => { S.color = v; save(); });
  $('#af').onchange = e => { S.autoFlip = e.target.checked; save(); };
  $('#local').onclick = () => startGame({ mode: 'local', user: 'w', time: TIMES[S.time] });
  $('#invite').onclick = () => { if (!needNet('Playing online')) showInvite(); };
}
let CH = null;   // the challenge we sent, taken back when we stop waiting
async function showInvite(opt = {}) {
  S.pending = { color: S.color, time: S.time };
  closeLink(); link = new Link(netHandlers()); const my = link, to = opt.to;
  screen('invite', `${topbar(to ? 'Challenge ' + esc(to.name) : 'Invite a friend')}
    <div class="card center narrow"><div class="spinner"></div><h2>Waiting for ${to ? esc(to.name) : 'your friend'}</h2>
      <p class="sub">Send them this code. They type it in under Play a friend, or open the link. The game starts as soon as they join.</p>
      <div class="code" id="icode" aria-live="polite">– – –</div><div class="linkbox" id="ilink">Getting a code…</div>
      <div class="row2"><button class="btn" id="copy" disabled>${I('copy')} Copy code</button>${navigator.share ? `<button class="btn primary" id="share" disabled>${I('share')} Share</button>` : `<button class="btn primary" id="copyl" disabled>${I('copy')} Copy link</button>`}</div>
      <p class="sub" id="nstat">Getting ready…</p></div>`, { nav: 'friend' });
  let code;
  try { code = await my.host(); }
  catch { if (view === 'invite' && link === my) $('#nstat').textContent = "Couldn't start online play. Check your connection and try again."; return; }
  if (view !== 'invite' || link !== my) return;
  const url = BASE() + '?join=' + code;
  $('#icode').textContent = fmtCode(code); $('#ilink').textContent = url; $('#nstat').textContent = 'Ready. Keep this page open.';
  if (to) sendChallenge(to.uid, code, S.time).then(id => { if (link === my && view === 'invite') { CH = id; $('#nstat').textContent = `Challenge sent to ${to.name}. Keep this page open.`; } else dropChallenge(id); }).catch(() => { if (view === 'invite') $('#nstat').textContent = `Couldn't send the challenge. Send ${to.name} the code instead.`; });
  $$('#copy, #share, #copyl').forEach(b => b.disabled = false);
  $('#copy').onclick = () => copyText(code, 'Code');
  $('#copyl')?.addEventListener('click', () => copyText(url, 'Link'));
  $('#share')?.addEventListener('click', () => navigator.share({ title: 'Play chess with me on Kairos', text: `Join my Kairos chess game. Code: ${fmtCode(code)}`, url }).catch(() => {}));
}
function showJoin(code, auto = false) {
  screen('join', `${topbar('Game invite')}
    <div class="card center narrow">${pieceSvg('n', 'w', 'hero-n')}<h2>You're invited to play chess</h2><p class="sub">Game code <b>${fmtCode(code)}</b>. Your friend is waiting. Tap join to start.</p>
    ${account() ? `<p class="sub">Playing as <b>${esc(account().name)}</b></p>` : `<label class="field" style="width:100%;text-align:left"><span>Your name (optional)</span><input id="nm" maxlength="20" value="${esc(S.name)}" placeholder="Shown to your friend"></label>`}
    <div style="width:100%;margin-top:12px"><button class="btn primary big" id="join">Join game</button></div><p class="sub" id="jstat"></p>
    <p class="tiny">If the game has already started, you'll watch it live instead.</p></div>`, { nav: 'friend' });
  $('#join').onclick = async () => {
    if (needNet('Joining a game')) return;
    const v = account()?.name || $('#nm').value.trim(); S.name = v ? cleanName(v) : ''; save();
    $('#join').disabled = true; $('#jstat').textContent = 'Connecting…';
    closeLink(); link = new Link(netHandlers()); W = null;
    try { await link.join(code, { gid: myGid(), name: S.name || '' }); if (view === 'join' && link?.watching) $('#jstat').textContent = 'This game has started. Opening it to watch…'; }
    catch (e) { if (view !== 'join') return; $('#jstat').textContent = e?.type === 'peer-unavailable' ? `There's no open game with code ${fmtCode(code)}. Check the code, or ask your friend for a new one.` : e?.type === 'self' ? "That's your own game code. Send it to your friend." : "Couldn't connect. Check your connection and try again."; $('#join').disabled = false; }
  };
  if (auto) $('#join').click();
}
// Leaving an online game: closing the app resigns; if a player vanishes (app killed, phone off) they lose after a minute.
const LEAVE_MS = 60000;
function watchLeave() {
  const g = G; if (!g || g.mode !== 'online' || g.result) return;
  clearInterval(g.leaveIv); g.leftAt = Date.now();
  g.leaveIv = setInterval(() => {
    if (G !== g || g.result || !g.netDown) return clearInterval(g.leaveIv);
    // Only the side that is still online can win this way; if we're the one offline, keep waiting.
    if (!navigator.onLine || !link?.peer || link.peer.disconnected) g.leftAt = Date.now();
    drawStrips();
    if (Date.now() - g.leftAt >= LEAVE_MS) { clearInterval(g.leaveIv); finish(g.user === 'w' ? '1-0' : '0-1', 'Opponent left'); }
  }, 1000);
}
addEventListener('pagehide', () => {
  if (G?.mode !== 'online' || G.result) return;
  try { link?.send({ t: 'resign', left: true }); } catch {}
  finish(G.user === 'w' ? '0-1' : '1-0', 'Resigned', true);
});
// Safety net: no move for 30 minutes (stuck, idle, or a bug), the game ends and whoever is ahead on points (material) wins; even points is a draw.
// Both devices see the same position, so they reach the same result.
const IDLE_MS = 30 * 60000;
setInterval(() => {
  if (!G || G.mode !== 'online' || G.result || !G.sans) return;
  const idle = Date.now() - (G.lastT || Date.now());
  if (idle >= IDLE_MS - 5 * 60000 && !G.idleWarned && C.turn() === G.user) { G.idleWarned = true; toast('Move within 5 minutes, or the game ends and whoever is ahead on points wins.'); }
  if (idle < IDLE_MS) return;
  const m = material(C.fen());
  finish(m.w > m.b ? '1-0' : m.b > m.w ? '0-1' : '1/2-1/2', 'Inactive');
}, 15000);
// Heartbeat: a tiny "still here" every 10 s. A killed app often never reports closing, so 35 s of silence counts as gone.
// Only after the other side has sent a heartbeat (older versions don't), so mixed versions never end games by mistake.
setInterval(() => {
  if (!G || G.mode !== 'online' || G.result || !link) return;
  if (link.connected) link.send({ t: 'ping' });
  if (G.pings && !G.netDown && Date.now() - (G.lastHeard || Date.now()) > 35000) {
    G.netDown = true; drawStrips(); if (view === 'game') drawControls();
    toast('Your friend seems to have left. Waiting for them to come back…'); watchLeave();
    if (!link.isHost) reconnect(G.id, 0);
  }
}, 5000);
// A random id for this device, so the host can tell its player reconnecting apart from someone new (who watches).
const myGid = () => { let g = store.get('gid', null); if (!g) { g = newCode() + newCode(); store.set('gid', g); } return g; };
function netHandlers() {
  return {
    roleFor(meta) {
      if (link.playerGid && meta.gid !== link.playerGid && (link.connected || (G?.mode === 'online' && G.code === link.code))) return 'watch';
      link.playerGid = meta.gid || link.playerGid || 'x'; return 'play';
    },
    onWatcher() { pushWatch(); },
    onWatchers(n) {
      if (!G || G.mode !== 'online') return;
      if (n > (G.watchers || 0)) toast(n === 1 ? 'Someone is watching your game' : `${n} people are watching`);
      G.watchers = n; link.send({ t: 'watchers', n }); drawWatchers();
    },
    onOpen() {
      const same = G && G.mode === 'online' && G.code === link.code;
      if (link.isHost) {
        if (same && !G.result) {
          link.send({ t: 'sync', sans: G.sans, clock: G.clock, color: G.user === 'w' ? 'b' : 'w', time: G.time, name: S.name || 'Friend' });
          G.netDown = false; drawStrips(); drawControls(); toast('Your friend is back'); return;
        }
        if (same) { G.netDown = false; if (G.rematch === 'asked') link.send({ t: 'rematch?' }); return; }
        const inv = S.pending || { color: 'r', time: 'none' }, hc = inv.color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : inv.color;
        link.send({ t: 'start', color: hc === 'w' ? 'b' : 'w', time: TIMES[inv.time], name: S.name || 'Friend' });
        startGame({ mode: 'online', user: hc, time: TIMES[inv.time], oppName: S.oppName || 'Friend', code: link.code }); claimLink();
      } else {
        link.send({ t: 'hello', name: S.name || 'Friend' });
        if (G && G.mode === 'online' && G.netDown) { G.netDown = false; drawStrips(); if (view === 'game') drawControls(); if (!G.result) toast('Reconnected'); }
        if (G && G.mode === 'online' && G.result && G.rematch === 'asked') link.send({ t: 'rematch?' });
      }
    },
    onMessage: onNet,
    onClose() {
      if (view === 'watch') { const el = $('#wres'); if (el && !W?.m?.result) el.innerHTML = '<div class="why"><b>Connection closed</b><p>The players left or the game ended.</p></div>'; return; }
      if (G && G.mode === 'online') {
        G.netDown = true; drawStrips(); if (view === 'game') drawControls();
        if (!G.result) { toast('Connection lost. Waiting for your friend to come back…'); watchLeave(); }
        if (!link.isHost) reconnect(G.id, 0);
      }
    },
    onError(e) {
      if (view === 'join') { $('#jstat').textContent = e?.type === 'peer-unavailable' ? "That game isn't open anymore. Ask your friend for a new link." : "Couldn't connect. Check your connection."; $('#join').disabled = false; }
    },
  };
}
async function reconnect(id, n) {
  await sleep(3000);
  if (!G || G.id !== id || !G.netDown || !link || n > 20) return;
  try { await link.join(link.code); } catch {}
  setTimeout(() => { if (G && G.id === id && G.netDown) reconnect(id, n + 1); }, 2000);
}
function onNet(m) {
  if (!m || typeof m !== 'object') return;
  if (G && G.mode === 'online') {
    G.lastHeard = Date.now();
    if (m.t === 'ping') G.pings = true;
    if (G.netDown && link?.connected) { G.netDown = false; drawStrips(); if (view === 'game') drawControls(); if (!G.result) toast('Your friend is back'); }
  }
  if (m.t === 'ping') return;
  if (m.t === 'hello') { S.oppName = cleanName(m.name); if (G && G.mode === 'online') { G.oppName = S.oppName; drawStrips(); if (view === 'game') $('.title').textContent = 'vs ' + G.oppName; } return; }
  if (m.t === 'watch') { if (view === 'watch' || !W) showWatch(m); return; }
  if (m.t === 'watch-gone') { if (view === 'watch' || view === 'golink' || view === 'join') { closeLink(); W = null; showHome(); toast("That game isn't available anymore."); } return; }
  if (m.t === 'watch-wait') { if (view !== 'watch') showWatch({ t: 'watch', id: 0, sans: [], mt: [], start: null, white: 'White', black: 'Black', result: null, reason: null, tc: null, clock: null }); return; }
  if (m.t === 'start') {
    history.replaceState(null, '', location.pathname);
    startGame({ mode: 'online', user: m.color === 'b' ? 'b' : 'w', time: m.time || null, oppName: cleanName(m.name), code: link?.code }); return;
  }
  if (!G || G.mode !== 'online') return;
  switch (m.t) {
    case 'link': { if (gameIdOk(m.id)) { G.link = m.id; if (G.result) patchLink(G.id, m.id); } return; }
    case 'watchers': { const n = +m.n || 0; if (n > (G.watchers || 0)) toast(n === 1 ? 'Someone is watching your game' : `${n} people are watching`); G.watchers = n; drawWatchers(); return; }
    case 'sync': {
      const c = new Chess(), fens = [c.fen()];
      try { for (const s of m.sans) { c.move(s); fens.push(c.fen()); } } catch { return; }
      C = c; G.sans = [...m.sans]; G.fens = fens; G.clock = m.clock || G.clock; G.turnStart = Date.now(); G.lastT = Date.now(); G.netDown = false;
      syncBoard(false); toast('Back in sync'); return;
    }
    case 'move': {
      if (G.result) return;
      let mv; try { mv = C.move(m.san); } catch { return; }
      if (m.clock) G.clock = m.clock;
      afterMove(mv, false); return;
    }
    case 'resign': return finish(G.user === 'w' ? '1-0' : '0-1', m.left ? 'Opponent left' : 'Resigned');
    case 'flag': return finish(flagResult(m.color), 'Time');
    case 'draw!': return finish('1/2-1/2', 'Draw agreed');
    case 'draw-no': return toast(`${G.oppName || 'Your friend'} said no to a draw`);
    case 'draw?': {
      if (G.result) return;
      sound.play('pop');
      const sh = openSheet(`<h2>Draw offer</h2><p>${esc(G.oppName || 'Your friend')} offers a draw.</p><div class="stack"><button class="btn primary big" id="y">Accept draw</button><button class="btn big" id="n">Keep playing</button></div>`);
      let said = false; sh._onClose = () => { if (!said && !G.result) link?.send({ t: 'draw-no' }); };   // tapped outside or Escape = no
      sh.querySelector('#y').onclick = () => { said = true; link?.send({ t: 'draw!' }); finish('1/2-1/2', 'Draw agreed'); };
      sh.querySelector('#n').onclick = () => closeSheet();
      return;
    }
    case 'rematch?': {
      // Both asked: start right away.
      if (G.rematch === 'asked') { link?.send({ t: 'rematch!' }); if (link?.isHost) rematchOnline(); return; }
      sound.play('pop');
      const sh = openSheet(`<h2>Rematch?</h2><p>${esc(G.oppName || 'Your friend')} wants another game. Colors swap.</p><div class="stack"><button class="btn primary big" id="y">Play again</button><button class="btn big" id="n">No thanks</button></div>`);
      let said = false; sh._onClose = () => { if (!said) link?.send({ t: 'rematch-no' }); };   // No thanks, tap outside or Escape
      sh.querySelector('#y').onclick = () => { said = true; link?.send({ t: 'rematch!' }); if (link?.isHost) rematchOnline(); else closeSheet(); };
      sh.querySelector('#n').onclick = closeSheet;
      return;
    }
    case 'rematch!': if (link?.isHost) rematchOnline(); return;
    case 'rematch-no': if (G.rematch === 'asked') { G.rematch = null; if (view === 'game') drawControls(); } return toast(`${G.oppName || 'Your friend'} said no to a rematch`);
  }
}
function rematchOnline() {
  const hc = G.user === 'w' ? 'b' : 'w', time = G.time, opp = G.oppName, watchers = G.watchers || 0;
  link.send({ t: 'start', color: hc === 'w' ? 'b' : 'w', time, name: S.name || 'Friend' });
  startGame({ mode: 'online', user: hc, time, oppName: opp, code: link.code }); claimLink();
  G.watchers = watchers; drawWatchers();
}
// Host: give the game its short link (…/white/vs/black/3/live) and tell the other player.
async function claimLink() {
  const g = G; if (!link?.isHost || !g || g.mode !== 'online') return;
  const m = watchMsg(); if (!m) return;
  try {
    const id = await link.claim(m.white, m.black);
    if (G !== g) return;
    g.link = id; link.send({ t: 'link', id });
    if (g.result) { link.saveGame(id, watchMsg()); patchLink(g.id, id); }
  } catch {}
}
// The finished game in Games keeps its link, so sharing it gives the short /replay link.
function patchLink(gid, id) { const gs = store.get('games', []), r = gs.find(x => x.id === gid); if (r && !r.link) { r.link = id; store.set('games', gs); } }

// Games you watched live are saved here (not counted in your stats), so you can replay them later.
function saveWatched(m) {
  if (!m.id || !(m.sans || []).length) return;
  const list = store.get('watched', []), i = list.findIndex(x => x.id === m.id);
  const rec = { id: m.id, white: m.white, black: m.black, wr: m.wr || null, br: m.br || null, sans: m.sans, mt: m.mt || [], start: m.start || null, result: m.result, reason: m.reason, tc: m.tc || null, date: Date.now() };
  if (i >= 0) list[i] = rec; else { list.unshift(rec); if (!W?.savedToast) toast('Game saved to Your games › Watched, so you can replay it.'); }
  if (W) W.savedToast = true;
  store.set('watched', list.slice(0, 50));
}
function watchedList() {
  const list = store.get('watched', []); if (!list.length) return '';
  return `<div class="h">Watched</div><div class="list">${list.map(g => `<button class="row" data-wg="${g.id}"><span class="res draw">${I('eye')}</span><span class="grow"><b>${esc(g.white)} vs ${esc(g.black)}</b><small>${g.result === '1/2-1/2' ? 'Draw' : esc(g.result === '1-0' ? g.white : g.black) + ' won'} · ${(n => n + (n === 1 ? ' move' : ' moves'))(Math.ceil(g.sans.length / 2))} · ${new Date(g.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small></span><span class="sub">Replay</span>${I('next')}</button>`).join('')}</div>`;
}
// ---------- Replay a past game: real move timing, speed, step, try your own moves, and possible reasons for each move ----------
let RP = null;
const SPEEDS = [['0.5', '0.5x'], ['1', '1x'], ['2', '2x']];
const secs = ms => ms >= 60000 ? `${Math.floor(ms / 60000)}m ${Math.round(ms % 60000 / 1000)}s` : `${(ms / 1000).toFixed(ms < 10000 ? 1 : 0)}s`;
function showReplay(id, watched = false, given = null) {
  const g = given || store.get(watched ? "watched" : "games", []).find(x => x.id === id); if (!g) return toast("That game is no longer saved.");
  const c = new Chess(g.start || undefined), fens = [c.fen()], moves = [];
  for (const s of g.sans) { try { moves.push(c.move(s)); fens.push(c.fen()); } catch { break; } }
  const names = gameNames(g, watched);
  RP = { g, fens, moves, names, ply: 0, playing: false, speed: +(S.rpSpeed || 1), ex: null, evs: {}, timed: (g.mt || []).length === moves.length, badges: {} };
  RP.clocked = RP.timed && !!g.tc?.base;
  rpLabels(RP);
  screen('replay', `${topbar('Replay', `${g.shared ? `<button class="btn sm primary tb" id="rpSave" aria-label="Save this game">${I("save")}<span class="bl"> Save</span></button>` : ""}<button class="ib" id="rpShare" aria-label="Share this game">${I("share")}</button><button class="btn sm tb" id="rpRev" aria-label="Review this game">${I('chart')}<span class="bl"> Review</span></button><button class="btn sm tb" id="rpAna" aria-label="Analyze">${I("target")}<span class="bl"> Analyze</span></button><button class="ib" id="flipb" aria-label="Flip board">${I('flip')}</button>`)}
    <div class="play">
      <div class="stage"><div class="pstrip" id="sTop"></div><div class="boardbox edge"><div id="board"></div><i class="bsz" title="Drag to make the board bigger or smaller (double-click to reset)"></i></div><div class="pstrip" id="sBot"></div>
        <div class="nav"><button class="btn" data-rp="first" aria-label="Start">${I('first')}</button><button class="btn" data-rp="prev" aria-label="Previous move">${I('back')}</button><button class="btn primary" data-rp="play" id="rpPlay" aria-label="Play or pause"></button><button class="btn" data-rp="next" aria-label="Next move">${I('next')}</button><button class="btn" data-rp="last" aria-label="End">${I('last')}</button></div>
      </div>
      <aside class="side">
        <div class="sidehead"><b>${esc(names.w)} vs ${esc(names.b)}</b><span class="sub">${new Date(g.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · ${g.result === '1/2-1/2' ? 'Draw' : g.result === '1-0' ? esc(names.w) + ' won' : esc(names.b) + ' won'}</span></div>
        <div class="opf"><span class="opl">Speed</span>${seg('rpsp', SPEEDS, String(RP.speed))}</div>
        <div id="rpbar"></div><div id="sayBox" aria-live="polite"></div><div id="rpinfo"></div>
        <div class="movelist" id="moves"></div>
        <p class="tiny">${RP.timed ? 'Moves play with the real time each player took.' : "Move times weren't saved for this game, so each move takes about a second."} Move any piece to try your own ideas: the replay pauses until you tap <b>Back to the game</b>.</p>
      </aside>
    </div>`, { wide: true, focus: true, nav: 'games' });
  const cur = () => RP.ex ? RP.ex.c : new Chess(RP.fens[RP.ply]);
  board = new Board($('#board'), {
    movable: () => 'both', dests: sq => cur().moves({ square: sq, verbose: true }).map(x => ({ to: x.to, promotion: x.promotion })),
    onMove: (f, t, p) => {
      rpPause();
      if (!RP.ex) RP.ex = { c: new Chess(RP.fens[RP.ply]), n: 0 };
      let mv; try { mv = RP.ex.c.move({ from: f, to: t, promotion: p }); } catch { return rpDraw(false); }
      RP.ex.n++; moveSound(mv, RP.ex.c); rpDraw(true);
    },
  });
  board.setFlip(!watched && g.mode !== 'local' && g.user === 'b');
  $('#flipb').onclick = () => { board.setFlip(!board.flip); rpDraw(false); };
  // Review any watched game like your own: accuracy, good and bad moves for both players, labels, game ratings.
  $("#rpRev").onclick = () => { rpPause(); openReview(null, { id: 'watch:' + (g.id || g.date), wid: watched ? g.id : null, watch: true, mode: 'local', user: 'w', wn: names.w, bn: names.b, wr: g.wr || null, br: g.br || null, sans: g.sans, start: g.start || null, result: g.result, reason: g.reason, date: g.date, mt: g.mt || [], tc: g.tc || null, review: g.review }); };
  $("#rpShare").onclick = () => shareSheet(g, watched); $("#rpAna").onclick = () => { rpPause(); RP.ex ? showAnalysis(RP.ex.c.fen(), [], 0, board.flip) : showAnalysis(g.start, g.sans, RP.ply, board.flip); };
  $("#rpSave")?.addEventListener("click", () => saveShared(g));
  $$('[data-rp]').forEach(b => b.onclick = () => rpGo(b.dataset.rp));
  bindSeg('rpsp', v => { RP.speed = +v; S.rpSpeed = v; save(); if (RP.playing) rpSchedule(); });
  rpDraw(false); board.deal();
}
// Each player's clock at the current point of a replay, rebuilt from the time control and the time each move took.
// "spent" is how long the player to move has been thinking so far (while the replay plays).
function rpClocks(spent) {
  const r = RP; if (!r?.clocked || view !== 'replay') return;
  const tc = r.g.tc, mt = r.g.mt, n = r.moves.length, t = { w: tc.base, b: tc.base };
  for (let i = tc.all ? 0 : 1; i < r.ply; i++) t[r.moves[i].color] += tc.inc - mt[i];
  const turn = r.ply < n ? r.moves[r.ply].color : (r.fens[r.ply].split(' ')[1]);
  if (r.ply < n && spent) t[turn] -= spent;
  if (r.ply === n && /time/i.test(r.g.reason || '') && r.g.result !== '1/2-1/2') t[r.g.result === '1-0' ? 'b' : 'w'] = 0;
  $$('[data-rpc]').forEach(el => { const c = el.dataset.rpc; el.textContent = fmt(t[c]); el.classList.toggle('on', r.ply < n && c === turn); el.classList.toggle('low', t[c] < 20000 && c === turn); });
}
function rpGo(k) {

  if (!RP) return;
  if (k === 'play') { if (RP.playing) { rpPause(); return rpDraw(false); } RP.ex = null; if (RP.ply >= RP.moves.length) RP.ply = 0; RP.playing = true; rpDraw(true); return rpSchedule(); }
  rpPause(); RP.ex = null;
  const n = RP.moves.length, b = RP.ply;
  RP.ply = k === 'first' ? 0 : k === 'last' ? n : clamp(RP.ply + (k === 'next' ? 1 : -1), 0, n);
  if (RP.ply > b) moveSound(RP.moves[RP.ply - 1], new Chess(RP.fens[RP.ply])); else if (RP.ply < b) sound.play('move');
  rpDraw(true);
}
function rpPause() { if (!RP) return; RP.playing = false; clearTimeout(RP.to); clearInterval(RP.iv); }
function rpSchedule() {
  clearTimeout(RP.to); clearInterval(RP.iv);
  if (!RP.playing || RP.ex || view !== 'replay') return;
  if (RP.ply >= RP.moves.length) { RP.playing = false; return rpDraw(false); }
  const r = RP, raw = r.timed ? r.g.mt[r.ply] : 1000, need = Math.max(250, raw / r.speed), t0 = Date.now();
  let think = () => { const el = $('#rpthink'); if (el) el.textContent = `${(n => n + (n === 'You' ? ' are' : ' is'))(r.names[r.moves[r.ply]?.color] || '')} thinking… ${secs(Math.min(raw, (Date.now() - t0) * r.speed))}${r.timed ? ` of ${secs(raw)}` : ''}`; };
  const think0 = think; think = () => { think0(); rpClocks(Math.min(raw, (Date.now() - t0) * r.speed)); };
  r.iv = setInterval(think, 200); timers.push(r.iv); rpDraw(false); think();
  r.to = setTimeout(() => {
    if (RP !== r || !r.playing || view !== 'replay') return;
    clearInterval(r.iv); r.ply++; moveSound(r.moves[r.ply - 1], new Chess(r.fens[r.ply])); rpDraw(true); rpSchedule();
  }, need);
}
// A player's picture in a saved game: the bot's own avatar, a king for pass-and-play, else the first letter.
const playerAv = (g, c, name) => g.mode === 'bot' && c !== g.user && botAt(g) ? avatar(botAt(g)) : g.mode === 'local' ? `<span class="av plain">${pieceSvg('k', c, '')}</span>` : `<span class="av ${c === g.user ? 'me' : 'friend'}">${esc((name || '?')[0].toUpperCase())}</span>`;
function rpDraw(animate) {
  if (view !== 'replay' || !RP) return;
  const r = RP, c = r.ex ? r.ex.c : new Chess(r.fens[r.ply]);
  const h = r.ex ? c.history({ verbose: true }) : [], lm = r.ex ? h[h.length - 1] : r.moves[r.ply - 1];
  board.set(c.fen(), { animate, last: lm ? { from: lm.from, to: lm.to } : null, check: checkOf(c) });
  rpSay();
  board.setBadge(!r.ex && r.ply > 0 && r.badges[r.ply - 1] ? { sq: r.moves[r.ply - 1].to, cls: r.badges[r.ply - 1] } : null);
  const top = board.flip ? 'w' : 'b', strip = col => `${playerAv(r.g, col, r.names[col])}<div class="grow"><div class="pname">${esc(r.names[col])}</div><div class="caps">${capsHtml(c.fen(), col)}</div></div>${r.clocked && !r.ex ? `<div class="clock" data-rpc="${col}"></div>` : ''}`;
  $('#sTop').innerHTML = strip(top); $('#sBot').innerHTML = strip(top === 'w' ? 'b' : 'w'); rpClocks(0);
  $('#rpPlay').innerHTML = r.playing ? `${I('pause')} Pause` : `${I('play')} Play`;
  $('#rpbar').innerHTML = r.ex ? `<div class="why"><b>Trying your own moves</b><p>The replay is paused at move ${Math.ceil(r.ply / 2) || 1}.</p><div class="cact"><button class="btn sm primary" id="rpBack">Back to the game</button><button class="btn sm" id="rpUndo">${I('undo')} Undo</button></div></div>` : (r.playing ? '<p class="tiny" id="rpthink"></p>' : '');
  $('#rpBack')?.addEventListener('click', () => { r.ex = null; rpDraw(true); });
  $('#rpUndo')?.addEventListener('click', () => { if (!r.ex) return; r.ex.c.undo(); if (--r.ex.n <= 0) r.ex = null; sound.play('move'); rpDraw(true); });
  const ml = $('#moves'), n0 = +(r.fens[0].split(' ')[5]) || 1, bl = r.fens[0].split(' ')[1] === 'b';
  let html = ''; for (let k = bl ? -1 : 0; k < r.moves.length; k += 2) {
    const b = i => i < 0 ? '<span class="sub">…</span>' : i < r.moves.length ? `<button class="mvb${r.ply === i + 1 && !r.ex ? ' on' : ''}" data-rpp="${i + 1}">${esc(r.moves[i].san)}</button>` : '<span></span>';
    html += `<div class="mp"><span class="no">${n0 + (k + (bl ? 1 : 0)) / 2}.</span>${b(k)}${b(k + 1)}</div>`;
  }
  ml.innerHTML = html; ml.querySelectorAll('[data-rpp]').forEach(x => x.onclick = () => { rpPause(); r.ex = null; r.ply = +x.dataset.rpp; sound.play('move'); rpDraw(true); });
  const on = ml.querySelector('.on'); if (on) ml.scrollTop = on.offsetTop - ml.clientHeight / 2;
  rpInfo();
}
// Quick move labels for any game or line (Replay, Watch, Analysis board). Positions are cached, so a new move only costs one search.
const quickEvs = new Map();
async function quickEv(fen, isStale) {
  if (quickEvs.has(fen)) return quickEvs.get(fen);
  const c = new Chess(fen); let e;
  if (c.isCheckmate()) e = { cp: c.turn() === 'w' ? -10000 : 10000, mate: 0, best: null, pv: [] };
  else if (c.isGameOver()) e = { cp: 0, mate: null, best: null, pv: [] };
  else { try { e = await evaluate(fen, 'depth 11 movetime 250', isStale, 2); } catch { e = null; } }
  if (e) { if (quickEvs.size > 3000) quickEvs.clear(); quickEvs.set(fen, e); }
  return e;
}
async function labelsFor(sans, start, isStale, onPart) {
  let rp; try { rp = replay(sans, start); } catch { return; }
  if (!ECO_DB && !start) { try { await loadEco(); } catch {} }
  const book = (() => { try { return bookPly({ sans, start }); } catch { return 0; } })(), ev = [], out = {};
  for (let i = 0; i < rp.fens.length; i++) {
    if (isStale()) return;
    const e = await quickEv(rp.fens[i], isStale); if (!e) return; ev.push(e);
    if ((i % 4 === 3 || i === rp.fens.length - 1) && ev.length > 1) {
      try { analyzeGame(rp.fens.slice(0, ev.length), rp.moves.slice(0, ev.length - 1), rp.legal.slice(0, ev.length - 1), ev, 'Opponent', 0, book).forEach((d, k) => { if (d?.cls) out[k] = d.cls; }); } catch {}
      if (!isStale()) onPart(out);
    }
  }
}
// Just the last move of a line (Analysis board): two quick searches, so the eval bar isn't kept waiting.
async function labelLast(sans, start, isStale) {
  if (!sans.length) return null;
  let rp; try { rp = replay(sans, start); } catch { return null; }
  const k = sans.length, b = await quickEv(rp.fens[k - 1], isStale); if (!b || isStale()) return null;
  const a = await quickEv(rp.fens[k], isStale); if (!a || isStale()) return null;
  const book = (() => { try { return bookPly({ sans, start }) >= k ? 1 : 0; } catch { return 0; } })();
  try { return analyzeGame([rp.fens[k - 1], rp.fens[k]], [rp.moves[k - 1]], [rp.legal[k - 1]], [b, a], 'Opponent', 0, book)[0]?.cls || null; } catch { return null; }
}
// Every move gets its icon (Brilliant … Blunder), same rules as the review. With a saved review it's instant;
// otherwise a quick engine pass runs in the background and the icons fill in as it goes.
async function rpLabels(r) {
  let rp; try { rp = replay(r.g.sans, r.g.start); } catch { return; }
  const n = Math.min(rp.fens.length, r.fens.length), opp = (() => { try { return oppNameOf(r.g); } catch { return 'Opponent'; } })();
  const book = (() => { try { return bookPly(r.g); } catch { return 0; } })();
  const fill = ev => {
    const k = ev.length; if (k < 2) return;
    let det; try { det = analyzeGame(rp.fens.slice(0, k), rp.moves.slice(0, k - 1), rp.legal.slice(0, k - 1), ev, opp, 0, book, eloFor(r.g)); } catch { return; }
    det.forEach((d, i) => { if (d?.cls) r.badges[i] = d.cls; });
    if (RP === r && !r.ex && r.ply > 0 && r.badges[r.ply - 1] && view === 'replay') board?.setBadge({ sq: r.moves[r.ply - 1].to, cls: r.badges[r.ply - 1] });
  };
  const saved = r.g.review?.v === 3 && r.g.review.ev?.length >= n ? r.g.review.ev : null;
  if (saved) return fill(saved.slice(0, n));
  if (!ECO_DB && !r.g.start) { try { await loadEco(); } catch {} }
  const ev = [];
  for (let i = 0; i < n; i++) {
    if (RP !== r) return;
    const c = new Chess(rp.fens[i]);
    if (c.isCheckmate()) ev.push({ cp: c.turn() === 'w' ? -10000 : 10000, mate: 0, best: null, pv: [] });
    else if (c.isGameOver()) ev.push({ cp: 0, mate: null, best: null, pv: [] });
    else { let e; try { e = await evaluate(rp.fens[i], 'depth 11 movetime 250', () => RP !== r, 2); } catch { return; } if (!e) return; ev.push(e); r.evs[i] = r.evs[i] || e; }
    if (i % 4 === 3 || i === n - 1) fill(ev);
  }
}
// Why the last move was played: the likely ideas, or "no clear reason" when it was a blunder.
async function rpInfo() {
  const r = RP, i = r.ply - 1, el = $('#rpinfo'); if (!el) return;
  if (r.ex) { el.innerHTML = ''; delete el.dataset.i; return; }
  if (i < 0) { delete el.dataset.i; el.innerHTML = `<div class="why"><b>Start of the game</b><p>Press <b>Play</b> to watch it with the real timing, or use the arrows to step through.</p></div>`; return; }
  const m = r.moves[i], who = r.names[m.color], took = r.timed ? ` · took ${secs(r.g.mt[i])}` : '';
  if (el.dataset.i === String(i)) return;
  el.dataset.i = String(i);
  el.innerHTML = `<div class="why"><b>${esc(who)}: ${esc(m.san)}${took}</b><p class="sub" id="rpwhy">Looking at the move…</p></div>`;
  let loss = null;
  try {
    const ev = r.g.review?.ev, get = async k => ev?.[k] || r.evs[k] || (r.evs[k] = await evaluate(r.fens[k], 'depth 10 movetime 150'));
    const b = await get(i), a = await get(i + 1); if (b && a) loss = lossFor(b, a, m.color);
  } catch {}
  if (RP !== r || r.ply - 1 !== i || r.ex) return;
  const bc = loss == null ? null : loss >= 20 ? 'blunder' : loss >= 10 ? 'mistake' : loss >= 5 ? 'inaccuracy' : null;
  if (bc && !r.badges[i]) { r.badges[i] = bc; board.setBadge({ sq: m.to, cls: bc }); }
  const why = whyGood(r.fens[i], m, null, i, 3);
  const txt = loss != null && loss >= 20 ? '<b>No clear reason.</b> This was a blunder: it gave away a big part of the game.'
    : `Possible reasons: ${why.length ? why.join(' ') : (ideaOf(m, i) || 'a quiet move that keeps the position steady.')}${loss != null && loss >= 10 ? ' It was a mistake, though: there was a clearly better move.' : ''}`;
  const w = $('#rpwhy'); if (w) w.innerHTML = txt;
}

// ---------- Spectating: anyone who opens the invite link after the game started watches live ----------
let W = null;
function watchMsg() {
  if (!G || G.mode !== 'online' || G.code !== link?.code) return null;
  const me = S.name || (G.user === 'w' ? 'White' : 'Black'), opp = G.oppName && G.oppName !== 'Friend' ? G.oppName : (G.user === 'w' ? 'Black' : 'White');
  return { t: 'watch', id: G.id, sans: G.sans, mt: G.mt || [], start: G.start, white: G.user === 'w' ? me : opp, black: G.user === 'b' ? me : opp, result: G.result || null, reason: G.reason || null, tc: G.time || null, clock: G.clock ? { ...G.clock } : null, age: G.clock ? Date.now() - G.turnStart : 0 };
}
function pushWatch() { if (link?.isHost && link.watchers.size) { const m = watchMsg(); if (m) link.broadcast(m); } }
function drawWatchers() { const el = $('#wcount'); if (el && G) el.textContent = G.watchers ? ` · ${G.watchers} watching` : ''; }
function showWatch(m) {
  const first = view !== 'watch';
  if (m.result) saveWatched(m);
  W = { ...(first ? {} : W), m, at: Date.now() };
  if (first) {
    history.replaceState(null, '', location.pathname);
    screen('watch', `${topbar('Watching live')}
      <div class="play"><div class="stage"><div class="pstrip" id="sTop"></div><div class="boardbox edge"><div id="board"></div><i class="bsz" title="Drag to make the board bigger or smaller (double-click to reset)"></i></div><div class="pstrip" id="sBot"></div></div>
      <aside class="side"><div class="sidehead"><b id="wt"></b><span class="sub">Live game. Only the players can change it.</span></div><div id="wbar"></div><div id="wres"></div><div class="movelist" id="moves"></div>
      <p class="tiny pc-only">Right-click and drag to draw arrows.</p></aside></div>`, { wide: true, focus: true, nav: 'bots' });
    const cur = () => W.ex ? W.ex.c : liveChess(W.m);
    board = new Board($('#board'), {
      movable: () => 'both', dests: sq => cur().moves({ square: sq, verbose: true }).map(x => ({ to: x.to, promotion: x.promotion })),
      onMove: (f, t, p) => {
        if (!W.ex) W.ex = { c: liveChess(W.m), n: (W.m.sans || []).length };
        let mv; try { mv = W.ex.c.move({ from: f, to: t, promotion: p }); } catch { return drawWatch(false); }
        moveSound(mv, W.ex.c); drawWatch(true);
      },
    });
    drawWatch(false); board.deal(); timers.push(setInterval(watchTick, 200)); return;
  }
  if (!W.ex) { const c = liveChess(m); sound.play(c.inCheck() ? 'check' : 'move'); }
  drawWatch(true);
}
// Live clocks while watching: the last clocks the host sent, minus the time the player to move has been thinking since.
function watchTick() {
  if (view !== 'watch' || !W?.m?.clock) return;
  const m = W.m, n = (m.sans || []).length, turn = liveChess(m).turn(), running = n > 0 && !m.result;
  $$('[data-wc]').forEach(el => {
    const c = el.dataset.wc, left = m.clock[c] - (running && c === turn ? (m.age || 0) + Date.now() - W.at : 0);
    el.textContent = fmt(left); el.classList.toggle('on', running && c === turn); el.classList.toggle('low', running && c === turn && left < 20000);
  });
}
function liveChess(m) {
 const c = new Chess(m.start || undefined); for (const s of m.sans || []) { try { c.move(s); } catch { break; } } return c; }
function drawWatch(animate) {
  if (view !== 'watch' || !W) return;
  const m = W.m, c = W.ex ? W.ex.c : liveChess(m), h = c.history({ verbose: true }), lm = h[h.length - 1];
  board.set(c.fen(), { animate, last: lm ? { from: lm.from, to: lm.to } : null, check: checkOf(c) });
  { const n = (m.sans || []).length, showB = () => board?.setBadge(!W?.ex && n && W.badges?.[n - 1] && lm ? { sq: lm.to, cls: W.badges[n - 1] } : null); showB();
    const key = (m.start || '') + '|' + (m.sans || []).join(' ');
    if (!W.ex && n && W.labKey !== key) { W.labKey = key; const w = W; labelsFor(m.sans, m.start, () => view !== 'watch' || W !== w || w.labKey !== key, b => { w.badges = b; if (!w.ex && (w.m.sans || []).length === n) showB(); }); } }
  const strip = (name, col) => `<span class="av friend">${esc((name || '?')[0].toUpperCase())}</span><div class="grow"><div class="pname">${esc(name || '?')}</div><div class="caps">${capsHtml(c.fen(), col)}</div></div>${m.clock ? `<div class="clock" data-wc="${col}"></div>` : ''}`;
  $('#sTop').innerHTML = strip(m.black, 'b'); $('#sBot').innerHTML = strip(m.white, 'w'); watchTick();
  $('#wt').textContent = `${m.white} vs ${m.black}`;
  const behind = W.ex ? (m.sans || []).length - W.ex.n : 0;
  $('#wbar').innerHTML = W.ex
    ? `<div class="why"><b>Trying your own moves</b><p>You're off the live game, so it's paused for you. The players keep playing${behind > 0 ? `: ${behind} new move${behind > 1 ? 's' : ''} so far` : ''}.</p><div class="cact"><button class="btn sm primary" id="wLive">Back to live</button><button class="btn sm" id="wUndo">${I('undo')} Undo</button></div></div>`
    : '<p class="tiny">Tip: move any piece, for either side, to try your own ideas. Tap <b>Back to live</b> to return.</p>';
  $('#wLive')?.addEventListener('click', () => { W.ex = null; drawWatch(true); });
  $('#wUndo')?.addEventListener('click', () => { if (!W.ex) return; W.ex.c.undo(); if (W.ex.c.history().length <= W.ex.n) W.ex = null; sound.play('move'); drawWatch(true); });
  const won = m.result === '1-0' ? `${m.white} won` : m.result === '0-1' ? `${m.black} won` : m.result ? 'Draw' : '';
  $('#wres').innerHTML = m.result && !W.ex ? `<div class="why"><b>${esc(won)}</b><p>${esc(m.reason || '')}. If they play again, you'll see the new game here.</p></div>` : '';
  const sans = h.map(x => x.san), n0 = +(m.start || '').split(' ')[5] || 1, bl = (m.start || '').split(' ')[1] === 'b', live = (m.sans || []).length;
  let html = ''; for (let k = bl ? -1 : 0; k < sans.length; k += 2) html += `<div class="mp"><span class="no">${n0 + (k + (bl ? 1 : 0)) / 2}.</span><span class="mvb${k >= live ? ' mine' : ''}">${k < 0 ? '…' : esc(sans[k])}</span><span class="mvb${k + 1 >= live ? ' mine' : ''}">${esc(sans[k + 1] || '')}</span></div>`;
  const ml = $('#moves'); ml.innerHTML = sans.length ? html : '<p class="hintline">Waiting for the first move.</p>'; ml.scrollTop = ml.scrollHeight;
}

// ---------- Game ----------
function startGame(cfg) {
  const pc = cfg.mode !== 'online' && !cfg.leave ? store.get('current', null) : null;
  if (pc?.place && pc.sans.length >= 2) return confirmSheet('Leave your placement game?', "Placement games can't be restarted, so leaving counts as a loss.", 'Leave (counts as a loss)', () => { rivalForfeit(pc); startGame({ ...cfg, leave: 1 }); }, 'Keep playing');
  C = new Chess(cfg.fen || undefined);
  G = {
    id: Date.now(), mode: cfg.mode, bot: cfg.bot ?? null, user: cfg.user, oppName: cfg.oppName || '', sans: [], fens: [C.fen()], start: cfg.fen || null,
    time: cfg.time || null, clock: cfg.time ? { w: cfg.time.base, b: cfg.time.base } : null, turnStart: Date.now(),
    help: cfg.help ?? (cfg.mode === "bot" && S.gtype !== "real"), coach: (cfg.help ?? (cfg.mode === "bot" && S.gtype !== "real")) && cfg.mode === "bot" && S.coach, autoFlip: S.autoFlip, hints: 0, tipped: {}, goal: cfg.goal || null, cb: cfg.cb || null, ladder: !!cfg.ladder, daily: !!cfg.daily, relo: cfg.relo ?? null, place: cfg.place || 0, accs: [], c960: !!cfg.c960, style: cfg.mode === 'bot' && !cfg.cb && !cfg.goal ? cfg.style ?? (S.bstyle !== 'normal' ? S.bstyle : null) ?? null : null, code: cfg.code || null, mt: [], lastT: Date.now(),
    rated: cfg.rated ?? (cfg.mode === "bot" && !cfg.goal ? S.rated !== false : undefined),
  };
  if (G.place) { G.style = null; G.c960 = false; }
  S.flip = false; thinking = null;
  if (G.mode !== 'online') saveCurrent();
  sound.play('start'); showGame(); board?.deal();
  if (G.mode === 'online') pushWatch();
  if (G.mode === 'bot') { const pp = persOf(G); if (G.bot !== RIV && RPERS[pp] && !metBefore(pp)) sayLine(signature(pp, 'first')); else if (G.bot === RIV || !RPERS[pp]) say(botAt(G).greet); else say(botLine('open', RPERS[pp][2].greet)); maybeBot(); prepCoach(); }
}
function resumeGame() {
  const cur = store.get('current', null); if (!cur) return showHome();
  C = new Chess(cur.start || undefined); const fens = [C.fen()];
  try { for (const s of cur.sans) { C.move(s); fens.push(C.fen()); } } catch { store.set('current', null); return showHome(); }
  G = { ...cur, fens, time: null, clock: null, turnStart: Date.now(), hints: cur.hints || 0, tipped: {}, mt: cur.mt || [], lastT: Date.now() };
  S.flip = false; thinking = null; showGame();
  if (G.mode === 'bot') { maybeBot(); prepCoach(); }
}
function saveCurrent() { if (G.mode !== 'online') store.set('current', { id: G.id, daily: G.daily, relo: G.relo, place: G.place, accs: G.accs, rblun: G.rblun, rgood: G.rgood, repSaid: G.repSaid, rmin: G.rmin, rmax: G.rmax, help: G.help, mode: G.mode, bot: G.bot, user: G.user, oppName: G.oppName, sans: G.sans, start: G.start, coach: G.coach, rated: G.rated, autoFlip: G.autoFlip, hints: G.hints, undos: G.undos || 0, goal: G.goal || null, cb: G.cb || null, style: G.style || null, ladder: !!G.ladder, c960: !!G.c960, mt: G.mt || [] }); }
const orient = () => G.mode === 'local' ? (G.autoFlip ? C.turn() === 'b' : S.flip) : (G.user === 'b') !== S.flip;
function gameMovable() {
  if (!G || G.result || G.viewPly != null || view !== 'game') return null;
  if (G.mode === 'local') return C.turn();
  if (C.turn() !== G.user) return null;
  if (G.mode === 'bot' && (thinking === G.id || G.hold)) return null;
  if (G.mode === 'online' && G.netDown) return null;
  return G.user;
}
// Friend games: the share icon gives the link for people to watch live (they can't move; they see the clocks too).
// Opening a short link: a live game opens to watch, a finished one opens as a replay.
async function openGoLink(p) {
  if (!navigator.onLine) { showHome(); return toast(`Game links need internet. ${OFFLINE_OK}`); }
  const r = parsePath(p);
  if (!r) { showHome(); return toast("That game link doesn't look right."); }
  screen('golink', `${topbar('Opening game')}<div class="card center narrow"><div class="spinner"></div><p class="sub">Opening the game…</p></div>`, { nav: 'home' });
  let g; try { g = await readGame(r.id); } catch { if (view === 'golink') { showHome(); toast("Couldn't open that game. Check your connection and try again."); } return; }
  if (view !== 'golink') return;
  if (!g) { showHome(); return toast("That game link doesn't exist."); }
  if (g.live) {
    closeLink(); link = new Link(netHandlers()); W = null;
    try { await link.watch(g.room); } catch { if (view === 'golink') { showHome(); toast("Couldn't open that game. Check your connection and try again."); } }
    return;
  }
  showReplay(0, true, { id: 0, shared: true, white: g.white, black: g.black, sans: g.sans || [], start: g.start || null, result: g.result, reason: g.reason, date: g.date, mt: g.mt || [], tc: g.tc || null, link: r.id });
}
function watchShareSheet() {

  if (!G?.code) return;
  const url = G.link ? BASE() + linkPath(G.link, G.result ? 'replay' : 'live') : BASE() + '?join=' + G.code;
  const sh = openSheet(`<h2>Let people watch</h2><p class="sub">Anyone who opens this link sees the game live, with both clocks. They can't make moves.</p><div class="linkbox">${esc(url)}</div>
    <div class="stack"><button class="btn primary big" id="wsCopy">${I('copy')} Copy link</button>${navigator.share ? `<button class="btn big" id="wsShare">${I('share')} Share…</button>` : ''}<button class="btn big" id="wsX">Close</button></div>`);
  sh.querySelector('#wsCopy').onclick = () => { copyText(url, 'Watch link'); closeSheet(); };
  sh.querySelector('#wsShare')?.addEventListener('click', () => { navigator.share({ title: 'Watch my Kairos game', url }).catch(() => {}); closeSheet(); });
  sh.querySelector('#wsX').onclick = closeSheet;
}
function showGame() {

  const title = G.mode === 'bot' ? `${G.place ? `Placement ${G.place} of 3` : `vs ${botAt(G).name}`}${G.c960 ? '<span class="tsty"> · Chess960</span>' : G.style ? `<span class="tsty"> · ${STYLES[G.style][0]}</span>` : ''}` : G.mode === 'local' ? 'Two players' : 'vs ' + esc(G.oppName || 'Friend');
  screen('game', `${topbar(title, `${G.mode === 'online' && G.code ? `<button class="ib" id="watchShare" aria-label="Share a link to watch">${I('share')}</button>` : ''}<button class="ib" id="flipb" aria-label="Flip board">${I('flip')}</button>`)}
    <div class="play">
      <div class="stage"><div class="pstrip" id="sTop"></div><div class="boardbox edge"><div id="board"></div><i class="bsz" title="Drag to make the board bigger or smaller (double-click to reset)"></i></div><div class="pstrip" id="sBot"></div></div>
      <aside class="side">
        <div class="sidehead pc-only"><b>${title}${G.mode === 'bot' && G.help === false ? ' <span class="chip">Real game</span>' : ''}</b><span class="sub">${G.mode === 'bot' ? botAt(G).blurb : G.mode === 'local' ? 'Pass and play' : 'Live online game'}${G.time ? ' · ' + tcLabel(G.time) : ''}<span id="wcount"></span></span></div>
        <div id="sayBox" aria-live="polite"></div>${G.goal ? goalCard() : G.cb ? cbCard() : ''}<div id="openBox"></div><div id="coachBox"></div><div id="tipBox"></div><div id="whyBox"></div><div class="movelist" id="moves"></div><div class="nav gnav" id="gnav"><button class="btn" data-gv="first" aria-label="First move">${I('first')}</button><button class="btn" data-gv="prev" aria-label="Previous move">${I('back')}</button><button class="btn" data-gv="next" aria-label="Next move">${I('next')}</button><button class="btn" data-gv="last" aria-label="Back to the game">${I('last')}</button></div><div class="controls" id="ctl"></div>
        <p class="tiny pc-only">Right-click and drag to draw arrows. Move during their turn to premove, as many moves ahead as you like (click an empty square to cancel). ← → to look back through moves. F for full screen.</p>
      </aside>
    </div>`, { wide: true, focus: true, nav: G.mode === 'bot' ? 'bots' : 'friend' });
  G.premoves = [];
  board = new Board($('#board'), { movable: gameMovable, dests: sq => C.moves({ square: sq, verbose: true }).map(m => ({ to: m.to, promotion: m.promotion })), onMove: userMove,
    premovable: () => G && !G.result && G.viewPly == null && view === 'game' && G.mode !== 'local' && C.turn() !== G.user ? G.user : null,
    preDests, onPremove: pm => { if (!pm) G.premoves = []; else if (G.premoves.length < PRE_MAX) G.premoves.push(pm); else return toast(`Up to ${PRE_MAX} premoves at a time`); showPremoves(); } });
  board.setFlip(orient()); syncBoard(false);
  $('#flipb').onclick = () => { if (G.mode === 'local') { S.flip = !board.flip; G.autoFlip = false; } else S.flip = !S.flip; board.setFlip(G.mode === 'local' ? S.flip : orient()); drawStrips(); };
  $$('[data-gv]').forEach(b => b.onclick = () => { const p = G.viewPly ?? G.sans.length, k = b.dataset.gv; viewPly(k === 'first' ? 0 : k === 'prev' ? p - 1 : k === 'next' ? p + 1 : G.sans.length); });
  $('#watchShare')?.addEventListener('click', watchShareSheet);
  drawWatchers();
  if (G.clock) timers.push(setInterval(tick, 200));
}
// The coach's verdict sits on the square you just moved to; it stays after the bot replies, also if the bot took that piece.
function gameBadge() {
  const n = G?.sans.length || 0, b = G?.badges; if (!b || !n) return null;
  if (b[n - 1]) return b[n - 1];
  return b[n - 2] || null;   // kept even if the bot took that piece, so a blunder still shows its icon
}
function syncBoard(animate = true) {
  if (view !== 'game' || !board) return;
  G.viewPly = null;
  board.set(preFen(), { last: lastOf(C), check: checkOf(C), animate }); board.setPremove(G.premoves?.length ? G.premoves : null);
  board.setArrows(G.hintArrow ? [G.hintArrow] : []); board.setBadge(gameBadge());
  drawStrips(); drawMoves(); drawControls();
  if (G.mode === 'bot') showOpening();
}
function stripHtml(color) {
  const me = G.mode !== 'local' && color === G.user;
  let name, av, sub = '';
  if (G.mode === 'bot' && !me) { const b = botAt(G); name = b.name; av = avatar(b); sub = eloText(b); }
  else if (G.mode === 'local') { name = color === 'w' ? 'White' : 'Black'; av = `<span class="av plain">${pieceSvg('k', color, '')}</span>`; }
  else if (me) { name = S.name || 'You'; av = `<span class="av me">${esc(name[0].toUpperCase())}</span>`; }
  else { name = G.oppName || 'Friend'; av = `<span class="av friend">${esc(name[0].toUpperCase())}</span>`; sub = G.netDown ? `<span class="warn">${G.result || !G.leftAt ? 'Disconnected' : `Left the game · you win in ${Math.max(0, Math.ceil((G.leftAt + LEAVE_MS - Date.now()) / 1000))}s unless they come back`}</span>` : ''; }
  const fen = G.viewPly != null ? G.fens[G.viewPly] : C.fen();
  const dots = G.mode === 'bot' && !me && thinking === G.id ? '<span class="dots"><i></i><i></i><i></i></span>' : '';
  const retry = G.mode === 'bot' && !me && G.engineError ? '<button class="btn sm" id="retryEng">Try again</button>' : '';
  const bubble = '';   // what the bot says now shows in #sayBox, next to the board (drawSay)
  const clock = G.clock ? `<div class="clock" data-clock="${color}"></div>` : '';
  return `${av}<div class="grow"><div class="pname">${esc(name)} <span class="sub">${sub}</span>${dots}</div><div class="caps">${G.goal ? "" : capsHtml(fen, color)}</div></div>${bubble}${retry}${clock}`;
}
// What the bot just said: a glassy card under the board on phones, at the top of the side panel on computers.
function sayCard(b, pp, text, r) {
  const tag = r && r.r !== 'common' ? `<span class="rtag ${r.r}">${RARITY[r.r]}${r.isNew ? ' · New' : ''}</span>` : '';
  const pt = RPERS[pp] ? `<i class="ptag">${esc(RPERS[pp][0])}</i>` : '';
  return `${avatar(b)}<div class="grow"><b>${esc(b.name)}${pt}</b>${tag}<p>${esc(text)}</p></div>`;
}
// Replay: the last thing the bot said at or before this move.
function rpSay() {
  const el = $('#sayBox'), r = RP; if (!el || !r) return;
  const tk = r.g.talk || [], at = r.ex ? -1 : r.ply;
  let x = null; for (const l of tk) if (l.p <= at) x = l;
  if (!x) { el.innerHTML = ''; el.className = ''; delete el.dataset.k; return; }
  el.className = 'saycard' + (x.p === at ? ' fresh' : ' old');
  const k = x.p + x.t; if (el.dataset.k === k) return; el.dataset.k = k;
  el.innerHTML = sayCard(botAt(r.g), r.g.pers, x.t, x.r ? { r: x.r } : null);
}
function drawSay() {
  const el = $('#sayBox'); if (!el || !G) return;
  if (G.mode !== 'bot' || !G.bubble) { el.innerHTML = ''; el.className = ''; return; }
  const b = botAt(G), key = G.bubble + G.bubOld;
  if (el.dataset.k === key) return; el.dataset.k = key;
  el.className = 'saycard' + (G.bubOld ? ' old' : ' fresh');
  el.innerHTML = sayCard(b, persOf(G), G.bubble, G.bubRar);
}
function drawStrips() {
  if (view !== 'game' || !board) return;
  drawSay();
  const top = board.flip ? 'w' : 'b';
  $('#sTop').innerHTML = stripHtml(top); $('#sBot').innerHTML = stripHtml(top === 'w' ? 'b' : 'w');
  $('#retryEng')?.addEventListener('click', () => { G.engineError = false; drawStrips(); maybeBot(); });
  tick();
}
const clockLeft = c => G.clock[c] - (!G.result && C.turn() === c && G.sans.length > 0 ? Date.now() - G.turnStart : 0);
function fmt(ms) { ms = Math.max(0, ms); const s = Math.floor(ms / 1000); return ms < 10000 ? `${s}.${Math.floor(ms % 1000 / 100)}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
// Out of time loses, unless the other side could never checkmate (only a king, or a king and one bishop or knight):
// then it's a draw, as in the official rules and on the big sites.
const canMate = (fen, col) => { const p = fen.split(' ')[0].replace(/[^a-zA-Z]/g, '').split('').filter(ch => (ch === ch.toUpperCase()) === (col === 'w') && !/k/i.test(ch)); return p.some(ch => /[prq]/i.test(ch)) || p.length >= 2; };
const flagResult = t => canMate(C.fen(), t === 'w' ? 'b' : 'w') ? (t === 'w' ? '0-1' : '1-0') : '1/2-1/2';
function tick() {
  if (!G?.clock || view !== 'game') return;
  $$('[data-clock]').forEach(el => {
    const c = el.dataset.clock, left = clockLeft(c);
    el.textContent = fmt(left);
    el.classList.toggle('on', !G.result && C.turn() === c);
    el.classList.toggle('low', left < 20000 && !G.result && C.turn() === c);
  });
  if (G.result || !G.sans.length) return;
  const t = C.turn(), left = clockLeft(t);
  if (G.mode === 'online') {
    if (t === G.user && left <= 0) { link?.send({ t: 'flag', color: t }); finish(flagResult(t), 'Time'); }
    else if (t !== G.user && left < -2000) finish(flagResult(t), 'Time');
  } else if (left <= 0) finish(flagResult(t), 'Time');
}
function drawMoves() {
  const el = $('#moves'); if (!el) return;
  const cur = G.viewPly ?? G.sans.length, startBlack = (G.start || '').split(' ')[1] === 'b', n0 = +(G.start || '').split(' ')[5] || 1;
  const btn = i => i < G.sans.length ? `<button class="mvb${cur === i + 1 ? ' on' : ''}" data-ply="${i + 1}">${esc(G.sans[i])}</button>` : '<span></span>';
  let h = '';
  const off = startBlack ? 1 : 0;
  for (let k = -off; k < G.sans.length; k += 2) h += `<div class="mp"><span class="no">${n0 + (k + off) / 2}.</span>${k < 0 ? '<span class="sub">…</span>' : btn(k)}${btn(k + 1)}</div>`;
  const who = G.mode === 'bot' ? botAt(G).name : G.oppName || 'your friend';
  el.innerHTML = G.sans.length ? h : `<p class="hintline">${G.mode === 'local' ? (C.turn() === 'w' ? 'White' : 'Black') + ' moves first.' : C.turn() === G.user ? 'Your move!' : `${esc(who)} moves first.`}</p>`;
  el.querySelectorAll('[data-ply]').forEach(b => b.onclick = () => viewPly(+b.dataset.ply));
  const a = el.querySelector('.on');
  if (a) { if (el.scrollWidth > el.clientWidth + 2) el.scrollLeft = a.offsetLeft - el.clientWidth / 2; else el.scrollTop = a.offsetTop - el.clientHeight / 2; }
}
function viewPly(p) {
  if (!G || view !== 'game') return;
  p = clamp(p, 0, G.sans.length);
  if (p === G.sans.length) return syncBoard(true);
  G.viewPly = p;
  const c = new Chess(G.fens[p]);
  let last = null; if (p > 0) { const m = moveOf(G.fens[p - 1], null) || null; try { const mm = new Chess(G.fens[p - 1]).move(G.sans[p - 1]); last = { from: mm.from, to: mm.to }; } catch {} void m; }
  board.set(G.fens[p], { last, check: checkOf(c) }); board.setArrows([]); board.setBadge(p > 0 && G.badges?.[p - 1] ? G.badges[p - 1] : null);
  sound.play('move'); drawStrips(); drawMoves();
}
function drawControls() {
  const el = $('#ctl'); if (!el) return;
  if (G.result) {
    el.innerHTML = `<button class="btn primary" id="rev">${I('chart')} Review</button><button class="btn" id="rpl">${I('play')} Replay</button><button class="btn" id="again">${I('retry')} ${G.mode === 'online' ? (G.rematch === 'asked' ? 'Rematch asked…' : 'Rematch') : 'Play again'}</button>`;
    $('#rev').onclick = () => openReview(G.id); $('#rpl').onclick = () => showReplay(G.id); $('#again').onclick = rematch; return;
  }
  const busy = thinking === G.id || G.hold;
  if (G.mode === 'bot') {
    // Takebacks only with the coach on (practice games). Real games and online games never have them.
    const my = C.turn() === G.user && !busy;
    const canUndo = G.help !== false && G.coach && !G.goal && thinking !== G.id && G.sans.length > (C.turn() === G.user ? 1 : 0) && G.sans.length > 0;
    el.innerHTML = `${G.help === false ? "" : `<button class="btn" id="hint" ${my && G.hintFen !== C.fen() ? "" : "disabled"}>${I("bulb")} Hint</button>`}${G.help !== false && G.coach && !G.goal ? `<button class="btn" id="undo" ${canUndo ? '' : 'disabled'} title="Take back your last move and try another">${I('undo')} Undo</button>` : ''}${G.goal ? '' : `<button class="btn" id="drawb" ${my && gamePly() >= 20 ? "" : "disabled"} title="${gamePly() < 20 ? 'You can offer a draw after move 10' : 'Offer a draw'}"><span class="ihalf" aria-hidden="true">½</span> Draw</button>`}<button class="btn" id="resign">${I('flag')} Resign</button>`;
    $("#hint")?.addEventListener("click", hint);
    $('#drawb')?.addEventListener('click', offerDrawBot);
    $('#undo')?.addEventListener('click', () => { if (thinking === G.id) return; takeBack(C.turn() === G.user ? 2 : 1); });
  } else if (G.mode === 'local') {
    el.innerHTML = `<button class="btn" id="draw"><span class="ihalf" aria-hidden="true">½</span> Draw</button><button class="btn" id="resign">${I('flag')} Resign</button>`;
    $('#draw').onclick = () => confirmSheet('Call it a draw?', 'Both players agree to a draw.', 'Draw', () => finish('1/2-1/2', 'Draw agreed'));
  } else {
    el.innerHTML = `<button class="btn" id="draw" ${G.netDown ? 'disabled' : ''}><span class="ihalf" aria-hidden="true">½</span> Offer draw</button><button class="btn" id="resign">${I('flag')} Resign</button>`;
    $('#draw').onclick = () => { link?.send({ t: 'draw?' }); toast('Draw offered'); };
  }
  $('#resign').onclick = () => {
    const who = G.mode === 'local' ? (C.turn() === 'w' ? 'White' : 'Black') : null;
    confirmSheet(who ? `${who} resigns?` : 'Resign?', who ? `${who} gives up this game.` : 'This counts as a loss. You can still review the game.', 'Resign', () => {
      if (G.mode === 'online') link?.send({ t: 'resign' });
      const loser = G.mode === 'local' ? C.turn() : G.user;
      finish(loser === 'w' ? '0-1' : '1-0', 'Resigned', true);
    });
  };
}
// Offering a bot a draw: it says yes when its own position is worse, or when the game has been level for a long time
// (move 30 or later). Otherwise it plays on. One offer every 10 moves.
// Half-moves played in the game so far, counting the move number of a set-up start position.
const gamePly = () => { const f = G?.start?.split(" "); return (G?.sans.length || 0) + (f ? ((+f[5] || 1) - 1) * 2 + (f[1] === "b" ? 1 : 0) : 0); };
async function offerDrawBot() {
  if (!G || G.result || G.mode !== 'bot' || C.turn() !== G.user || thinking === G.id) return;
  const ply = gamePly(), id = G.id, fen = C.fen(), bot = G.user === 'w' ? 'b' : 'w', name = botAt(G)?.name || 'The bot';
  if (G.drawAsk != null && ply - G.drawAsk < 20) return toast(`${name} said no a moment ago. Try again in a few moves.`);
  G.drawAsk = ply; G.hold = true; drawControls(); toast(`Draw offered to ${name}`);
  const e = await evaluate(fen, 'depth 12 movetime 500').catch(() => null);
  if (!G || G.id !== id || G.result) return;
  G.hold = false;
  const s = bot === 'w' ? 1 : -1, v = e?.mate != null ? Math.sign(e.mate) * s * 10000 : (e?.cp ?? 0) * s;   // the bot's view, in centipawns
  if (v <= -150 || (Math.abs(v) <= 40 && ply >= 60)) { say(v <= -150 ? "Fair enough. I'll take the draw." : 'Nobody is getting anywhere. A draw it is.'); finish('1/2-1/2', 'Draw agreed'); }
  else { say(v >= 150 ? 'No thanks. I like my position.' : "Not yet. Let's keep playing."); drawControls(); }
}
function confirmSheet(title, text, yes, fn, no = 'Keep playing') {
  const sh = openSheet(`<h2>${title}</h2><p>${text}</p><div class="stack"><button class="btn primary big" id="y">${yes}</button><button class="btn big" id="n">${no}</button></div>`);
  sh.querySelector('#n').onclick = closeSheet; sh.querySelector('#y').onclick = () => { closeSheet(); fn(); };
}
// Premoves: every square your piece could reach by how it moves, like on big chess sites. The other side's
// move can still open or close lines, so blockers are ignored; it's checked for real when it's your turn.
// Several premoves: the queue plays one move per turn. The board shows them already made so you can plan the next.
const PRE_MAX = Infinity;   // as many premoves in a row as you like
function prePlace() {
  const m = {}, F = 'abcdefgh';
  C.fen().split(' ')[0].split('/').forEach((row, r) => { let f = 0; for (const ch of row) { if (/\d/.test(ch)) f += +ch; else { m[F[f] + (8 - r)] = { type: ch.toLowerCase(), color: ch === ch.toLowerCase() ? 'b' : 'w' }; f++; } } });
  for (const pm of G?.premoves || []) {
    const p = m[pm.from]; if (!p || p.color !== G.user) continue;
    delete m[pm.from]; m[pm.to] = pm.promotion && p.type === 'p' ? { type: pm.promotion, color: p.color } : p;
    const df = F.indexOf(pm.to[0]) - F.indexOf(pm.from[0]);
    if (p.type === 'k' && Math.abs(df) === 2) { const rk = (df > 0 ? 'h' : 'a') + pm.from[1], rt = (df > 0 ? 'f' : 'd') + pm.from[1]; if (m[rk]) { m[rt] = m[rk]; delete m[rk]; } }
  }
  return m;
}
function preFen() {
  if (!G?.premoves?.length) return C.fen();
  const m = prePlace(), F = 'abcdefgh', rows = [];
  for (let r = 8; r >= 1; r--) { let s = '', e = 0; for (let f = 0; f < 8; f++) { const p = m[F[f] + r]; if (!p) { e++; continue; } if (e) { s += e; e = 0; } s += p.color === 'w' ? p.type.toUpperCase() : p.type; } rows.push(s + (e || '')); }
  return [rows.join('/'), ...C.fen().split(' ').slice(1)].join(' ');
}
function showPremoves() {
  if (view !== 'game' || !board || G.viewPly != null) return;
  board.set(preFen(), { last: lastOf(C), check: checkOf(C), animate: true }); board.setPremove(G.premoves.length ? G.premoves : null);
}
function preDests(sq) {

  const V = prePlace(), p = V[sq]; if (!p || p.color !== G.user) return [];
  const F = 'abcdefgh', x = F.indexOf(sq[0]), y = +sq[1], out = [], up = p.color === 'w' ? 1 : -1, last = p.color === 'w' ? 8 : 1;
  const add = (i, j) => { if (i < 0 || i > 7 || j < 1 || j > 8) return; const to = F[i] + j, q = V[to]; if (q && q.color === p.color && q.type === 'k') return; out.push({ to, promotion: p.type === 'p' && j === last ? 'q' : undefined }); };
  const ray = dirs => dirs.forEach(([dx, dy]) => { for (let k = 1; k < 8; k++) add(x + dx * k, y + dy * k); });
  const D = [[1, 1], [1, -1], [-1, 1], [-1, -1]], O = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  if (p.type === 'p') { add(x, y + up); if (y === (p.color === 'w' ? 2 : 7)) add(x, y + 2 * up); add(x - 1, y + up); add(x + 1, y + up); }
  if (p.type === 'n') [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(([a, b]) => add(x + a, y + b));
  if (p.type === 'b') ray(D); if (p.type === 'r') ray(O); if (p.type === 'q') ray([...D, ...O]);
  if (p.type === 'k') {
    [...D, ...O].forEach(([a, b]) => add(x + a, y + b));
    const cr = C.fen().split(' ')[2], home = p.color === 'w' ? 1 : 8;
    if (y === home && x === 4) { if (cr.includes(p.color === 'w' ? 'K' : 'k')) add(6, home); if (cr.includes(p.color === 'w' ? 'Q' : 'q')) add(2, home); }
  }
  return out;
}
// After the other side moves: play your queued move if it's still legal, otherwise drop it.
function playPremove() {
  const pm = G?.premoves?.[0]; if (!pm) return;
  G.premoves.shift();
  if (!gameMovable() || C.turn() !== G.user) return;
  const ok = C.moves({ square: pm.from, verbose: true }).find(m => m.to === pm.to && (!m.promotion || m.promotion === (pm.promotion || 'q')));
  if (ok) setTimeout(() => { if (G && !G.result && C.turn() === G.user && view === 'game') userMove(pm.from, pm.to, ok.promotion); }, 60);
  else { const n = G.premoves.length + 1; G.premoves = []; showPremoves(); toast(n > 1 ? "Premoves canceled: the first one isn't legal anymore" : "Premove canceled: that move isn't legal anymore"); }
}
function userMove(from, to, promotion) {
  if (!gameMovable()) { syncBoard(); return; }
  const fenBefore = C.fen();
  let mv; try { mv = C.move({ from, to, promotion }); } catch { syncBoard(); return; }
  // Practice games: a move that throws away a won game as a draw asks first.
  if (G.mode === 'bot' && G.help !== false && !G.goal && C.isDraw()) {
    const lead = matLead(fenBefore, mv.color);
    if (lead >= 3) {
      const why = C.isStalemate() ? "It's stalemate: their king can't move but isn't in check" : C.isThreefoldRepetition() ? 'The same position would come up a third time' : C.isInsufficientMaterial() ? "Neither side would have enough pieces left to checkmate" : '50 moves would pass with no capture or pawn move';
      C.undo(); syncBoard();
      confirmSheet('This move makes it a draw', `${why}. You're ahead by ${lead}, so you can still win this. Play it anyway?`, 'Play it anyway', () => {
        if (!G || C.fen() !== fenBefore) return;
        let m; try { m = C.move({ from, to, promotion }); } catch { return; }
        afterMove(m, true, fenBefore);
      });
      return;
    }
  }
  afterMove(mv, true, fenBefore);
}
// Material lead for one side, in points (pawn 1, knight/bishop 3, rook 5, queen 9).
function matLead(fen, color) {
  let s = 0; for (const ch of fen.split(' ')[0]) { const v = VAL[ch.toLowerCase()]; if (v && ch.toLowerCase() !== 'k') s += ch === ch.toUpperCase() ? v : -v; }
  return color === 'w' ? s : -s;
}
function afterMove(mv, byUser, fenBefore) {
  if (G.clock) {
    const now = Date.now();
    if (!(G.mode === 'online' && !byUser) && G.sans.length > 0) G.clock[mv.color] += G.time.inc - (now - G.turnStart);
    G.turnStart = now;
  }
  G.sans.push(mv.san); G.fens.push(C.fen()); G.hintArrow = null;
  { const now = Date.now(); (G.mt ||= []).push(now - (G.lastT || now)); G.lastT = now; G.idleWarned = false; }
  moveSound(mv, C); if (byUser) hideCoach();
  syncBoard(true);
  if (G.mode === 'online' && byUser) link?.send({ t: 'move', san: mv.san, clock: G.clock });
  if (G.mode === 'online') pushWatch();
  if (C.isGameOver()) { G.premoves = []; board?.setPremove(null); return endByRules(); }
  if (G.goal && goalMove(mv, byUser)) return;
  saveCurrent();
  if (G.mode === 'local' && G.autoFlip) setTimeout(() => { if (view === 'game' && board && G && !G.result) { board.setFlip(orient()); drawStrips(); } }, 450);
  if (G.mode === 'bot') {
    if (byUser) {
      clearTimeout(G.thinkT);
      if (mv.captured === 'q' && !G.sigQ) { G.sigQ = 1; sayLine(signature(huntKey(), 'queen')); }
      else if (mv.captured && VAL[mv.captured] >= 5) say(botLine('lost', LINES.loseBig).replace('{p}', NAME[mv.captured]));
      else if (mv.captured && VAL[mv.captured] === 3) say(botLine('minorL').replace('{p}', NAME[mv.captured]));
      else if (C.inCheck() && Math.random() < .6) say(botLine('checked'));
      else if (mv.flags.includes('k') || mv.flags.includes('q')) say(botLine('castle'));
      else chatter();
      if (G.coach || G.place || G.bot === RIV) coachCheck(mv, fenBefore); maybeBot();   // the bot doesn't wait for the coach
    } else {
      if (mv.captured && VAL[mv.captured] >= 5) say(botLine('take', LINES.takeBig).replace('{p}', NAME[mv.captured]));
      else if (mv.captured && VAL[mv.captured] === 3) { const prev = G.sans[G.sans.length - 2] || ''; say(prev.includes('x') && Math.random() < .7 ? botLine('trade') : botLine('minor').replace('{p}', NAME[mv.captured])); }
      else if (C.inCheck() && Math.random() < .5) say(botLine('check', LINES.check));
      thinkTalk();
      prepCoach(); explainBot(mv); situationTip();
    }
  }
  if (!byUser) playPremove();
}
function endByRules() {
  if (C.isCheckmate()) return finish(C.turn() === 'w' ? '0-1' : '1-0', 'Checkmate');
  finish('1/2-1/2', C.isStalemate() ? 'Stalemate' : C.isThreefoldRepetition() ? 'Repetition' : C.isInsufficientMaterial() ? 'Not enough pieces' : '50-move rule');
}
function finish(result, reason, quiet) {
  if (!G || G.result) return;
  if (G.goal) return goalFinish(result, reason);
  // Stop the running clock where it is (0:00 when someone ran out of time), not where it was at the start of the turn.
  if (G.clock && G.sans.length) { const t = C.turn(); G.clock[t] = reason === 'Time' ? 0 : Math.max(0, clockLeft(t)); }
  Object.assign(G, { result, reason, date: Date.now() }); thinking = null; G.hold = false; G.premoves = []; board?.setPremove(null);
  const rec = { id: G.id, mode: G.mode, bot: G.bot, tc: G.time || null, user: G.user, oppName: G.oppName, sans: G.sans, start: G.start, result, reason, date: G.date, hints: G.hints, undos: G.undos || 0, mt: G.mt || [], link: G.link || null, ...(G.rated === false ? { rated: false } : {}), ...(G.style ? { style: G.style } : {}) };
  if (G.talk?.length) { rec.talk = G.talk; rec.pers = persOf(G); }
  if (G.cb) { rec.cb = G.cb.kind; cbRecord(G.cb.kind, outcome(G)); }
  if (G.c960) rec.c960 = 1;
  if (G.mode !== 'import') try { rec.me = playerElo(); } catch {}   // your rating then: this game's move labels are judged on it
  if (G.daily) { rec.daily = 1; dailyMark('game', outcome(G)); }
  if (G.bot === RIV) { rec.relo = G.relo; if (G.rmin != null) { rec.rmin = G.rmin; rec.rmax = G.rmax; } if (G.place) rec.place = G.place; G.rivMsg = rivalAfter(rec, G.accs); rivalRemember(rec, G.rblun, [...(G.rgood || []), ...(outcome(G) === 'win' && G.reason === 'Checkmate' ? ['g:mate'] : [])]); }
  if (G.ladder) { rec.ladder = 1; G.climbed = G.mode === 'bot' && outcome(G) === 'win' && ladderWin(G.bot); }
  const games = store.get('games', []); games.unshift(rec); store.set('games', games.slice(0, 150));
  if (G.mode !== 'online') store.set('current', null);
  if (G.mode === 'online') { pushWatch(); if (link?.isHost && G.link) link.saveGame(G.link, watchMsg()); }
  sound.play('end'); hideCoach();
  if (G.mode === 'bot') {
    const o = outcome(G), hk = huntKey();
    if (o === 'loss' && C.isCheckmate()) sayLine(signature(hk, 'finish'));
    else say(o === 'win' ? botLine('lose', LINES.botLoses) : o === 'loss' ? botLine('win', LINES.botWins) : botLine('draw', LINES.draw));
    const got = gameDone(hk, { won: o === 'win', boss: botAt(G)?.lvl === 5 && G.bot !== RIV });
    if (got.length) setTimeout(() => { sayLine(got[0]); toast('Legendary line unlocked! See it in Progress › Line collection.'); }, 3500);
  }
  if (G.mode !== 'local') markDay(1500);
  if (view === 'game') { drawStrips(); drawControls(); }
  if (outcome(G) === 'win' || (G.mode === 'local' && result !== '1/2-1/2')) setTimeout(confetti, 300);
  if (!quiet || view === 'game') setTimeout(resultSheet, 700);
}
// One thing to work on next, from this game's own coach marks (games with the coach on). Mistakes made in under 3
// seconds point to slowing down; otherwise the kind of mistake that happened most. null when nothing stands out.
function nextFocus() {
  const bs = Object.entries(G.badges || {}).map(([p, b]) => ({ p: +p, ...b })).filter(b => ['mistake', 'blunder', 'miss', 'missedWin'].includes(b.cls));
  if (!bs.length) return null;
  const fast = bs.filter(b => G.mt?.[b.p] > 0 && G.mt[b.p] < 3000).length;
  if (bs.length >= 2 && fast / bs.length >= .5) return { k: 'rush', stat: `${fast === bs.length ? (fast === 2 ? 'Both' : `All ${fast}`) + ' of your mistakes' : `${fast} of your ${bs.length} mistakes`} came after less than 3 seconds of thought.` };
  const cnt = {}; for (const b of bs) if (AREAS[b.k]) cnt[b.k] = (cnt[b.k] || 0) + 1;
  const k = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  return k ? { k, stat: cnt[k] > 1 ? `It happened ${cnt[k]} times this game.` : AREAS[k].why } : null;
}
function resultSheet() {
  if (view !== 'game' || !G?.result) return;
  const o = outcome(G);
  const title = G.cb ? CB_END[G.cb.kind][o][0] : G.mode === 'local' ? (o === 'draw' ? 'Draw' : o === 'white' ? 'White wins!' : 'Black wins!') : o === 'win' ? 'You won!' : o === 'loss' ? 'You lost' : 'Draw';
  const why = { 'Opponent left': 'your friend left the game', Inactive: 'no move for 30 minutes, so whoever was ahead on points wins', Checkmate: 'by checkmate', Resigned: 'by resignation', Time: o === 'draw' ? 'time ran out, but the other side had too few pieces to ever checkmate' : 'on time', Stalemate: 'by stalemate', Repetition: 'by repetition', 'Not enough pieces': 'not enough pieces left to mate', '50-move rule': 'by the 50-move rule', 'Draw agreed': 'by agreement' }[G.reason] || G.reason;
  // Result card: the result, your Projected Elo and its change, a coach comment, how many strong moves you found, and what next.
  const games = store.get('games', []), mine = G.mode !== 'local' && !G.goal && !G.cb;
  const eAfter = mine ? projectElo(ownGames(games).slice(0, 15), true) : null, eBefore = mine ? projectElo(ownGames(games).slice(1, 16), true) : null;
  let delta = eAfter?.elo != null && eBefore?.elo != null ? eAfter.elo - eBefore.elo : null;
  if ((o === "loss" && delta > 0) || (o === "win" && delta < 0)) delta = null;   // the 15-game window can shift the wrong way; don't show that
  let streak = 0; for (const g of games) { if (g.mode === 'local') continue; if (outcome(g) === 'win') streak++; else break; }
  const n = Math.ceil(G.sans.length / 2);
  const say = G.cb ? CB_END[G.cb.kind][o][1] : G.mode === 'local' ? 'A good game is one you can learn from. The review shows the moments that mattered most.'
    : o === 'win' ? (G.reason === 'Checkmate' ? 'Clean finish: checkmate is the surest way to win. The review shows the moments that decided it.' : 'Well played. The review shows which of your moves made the difference.')
    : o === 'loss' ? (G.reason === 'Checkmate' ? 'This one ended in checkmate. The review shows where it turned, and what to watch for next time.' : 'Every loss teaches something. The review points out the few moves that mattered most.')
    : 'A draw. The review shows where either side could have pushed for more.';
  const gr = G.grades || {}, shown = ['great', 'best', 'excellent'].filter(k => gr[k]);
  const lad = G.ladder ? (G.climbed ? (ladder().done ? `<p class="ladmsg"><b>Ladder complete!</b> You beat every bot.</p>` : `<p class="ladmsg"><b>Rung up!</b> Next on the ladder: ${BOTS[ladderNext()].name} (${eloText(BOTS[ladderNext()])}).</p>`) : `<p class="ladmsg">Win to climb the ladder. Try ${botAt(G).name} again.</p>`) : '';
  // After a loss to a bot that's well above you (or one that beat you 2 of the last 3 times), suggest one closer to your level.
  let easy = null;
  if (G.mode === 'bot' && o === 'loss' && G.bot !== RIV && !G.cb && !G.goal && !G.ladder && BOTS[G.bot]) {
    const me = eAfter?.elo, b = BOTS[G.bot], lost = games.filter(g => g.mode === 'bot' && g.bot === G.bot).slice(0, 3).filter(g => outcome(g) === 'loss').length;
    let i = me != null && botRating(b) - me >= 300 ? nearBot(me) : lost >= 2 ? Math.max(0, G.bot - 2) : null;
    if (i != null && i < G.bot) easy = { i, why: me != null && botRating(b) - me >= 300 ? `Closer to your level (${me}), so games are more even.` : `${b.name} won ${lost} of your last 3 games against it. A slightly easier bot is a good way to build up.` };
  }
  // After a win, offer the next bot up: the first win against this bot, or 2 of the last 3 against it. Never a Very hard one.
  let up = null;
  if (G.mode === 'bot' && o === 'win' && G.bot !== RIV && !G.cb && !G.goal && !G.ladder && !G.c960 && BOTS[G.bot + 1] && BOTS[G.bot + 1].lvl < 5) {
    const vs = store.get('games', []).filter(g => g.mode === 'bot' && g.bot === G.bot), w = vs.filter(g => outcome(g) === 'win').length, w3 = vs.slice(0, 3).filter(g => outcome(g) === 'win').length;
    if (w === 1 || w3 >= 2) up = { i: G.bot + 1, why: w === 1 ? `First win against ${BOTS[G.bot].name}! ${BOTS[G.bot + 1].name} plays a little stronger.` : `You won ${w3} of your last 3 against ${BOTS[G.bot].name}. Time to step up.` };
  }
  // A new best win: this bot is stronger than any bot you had beaten before (not counting games with hints or take-backs).
  let best = null;
  if (G.mode === 'bot' && o === 'win' && G.bot !== RIV && !G.cb && !G.goal && BOTS[G.bot] && !G.hints && !G.undos) {
    const prev = store.get('games', []).filter(g => g.id !== G.id && g.mode === 'bot' && g.bot !== RIV && !g.cb && !g.goal && !g.hints && !g.undos && botAt(g) && outcome(g) === 'win').map(g => botRating(botAt(g)));
    if (prev.length && botRating(BOTS[G.bot]) > Math.max(...prev)) best = BOTS[G.bot];
  }
  const nf = mine && !G.place ? nextFocus() : null;
  const sh = openSheet(`<div class="rcard"><button class="ib rclose" id="rx" aria-label="Close">${I('x')}</button>
    <h2>${title}</h2><p class="sub">${esc(why[0].toUpperCase() + why.slice(1))} · ${n} move${n === 1 ? '' : 's'}</p>
    ${mine ? `<div class="rstats"><div><span class="opl">Projected Elo</span><b>${eAfter?.elo ?? '–'}${eAfter && eAfter.n < ELO_STEADY ? '?' : ''}</b>${delta ? `<small class="${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '+' : ''}${delta}</small>` : ''}</div>${streak ? `<div><span class="opl">Win streak</span><b>${streak}</b></div>` : (G.mode === 'bot' ? (gs => `<div><span class="opl">vs ${esc(botAt(G)?.name || 'bot')}</span><b>${gs.filter(g => outcome(g) === 'win').length}–${gs.filter(g => outcome(g) === 'loss').length}</b><small>wins–losses</small></div>`)(store.get('games', []).filter(g => g.mode === 'bot' && g.bot === G.bot)) : `<div><span class="opl">Win streak</span><b>0</b></div>`)}</div>` : ''}
    ${best ? `<p class="ladmsg"><b>New best win!</b> ${esc(best.name)} (${eloText(best)}) is the strongest bot you have beaten.</p>` : ''}${lad}${G.rivMsg ? `<p class="ladmsg">${G.rivMsg}</p>` : ''}<div class="rsay"><span class="cav">${KN()}</span><p class="rbub">${nf ? `<b>To work on: ${esc(AREAS[nf.k].title)}.</b> ${esc(nf.stat)}<button class="btn sm rnext" id="rnext">${esc(AREAS[nf.k].acts[0][0])} ${I('next')}</button>` : say}</p></div>
    ${up ? `<button class="tile easier" id="harder">${avatar(BOTS[up.i])}<span class="grow"><b>Ready for ${BOTS[up.i].name}? (${eloText(BOTS[up.i])})</b><small>${up.why}</small></span>${I('next')}</button>` : ''}
    ${easy ? `<button class="tile easier" id="easier">${avatar(BOTS[easy.i])}<span class="grow"><b>Try ${BOTS[easy.i].name} (${eloText(BOTS[easy.i])})</b><small>${easy.why}</small></span>${I('next')}</button>` : ''}
    ${shown.length ? `<div class="rgrades">${shown.map(k => `<div><span class="gi t-${k}">${SYM[k]}</span><b>${gr[k]}</b><small>${LABEL[k]}</small></div>`).join('')}</div>` : ''}
    <button class="btn primary big" id="rv">${I('chart')} Review this game</button>
    <div class="row3"><button class="btn" id="rp">${I('play')} Replay</button><button class="btn" id="nw">${G.bot === RIV ? 'Rival' : G.cb ? 'New position' : G.ladder ? 'Ladder' : 'New game'}</button><button class="btn" id="ag">${G.bot === RIV && G.mode === 'bot' ? (G.place && G.place < 3 ? 'Next game' : 'Play again') : G.mode === 'online' ? 'Rematch' : G.cb ? 'Try again' : G.ladder ? (G.climbed && !ladder().done ? 'Next rung' : 'Try again') : 'Play again'}</button></div></div>`);
  sh.querySelector('#rp').onclick = () => showReplay(G.id);
  sh.querySelector('#rnext')?.addEventListener('click', () => { closeSheet(); AREAS[nf.k].acts[0][1](); });
  sh.querySelector('#harder')?.addEventListener('click', () => { closeSheet(); S.bot = up.i; save(); startGame({ mode: 'bot', bot: up.i, user: S.color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : S.color, time: botTime(), ...c960Cfg() }); });
  sh.querySelector('#easier')?.addEventListener('click', () => { closeSheet(); S.bot = easy.i; save(); startGame({ mode: 'bot', bot: easy.i, user: S.color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : S.color, time: botTime(), ...c960Cfg() }); });
  sh.querySelector('#rv').onclick = () => openReview(G.id);
  sh.querySelector('#ag').onclick = () => { closeSheet(); if (G.ladder) return playLadder(); if (G.bot === RIV) return playRival(); rematch(); };
  sh.querySelector('#nw').onclick = () => { if (G.ladder) return showLadder(); if (G.bot === RIV) { closeSheet(); return showRival(); } if (G.cb) { closeSheet(); return startCb(G.cb.kind); } if (G.mode === 'online') closeLink(); G.mode === 'bot' ? showBots() : showFriend(); };
  sh.querySelector('#rx').onclick = closeSheet;
}
function rematch() {
  if (G.mode === 'online') {
    if (G.rematch === 'asked') return;
    G.rematch = 'asked'; drawControls();
    if (link?.connected) { link.send({ t: 'rematch?' }); toast(`Rematch asked. Waiting for ${G.oppName || 'your friend'}.`); }
    else if (link) { toast('Reconnecting to your friend…'); if (!link.isHost) { G.netDown = true; reconnect(G.id, 0); } }
    else { G.rematch = null; drawControls(); toast('This game is closed. Create a new invite link.'); }
    return;
  }
  if (G.mode === 'bot' && G.bot === RIV) return playRival();
  if (G.mode === 'bot' && G.cb) return startGame({ mode: 'bot', bot: G.bot, user: G.user, fen: G.start, help: true, rated: false, cb: G.cb });
  if (G.mode === 'bot') return startGame({ mode: 'bot', bot: G.bot, user: S.color === 'r' ? (G.user === 'w' ? 'b' : 'w') : G.user, fen: G.start, ...(G.c960 ? { c960: true, rated: false } : {}) });
  startGame({ mode: 'local', user: 'w', time: G.time, fen: G.start });
}
function say(text) {
  if (!G || !text) return;
  G.bubRar = heard && text.startsWith(heard.t.split('{p}')[0]) ? heard : null; heard = null;
  G.bubble = text; G.bubOld = false; G.lastTalk = G.sans.length; clearTimeout(G.bubT);
  if (G.mode === 'bot') {
    (G.talk ||= []).push({ p: G.sans.length, t: text, ...(G.bubRar && G.bubRar.r !== 'common' ? { r: G.bubRar.r } : {}) });
    // Lines said after the game was saved (the last word, an unlock) go into the saved game too.
    if (G.result) { const gs = store.get('games', []), i = gs.findIndex(x => x.id === G.id); if (i >= 0) { gs[i].talk = G.talk; store.set('games', gs); } }
  }
  // After a while the line fades back but stays, so the space under the board never jumps around.
  G.bubT = setTimeout(() => { if (G && G.bubble === text) { G.bubOld = true; drawSay(); } }, Math.max(5000, Math.min(10000, text.length * 90)));
  drawStrips();
}
// Opening variety: while the game is still in a known opening, bots pick one of the book continuations at random,
// so they don't play the same opening every game. Weaker bots leave the book sooner.
function bookMove(b) {
  if (G.start || G.sans.length >= 24) return null;
  if (b.t && Math.random() < Math.min(.7, b.t / 400)) return null;
  const n = G.sans.length, next = [];
  for (const line of BOOK_LINES) if (line.length > n && G.sans.every((s, i) => line[i] === s)) next.push(line[n]);
  if (!next.length) return null;
  try { const m = new Chess(C.fen()).move(next[Math.floor(Math.random() * next.length)]); return { from: m.from, to: m.to, promotion: m.promotion }; } catch { return null; }
}
// How long the bot may think with a clock running (ms): a share of its time left plus most of the increment.
function botBudget() {
  if (!G.clock) return null;
  const left = G.clock[C.turn()], inc = G.time.inc || 0;
  return Math.round(clamp(left / 40 + inc * .7, 60, 4000));
}
const capGo = (go, ms) => ms == null ? go : /movetime \d+/.test(go) ? go.replace(/movetime (\d+)/, (_, t) => `movetime ${Math.min(+t, ms)}`) : `${go} movetime ${ms}`;
// Bot styles. Every bot keeps its strength; the style only changes which of its near-equal moves it likes.
// The bonus works like extra centipawns for moves that fit the style.
const STYLES = { normal: ['Balanced', 'Plays whatever it thinks is best.'], attack: ['Attacker', 'Goes for your king: checks, sacrifices and pieces flying at you.'], defend: ['Defender', 'Keeps its king safe and its pieces close. Hard to break down.'], trade: ['Trader', 'Swaps pieces whenever it can, heading for a simpler endgame.'] };
const PV = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function styleBonus(fen, uci, style) {
  const c = new Chess(fen), me = c.turn(); let m; try { m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }); } catch { return 0; }
  const ek = kingSq(c, me === 'w' ? 'b' : 'w'), ok = kingSq(c, me), d = (a, b) => a && b ? Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(a[1] - b[1])) : 9;
  if (style === 'attack') return (m.san.includes('+') ? 40 : 0) + (d(m.to, ek) <= 2 ? 20 : 0) + (m.captured ? 10 : 0) + (m.piece === 'p' && Math.abs(m.to.charCodeAt(0) - ek.charCodeAt(0)) <= 1 ? 10 : 0);
  if (style === 'defend') return (m.san.startsWith('O-O') ? 40 : 0) + (m.piece !== 'k' && d(m.to, ok) <= 2 ? 20 : 0) - (m.piece === 'p' && d(m.from, ok) <= 2 ? 25 : 0) - (m.san.includes('+') ? 10 : 0);
  if (style === 'trade') return m.captured && m.piece !== 'k' && Math.abs(PV[m.captured] - PV[m.piece]) <= 1 ? 35 + (PV[m.captured] >= 5 ? 25 : 0) : 0;
  return 0;
}
async function botMove(b) {
  const legal = C.moves({ verbose: true }), rand = () => { const m = legal[Math.floor(Math.random() * legal.length)]; return { from: m.from, to: m.to, promotion: m.promotion }; };
  const bk = bookMove(b); if (bk) return bk;
  const budget = botBudget();
  if (b.t) {
    // Human-like: the engine ranks the moves, then the bot picks one. A move t centipawns worse than the best is
    // picked e times less often, so weaker bots slip more, but at the same steady rate every game.
    const wide = b.t >= 100, r = await botEngine.search(C.fen(), capGo(wide ? 'depth 6 movetime 600' : 'depth 9 movetime 700', budget),
      { MultiPV: Math.min(wide ? 40 : 12, legal.length), UCI_LimitStrength: 'false', 'Skill Level': 20 });
    const ls = (r?.all || []).filter(x => x.pv?.length), cp = s => s.type === 'cp' ? s.v : s.v > 0 ? 10000 - s.v * 10 : -10000 - s.v * 10;
    if (!ls.length) return rand();
    const top = Math.max(...ls.map(cp)), sc = ls.map(cp).sort((x, y) => y - x), med = sc[sc.length >> 1];
    // A clear chance (a free piece, or saving its own attacked piece): one move is far better than most. Real
    // players notice those most of the time, more often the stronger they are (b.see). Without this, weak bots
    // missed free pieces most of the time and blunders went unpunished.
    const seen = b.see && ls.length > 4 && top - med >= 200 && Math.random() < b.see;
    const st = G.style && G.style !== 'normal' ? G.style : null, fen = C.fen(), bon = ls.map(x => st ? styleBonus(fen, x.pv[0], st) : 0);
    const w = ls.map((x, j) => seen && top - cp(x) > 60 ? 0 : Math.exp(-Math.min(600, Math.max(0, top - cp(x) - bon[j])) / b.t));
    let k = Math.random() * w.reduce((a, c) => a + c, 0), i = 0;
    while (i < w.length - 1 && (k -= w[i]) > 0) i++;
    while (i > 0 && !w[i]) i--;   // never land on a move it ruled out
    const u = ls[i].pv[0]; return { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] };
  }
  const st = G.style && G.style !== 'normal' && !b.max ? G.style : null;
  const r = await botEngine.search(C.fen(), capGo(b.go, budget), st ? { ...b.opts, MultiPV: Math.min(4, legal.length) } : b.opts);
  let u = r?.best;
  if (!u || u === '(none)') return rand();
  if (st) {
    // Swap the engine's choice for a move that fits the style only when it's at most 30 centipawns worse.
    const cp = s => s.type === 'cp' ? s.v : s.v > 0 ? 10000 - s.v * 10 : -10000 - s.v * 10, ls = (r.all || []).filter(x => x.pv?.length), base = ls.find(x => x.pv[0] === u);
    if (base) { let best = 0; for (const x of ls) { const v = styleBonus(C.fen(), x.pv[0], st) - styleBonus(C.fen(), u, st); if (cp(x) >= cp(base) - 30 && v > best) { best = v; u = x.pv[0]; } } }
  }
  return { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] };
}
async function maybeBot() {
  if (!G || G.mode !== 'bot' || G.result || C.turn() === G.user || thinking === G.id || G.hold) return;
  const id = G.id, fen0 = C.fen(), t0 = Date.now();
  if (G.clock && G.sans.length) G.turnStart = t0; // the coach's own thinking doesn't count against the bot
  thinking = id; drawStrips(); drawControls();
  let m;
  try { m = await botMove(botAt(G)); }
  catch {
    if (thinking === id) thinking = null;
    if (G && G.id === id) { G.engineError = true; drawStrips(); drawControls(); toast("The chess engine didn't load. Check your connection, then tap Try again."); }
    return;
  }
  { const [w0, w1] = BOTWAIT[S.botSpeed] || BOTWAIT.normal, cap = G.clock ? Math.min(1, botBudget() / 2500) : 1; await sleep(Math.max(0, (w0 + Math.random() * w1) * cap - (Date.now() - t0))); }
  if (thinking === id) thinking = null;
  if (!G || G.id !== id || C.fen() !== fen0) { if (G && G.mode === 'bot' && !G.result) maybeBot(); return; }
  let mv; try { mv = C.move(m); } catch { drawStrips(); return; }
  afterMove(mv, false);
}
function takeBack(n) {
  if (!G || G.result) return;
  for (let i = 0; i < n && G.sans.length; i++) { C.undo(); G.sans.pop(); G.fens.pop(); G.mt?.pop(); }
  G.undos = (G.undos || 0) + 1; G.hintFen = null;
  G.lastT = Date.now();
  for (const k in G.badges || {}) if (+k >= G.sans.length) delete G.badges[k];
  G.hold = false; G.hintArrow = null; hideCoach(); if ($("#whyBox")) $("#whyBox").innerHTML = ""; saveCurrent(); sound.play('move'); syncBoard(true);
  if (G.mode === 'local' && G.autoFlip) setTimeout(() => { if (view === 'game' && board) { board.setFlip(orient()); drawStrips(); } }, 350);
  if (G.mode === 'bot') { prepCoach(); maybeBot(); }
}
// The coach's look at the position before your move: two best moves, deep enough to trust. Runs while you think.
const COACH_GO = 'depth 14 movetime 900';
function prepCoach() {
  if (G?.mode === 'bot' && (G.coach || G.help || G.place || G.bot === RIV) && !G.result && C.turn() === G.user) G.pre = { fen: C.fen(), p: evaluate(C.fen(), COACH_GO, null, 2).catch(() => null) };
}
const preEval = fen => G.pre && G.pre.fen === fen ? G.pre.p : evaluate(fen, COACH_GO, null, 2);
// What the other side would do if it were their move again (their threat), when it gains them something real.
async function threatOf(fen, ev0) {
  const c = new Chess(fen); if (c.inCheck()) return null;
  const f = fen.split(' '); f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-';
  let c2; try { c2 = new Chess(f.join(' ')); } catch { return null; }
  if (c2.inCheck()) return null;
  const e = await evaluate(c2.fen(), 'depth 10 movetime 300').catch(() => null); if (!e?.best) return null;
  const s = f[1] === 'w' ? 1 : -1, gain = (e.cp - ev0.cp) * s;
  if (gain < 150 && !(e.mate != null && e.mate * s > 0)) return null;
  const m = moveOf(c2.fen(), e.best); if (!m) return null;
  return { m, why: whyGood(c2.fen(), m, e, 30, 1)[0] || '', mate: e.mate != null && e.mate * s > 0 ? Math.abs(e.mate) : null };
}
const pawnsTxt = cp => (cp / 100).toFixed(1);
// Situational tips during a bot game (coach on): mate threats, pieces under attack, material, endgame.
function situationTip() {
  if (!G?.coach || G.result || C.turn() !== G.user || $('#coachBox .coach.warn')) return;
  const me = G.user, them = me === 'w' ? 'b' : 'w', bot = botAt(G).name, once = (k, f) => { if (G.tipped[k]) return false; G.tipped[k] = 1; f(); return true; };
  if (!C.inCheck()) { const t = mateThreat(C.fen(), them); if (t) { showCoach({ box: "tipBox", tone: 'warn', title: 'Danger: mate threat', text: `${bot} threatens checkmate with ${t.san}. Find a move that stops it.`, auto: 9000 }); return; } }
  const hg = hanging(C, me)[0];
  if (hg) { const k = 'h' + hg.square + G.sans.length; if (once(k, () => showCoach({ box: "tipBox", tone: 'info', title: 'Your piece is under attack', text: `Your ${NAME[hg.type]} on ${hg.square} can be taken. Move it, defend it, or trade it. <button class="linkbtn" data-sit="attacked">What to do</button>`, auto: 8000 }))) return; }
  const m = material(C.fen()), d = me === 'w' ? m.w - m.b : m.b - m.w;
  if (d >= 3 && once('ahead', () => showCoach({ box: "tipBox", tone: 'good', title: `You're ahead by ${d}`, text: 'Trade pieces (not pawns) to make your extra material count. <button class="linkbtn" data-sit="ahead">More tips</button>', auto: 8000 }))) return;
  if (d <= -3 && once('behind', () => showCoach({ box: "tipBox", tone: 'info', title: `You're behind by ${-d}`, text: 'Avoid trades, keep pieces active and look for threats. <button class="linkbtn" data-sit="behind">More tips</button>', auto: 8000 }))) return;
  const npm = (C.fen().split(' ')[0].match(/[nbrqNBRQ]/g) || []).reduce((s, ch) => s + VAL[ch.toLowerCase()], 0);
  if (npm <= 26 && G.sans.length > 20) once('endgame', () => showCoach({ box: "tipBox", tone: 'info', title: 'Endgame time', text: 'Bring your king toward the middle and push passed pawns. <button class="linkbtn" data-sit="endgame">Endgame tips</button>', auto: 8000 }));
}
let lastEvA = null;   // the score after your last move (for spotting the bot's mistakes)
async function coachCheck(mv, fenBefore) {
  const id = G.id, fenAfter = C.fen(), uci = uciOf(mv), ply0 = G.sans.length - 1, u0 = G.undos || 0;
  // Your move and the best move are scored in the same search from the same position (searchmoves), so the
  // difference is real and not noise between two separate searches.
  let evB = null, evP = null;
  try {
    evB = await preEval(fenBefore);
    evP = !evB ? null : evB.best === uci ? evB : await evaluate(fenBefore, `${COACH_GO} searchmoves ${uci}`);
  } catch {}
  if (!G || G.id !== id || G.sans[ply0] !== mv.san || (G.undos || 0) !== u0) return;   // game over / move taken back
  const stale = G.sans.length > ply0 + 2 || G.result;   // you already made your next move: still give the move its icon, skip the coach note
  if (evB && evP) {
    const evA = { cp: evP.cp, mate: evP.mate, best: evP.pv?.[1] || null, pv: (evP.pv || []).slice(1) };
    if (evA.mate != null && evA.mate === 0) evA.mate = null;
    const ply = ply0, opp = botAt(G).name, legal = new Chess(fenBefore).moves().length;
    const myR = playerElo(), loss = lossFor(evB, evA, mv.color, myR);
    // The bot's last move: how much it lowered its own chances (the score after your previous move is the one before it).
    const oppErr = lastEvA?.id === G.id && lastEvA.ply === ply - 2 ? lossFor(lastEvA.ev, evB, mv.color === 'w' ? 'b' : 'w', botRating(botAt(G))) : 0;
    lastEvA = { id: G.id, ply, ev: evA };
    const bad = uci === evB.best ? { text: '', kind: null } : whyBad({ fen: fenBefore, fenAfter, move: mv, best: evB.best, reply: evA.best, evB, evA, loss, ply, opp });
    const prev = (() => { try { return G.fens.length > 2 ? new Chess(G.fens[G.fens.length - 3]).move(G.sans[G.sans.length - 2]) : null; } catch { return null; } })();
    const cls = moveLabel({ fen: fenBefore, fenAfter, m: mv, evB, evA, legal, loss, kind: bad.kind, elo: myR, oppErr, recapture: !!(mv.captured && prev?.captured && prev.to === mv.to), inCheck: new Chess(fenBefore).inCheck() });
    let rep = false;
    if (G.bot === RIV) { const u = (evB.mate != null ? (evB.mate > 0 ? 1500 : -1500) : evB.cp) * (G.user === 'w' ? 1 : -1); G.rmin = Math.min(G.rmin ?? 0, u); G.rmax = Math.max(G.rmax ?? 0, Math.abs(u)); }
    if (G.bot === RIV && ['blunder', 'mistake', 'miss', 'missedWin'].includes(cls) && bad.kind) {
      const rp = bad.kind === 'hang' ? moveOf(fenAfter, evA.best)?.captured : null, key = bad.kind + (rp && rp !== 'p' && rp !== 'k' ? ':' + rp : '');
      (G.rblun ||= []).push(key); if (!G.result) saveCurrent();
      if (!stale && !G.result) rep = rivalRepeat(key);
    }
    if (G.bot === RIV && ['brilliant', 'great', 'best', 'excellent'].includes(cls)) {   // good moves are remembered too
      const fork = cls !== 'excellent' && whyGood(fenBefore, mv, uci === evB.best ? evB : { cp: evA.cp, mate: evA.mate, pv: evP.pv }, ply, 3).some(t => /fork|two pieces|at the same time/i.test(t));
      const key = ['brilliant', 'great'].includes(cls) ? 'g:' + cls : fork ? 'g:fork' : null;
      if (key) { (G.rgood ||= []).push(key); if (!G.result) saveCurrent(); if (!stale && !G.result) rep = rivalRepeat(key); }
    }
    if (!G.coach && !G.place) { drawStrips(); drawControls(); maybeBot(); return; }   // rival game with the coach off: remember only
    if (G.place) {   // placement game: only the mark. No reasons and no way back; the review explains it after the game.
      (G.accs ||= []).push(accOf(loss, cls)); (G.badges ||= {})[ply] = { sq: mv.to, cls, k: bad.kind || undefined }; board?.setBadge(gameBadge());
      (G.grades ||= {})[cls] = (G.grades[cls] || 0) + 1; if (!G.result) saveCurrent();
      if (!stale && !G.result) showCoach({ tone: cls === 'blunder' ? 'warn' : BAD.includes(cls) ? 'info' : 'good', title: `<span class="tag t-${cls}">${SYM[cls]} ${LABEL[cls]}</span> ${esc(mv.san)}`, text: 'Placement game: the review explains every move after the game.', auto: 5000 });
      drawStrips(); drawControls(); maybeBot(); return;
    }
    const bm = moveOf(fenBefore, evB.best), isBest = uci === evB.best || cls === 'best' || cls === 'great';
    const li = a => `<ul class="why">${a.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
    const bestLine = playLine(fenBefore, evB.pv || [], 5).sans;
    const lineP = s => s.length > 1 ? `<p class="line">The idea: ${esc(lineText(fenBefore, s))}</p>` : '';
    const better = bm && !isBest ? `<span class="better">${['good', 'excellent'].includes(cls) ? 'Even better' : 'Better'}: <b>${esc(bm.san)}</b>${cls === 'excellent' || cls === 'good' ? ` (about ${pawnsTxt(Math.max(0, (evB.cp - evA.cp) * (mv.color === 'w' ? 1 : -1)))} pawns stronger)` : ''}. Why:</span>${li(whyGood(fenBefore, bm, evB, ply, 3))}${lineP(bestLine)}` : '';
    (G.badges ||= {})[ply] = { sq: mv.to, cls, k: bad.kind || undefined }; board?.setBadge(gameBadge());
    if (cls === 'brilliant') feat('brilliant');
    if (!stale && G.mode === 'bot' && !G.result) { if ((cls === 'brilliant' || cls === 'great') && !rep) say(botLine('wow')); else if (cls === 'blunder' && !rep && Math.random() < .6) say(botLine('oops')); }
    if (stale) { (G.grades ||= {})[cls] = (G.grades[cls] || 0) + 1; return; }
    const tag = `<span class="tag t-${cls}">${SYM[cls]} ${LABEL[cls]}</span> `;
    (G.grades ||= {})[cls] = (G.grades[cls] || 0) + 1;
    const canUndo = G.help !== false && G.coach && !G.goal;
    const show = bm && canUndo ? [{ label: `Undo and see ${esc(bm.san)}`, fn: () => { if (thinking === G.id || C.fen() === fenBefore) return; const n = C.turn() === G.user ? 2 : 1; takeBack(n); if (C.fen() === fenBefore) { G.hintArrow = { from: bm.from, to: bm.to, color: 'hint' }; board?.setArrows([G.hintArrow]); } } }] : [];
    if (BAD.includes(cls)) {
      const big = cls === 'blunder' || (['miss', 'missedWin'].includes(cls) && loss >= 20);
      if (big) sound.play('warn');
      const note = pre => showCoach({ tone: big ? 'warn' : 'info', title: `${tag}${esc(mv.san)}`, text: `${pre}${esc(bad.text)}${bad.rule ? `<span class="better sub"><b>Next time:</b> ${esc(bad.rule)}</span>` : ''}${better}`, actions: show });
      // "Why this move?": now and then the coach asks what you were going for before it explains. Thinking first helps it stick.
      if (S.askWhy !== false && (G.asked || 0) < 2 && Math.random() < .35) {
        G.asked = (G.asked || 0) + 1;
        const ans = [['attack', 'To attack'], ['defend', 'To defend something'], ['improve', 'To improve a piece'], ['trade', 'To trade'], ['unsure', 'Not sure']];
        const reply = { attack: 'Attacking is good, but check what it leaves open first.', defend: 'Defending is good, but there was a better way here.', improve: 'Good idea, but this square or timing had a problem.', trade: 'Trades are fine when they help you. This one had a catch.', unsure: "That's honest. Here's what happened." };
        showCoach({ tone: big ? 'warn' : 'info', title: `${tag}${esc(mv.san)}`, text: 'Before I explain: what were you going for with this move?', actions: ans.map(([k, l]) => ({ label: l, fn: () => note(`<span class="you">You said: ${esc(l.toLowerCase())}. ${reply[k]}</span> `) })) });
      } else note('');
    } else {
      const why = whyGood(fenBefore, mv, uci === evB.best ? evB : { cp: evA.cp, mate: evA.mate, pv: evP.pv }, ply, 3);
      const intro = cls === 'great' ? 'A key move: the others were clearly worse. ' : cls === 'forced' ? 'Your only legal move. ' : uci === evB.best ? "The engine's first choice. " : cls === 'best' ? 'As good as the engine\'s first choice. ' : '';
      showCoach({ tone: 'good', title: `${tag}${esc(mv.san)}`, text: `${intro}Why it works:${li(why)}${better}` });
    }
  }
  drawStrips(); drawControls(); maybeBot();
}
function showCoach({ tone, title, text, actions = [], auto, box = 'coachBox' }) {
  const el = $('#' + box); if (!el) return;
  if (box === 'coachBox' || box === 'tipBox') speak(`${title}. ${text}`);
  el.innerHTML = `<div class="coach ${tone}"><span class="cav" title="${esc(coachName())}">${KN()}</span><div class="grow"><small class="cwho">${esc(coachName())}</small><b>${title}</b><p>${text}</p>${actions.length ? `<div class="cact">${actions.map((a, i) => `<button class="btn sm ${a.primary ? 'primary' : ''}" data-a="${i}">${a.label}</button>`).join('')}</div>` : ''}</div></div>`;
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => actions[+b.dataset.a].fn());
  el.querySelectorAll('[data-sit]').forEach(b => b.onclick = () => { const s = SITUATIONS.find(x => x.id === b.dataset.sit); if (s) sitSheet(s); });
  clearTimeout(el._t); if (auto) el._t = setTimeout(() => { if (el.isConnected) el.innerHTML = ''; }, auto);
}
function hideCoach() { for (const id of ['coachBox', 'tipBox']) { const el = $('#' + id); if (el) { clearTimeout(el._t); el.innerHTML = ''; } } }
async function hint() {
  if (!G || G.mode !== 'bot' || C.turn() !== G.user || thinking === G.id || G.hold || G.hintFen === C.fen()) return;
  const id = G.id, fen = C.fen(); $("#hint").disabled = true;
  let ev, th = null; try { ev = await preEval(fen); th = await threatOf(fen, ev); } catch { toast("The engine didn't load. Check your connection."); drawControls(); return; }
  if (!G || G.id !== id || C.fen() !== fen || !ev?.best) return;
  const m = moveOf(fen, ev.best); if (!m) return;
  G.hints++; G.hintFen = fen; G.hintArrow = { from: m.from, to: m.to, color: "hint" }; board?.setArrows([G.hintArrow]);
  const me = G.user, s = me === 'w' ? 1 : -1, bot = botAt(G).name;
  const why = whyGood(fen, m, ev, G.sans.length, 3), line = playLine(fen, ev.pv || [], 5).sans;
  let extra = '';
  if (th) extra += `<p><b>What ${esc(bot)} wants to do if you ignore it:</b> ${esc(th.m.san)}${th.mate ? `, which leads to checkmate in ${th.mate}` : th.why ? ` (${esc(th.why.replace(/^It /, 'it ').replace(/\.$/, ''))})` : ''}. The hint move takes that into account.</p>`;
  if (line.length > 1) extra += `<p class="line">The plan: ${esc(lineText(fen, line))}</p>`;
  if (ev.second) {
    const diff = (ev.cp - ev.second.cp) * s;
    extra += `<p class="sub">${diff >= 150 ? `This is clearly the best move: every other move is at least ${pawnsTxt(diff)} pawns worse.` : diff >= 40 ? `The next best move is about ${pawnsTxt(diff)} pawns worse.` : 'Other moves are almost as good here, so it\'s more about the plan than one exact move.'}</p>`;
  }
  const where = ev.mate != null ? (ev.mate * s > 0 ? `You can force checkmate in ${Math.abs(ev.mate)}.` : `${bot} has a forced checkmate; this move makes it as hard as possible.`) : `With this move the position is ${evalWords(ev.cp * s)}.`;
  showCoach({ tone: 'info', title: `Hint: ${m.san}`, text: `Move your ${NAME[m.piece]} from ${m.from} to ${m.to}. ${esc(where)} Why it's the best choice:<ul class="why">${why.map(t => `<li>${esc(t)}</li>`).join('')}</ul>${extra}` });
  drawControls();
}
const evalWords = cp => cp >= 300 ? 'winning for you' : cp >= 120 ? 'clearly better for you' : cp >= 40 ? 'a little better for you' : cp > -40 ? 'about equal' : cp > -120 ? 'a little worse for you' : cp > -300 ? 'clearly worse for you' : 'very hard for you';
// Why the bot played its move (no engine needed: read from the position).
function explainBot(mv) {
  const el = $('#whyBox'); if (!el || !G || G.mode !== 'bot') return;
  if (!S.explain || G.help === false) { el.innerHTML = ""; return; }
  const fen = G.fens[G.fens.length - 2], reasons = whyGood(fen, mv, null, G.sans.length - 1, 3), b = botAt(G);
  el.innerHTML = `<div class="whyb"><div class="whyh">${avatar(b, 'sm')}<span>Why ${b.name} played <b>${esc(mv.san)}</b></span></div><ul>${reasons.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
}

// ---------- Opening names during a game ----------
// Names come from the free Lichess opening list (public domain, data/openings.json, loaded once when needed).
let ECO_DB = null, ecoLoading = null;
function loadEco() { return ecoLoading ||= fetch('data/openings.json').then(r => r.json()).then(d => (ECO_DB = d)).catch(() => { ecoLoading = null; return null; }); }
function ecoName(sans) {
  if (!ECO_DB) return null;
  for (let k = Math.min(sans.length, 30); k > 0; k--) { const hit = ECO_DB[sans.slice(0, k).join(' ')]; if (hit) return { eco: hit[0], name: hit[1], k }; }
  return null;
}
async function showOpening() {
  const el = $('#openBox'); if (!el || !G || G.mode !== 'bot' || G.start) { if (el) el.innerHTML = ''; return; }
  const sans = G.sans; if (!sans.length) { el.innerHTML = ''; return; }
  if (!ECO_DB) { await loadEco(); if (!G || G.sans !== sans || !$('#openBox')) return; }
  const nm = ecoName(sans), cur = matchOpening(sans, nm?.name || '', G.user), bot = botAt(G).name;
  if (!nm && !cur) { el.innerHTML = ''; return; }
  const name = nm?.name || cur.o.name;
  let tip = '';
  if (G.help !== false && cur && sans.length <= 30) {
    const mine = cur.o.side === G.user, v = cur.v, last = sans.length - 1;
    const varNow = v && !cur.out && last >= v.at ? `<p><b>${esc(v.when)}:</b> ${esc(v.fullNotes[last] || '')}</p>` : '';
    tip = `${varNow}<p><b>${mine ? 'Your plan' : `How to play against it`}:</b> ${esc(mine ? cur.o.plan || cur.o.blurb : cur.o.face || cur.o.blurb)}</p>${cur.out ? `<p class="sub">${(cur.k % 2 === 0 ? 'w' : 'b') === G.user ? 'You' : esc(bot)} left the known line at move ${Math.floor(cur.k / 2) + 1}. From here, use the plan above and check every threat.</p>` : ''}`;
  }
  el.innerHTML = `<div class="opbox"><div class="oph"><span class="opl">Opening</span><b>${esc(name)}</b>${nm ? `<span class="chip">${nm.eco}</span>` : ''}</div>${tip}</div>`;
}
// ---------- Review ----------
const mine = g => g.mode === 'local' ? new Set(['w', 'b']) : new Set([g.user]);
const nameOf = (g, color) => g.watch ? (color === 'w' ? g.wn : g.bn) : g.mode === 'local' ? (color === 'w' ? 'White' : 'Black') : color === g.user ? (g.mode === "import" ? g.myName : S.name || "You") : oppNameOf(g);
const plyNo = (fen0, i) => { const [, side, , , , n] = (fen0 || 'x w - - 0 1').split(' '); const k = i + (side === 'b' ? 1 : 0); return `${(+n || 1) + Math.floor(k / 2)}${k % 2 ? '…' : '.'}`; };
function openReview(id, given = null) {
  const g = given || store.get('games', []).find(x => x.id === id); if (!g) return toast('Game not found');
  R = { g, ...replay(g.sans, g.start), ply: 0, det: null, explore: null, retry: null, tok: 0, evc: {} };
  R.first = g.start ? ((+g.start.split(' ')[5] || 1) - 1) * 2 + (g.start.split(' ')[1] === 'b' ? 1 : 0) : 0;
  if (g.review?.v === 3) R.det = analyzeGame(R.fens, R.moves, R.legal, g.review.ev, oppNameOf(g), R.first, bookPly(g), eloFor(g));
  S.flip = false; showReview();
  if (!R.det) runAnalysis(R);
  // Book labels need the full opening list; once it has loaded, label the opening moves.
  else if (!ECO_DB && !g.start) { const r = R; loadEco().then(d => { if (d && R === r && view === 'review') { const ply = R.ply; R.det = analyzeGame(R.fens, R.moves, R.legal, g.review.ev, oppNameOf(g), R.first, bookPly(g), eloFor(g)); showReview(); if (ply) { R.ply = ply; drawPly(false); } } }); }
}
function showReview() {
  screen('review', `${topbar('Review', `<button class="ib" id="rvShare" aria-label="Share this game">${I("share")}</button><button class="btn sm tb" id="rvAna" aria-label="Analyze">${I("target")}<span class="bl"> Analyze</span></button><button class="btn sm tb" id="toReplay" aria-label="Replay">${I('play')}<span class="bl"> Replay</span></button><button class="ib" id="flipb" aria-label="Flip board">${I('flip')}</button>`)}
    <div class="play rvw">
      <div class="stage">
        <div class="pstrip" id="sTop"></div>
        <div class="boardbox ev"><div class="evalv" id="evalv"><i></i><span></span></div><div id="board"></div></div>
        <div class="pstrip" id="sBot"></div>
        <div class="nav"><button class="btn" data-go="first" aria-label="Start">${I('first')}</button><button class="btn" data-go="prev" aria-label="Previous move">${I('back')}</button><button class="btn" data-go="play" id="rvPlay" aria-label="Play through the game">${I('play')}</button><button class="btn" data-go="next" aria-label="Next move">${I('next')}</button><button class="btn" data-go="last" aria-label="End">${I('last')}</button></div>
      </div>
      <aside class="side"><div class="cline" id="cline"></div><div id="graph"></div><div class="mlist rvl" id="mlist"></div><div id="sum"></div></aside>
    </div>`, { wide: true, focus: true, nav: 'games' });
  board = new Board($('#board'), {
    movable: () => { if (R.retry) return R.retry.state === 'ask' ? R.retry.c.turn() : null; const c = new Chess(curFen()); return c.isGameOver() ? null : c.turn(); },
    dests: sq => new Chess(R.retry ? R.retry.c.fen() : curFen()).moves({ square: sq, verbose: true }).map(m => ({ to: m.to, promotion: m.promotion })),
    onMove: reviewMove,
  });
  board.setFlip((R.g.user === 'b') !== S.flip);
  $('#flipb').onclick = () => { S.flip = !S.flip; board.setFlip((R.g.user === 'b') !== S.flip); drawPly(false); };
  $('#toReplay').onclick = () => R.g.watch ? showReplay(0, true, { id: 0, shared: true, white: R.g.wn, black: R.g.bn, sans: R.g.sans, start: R.g.start, result: R.g.result, reason: R.g.reason, date: R.g.date, mt: R.g.mt || [], tc: R.g.tc || null, wr: R.g.wr, br: R.g.br }) : showReplay(R.g.id);
  $("#rvShare").onclick = () => shareSheet(R.g); $("#rvAna").onclick = () => R.explore || R.retry ? showAnalysis(curFen(), [], 0, board.flip) : showAnalysis(R.g.start, R.g.sans, R.ply, board.flip);
  $$('[data-go]').forEach(b => b.onclick = () => rv(b.dataset.go));
  drawSummary(); drawPly(false);
}
// Exploring: a line of your own moves from a game position, with undo/redo.
const curFen = () => { const ex = R.explore; return ex ? (ex.cur ? ex.line[ex.cur - 1].fen : R.fens[ex.base]) : R.fens[R.ply]; };
async function runAnalysis(r) {
  const n = r.fens.length, ev = []; r.error = false;
  for (let i = 0; i < n; i++) {
    if (R !== r) return;
    const fen = r.fens[i], c = new Chess(fen);
    if (c.isCheckmate()) ev.push({ cp: c.turn() === 'w' ? -10000 : 10000, mate: 0, best: null, pv: [] });
    else if (c.isGameOver()) ev.push({ cp: 0, mate: null, best: null, pv: [] });
    else {
      let e; try { e = await evaluate(fen, 'depth 14 movetime 900', null, 2); } catch { r.error = true; if (R === r) drawSummary(); return; }
      ev.push(e);
    }
    if (R === r) { const pt = $('#ptxt'), rg = $('#pring'), pct = Math.round((i + 1) / n * 100); if (pt) pt.textContent = `Looking at move ${Math.min(i + 1, n - 1)} of ${n - 1}…`; if (rg) { rg.style.setProperty('--v', pct); const lb = rg.closest('.ring')?.querySelector('b'); if (lb) lb.textContent = pct + '%'; } }
  }
  if (!ECO_DB && !r.g.start) await loadEco();
  r.g.review = { v: 3, ev }; r.det = analyzeGame(r.fens, r.moves, r.legal, ev, oppNameOf(r.g), r.first, bookPly(r.g), eloFor(r.g)); r.g.acc = sideAcc(r.det); r.g.sum = summarize(r.g, r.det);
  if (r.g.mode !== 'import' && r.det.some(d => d?.cls === 'brilliant' && mine(r.g).has(d.mover))) feat('brilliant');
  const games = store.get('games', []), k = games.findIndex(x => x.id === r.g.id);
  if (k >= 0) { games[k].review = r.g.review; games[k].acc = r.g.acc; games[k].sum = r.g.sum; store.set('games', games); }
  // A watched game keeps its review with it, so opening it again is instant.
  if (r.g.watch && r.g.wid) { const wl = store.get('watched', []), j = wl.findIndex(x => x.id === r.g.wid); if (j >= 0) { wl[j].review = r.g.review; store.set('watched', wl); } }
  if (R === r) { sound.play('good'); drawSummary(); drawPly(false); }
}
function ring(v, cls = '') { return `<div class="ring ${cls}"><svg viewBox="0 0 44 44"><circle class="rt" cx="22" cy="22" r="19" pathLength="100"/><circle class="rv" cx="22" cy="22" r="19" pathLength="100" style="--v:${v == null ? 0 : v.toFixed(1)}"/></svg><b>${v == null ? '–' : Math.round(v)}</b></div>`; }
const gradeIcon = a => { const g = gradeOf(a); return g ? `<span class="gi t-${g}" title="${Math.round(a)}">${SYM[g]}</span>` : '<span class="sub">–</span>'; };
function drawSummary() {
  const el = $('#sum'); if (!el || !R) return;
  const g = R.g;
  if (!R.det) {
    el.innerHTML = R.error
      ? `<div class="card"><p class="sub">The chess engine didn't load, so this game can't be checked right now. Check your connection.</p><div style="margin-top:12px"><button class="btn" id="retryA">Try again</button></div></div>`
      : `<div class="card prog"><div class="ring"><svg viewBox="0 0 44 44"><circle class="rt" cx="22" cy="22" r="19" pathLength="100"/><circle class="rv" id="pring" cx="22" cy="22" r="19" pathLength="100" style="--v:0;animation:none;transition:stroke-dashoffset .3s"/></svg><b>0%</b></div><div><b>Your coach is going over the game</b><p class="sub" id="ptxt">Getting the engine ready…</p></div></div>`;
    $('#retryA')?.addEventListener('click', () => { R.error = false; drawSummary(); runAnalysis(R); });
    return;
  }
  setTimeout(() => $$('#tmg [data-ply]').forEach(b => b.onclick = () => { rvStop(); R.explore = null; R.retry = null; R.ply = +b.dataset.ply; drawPly(); $$("#tmg .tmb").forEach(x => x.classList.toggle("on", x === b)); }));
  const acc = sideAcc(R.det), my = mine(g), a = g.mode === 'local' ? 'w' : g.user, b = a === 'w' ? 'b' : 'w';
  const cnt = (c, k) => R.det.filter(d => d.mover === c && d.cls === k).length, enough = c => R.det.filter(d => d.mover === c).length >= 8;
  const pa = phaseGrades(R.det, a), pb = phaseGrades(R.det, b);
  const tips = gameTips(R.det, my);
  const moments = R.det.map((d, i) => ({ d, i })).filter(({ d }) => my.has(d.mover) && ['blunder', 'mistake', 'miss', 'missedWin'].includes(d.cls)).slice(0, 6);
  const next = g.mode === 'bot' && outcome(g) === 'win' && g.bot < BOTS.length - 1 ? BOTS[g.bot + 1] : null;
  const na = esc(nameOf(g, a)), nb = esc(nameOf(g, b));
  el.innerHTML = `
    <div class="card report">
      <div class="rp-row rp-head"><span></span><span>${na}</span><span>${nb}</span></div>
      <div class="rp-row"><span class="rp-l">Accuracy</span><span>${ring(acc[a])}</span><span>${ring(acc[b], 'them')}</span></div>
      <p class="rp-help">Accuracy is how close the moves were to the best ones. 100 is perfect.</p>
      ${KINDS.map(k => `<div class="rp-row t-${k}${cnt(a, k) + cnt(b, k) ? '' : ' zero'}"><span class="rp-l"><i class="gi">${SYM[k]}</i>${LABEL[k]}</span><span class="n">${cnt(a, k)}</span><span class="n">${cnt(b, k)}</span></div>`).join('')}
      <details class="rp-key"><summary>What do these mean?</summary>${KINDS.map(k => `<p><b class="t-${k}">${LABEL[k]}:</b> ${GRADE_HELP[k]}</p>`).join('')}</details>
      <div class="rp-row rp-sep"><span class="rp-l">Game rating <small>(rough estimate)</small></span><span class="rate">${enough(a) ? gameRating(R.g, a, R.det) ?? '–' : '–'}</span><span class="rate them">${enough(b) ? gameRating(R.g, b, R.det) ?? '–' : '–'}</span></div>
      ${['opening', 'middlegame', 'endgame'].map(ph => `<div class="rp-row"><span class="rp-l">${ph[0].toUpperCase() + ph.slice(1)}</span><span>${gradeIcon(pa[ph])}</span><span>${gradeIcon(pb[ph])}</span></div>`).join('')}
    </div>
    ${timeCard(g, a, b, na, nb)}
    <div class="card"><div class="tips-h"><span class="cav">${KN()}</span>Coach's notes</div>${tips.map(t => `<div class="tip"><b>${t.title}</b><p>${esc(t.text)}</p></div>`).join('')}</div>
    ${moments.length ? `<div class="card"><div class="tips-h">Key moments</div><p class="sub" style="margin-bottom:6px">Try these positions again and find a better move.</p>${moments.map(({ d, i }) => `<div class="mo"><button class="mo-j" data-ply="${i + 1}"><span class="tag t-${d.cls}">${SYM[d.cls]} ${LABEL[d.cls]}</span><b>${plyNo(R.fens[0], i)} ${esc(R.moves[i].san)}</b></button><button class="btn sm" data-retry="${i}">${I('retry')} Retry</button></div>`).join('')}</div>` : ''}
    ${next ? `<button class="tile hot" id="nextBot">${avatar(next)}<span class="grow"><b>Next challenge: ${next.name}</b><small>You beat ${botAt(g).name}. Ready for ${next.elo ? eloText(next) : 'full strength'}?</small></span>${I('next')}</button>` : ''}`;
  el.querySelectorAll('.mo-j').forEach(x => x.onclick = () => { R.explore = null; R.retry = null; R.ply = +x.dataset.ply; drawPly(); });
  el.querySelectorAll('[data-retry]').forEach(x => x.onclick = () => startRetry(+x.dataset.retry));
  $('#nextBot')?.addEventListener('click', () => { S.bot = g.bot + 1; save(); showBots(); });
}
// Grades that get an icon in the move list and a dot on the graph (the everyday ones stay plain, so the rest stand out).
// Chess's own notation marks, used as text next to a move.
const MARK = { brilliant: '!!', great: '!', inaccuracy: '?!', mistake: '?', miss: '?', missedWin: '?', blunder: '??' };
const RV_MARK = ['brilliant', 'great', 'inaccuracy', 'mistake', 'miss', 'missedWin', 'blunder'];
// Time per move (games with move times): White's moves up, Black's down, taller = longer think. Tap a bar to see the move.
// Shows each side's average and longest think, and flags moves made in a hurry right before a mistake.
function timeCard(g, a, b, na, nb) {
  const mt = g.mt || [], n = g.sans?.length || 0;
  if (!n || mt.length !== n || !mt.some(t => t > 0)) return '';
  const first = R.first || 'w', col = i => ((i % 2 === 0) === (first === 'w')) ? 'w' : 'b';
  const max = Math.max(...mt), h = t => Math.max(2, Math.sqrt(t / max) * 46);
  const stat = c => { const v = mt.filter((t, i) => col(i) === c); if (!v.length) return null; const tot = v.reduce((x, y) => x + y, 0), mi = mt.findIndex((t, i) => col(i) === c && t === Math.max(...v)); return { avg: tot / v.length, tot, mi }; };
  const sa = stat(a), sb = stat(b), name = c => c === a ? na : nb;
  const fast = (R.det || []).map((d, i) => ({ d, i })).filter(({ d, i }) => d && d.mover === a && g.mode !== "local" && ["blunder", "mistake"].includes(d.cls) && mt[i] < 3000 && mt[i] > 0).length;
  const bars = mt.map((t, i) => { const up = col(i) === 'w', y = up ? 50 - h(t) : 50; return `<rect data-ply="${i + 1}" class="tmb${up ? '' : ' dn'}${R.ply === i + 1 ? ' on' : ''}" x="${i + .1}" y="${y}" width=".8" height="${h(t)}"><title>${Math.floor(i / 2) + 1}${col(i) === 'w' ? '.' : '…'} ${esc(g.sans[i])}: ${secs(t)}</title></rect>`; }).join('');
  const row = (c, s) => s ? `<div class="tmrow"><span class="grow">${name(c)}</span><span>${secs(s.avg)} a move</span><span class="sub">longest ${secs(mt[s.mi])} (${Math.floor(s.mi / 2) + 1}${col(s.mi) === 'w' ? '.' : '…'} ${esc(g.sans[s.mi])})</span></div>` : '';
  return `<div class="card"><div class="tips-h">Time per move</div><svg class="graph tmg" id="tmg" viewBox="0 0 ${n} 100" preserveAspectRatio="none" aria-label="Time spent on each move"><line class="gmid" x1="0" x2="${n}" y1="50" y2="50" vector-effect="non-scaling-stroke"/>${bars}</svg>
    <p class="sub tmcap">White's moves go up, Black's go down. Taller means longer. Tap a bar to see that move.</p>${row(a, sa)}${row(b, sb)}
    ${fast ? `<p class="sub tmnote">${fast} of your mistakes came after less than 3 seconds of thought. A quick check before moving might have caught ${fast > 1 ? 'them' : 'it'}.</p>` : ''}</div>`;
}
function drawGraph() {
  const el = $('#graph'); if (!el || !R.det) return;
  const ev = R.g.review.ev, n = Math.max(1, ev.length - 1), pts = ev.map((e, i) => `${i},${(100 - winPct(e.cp)).toFixed(1)}`).join(' ');
  void pts; const y = i => clamp(100 - winPct(ev[i].cp), 4, 96);
  const p = R.explore ? R.explore.base : R.retry ? R.retry.i : R.ply;
  // Swing bars: one per move. Up = White ahead, down = Black ahead; key moments get their grade's color.
  const bars = ev.slice(1).map((e, k) => { const v = clamp(winPct(e.cp) - 50, -48, 48), d = R.det[k], h = Math.max(1.2, Math.abs(v));
    return `<rect class="sb${v < 0 ? ' dn' : ''}${d && RV_MARK.includes(d.cls) ? ` key t-${d.cls}` : ''}${k + 1 === p ? ' on' : ''}" x="${k + .12}" width=".76" y="${v >= 0 ? 50 - h : 50}" height="${h}"/>`; }).join('');
  el.innerHTML = `<div class="gwrap"><svg class="graph sw" viewBox="0 0 ${n} 100" preserveAspectRatio="none" aria-label="Who was ahead after each move"><line class="gmid" x1="0" x2="${n}" y1="50" y2="50" vector-effect="non-scaling-stroke"/>${bars}</svg><span class="gcap"><b>White</b><b>Black</b></span></div>`;
  // Point at the graph to see the score at that move; click (or tap) to jump there.
  const gw = el.firstChild, at = e => { const bb = gw.getBoundingClientRect(); return clamp(Math.floor((e.clientX - bb.left) / bb.width * n) + 1, 1, Math.min(R.moves.length, ev.length - 1)); };
  gw.onclick = e => { rvStop(); R.explore = null; R.retry = null; R.ply = at(e); drawPly(); };
  gw.onmousemove = e => {
    const k = at(e); let t = gw.querySelector('.gtip'); if (!t) { gw.insertAdjacentHTML('beforeend', '<i class="ghov"></i><span class="gtip"></span>'); t = gw.querySelector('.gtip'); }
    const x = (k - .5) / n * 100; gw.querySelector('.ghov').style.left = x + '%';
    t.textContent = k ? `${plyNo(R.fens[0], k - 1)} ${R.moves[k - 1].san}  ${evalSigned(ev[k])}` : `Start  ${evalSigned(ev[0])}`; t.style.left = clamp(x, 8, 92) + '%'; t.style.top = '0%';
  };
  gw.onmouseleave = () => gw.querySelectorAll('.gtip,.ghov').forEach(x => x.remove());
}
// The score with a sign, from White's side: +0.3, −1.2, +M3, 1-0.
function evalSigned(e) {
  if (e.mate === 0) return e.cp > 0 ? '1-0' : '0-1';
  if (e.mate != null) return (e.mate > 0 ? '+' : '−') + 'M' + Math.abs(e.mate);
  const v = e.cp / 100; return (v >= 0 ? '+' : '−') + (Math.abs(v) >= 10 ? Math.round(Math.abs(v)) : Math.abs(v).toFixed(2));
}
function evalText(e) {
  if (!e) return '';
  if (e.mate === 0) return e.cp > 0 ? '1-0' : '0-1';
  if (e.mate != null) return 'M' + Math.abs(e.mate);
  const v = Math.abs(e.cp / 100); return v >= 10 ? Math.round(v) : v.toFixed(1);
}
// What each grade means, in plain words (shown under the grade and in the report's key).
const GRADE_HELP = {
  brilliant: 'A good piece sacrifice that was also the best (or nearly best) move.', book: 'A known opening move.', missedWin: 'You had a winning move (or checkmate) and let it go.',
  great: 'A key move: the only good one, or one that turned the game (losing to equal, or equal to winning).', best: 'The strongest move in the position.', excellent: 'Almost as good as the best move.',
  good: 'A fine move. There was something a little better.', inaccuracy: 'A small slip that gives away a little.',
  mistake: 'A clear error that gives away a lot.', miss: "Your opponent slipped and you didn't punish it: a winning chance, a free piece or a mate.", blunder: 'A big error, often losing a piece or the game.',
  forced: 'The only legal move.',
};
// Who is ahead, in words a beginner can read. Numbers are pawns: +1 is about a pawn ahead.
function standing(e) {
  if (!e) return '';
  if (e.mate === 0) return 'checkmate';
  if (e.mate != null) return `${e.mate > 0 ? 'White' : 'Black'} can force checkmate`;
  const v = e.cp / 100, a = Math.abs(v), side = v > 0 ? 'White' : 'Black';
  if (a < .3) return 'the game is about equal';
  return `${side} is ${a < 1 ? 'a little better' : a < 2.5 ? 'better' : a < 5 ? 'clearly winning' : 'winning easily'} (${v > 0 ? '+' : '−'}${a >= 10 ? Math.round(a) : a.toFixed(1)})`;
}
function evalPlain(b, a) {
  const sb = standing(b), sa = standing(a);
  return sb === sa ? `Before and after this move ${sa}.` : `Before: ${sb}. After: ${sa}.`;
}
function evalWord(e) {
  if (!e) return '';
  if (e.mate === 0) return 'checkmate';
  if (e.mate != null) return `${e.mate > 0 ? 'White' : 'Black'} mates in ${Math.abs(e.mate)}`;
  const v = e.cp / 100; if (Math.abs(v) < .3) return 'about equal';
  return `${v > 0 ? 'White' : 'Black'} +${Math.abs(v).toFixed(1)}`;
}
const lastAt = p => { const m = R.moves[p - 1]; return m ? { from: m.from, to: m.to } : null; };
const arr = (u, color) => u ? { from: u.slice(0, 2), to: u.slice(2, 4), color } : null;
function drawPly(animate = true) {
  if (view !== 'review' || !R || !board) return;
  const g = R.g, ex = R.explore, rt = R.retry;
  let fen, last, ev = null, arrows = [], badge = null;
  if (rt) {
    fen = rt.c.fen(); last = rt.last; ev = g.review.ev[rt.i];
    if (rt.state === 'answer') arrows.push(arr(g.review.ev[rt.i].best, 'best'));
  } else if (ex) {
    fen = curFen(); const m = ex.cur ? ex.line[ex.cur - 1] : null; last = m ? { from: m.from, to: m.to } : lastAt(ex.base);
    ev = R.evc[fen] || null; if (ev?.best && ex.show && !ex.playing) arrows.push(arr(ev.best, 'best'));
  } else {
    fen = R.fens[R.ply]; last = lastAt(R.ply); ev = g.review?.ev?.[R.ply] || null;
    const d = R.det?.[R.ply - 1];
    if (d) { badge = { sq: R.moves[R.ply - 1].to, cls: d.cls }; if (!['best', 'great', 'forced'].includes(d.cls) && d.bestUci) arrows.push(arr(d.bestUci, 'best')); }
  }
  board.set(fen, { last, check: checkOf(new Chess(fen)), animate });
  board.setArrows(arrows.filter(Boolean)); board.setBadge(badge);
  const evEl = $('#evalv');
  if (evEl) {
    const w = ev ? winPct(ev.cp) : 50; evEl.classList.toggle('flip', board.flip);
    evEl.querySelector('i').style.height = w + '%';
    const sp = evEl.querySelector('span'); sp.textContent = evalText(ev); sp.className = (w >= 50) !== board.flip ? '' : 'top';
  }
  drawCline(); drawReviewStrips(fen); drawGraph(); drawMlist();
}
function drawReviewStrips(fen) {
  const g = R.g, top = board.flip ? 'w' : 'b', acc = R.det ? sideAcc(R.det) : null;
  const strip = c => {
    const name = nameOf(g, c), av = playerAv(g, c, name);
    return `${av}<div class="grow"><div class="pname">${esc(name)}</div><div class="caps">${capsHtml(fen, c)}</div></div>${acc && acc[c] != null ? `<span class="chip">${Math.round(acc[c])}% accuracy</span>` : ''}`;
  };
  $('#sTop').innerHTML = strip(top); $('#sBot').innerHTML = strip(top === 'w' ? 'b' : 'w');
}
function drawCline() {
  const el = $('#cline'); if (!el) return;
  const g = R.g, rt = R.retry, ex = R.explore;
  if (rt) {
    const d = R.det[rt.i], side = d.mover === 'w' ? 'White' : 'Black';
    const body = {
      ask: `Find a better move for ${side}. In the game, ${g.mode !== 'local' && d.mover === g.user ? 'you' : esc(nameOf(g, d.mover))} played <b>${esc(R.moves[rt.i].san)}</b>.${rt.tries ? ' Not quite, try another move.' : ''}`,
      check: 'Checking your move…',
      wrong: `<b>${esc(rt.san)}</b> isn't it. Have another go.`,
      solved: `Yes! <b>${esc(rt.san)}</b> works.${d.bestSan && d.bestSan !== rt.san ? ` The engine's top pick was <b>${esc(d.bestSan)}</b>.` : ''}`,
      answer: `The best move was <b>${esc(d.bestSan)}</b>.`,
    }[rt.state];
    const why = rt.state === 'answer' || rt.state === 'solved' ? `<ul class="why">${d.goodWhy.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
    const nextI = R.det.findIndex((x, i) => i > rt.i && mine(g).has(x.mover) && ['blunder', 'mistake', 'miss', 'missedWin'].includes(x.cls));
    const btns = rt.state === 'solved' || rt.state === 'answer'
      ? `${nextI >= 0 ? `<button class="btn sm primary" id="rNext">Next mistake</button>` : ''}<button class="btn sm" id="rDone">Done</button>`
      : `<button class="btn sm" id="rShow" ${rt.state === 'check' ? 'disabled' : ''}>Show answer</button><button class="btn sm" id="rDone">Stop</button>`;
    el.innerHTML = `<div class="mcard"><div class="clh"><span class="tag t-retry">${I('retry')} Try again</span><b>${plyNo(R.fens[0], rt.i)}</b></div><p>${body}</p>${why}<div class="cact">${btns}</div></div>`;
    $('#rNext')?.addEventListener('click', () => startRetry(nextI));
    $('#rDone')?.addEventListener('click', () => { R.retry = null; R.ply = rt.i + 1; drawPly(); });
    $('#rShow')?.addEventListener('click', () => { rt.state = 'answer'; rt.c = new Chess(R.fens[rt.i]); rt.last = lastAt(rt.i); drawPly(); });
    return;
  }
  if (ex) {
    const fen = curFen(), ev = R.evc[fen], c = new Chess(fen), over = c.isGameOver();
    const sans = ex.line.slice(0, ex.cur).map(m => m.san), rest = ex.line.slice(ex.cur).map(m => m.san);
    const bm = ev?.best ? moveOf(fen, ev.best) : null, w0 = bm ? whyGood(fen, bm, ev, 30)[0] : '', why = w0.startsWith('It keeps your position solid') ? '' : w0;
    // Kept short on purpose: just the last move, the score, and the best move with its reason (no long move list).
    void rest;
    el.innerHTML = `<div class="mcard"><div class="clh"><span class="tag t-explore">${ex.show ? 'Best line' : 'Your own moves'}</span>${sans.length ? `<b>${esc(sans[sans.length - 1])}</b>` : ''}</div>
      <p>${!sans.length ? 'Move any piece to try an idea.' : over ? (c.isCheckmate() ? 'Checkmate!' : 'Game over.') : ev ? esc(evalWord(ev)[0].toUpperCase() + evalWord(ev).slice(1)) + '.' : 'Thinking…'}</p>
      ${bm && !over ? `<p>Best now: <b>${esc(bm.san)}</b>${why ? `. ${esc(why)}` : ''}</p>` : ''}
      <div class="cact"><button class="btn sm" id="exU" ${ex.cur ? '' : 'disabled'}>${I('undo')} Undo</button><button class="btn sm" id="exR" ${ex.cur < ex.line.length ? '' : 'disabled'}>${I('redo')} Redo</button><button class="btn sm" id="exX">${I('back')} Back to the game</button></div></div>`;
    $('#exU').onclick = () => rv('prev'); $('#exR').onclick = () => rv('next');
    $('#exX').onclick = () => { R.ply = ex.base; ex.playing = false; R.explore = null; drawPly(); };
    return;
  }
  // Kairos's move card: the move and its grade on one line, the score before and after, one plain sentence,
  // then three quick actions: Why (the full breakdown), Better move (played out on the board), Next key moment.
  const keyOf = k => R.det && R.det.findIndex((x, j) => j >= k && RV_MARK.includes(x.cls) && (g.mode === 'local' || g.watch || mine(g).has(x.mover)));
  const card = (head, text, evs, details = '') => {
    const bd = R.ply ? R.det?.[R.ply - 1] : null, canBest = !!(bd?.bestUci && !bd.isBest && bd.cls !== 'forced'), nk = keyOf(R.ply);
    R.saved ??= store.get('games', []).some(x => x.id === g.id);
    const note = R.ply ? g.notes?.[R.ply] : null, canNote = R.ply > 0 && R.saved;
    el.innerHTML = `<div class="rvk${bd ? ` t-${bd.cls}` : ''}"><div class="rvk-h">${head}${evs ? `<span class="rvk-ev">${evs}</span>` : ''}</div><p>${text}</p>
      <div class="rvk-a"><button class="lnk" id="rvEx" ${details ? '' : 'disabled'}>${S.rvx ? 'Hide' : 'Why?'}</button><button class="lnk" id="rvBest" ${canBest ? '' : 'disabled'}>Better move</button><button class="lnk" id="rvKey" ${nk >= 0 ? '' : 'disabled'}>Next key moment ${I('next')}</button>${canNote && !note ? '<button class="lnk" id="rvNote">Add note</button>' : ''}</div></div>
      ${note ? `<div class="mnote"><div class="mnote-h"><b>Your note</b><button class="lnk" id="rvNote">Edit</button></div><p>${esc(note)}</p></div>` : ''}
      ${details && S.rvx ? `<div class="rvx">${details}</div>` : ''}`;
    $('#rvNote')?.addEventListener('click', () => { rvStop(); noteSheet(R.ply); });
    $('#rvEx').onclick = () => { S.rvx = !S.rvx; drawCline(); };
    $('#rvBest').onclick = () => { rvStop(); showLine(R.ply - 1); };
    $('#rvKey').onclick = () => { rvStop(); R.explore = null; R.ply = nk + 1; drawPly(); };
  };
  if (R.ply === 0) {
    if (!R.det) return card('<b class="rvk-no">Game review</b>', 'Checking every move. You can step through the game already.', '');
    const mk = R.det.filter(x => (g.mode === 'local' || mine(g).has(x.mover)) && RV_MARK.includes(x.cls) && BAD.includes(x.cls)).length;
    return card('<b class="rvk-no">Game review</b>', mk ? `${mk} moment${mk === 1 ? '' : 's'} worth a second look. Jump straight to ${mk === 1 ? "it" : "them"} with Next key moment, or step through with the arrows.` : 'No big slips in this one. Step through with the arrows to see each grade.', '', '<p class="sub">Each move gets a grade. Why? shows what the move does, what went wrong, and what was better. Better move plays it out on the board. Move any piece to try your own ideas.</p>');
  }
  const i = R.ply - 1, m = R.moves[i], d = R.det?.[i], no = `${plyNo(R.fens[0], i)} ${esc(m.san)}`;
  if (!d) return card(`<b class="rvk-no">${no}</b>`, 'Checking this move…', '');
  const my = mine(g).has(d.mover), ev0 = g.review.ev[i], ev1 = g.review.ev[i + 1];
  const weak = ['inaccuracy', 'mistake', 'miss', 'missedWin', 'blunder'].includes(d.cls);
  const who = my ? (g.watch ? esc(nameOf(g, d.mover)) : g.mode === 'local' ? (d.mover === 'w' ? 'White' : 'Black') : 'You') : esc(nameOf(g, d.mover));
  const list = a => `<ul>${(a || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  const idea = (d.idea || d.goodWhy || []).slice(0, 2);
  // Written for beginners: plain headings, the score in words, one idea per line.
  let body = `<div class="why"><b>What ${who === 'You' ? 'your' : `${who}'s`} move does</b>${list(idea)}</div>`;
  if (weak) body += `<div class="why bad"><b>Why it's ${/^[aeiou]/i.test(LABEL[d.cls]) ? 'an' : 'a'} ${LABEL[d.cls].toLowerCase()}</b><p>${esc(d.bad)}</p>${d.rule ? `<p class="sub"><b>Rule of thumb:</b> ${esc(d.rule)}</p>` : ''}</div>`;
  if (!d.isBest && d.bestSan && !['forced', 'best', 'great'].includes(d.cls)) {
    body += `<div class="why good"><b>${weak ? 'A better move' : 'Even better'}: ${esc(d.bestSan)}</b><p class="sub">${weak ? 'Why it\'s better:' : 'Your move was fine. This one was a little stronger, because:'}</p>${list(d.goodWhy.slice(0, 3))}${d.bestLine?.length > 1 ? `<p class="line">The idea: ${esc(lineText(R.fens[i], d.bestLine))}</p>` : ''}
      <div class="cact"><button class="btn sm primary" id="showMe">${I('play')} Show it on the board</button>${my && weak ? `<button class="btn sm" id="tryIt">${I('retry')} Let me find it</button>` : ''}</div></div>`;
  }
  const Who = who === 'You' ? 'You' : who, bs = d.bestSan ? `<b>${esc(d.bestSan)}</b>` : 'the best move';
  const line = {
    brilliant: `${Who} gave up a piece for something better, and it was the best move.`,
    great: `A key move, and ${who === 'You' ? 'you' : who} found it: the others were clearly worse.`,
    best: `${Who} played the strongest move in the position.`,
    excellent: `Nearly as strong as the best move, ${bs}.`,
    good: `A solid move. ${bs} was a little stronger.`,
    book: 'A well-known opening move.', forced: 'The only legal move.',
  }[d.cls] || esc((d.bad || GRADE_HELP[d.cls] || '').split(/(?<=\.)\s/)[0]);
  card(`<b class="rvk-no">${no}</b><span class="rvk-g">${LABEL[d.cls]}${MARK[d.cls] ? ` ${MARK[d.cls]}` : ''}</span>`, `${who === 'You' ? '' : `<span class="sub">${who}:</span> `}${line}`, `${evalSigned(ev0)} <i>to</i> ${evalSigned(ev1)}`,
    `<p class="gradeline">${no} · ${who}. ${esc(GRADE_HELP[d.cls] || '')}</p><p class="evch">${esc(evalPlain(ev0, ev1))}</p>${body}`);
  $('#tryIt')?.addEventListener('click', () => startRetry(i));
  $('#showMe')?.addEventListener('click', () => showLine(i));
}
// Your own notes on any move of a saved game ("I panicked here"). Kept with the game, so they sync like your games.
function noteSheet(ply) {
  const g = R.g, old = g.notes?.[ply] || '', m = R.moves[ply - 1];
  const sh = openSheet(`<h2>Note on ${esc(plyNo(R.fens[0], ply - 1))} ${esc(m.san)}</h2><p class="sub">Only you can see it.</p>
    <textarea class="notein" id="noteIn" maxlength="500" rows="4" placeholder="What were you thinking here?">${esc(old)}</textarea>
    <div class="row2"><button class="btn primary" id="noteOk">Save</button>${old ? '<button class="btn" id="noteDel">Delete</button>' : '<button class="btn" id="noteX">Cancel</button>'}</div>`);
  const put = text => {
    const all = store.get('games', []), x = all.find(y => y.id === g.id); if (!x) return closeSheet();
    x.notes ||= {}; if (text) x.notes[ply] = text; else delete x.notes[ply];
    if (!Object.keys(x.notes).length) delete x.notes;
    store.set('games', all); g.notes = x.notes; closeSheet(); drawCline(); drawMlist();
  };
  const ta = sh.querySelector('#noteIn'); setTimeout(() => ta.focus(), 50);
  sh.querySelector('#noteOk').onclick = () => put(ta.value.trim().slice(0, 500));
  sh.querySelector('#noteDel')?.addEventListener('click', () => put(''));
  sh.querySelector('#noteX')?.addEventListener('click', closeSheet);
}
function drawMlist() {
  const el = $('#mlist'); if (!el) return;
  const cur = R.explore ? R.explore.base : R.retry ? R.retry.i : R.ply, off = R.fens[0].split(' ')[1] === 'b' ? 1 : 0, n0 = +R.fens[0].split(' ')[5] || 1;
  const chip = j => {
    if (j < 0 || j >= R.moves.length) return '<span></span>';
    const d = R.det?.[j], mk = d && RV_MARK.includes(d.cls);
    return `<button class="chip2${cur === j + 1 ? ' on' : ''}${mk ? ` t-${d.cls} hl` : ''}" data-ply="${j + 1}">${esc(R.moves[j].san)}${mk && MARK[d.cls] ? `<sup>${MARK[d.cls]}</sup>` : ''}${R.g.notes?.[j + 1] ? '<i class="ndot" title="Your note"></i>' : ''}</button>`;
  };
  let h = '';
  for (let k = -off; k < R.moves.length; k += 2) h += `<div class="mrow"><span class="no">${n0 + (k + off) / 2}.</span>${chip(k)}${chip(k + 1)}</div>`;
  el.innerHTML = R.moves.length ? h : '<p class="sub">No moves were played.</p>';
  el.querySelectorAll('[data-ply]').forEach(b => b.onclick = () => { rvStop(); R.explore = null; R.retry = null; R.ply = +b.dataset.ply; drawPly(); });
  const on = el.querySelector('.on'); if (on && el.scrollHeight > el.clientHeight) { const t = on.offsetTop - el.offsetTop; if (t < el.scrollTop || t > el.scrollTop + el.clientHeight - 40) el.scrollTop = t - el.clientHeight / 2; }
}
// Play: steps through the game by itself, one move a second; any other button stops it.
function rvStop() { if (R?.auto) { clearInterval(R.auto); R.auto = null; const b = $('#rvPlay'); if (b) b.innerHTML = I('play'); } }
function rv(k, auto) {
  if (!R) return;
  if (k === 'play') {
    if (R.auto) return rvStop();
    if (R.ply >= R.moves.length) { R.ply = 0; R.explore = null; R.retry = null; drawPly(); }
    const r = R; R.auto = setInterval(() => { if (R !== r || view !== 'review' || R.ply >= R.moves.length) { clearInterval(r.auto); r.auto = null; const b = $('#rvPlay'); if (b && R === r) b.innerHTML = I('play'); return; } rv('next', true); }, 1000);
    $('#rvPlay').innerHTML = I('pause'); return;
  }
  if (!auto) rvStop();
  if (R.retry) { R.ply = R.retry.i; R.retry = null; if (k === 'prev' || k === 'next') { drawPly(); return; } }
  const ex = R.explore;
  if (ex) {
    ex.playing = false;
    if (k === 'prev') { if (ex.cur > 0) { ex.cur--; sound.play('move'); exploreEval(); } else { R.ply = ex.base; R.explore = null; } drawPly(); return; }
    if (k === 'next') { if (ex.cur < ex.line.length) { ex.cur++; const c = new Chess(curFen()); moveSound(ex.line[ex.cur - 1], c); exploreEval(); drawPly(); } return; }
    R.ply = ex.base; R.explore = null;
  }
  const n = R.moves.length, before = R.ply;
  R.ply = k === 'first' ? 0 : k === 'last' ? n : clamp(R.ply + (k === 'next' ? 1 : -1), 0, n);
  if (R.ply !== before) { if (k === 'next') moveSound(R.moves[R.ply - 1], new Chess(R.fens[R.ply])); else sound.play('move'); }
  drawPly();
}
function reviewMove(from, to, promotion) {
  if (R.retry) return retryMove(from, to, promotion);
  const fen = curFen(), c = new Chess(fen);
  let mv; try { mv = c.move({ from, to, promotion }); } catch { drawPly(); return; }
  moveSound(mv, c);
  if (!R.explore) {
    const real = R.moves[R.ply];
    if (real && uciOf(real) === uciOf(mv)) { R.ply++; drawPly(); return; }
    R.explore = { base: R.ply, line: [], cur: 0 };
  }
  const ex = R.explore; ex.playing = false; ex.show = false;
  ex.line = ex.line.slice(0, ex.cur); ex.line.push({ san: mv.san, from: mv.from, to: mv.to, flags: mv.flags, captured: mv.captured, promotion: mv.promotion, fen: c.fen() }); ex.cur++;
  drawPly(); exploreEval();
}
async function showLine(i) {
  const d = R.det[i]; if (!d?.bestUci) return;
  const ev = R.g.review.ev[i], line = [], c = new Chess(R.fens[i]);
  for (const u of (ev.pv?.length ? ev.pv : [ev.best]).slice(0, 6)) { try { const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); line.push({ san: m.san, from: m.from, to: m.to, flags: m.flags, captured: m.captured, promotion: m.promotion, fen: c.fen() }); } catch { break; } }
  const ex = R.explore = { base: i, line, cur: 0, playing: true, show: true }; drawPly();
  for (let k = 0; k < line.length; k++) {
    await sleep(750);
    if (R?.explore !== ex || !ex.playing) return;
    ex.cur = k + 1; moveSound(line[k], new Chess(line[k].fen)); drawPly();
  }
  ex.playing = false; exploreEval(); drawPly(false);
}
async function exploreEval() {
  const ex = R?.explore; if (!ex) return;
  const fen = curFen(), tok = ++R.tok, r = R;
  if (R.evc[fen]) return;
  const c = new Chess(fen);
  if (c.isGameOver()) { R.evc[fen] = { cp: c.isCheckmate() ? (c.turn() === 'w' ? -10000 : 10000) : 0, mate: c.isCheckmate() ? 0 : null, best: null, pv: [] }; drawPly(false); return; }
  try {
    const ev = await evaluate(fen, 'depth 13 movetime 700', () => R !== r || tok !== r.tok);
    if (!ev || R !== r) return;
    R.evc[fen] = ev; if (R.explore === ex && curFen() === fen) drawPly(false);
  } catch {}
}
function startRetry(i) {
  if (!R?.det) return;
  R.explore = null; R.ply = i;
  R.retry = { i, c: new Chess(R.fens[i]), tries: 0, state: 'ask', last: lastAt(i) };
  board.setFlip(R.det[i].mover === 'b');
  sound.play('pop'); drawPly();
  if (innerWidth < 1000) $('#board')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
async function retryMove(from, to, promotion) {
  const rt = R.retry;
  let mv; try { mv = rt.c.move({ from, to, promotion }); } catch { drawPly(); return; }
  rt.last = { from: mv.from, to: mv.to }; rt.san = mv.san; rt.state = 'check'; moveSound(mv, rt.c); drawPly();
  const ev0 = R.g.review.ev[rt.i];
  let ok = uciOf(mv) === ev0.best;
  if (!ok) { try { const ev = await evaluate(rt.c.fen(), 'depth 12 movetime 600'); ok = !!ev && lossFor(ev0, ev, mv.color) < 4; } catch {} }
  if (R?.retry !== rt) return;
  if (ok) { rt.state = "solved"; sound.play("good"); }
  else {
    rt.state = 'wrong'; rt.tries++; sound.play('bad');
    setTimeout(() => { if (R?.retry === rt && rt.state === 'wrong') { rt.c = new Chess(R.fens[rt.i]); rt.last = lastAt(rt.i); rt.state = 'ask'; drawPly(); } }, 1200);
  }
  drawPly(false);
}

// ---------- Progress: projected Elo, graphs, weak areas with practice ----------
// One summary per reviewed game (your moves only), saved so the page stays fast.
function summarize(g, det) {
  const my = mine(g), mv = det.filter(d => my.has(d.mover)); if (!mv.length) return null;
  const avg = a => a.length ? a.reduce((x, d) => x + d.acc, 0) / a.length : null;
  const ph = {}; for (const p of ['opening', 'middlegame', 'endgame']) ph[p] = avg(mv.filter(d => d.phase === p));
  const kinds = {}; for (const d of mv) if (d.kind) kinds[d.kind] = (kinds[d.kind] || 0) + 1;
  const acc = avg(mv);
  // Time habits: mistakes made with under 10% of your clock left (time trouble), and mistakes made in under 3 seconds
  // with plenty of time (rushing). Needs the time each move took, which games from before move times were saved lack.
  const mt = g.mt || [], tm = { low: 0, lowBad: 0, bad: 0, fast: 0 };
  if (mt.length === det.length && mt.some(t => t > 0)) {
    const tc = g.tc?.base ? g.tc : null, left = { w: tc?.base, b: tc?.base };
    det.forEach((d, i) => {
      const c = d.mover, low = !!tc && left[c] < tc.base * .1, bad = d.cls === 'mistake' || d.cls === 'blunder';
      if (my.has(c)) { if (low) { tm.low++; if (bad) tm.lowBad++; } if (bad) { tm.bad++; if (!low && mt[i] > 0 && mt[i] < 3000) tm.fast++; } }
      if (tc) left[c] += (tc.inc || 0) - mt[i];
    });
  }
  const ra = rateAcc(det, my);   // for ratings: skips moves made when already lost
  return { v: 8, acc, racc: ra.acc, rn: ra.n, ph, kinds, tm, n: mv.length, rating: mv.length >= 8 ? gameRating(g, g.user, det) : null };
}
// Summaries take up to a second per game (several on a slow laptop), so a background worker works them out one game
// at a time and the page never freezes; Home or Progress redraws once they're all done. Summaries from a newer
// version (synced from another device) are kept, and a game that can't be summarized isn't tried again.
// Move-by-move details of a whole game, worked out in a background worker so the page never freezes (a long game takes
// half a second on a fast computer and several seconds on a Chromebook). Falls back to the page if workers aren't there.
let anW = null, anN = 0; const anP = new Map();
function analyzeOff(sans, start, ev, opp, book, elo = null) {
  if (!anW) try {
    anW = new Worker(new URL('./sumworker.js?v=106', import.meta.url), { type: 'module' });
    anW.onmessage = ({ data: r }) => { const p = anP.get(r.id); anP.delete(r.id); if (p) r.err ? p.rej(new Error(r.err)) : p.res(r); };
    anW.onerror = e => { e.preventDefault?.(); for (const p of anP.values()) p.rej(new Error('worker')); anP.clear(); anW = null; };
  } catch { anW = null; }
  if (!anW) { const rp = replay(sans, start), det = analyzeGame(rp.fens, rp.moves, rp.legal, ev, opp, 0, book, elo); return Promise.resolve({ det, acc: sideAcc(det) }); }
  const id = 'a' + (++anN);
  return new Promise((res, rej) => { anP.set(id, { res, rej }); anW.postMessage({ id, sans, start, ev, opp, book, elo }); });
}
const DET = new Map();   // game id → details, for the "your mistakes" drill
const detOf = async g => { const k = g.id + ':' + g.review.ev.length; if (!DET.has(k)) DET.set(k, (await analyzeOff(g.sans, g.start, g.review.ev, oppNameOf(g), bookPly(g), eloFor(g))).det); return DET.get(k); };
const SUM_V = 8, needSum = g => g.review?.v === 3 && !(g.sum?.v >= SUM_V) && g.sumFail !== SUM_V;
let sumW = null, sumBusy = false;
function ensureSummaries(games) {
  if (sumBusy || !games.some(needSum)) return;
  try { sumW ||= new Worker(new URL('./sumworker.js?v=106', import.meta.url), { type: 'module' }); } catch { return; }
  sumBusy = true; let done = 0;
  const next = () => {
    const g = store.get('games', []).find(needSum);
    if (!g) { sumBusy = false; if (done && view === 'progress') showProgress(); else if (done && view === 'home') showHome(); return; }
    sumW.onmessage = ({ data: r }) => {
      const all = store.get('games', []), x = all.find(y => y.id === g.id);
      if (x) { if (r.err) x.sumFail = SUM_V; else { x.sum = summarize(x, r.det); x.acc = r.acc; done++; } store.set('games', all); }
      setTimeout(next, 30);
    };
    sumW.onerror = () => { sumBusy = false; sumW = null; };
    sumW.postMessage({ id: g.id, sans: g.sans, start: g.start, ev: g.review.ev, opp: oppNameOf(g), book: bookPly(g), elo: eloFor(g) });
  };
  next();
}
// Games from other sites aren't replayed here: your Chess.com rating already includes them (see chesscomRating).
const ownGames = gs => gs.filter(g => g.mode !== 'import');
// Each side's rating, for move labels (like Chess.com, moves are judged on the player's own rating scale): yours is
// your Projected Elo (or your rating on the site an imported game came from); the opponent's is the bot's or theirs.
let eloMemo = null;
function playerElo() { const gs = store.get('games', []); if (eloMemo?.n !== gs.length) eloMemo = { n: gs.length, r: projectElo(ownGames(gs).slice(0, 15)) || ELO_START }; return eloMemo.r; }
function eloFor(g) {
  if (!g) return null;
  if (g.watch) return { w: g.wr || 1500, b: g.br || 1500 };
  const me = (g.mode === 'import' && g.myRating) || g.me || playerElo();
  const opp = g.mode === 'bot' && botAt(g) ? botRating(botAt(g)) : g.mode === 'import' ? g.oppRating : null;
  const u = g.user === 'b' ? 'b' : 'w';
  return { [u]: me, [u === 'w' ? 'b' : 'w']: opp || me };
}
// Projected Elo, worked out the way Chess.com does it: Glicko. You have a rating and a "rating deviation" (RD),
// how sure we are about it. Each game moves the rating by how surprising the result was and by how unsure we
// still are; RD shrinks as you play and grows back slowly when you don't. Games against bots count as rated games
// against the bot's rating. With a Chess.com rating, Projected Elo is the average of that rating and this Kairos estimate (owner, Dec 11).
const ELO_START = 800, ELO_STEADY = 5, RD_NEW = 350, RD_DAY = 14, BOT_RD = 60;
const GQ = Math.log(10) / 400, gOf = rd => 1 / Math.sqrt(1 + 3 * GQ * GQ * rd * rd / Math.PI ** 2);
const botRating = b => b.elo || parseInt(b.tag) || 3500;
// One game's rating (shown as a rough estimate). Accuracy alone swings wildly in a single game (a short, easy win can
// hit 97%), so it's mixed with who you played and the result, the way a performance rating works. Longer games let
// accuracy count for more. Numbers from the rating study (tools/elo-study.html).
// A game's rating mixes both: mostly how accurately the moves were played (65%), plus the result against the
// opponent's rating (35%: a win counts as opponent + 200, a draw as the opponent's rating, a loss as opponent − 200).
// Very short games say less (a few easy moves can be near-perfect), so their accuracy is pulled a little toward a
// typical 82% until the player has made about 25 moves.
const ACC_MID = 82, shortAcc = (acc, n) => ACC_MID + (acc - ACC_MID) * clamp((n || 0) / 25, .4, 1);
// One game is a weak clue, so the accuracy part is eased a third of the way toward 1000 (an 82% game reads about 550,
// not 300) and the result part is opponent ± 200.
const mixRating = (accR0, opp, s) => { if (accR0 == null) return null; const accR = accR0 + (1000 - accR0) * .35;
  // A loss only says you are below the opponent and a win only that you are above them, so the result counts only when it
  // disagrees with the accuracy (losing badly to a 2850 bot used to read as a 1250 game).
  const res = s == null ? null : s === 1 ? Math.max(opp + 200, accR) : s === 0 ? Math.min(opp - 200, accR) : opp;
  return Math.round(clamp(!opp || res == null ? accR : .65 * accR + .35 * res, 100, 3000) / 50) * 50; };
function gameRating(g, color, det) {
  const { acc, n } = rateAcc(det, new Set([color])); if (n < 8) return null;   // moves made when already lost are skipped
  if (acc == null) return null;
  const fromAcc = accRating(shortAcc(acc, n)); if (fromAcc == null) return null;
  if (!(g.mode === 'bot' && botAt(g) && color !== g.user)) {
    const opp = g.mode === 'bot' && botAt(g) ? botRating(botAt(g)) : g.mode === 'import' ? (color === g.user ? g.oppRating : g.myRating) : g.watch ? (color === 'w' ? g.br : g.wr) : null;
    const s = g.result === '1-0' ? (color === 'w' ? 1 : 0) : g.result === '0-1' ? (color === 'b' ? 1 : 0) : g.result === '1/2-1/2' ? .5 : null;
    return mixRating(fromAcc, opp, s);
  }
  // A bot's own game rating stays close to its known strength.
  if (g.mode === 'bot' && botAt(g) && color !== g.user) { const br = botRating(botAt(g)), wa = .1; return Math.round(clamp(br * (1 - wa) + fromAcc * wa, 100, 3000) / 50) * 50; }
  const s0 = g.result === '1-0' ? (color === 'w' ? 1 : 0) : g.result === '0-1' ? (color === 'b' ? 1 : 0) : g.result === '1/2-1/2' ? .5 : null;
  // When the player's real rating is known (imported or looked-up games), that's the best guess: one game moves it
  // only a little (a win adds a bit, a loss takes a bit), and accuracy nudges it.
  const own = g.mode === 'import' ? (color === g.user ? g.myRating : g.oppRating) : g.watch ? (color === 'w' ? g.wr : g.br) : null;
  if (own) { const p = own + (s0 == null ? 0 : 50 * (2 * s0 - 1)), sdA0 = ACC_SD * Math.sqrt(40 / Math.max(n || 0, 10)), w0 = 1 / (sdA0 * sdA0), wp0 = 1 / (150 * 150);
    return Math.round(clamp((fromAcc * w0 + p * wp0) / (w0 + wp0), 100, 3000) / 50) * 50; }
  let opp = null;
  if (g.mode === 'bot' && botAt(g)) opp = botRating(botAt(g));
  else if (g.mode === 'import') opp = color === g.user ? g.oppRating : g.myRating;
  const s = g.result === '1-0' ? (color === 'w' ? 1 : 0) : g.result === '0-1' ? (color === 'b' ? 1 : 0) : g.result === '1/2-1/2' ? .5 : null;
  const prior = opp ? opp + (s == null ? 0 : 150 * (2 * s - 1)) : 1200, sdP = opp ? 250 : 600;
  const sdA = ACC_SD * Math.sqrt(40 / Math.max(n || 0, 10));
  const w = 1 / (sdA * sdA), wp = 1 / (sdP * sdP);
  return Math.round(clamp((fromAcc * w + prior * wp) / (w + wp), 100, 3000) / 50) * 50;
}
function glicko(r, rd, oR, oRD, s, w = 1) {
  const g = gOf(oRD), E = 1 / (1 + 10 ** (-g * (r - oR) / 400)), inv = w * GQ * GQ * g * g * E * (1 - E), den = 1 / (rd * rd) + inv;
  return [r + (GQ / den) * g * (s - E) * w, Math.max(Math.sqrt(1 / den), 45)];
}
const eloCal = () => store.get('eloCal', null);   // { site, name, tc, r, rd, date, games, acc }
// You can leave your Chess.com rating out of Projected Elo (Progress card). Then neither the rating nor the accuracy
// correction learned from your Chess.com games counts; imported games still count by accuracy, like any game.
const ccOn = () => store.get('ccMix', true) !== false;
function projectElo(list, withInfo) {
  const a = ccOn() && eloCal()?.r ? eloCal() : null;
  const games = list.filter(g => g.mode === 'bot' && botAt(g) && g.result && g.rated !== false).slice().reverse();   // oldest first
  // Owner's rule: Projected Elo = the average of (1) your Chess.com rating and (2) the Kairos estimate, rounded to 1.
  // The Kairos estimate uses only games played in Kairos (bot results and accuracy), starting from scratch.
  let r = ELO_START, rd = RD_NEW, t = null, n = 0;
  for (const g of games) {
    const s = { win: 1, loss: 0, draw: .5 }[outcome(g)]; if (s == null) continue;
    if (t && g.date > t) rd = Math.min(RD_NEW, Math.sqrt(rd * rd + RD_DAY * RD_DAY * (g.date - t) / 864e5));
    t = Math.max(t || 0, g.date || 0);
    [r, rd] = glicko(r, rd, botRating(botAt(g)), BOT_RD, s, g.hints || g.undos ? .5 : 1); n++;
  }
  // How well you played: checked Kairos games (bots and online) each give a rating from accuracy (learned from real
  // Chess.com players, see ratingFromAcc). Averaged, then mixed with the results above by how reliable each one is.
  // (Imported games are skipped when you have a Chess.com rating: that rating is the other half of the average.)
  const accs = list.filter(g => g.mode !== 'local' && g.rated !== false && (g.sum?.rn ?? g.sum?.n) >= 10 && (g.sum.racc ?? g.sum.acc) != null && !(a && g.mode === 'import')).slice(0, 15).map(g => g.sum.racc ?? g.sum.acc);
  if (accs.length) {
    const m = accRating(accs.reduce((s, x) => s + x, 0) / accs.length), v = ACC_SD ** 2 / accs.length + ACC_SYS ** 2;
    if (!n) { r = m; rd = Math.sqrt(v); }
    else { const w1 = 1 / (rd * rd), w2 = 1 / v; r = (r * w1 + m * w2) / (w1 + w2); rd = Math.sqrt(1 / (w1 + w2)); }
    n = Math.max(n, accs.length);
  }
  const k = n ? clamp(r, 100, 3300) : null;
  if (!a && k == null) return withInfo ? { elo: null, n: 0, rd: RD_NEW } : null;
  const elo = Math.round(a && k != null ? (a.r + k) / 2 : a ? a.r : k);
  return withInfo ? { elo, n: a ? Math.max(n, ELO_STEADY) : n, rd: Math.round(rd), anchored: !!a, kairos: k == null ? null : Math.round(k), cc: a ? a.r : null } : elo;
}
// Game rating from accuracy, corrected by what we learned from your Chess.com games (your real rating vs. your accuracy).
const accRating = acc => { const v = ratingFromAcc(acc); return v == null ? null : Math.round(clamp(v + (ccOn() ? eloCal()?.acc || 0 : 0), 100, 3000) / 50) * 50; };
// Your real Chess.com rating, read from your public stats. Rapid first (closest to untimed bot games), else the one
// you've played most. Also learns how your accuracy here compares to your real rating, from your imported games.
async function chesscomRating(name, quiet = true) {
  const r = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(name.toLowerCase())}/stats`); if (!r.ok) return null;
  const j = await r.json(), N = { chess_rapid: 'Rapid', chess_blitz: 'Blitz', chess_bullet: 'Bullet', chess_daily: 'Daily' };
  const opts = Object.keys(N).map(k => { const v = j[k], rec = v?.record || {}; return { k, v, n: (rec.win || 0) + (rec.loss || 0) + (rec.draw || 0) }; }).filter(o => o.v?.last?.rating);
  const best = opts.find(o => o.k === 'chess_rapid' && o.n >= 10) || opts.sort((x, y) => y.n - x.n)[0];
  if (!best) return null;
  const cal = { site: 'chesscom', name, tc: N[best.k], r: best.v.last.rating, rd: best.v.last.rd || 80, date: (best.v.last.date || 0) * 1000 || Date.now(), games: best.n, at: Date.now(), acc: learnAcc() };
  const old = eloCal(); store.set('eloCal', cal);
  if (!quiet && ccOn() && (!old || old.r !== cal.r)) toast(`Projected Elo now averages your Chess.com ${cal.tc.toLowerCase()} rating (${cal.r}) with your Kairos games.`);
  return cal;
}
function learnAcc() {
  const d = store.get('games', []).filter(g => g.src === 'chesscom' && g.myRating && (g.sum?.rn ?? g.sum?.n) >= 10 && (g.sum.racc ?? g.sum.acc) != null).map(g => g.myRating - ratingFromAcc(g.sum.racc ?? g.sum.acc)).sort((a, b) => a - b);
  if (d.length < 3) return 0;
  const med = d[d.length >> 1];
  return Math.round(clamp(med * d.length / (d.length + 3), -800, 800));
}
function refreshCal() { const c = eloCal(); if (c && c.acc !== learnAcc()) store.set('eloCal', { ...c, acc: learnAcc() }); }
function eloTrend(games) {
  const chron = [...games].reverse(), pts = [];
  // Each point uses the same last 15 games as the Projected Elo number, so the line ends exactly on it (it used 10, so
  // the chart could end at 755 while the number said 665).
  chron.forEach((g, i) => { if (i < 2) return; const e = projectElo(chron.slice(Math.max(0, i - 14), i + 1).reverse()); if (e != null) pts.push({ v: e, date: g.date }); });
  return pts;
}
const nearBot = elo => elo == null ? S.bot : BOTS.reduce((b, x, i) => x.elo && Math.abs(x.elo - elo) < Math.abs((BOTS[b].elo || 9999) - elo) ? i : b, S.bot);
function practiceFen(fen, label, user) {
  const est = projectElo(ownGames(store.get('games', [])).slice(0, 10)), bot = nearBot(est);
  startGame({ mode: "bot", bot, user: user || fen.split(" ")[1], fen, help: true });
  if (label) toast(`${label} vs ${BOTS[bot].name}`);
}
// ---------- Comeback and Hold the lead: play out a position where one side is down material ----------
// A real opening position with a few pieces taken off one side. Comeback: you're behind, and a draw or a win passes.
// Hold the lead: you're ahead, and only a win passes. The engine checks the position is lopsided but still playable.
const CB_CUT = [['n'], ['b'], ['n', 'p'], ['b', 'p'], ['r'], ['n', 'p', 'p'], ['r', 'p']];
const CB_TIPS = {
  comeback: [['Avoid trades', 'Trading helps the side that is ahead. Keep your pieces on the board.'],
    ['Make threats', 'Checks, captures and attacks make them react instead of making progress.'],
    ['Keep it messy', 'Complicated positions give more chances for a mistake. Don\'t settle for a quiet game.'],
    ['Look for a draw', 'Perpetual check, stalemate tricks or a solid wall of pawns can save a lost game.']],
  hold: [['Trade pieces', 'Every even trade makes your extra material count more. Trade pieces, not pawns.'],
    ['Safety first', 'Before each move, check their checks, captures and threats. One slip gives it back.'],
    ['Don\'t get greedy', 'You don\'t need more material. Pick the safe move over the risky grab.'],
    ['Then push', 'Once your pieces are safe, make a passed pawn or attack a weak spot.']],
};
const CB_END = {
  comeback: { win: ['Comeback!', 'You turned a lost position into a win. The review shows the moment it turned.'],
    draw: ['Saved!', 'A draw from that far behind is a real skill. The review shows where you could have pushed for more.'],
    loss: ['Not this time', 'Positions this far behind are hard. Try again: avoid trades and keep making threats.'] },
  hold: { win: ['Lead held!', 'You kept the lead and won. That\'s how you turn extra material into a win.'],
    draw: ['They got a draw', 'They came back to a draw. The review shows where the lead slipped.'],
    loss: ['They came back', 'They came all the way back. The review shows where it turned. Trade pieces and check their threats every move.'] },
};
function cbBase(user) {
  const o = OPENINGS[Math.floor(Math.random() * OPENINGS.length)], c = new Chess();
  let n = Math.min(o.moves.length, 8 + Math.floor(Math.random() * 6)); if ((n % 2 === 0) !== (user === 'w')) n--;
  for (const m of o.moves.slice(0, n)) c.move(m);
  return c;
}
function cbCut(c, side) {
  const set = CB_CUT[Math.floor(Math.random() * CB_CUT.length)], pcs = c.board().flat().filter(p => p && p.color === side), take = [];
  for (const t of set) { const opts = pcs.filter(p => p.type === t && !take.includes(p.square)); if (!opts.length) return null; take.push(opts[Math.floor(Math.random() * opts.length)].square); }
  const d = new Chess(c.fen()); for (const sq of take) d.remove(sq);
  const f = d.fen().split(' '), was = c.fen().split(' ')[2], at = (sq, t, col) => { const x = d.get(sq); return !!x && x.type === t && x.color === col; };
  f[2] = [['K', 'e1', 'h1', 'w'], ['Q', 'e1', 'a1', 'w'], ['k', 'e8', 'h8', 'b'], ['q', 'e8', 'a8', 'b']].filter(([r, k, rk, col]) => was.includes(r) && at(k, 'k', col) && at(rk, 'r', col)).map(x => x[0]).join('') || '-';
  f[3] = '-';
  try {
    const e = new Chess(f.join(' ')), g = f.slice(); g[1] = g[1] === 'w' ? 'b' : 'w';
    if (e.isGameOver() || e.inCheck() || new Chess(g.join(' ')).inCheck()) return null;
    return e.fen();
  } catch { return null; }
}
let cbBusy = false;
async function startCb(kind) {
  if (cbBusy) return; cbBusy = true;
  const v0 = view, user = S.color === 'w' || S.color === 'b' ? S.color : Math.random() < .5 ? 'w' : 'b', s = user === 'w' ? 1 : -1;
  const tt = setTimeout(() => toast(kind === 'comeback' ? 'Setting up a comeback…' : 'Setting up a lead to hold…'), 400);
  let best = null;
  try {
    for (let i = 0; i < 8; i++) {
      const fen = cbCut(cbBase(user), kind === 'comeback' ? user : user === 'w' ? 'b' : 'w'); if (!fen) continue;
      const ev = await evaluate(fen, 'depth 10 movetime 300').catch(() => null); if (!ev) continue;
      // How far the side with more material is ahead, in centipawns. Aim for 2 to 7 pawns: clearly ahead, not over.
      const v = (ev.mate != null ? (ev.mate * s > 0 ? 3000 : -3000) : ev.cp * s) * (kind === 'comeback' ? -1 : 1);
      const off = v < 200 ? 200 - v : v > 700 ? v - 700 : 0;
      if (!best || off < best.off) best = { fen, off };
      if (!off) break;
    }
  } finally { cbBusy = false; clearTimeout(tt); $('.toast')?.remove(); }
  if (view !== v0) return;
  if (!best) return toast("The chess engine didn't load. Check your connection and try again.");
  const m = material(best.fen), est = projectElo(ownGames(store.get('games', [])).slice(0, 10));
  startGame({ mode: 'bot', bot: nearBot(est), user, fen: best.fen, help: true, rated: false, cb: { kind, d: Math.abs(m.w - m.b) } });
  if (G) G.tipped.ahead = G.tipped.behind = 1;   // the goal card already says it
}
function cbCard() {
  const k = G.cb.kind, back = k === 'comeback';
  return `<details class="goalcard"><summary><b>${back ? `Comeback: down ${G.cb.d} points` : `Hold the lead: up ${G.cb.d} points`}</b><span class="sub">${back ? 'Win or draw to pass' : 'Win to pass'}</span></summary><ol class="steps">${CB_TIPS[k].map(([t, x]) => `<li><b>${t}</b><span>${esc(x)}</span></li>`).join('')}</ol></details>`;
}
function cbRecord(kind, o) {
  const st = store.get('cbStats', {}), r = st[kind] ||= { n: 0, pass: 0 };
  r.n++; if (o === 'win' || (kind === 'comeback' && o === 'draw')) r.pass++;
  store.set('cbStats', st);
}
const cbSub = (k, desc) => { const r = store.get('cbStats', {})[k]; return r?.n ? `${desc} Passed ${r.pass} of ${r.n}.` : desc; };
function practiceOpening() {
  const games = store.get('games', []).filter(g => g.mode === 'bot').slice(0, 10);
  const side = games.filter(g => g.user === 'b').length > games.length / 2 ? 'b' : 'w', done = store.get('openingsDone', {});
  const pool = OPENINGS.filter(o => o.side === side), o = pool.find(x => !done[x.id]) || pool[Math.floor(Math.random() * pool.length)];
  const c = new Chess(); for (const m of o.moves) c.move(m);
  practiceFen(c.fen(), `Practice the ${o.name}`, o.side);
}
const ENDPOS = ['8/8/4k3/8/8/4K3/4P3/8 w - - 0 1', '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', '8/5pk1/8/3K4/8/8/5P2/8 w - - 0 1', '8/8/3k4/8/3P4/8/8/4K3 b - - 0 1', '8/p4kpp/8/8/8/8/PP3KPP/8 w - - 0 1'];
const LABEL_PH = { opening: 'Opening', middlegame: 'Middlegame', endgame: 'Endgame' };
const AREAS = {
  opening: { title: 'Openings', why: 'You lose the most ground in the first moves of the game.', tip: 'Learn one opening as White and one as Black, then play them until the first moves feel automatic.',
    acts: [['Play an opening position', () => practiceOpening()], ['Learn openings', () => showOpenings()]] },
  middlegame: { title: 'Middlegame decisions', why: 'Your accuracy drops once the pieces are out.', tip: 'Before each move, check every check, capture and threat for both sides.',
    acts: [['Play a middlegame position', () => practiceFen(SITUATIONS.find(s => s.id === 'quiet').fen, 'Middlegame practice')], ['Lesson: Before every move', () => showSituation('cct')]] },
  endgame: { title: 'Endgames', why: 'Games slip away when only a few pieces are left.', tip: 'Bring your king to the middle and push passed pawns.',
    acts: [['Play an endgame position', () => practiceFen(ENDPOS[Math.floor(Math.random() * ENDPOS.length)], 'Endgame practice')], ['Endgame tips', () => showSituation('endgame')]] },
  hang: { title: 'Leaving pieces unprotected', why: 'Pieces get taken for free.', tip: 'Before every move ask: what can my opponent take after this?',
    acts: [['Replay your own mistakes', () => startDrill('mine')], ['Counting points drill', () => startDrill('count')]] },
  missedWin: { title: 'Spotting free pieces', why: 'You miss chances to win material.', tip: 'Every turn, look at every capture you can make.',
    acts: [['Free pieces drill', () => startDrill('free')], ['Replay your own mistakes', () => startDrill('mine')]] },
  missedMate: { title: 'Finishing with checkmate', why: 'You had checkmate and did not see it.', tip: 'Look at every check before anything else.',
    acts: [['Mate in one drill', () => startDrill('mate')], ['Count the checks drill', () => startDrill('checks')]] },
  missedFork: { title: 'Forks and double attacks', why: 'You miss moves that attack two pieces at once.', tip: 'Knights and queens are great at forks. Look for squares that hit two targets.',
    acts: [['Replay your own mistakes', () => startDrill('mine')], ['Free pieces drill', () => startDrill('free')]] },
  lowTime: { title: 'Time trouble', why: 'Your moves get much worse when your clock runs low.', tip: 'Play the opening moves you know quickly, and save your thinking time for the hard moments.',
    acts: [['Puzzle Sprint', () => startSprint()], ['Play a bot', () => showBots()]] },
  rush: { title: 'Moving too fast', why: 'Many of your mistakes come from moving almost instantly.', tip: 'Before each move, take three seconds: what does my opponent threaten, and what can they take after my move?',
    acts: [['Lesson: Before every move', () => showSituation('cct')], ['Replay your own mistakes', () => startDrill('mine')]] },
  allowedMate: { title: 'King safety', why: 'Your king gets trapped and mated.', tip: 'Castle early and keep a few pawns in front of your king.',
    acts: [['Play a king-safety position', () => practiceFen(SITUATIONS.find(s => s.id === 'king').fen, 'King safety practice')], ['King safety tips', () => showSituation('king')]] },
};
// Home's focus card: the Improve tab's top area, once at least 3 of your recent games have been checked.
const homeFocus = games => { const own = ownGames(games).slice(0, 12); return own.filter(g => g.sum).length >= 3 ? weakAreas(own)[0] || null : null; };
document.addEventListener('click', e => { if (!e.target.closest?.('#toFocus')) return; const w = homeFocus(store.get('games', [])); if (w) (w.A || AREAS[w.k]).acts[0][1](); });
function weakAreas(list) {
  const ss = list.map(g => g.sum).filter(Boolean); if (!ss.length) return [];
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null, overall = avg(ss.map(s => s.acc)), out = [];
  for (const p of ['opening', 'middlegame', 'endgame']) {
    const v = ss.map(s => s.ph?.[p]).filter(x => x != null);
    if (v.length >= 2) { const a = avg(v); out.push({ k: p, score: (overall - a) + (a < 70 ? (70 - a) / 2 : 0), stat: `${LABEL_PH[p]} accuracy ${Math.round(a)}% (overall ${Math.round(overall)}%)` }); }
  }
  for (const k of ['hang', 'missedWin', 'missedMate', 'missedFork', 'allowedMate']) {
    const n = ss.reduce((x, s) => x + Math.min(2, s.kinds?.[k] || 0), 0), games = ss.filter(s => s.kinds?.[k]).length; if (!n) continue;
    out.push({ k, score: n / ss.length * 12 * (k === 'missedMate' || k === 'allowedMate' ? 1.5 : 1), stat: `In ${games} of your last ${ss.length} checked game${ss.length > 1 ? 's' : ''}` });
  }
  const t = ss.reduce((x, s) => { for (const k in s.tm || {}) x[k] += s.tm[k]; return x; }, { low: 0, lowBad: 0, bad: 0, fast: 0 });
  const moves = ss.reduce((x, s) => x + s.n, 0);
  if (t.lowBad >= 2 && t.lowBad / t.low > 1.5 * (t.bad - t.lowBad) / Math.max(1, moves - t.low))
    out.push({ k: 'lowTime', score: 4 + t.lowBad, stat: `${t.lowBad} of your ${t.bad} mistakes came with less than a tenth of your clock left` });
  if (t.fast >= 3 && t.fast / t.bad >= .35) out.push({ k: 'rush', score: 3 + t.fast / t.bad * 10, stat: `${t.fast} of your ${t.bad} mistakes came after less than 3 seconds of thought` });
  // An opening that keeps going wrong: 3+ of your recent games in it and a score of 35% or less.
  const byOp = {};
  for (const g of list) {
    if (!g.sans || g.sans.length < 6 || g.start) continue;
    const m = matchOpening(g.sans, '', g.user); if (!m) continue;
    const o = byOp[m.o.id] ||= { o: m.o, n: 0, pts: 0 }; o.n++; o.pts += { win: 1, draw: .5 }[outcome(g)] || 0;
  }
  const worst = Object.values(byOp).filter(x => x.n >= 3 && x.pts / x.n <= .35).sort((a, b) => a.pts / a.n - b.pts / b.n)[0];
  if (worst) {
    const o = worst.o, play = () => { const c = new Chess(); for (const m of o.moves) c.move(m); practiceFen(c.fen(), `Practice the ${o.name}`, o.side); };
    out.push({ k: 'op', score: 6 + 2 * worst.n, stat: `You scored ${worst.pts} out of ${worst.n} in the ${o.name}`,
      A: { title: `The ${o.name}`, why: 'This opening keeps going wrong for you.', tip: 'Learn its first moves and the plan behind them, then play it from the start.', acts: [[`Learn the ${o.name}`, () => showLesson(o.id)], ['Play it', play]] } });
  }
  return out.filter(a => a.score > 2).sort((a, b) => b.score - a.score).slice(0, 3);
}
// Rating graph used everywhere (Projected Elo, Rival): a smooth curve (monotone, so it never overshoots the real
// numbers) with a soft shade under it. Hover, or touch and drag, to read the rating at any point.
// pts: [{ v, date?, label? }] oldest first.
function smoothPath(xy) {
  const n = xy.length; if (n < 3) return 'M' + xy.map(p => p.join(',')).join('L');
  const d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((xy[i + 1][1] - xy[i][1]) / (xy[i + 1][0] - xy[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);   // harmonic mean: no overshoot
  let s = `M${xy[0][0].toFixed(2)},${xy[0][1].toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = xy[i], [x1, y1] = xy[i + 1], h = (x1 - x0) / 3;
    s += `C${(x0 + h).toFixed(2)},${(y0 + m[i] * h).toFixed(2)} ${(x1 - h).toFixed(2)},${(y1 - m[i + 1] * h).toFixed(2)} ${x1.toFixed(2)},${y1.toFixed(2)}`;
  }
  return s;
}
function lineChart(pts, o = {}) {
  if (pts.length < 2) return o.empty ?? '<p class="sub" style="margin-top:12px">Play a few more games to see a graph.</p>';
  const vs = pts.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = Math.max(o.pad ?? 50, (hi - lo) * .15), a = lo - pad, b = hi + pad, n = pts.length - 1;
  const xy = pts.map((p, i) => [i / n * 100, 100 - (p.v - a) / (b - a) * 100]), line = smoothPath(xy);
  const day = d => d ? new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
  const data = esc(JSON.stringify(pts.map((p, i) => [Math.round(p.v), +xy[i][1].toFixed(2), p.label || day(p.date)])));
  return `<div class="chart echart${o.cls ? ' ' + o.cls : ''}" data-pts="${data}" tabindex="0" aria-label="${esc(o.aria || `Rating graph from ${Math.round(vs[0])} to ${Math.round(vs[n])}. Hover or drag to read it.`)}">
    <span class="ya yt">${Math.round(b / 25) * 25}</span><span class="ya yb">${Math.round(a / 25) * 25}</span>
    <div class="cbox"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${line}L100,100L0,100Z" class="shade"/><path d="${line}" class="ln" vector-effect="non-scaling-stroke"/></svg>
    <i class="cx"></i><i class="cdot"></i><span class="ctip"></span></div></div>`;
}
// One listener for every rating graph on the page.
(() => {
  const show = (c, e) => {
    const box = c.querySelector('.cbox'), r = box.getBoundingClientRect(), pts = JSON.parse(c.dataset.pts), n = pts.length - 1;
    const i = clamp(Math.round((e.clientX - r.left) / r.width * n), 0, n), [v, y, lab] = pts[i], x = i / n * 100;
    c.classList.add('on');
    box.querySelector('.cx').style.left = box.querySelector('.cdot').style.left = x + '%';
    box.querySelector('.cdot').style.top = y + '%';
    const t = box.querySelector('.ctip'); t.innerHTML = `<b>${v}</b>${lab ? ` <small>${esc(lab)}</small>` : ''}`;
    t.style.left = clamp(x, 12, 88) + '%'; t.style.top = (y < 30 ? y + 8 : y - 8) + '%'; t.classList.toggle('below', y < 30);
  };
  const hide = c => c.classList.remove('on');
  document.addEventListener('pointermove', e => { const c = e.target.closest?.('.echart'); document.querySelectorAll('.echart.on').forEach(x => x !== c && hide(x)); if (c) show(c, e); }, { passive: true });
  document.addEventListener('pointerdown', e => { const c = e.target.closest?.('.echart'); if (c) show(c, e); }, { passive: true });
  document.addEventListener('pointerleave', e => { if (e.target.classList?.contains('echart')) hide(e.target); }, true);
})();
function barChart(games) {
  const gs = games.filter(g => g.sum).slice(0, 20).reverse();
  if (!gs.length) return '<p class="sub">Checked games show up here.</p>';
  return `<div class="bars">${gs.map(g => `<button class="bar ${outcome(g)}" data-game="${g.id}" title="${Math.round(g.sum.acc)}% accuracy"><i style="height:${Math.max(4, g.sum.acc)}%"></i></button>`).join('')}</div>
    <div class="legend"><span><i class="win"></i>Win</span><span><i class="draw"></i>Draw</span><span><i class="loss"></i>Loss</span><span class="sub">Tap a bar to open that game</span></div>`;
}
// ---------- Daily streak and badges ----------
// A day counts when you finish a game, solve a puzzle, or finish an endgame or opening lesson. Badges are worked out
// from what's already saved, so older games count too. Stored on this device only.
const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function allDays() {
  let d = store.get('days', null);
  if (!d) { d = [...new Set(store.get('games', []).filter(g => g.mode !== 'import' && g.date).map(g => dayKey(g.date)))]; store.set('days', d); }
  return d;
}
function streakInfo() {
  const d = new Set(allDays()), t = new Date(); t.setHours(12, 0, 0, 0);
  const today = d.has(dayKey(t)); if (!today) t.setDate(t.getDate() - 1);
  let n = 0; while (d.has(dayKey(t))) { n++; t.setDate(t.getDate() - 1); }
  const best = Math.max(store.get('bestStreak', 0), n); if (best > store.get('bestStreak', 0)) store.set('bestStreak', best);
  return { n, today, best };
}
function markDay(delay = 0) {
  const d = allDays(), k = dayKey(), fresh = !d.includes(k);
  if (fresh) { d.unshift(k); store.set('days', d.slice(0, 500)); }
  const s = streakInfo();
  setTimeout(() => { if (fresh && s.n > 1) toast(`${s.n}-day streak. Keep it going!`); checkBadges(fresh && s.n > 1 ? 1800 : 0); }, delay);
}
function feat(k) { const f = store.get('feats', {}); if (!f[k]) { f[k] = Date.now(); store.set('feats', f); setTimeout(() => checkBadges(), 1200); } }
const BADGES = [
  ['win1', 'First win', 'Beat a bot', c => c.wins.length >= 1],
  ['mate', 'Checkmate!', 'Win a game by checkmate', c => c.mates >= 1],
  ['mate10', 'Mate maker', 'Win 10 games by checkmate', c => c.mates >= 10],
  ['clean', 'No help needed', 'Beat a bot with no hints or take-backs', c => c.wins.some(g => !g.hints && !g.undos)],
  ['clock', 'Beat the clock', 'Win a game with a clock', c => c.all.some(g => outcome(g) === 'win' && g.tc && g.mode !== 'local')],
  ['b1200', 'Rising star', 'Beat a bot rated 1200 or more', c => c.wins.some(g => (botAt(g)?.elo || 0) >= 1200)],
  ['b2000', 'Giant slayer', 'Beat a bot rated 2000 or more', c => c.wins.some(g => (botAt(g)?.elo || 0) >= 2000)],
  ['ball', 'Olympian', 'Beat every bot from Io to Apollo', c => BOTS.every((b, i) => b.lvl >= 4 || c.wins.some(g => g.bot === i))],
  ['boss', 'Boss slayer', 'Beat one of the boss bots', c => c.wins.some(g => (botAt(g)?.lvl || 0) >= 5)],
  ['friend', 'Friendly match', 'Finish a game against a friend', c => c.all.some(g => g.mode === 'online')],
  ['brill', 'Brilliant!', 'Find a brilliant move', c => !!c.feats.brilliant],
  ['g10', 'Getting started', 'Play 10 games', c => c.own >= 10],
  ['g50', 'Regular', 'Play 50 games', c => c.own >= 50],
  ['g100', 'Centurion', 'Play 100 games', c => c.own >= 100],
  ['pz10', 'Puzzle solver', 'Solve 10 puzzles', c => c.puz.solved >= 10],
  ['pz100', 'Puzzle master', 'Solve 100 puzzles', c => c.puz.solved >= 100],
  ['pzrun', 'On a roll', 'Solve 5 puzzles in a row', c => c.puz.best >= 5],
  ['eg3', 'Endgame student', 'Finish 3 endgame lessons', c => Object.keys(c.eg).length >= 3],
  ['op5', 'Opening explorer', 'Learn 5 openings', c => Object.keys(c.op).length >= 5],
  ['s3', 'Three days', 'Practice 3 days in a row', c => c.best >= 3],
  ['s7', 'One week', 'Practice 7 days in a row', c => c.best >= 7],
  ['s30', 'One month', 'Practice 30 days in a row', c => c.best >= 30],
];
function badgeCtx() {
  const all = store.get('games', []), wins = all.filter(g => g.mode === 'bot' && outcome(g) === 'win');
  return { all, wins, own: all.filter(g => g.mode !== 'import').length, mates: all.filter(g => g.mode !== 'local' && g.mode !== 'import' && outcome(g) === 'win' && g.reason === 'Checkmate').length,
    puz: store.get('puz', null) || { solved: 0, best: 0 }, eg: store.get('endDone', {}), op: store.get('openingsDone', {}), feats: store.get('feats', {}), best: streakInfo().best };
}
function checkBadges(delay = 0) {
  const c = badgeCtx(), first = store.get('badgesGot', null) == null, got = store.get('badgesGot', null) || {}, now = [];
  for (const [id, t, , test] of BADGES) { let ok = false; try { ok = test(c); } catch {} if (ok && !got[id]) { got[id] = Date.now(); now.push(t); } }
  store.set('badgesGot', got);
  if (!first && now.length) setTimeout(() => toast(now.length > 1 ? `${now.length} new badges! See them in Progress.` : `New badge: ${now[0]}`), delay);
}
const badgeHtml = () => {
  const got = store.get('badgesGot', {}), n = BADGES.filter(b => got[b[0]]).length;
  const list = [...BADGES.filter(b => got[b[0]]), ...BADGES.filter(b => !got[b[0]])];   // earned ones first; the rest behind "Show all"
  return `<div class="h">Badges <span class="sub">${n} of ${BADGES.length}</span></div><div class="badges short" id="bdgs">${list.map(([id, t, d]) => `<div class="bdg${got[id] ? ' got' : ''}" title="${esc(d)}"><span class="bm">${I('medal')}</span><b>${esc(t)}</b><small>${esc(d)}</small></div>`).join('')}</div><button class="lnk bdgmore" onclick="this.previousElementSibling.classList.remove('short');this.remove()">Show all ${BADGES.length} badges</button>
    <button class="card hsum lncard" data-golines><span class="bm">${I('book')}</span><span class="grow"><b>Line collection</b><small>Lines bots have said to you: ${linesTag()} found${newLines() ? `<span class="lnnew">${newLines()} new</span>` : ''}</small></span>${I('next')}</button>`;
};
const streakCard = s => `<div class="card strk"><span class="sfl${s.today ? ' on' : ''}">${I('flame')}</span><span class="grow"><b>${s.n ? `${s.n}-day streak` : 'No streak yet'}</b><small>${s.today ? 'Done for today. Come back tomorrow to keep it going.' : s.n ? 'Play a game or solve a puzzle today to keep it going.' : 'Play a game or solve a puzzle each day to build one.'}</small></span><span class="sbest"><b>${s.best}</b><small>Best</small></span></div>`;
let ptab = 'overview';   // which Progress tab is open
const addStreak = (el = app.querySelector('.screen')) => el?.insertAdjacentHTML('beforeend', `<div class="h" id="streakH">Streak</div>${streakCard(streakInfo())}${badgeHtml()}`);
// Your results by opening (as White and as Black), from every game you've played or imported. Tap a row for the
// latest game with that opening.
function drawOpenings(games) {
  const box = $('#pgOpen'); if (!box) return;
  const by = {}, side = { w: [0, 0, 0], b: [0, 0, 0] }, K = { win: 0, draw: 1, loss: 2 };
  for (const g of games) {
    if (g.start || !g.sans?.length || !g.result) continue;
    const o = outcome(g); if (!(o in K)) continue;
    side[g.user][K[o]]++;
    const e = ecoName(g.sans); if (!e) continue;
    const fam = e.name.split(':')[0].trim(), key = g.user + '|' + fam;
    const r = by[key] ||= { fam, user: g.user, wdl: [0, 0, 0], acc: [], last: null };
    r.wdl[K[o]]++; if (g.sum?.acc != null) r.acc.push(g.sum.acc); if (!r.last || (g.date || 0) > (r.last.date || 0)) r.last = g;
  }
  const rows = Object.values(by).sort((a, b) => (b.wdl[0] + b.wdl[1] + b.wdl[2]) - (a.wdl[0] + a.wdl[1] + a.wdl[2])).slice(0, 8);
  const pct = w => { const n = w[0] + w[1] + w[2]; return n ? Math.round((w[0] + w[1] / 2) / n * 100) : null; };
  const bar = w => { const n = w[0] + w[1] + w[2] || 1; return `<div class="wdl"><i class="w" style="width:${w[0] / n * 100}%"></i><i class="d" style="width:${w[1] / n * 100}%"></i><i class="l" style="width:${w[2] / n * 100}%"></i></div>`; };
  const sideRow = c => { const w = side[c], n = w[0] + w[1] + w[2]; return `<div><span class="opl">As ${c === 'w' ? 'White' : 'Black'}</span><b>${n ? pct(w) + '%' : '–'}</b><small>${n ? `${w[0]} won · ${w[1]} drawn · ${w[2]} lost` : 'No games yet'}</small></div>`; };
  if (!rows.length) { box.innerHTML = `<div class="card"><p class="sub">Play a few games and your openings show up here, with how you score in each.</p></div>`; return; }
  box.innerHTML = `<div class="card opsum">${sideRow('w')}${sideRow('b')}</div>
    <div class="card oprows"><div class="oprow2 oph"><span class="grow">Opening</span><span class="opn">Games</span><span class="ops">Score</span></div>
    ${rows.map(r => { const n = r.wdl[0] + r.wdl[1] + r.wdl[2], a = r.acc.length ? Math.round(r.acc.reduce((x, y) => x + y, 0) / r.acc.length) : null;
      return `<button class="oprow2" data-oplast="${r.last.id}"><span class="grow"><b>${esc(r.fam)}</b><small>As ${r.user === 'w' ? 'White' : 'Black'}${a != null ? ` · ${a}% accuracy` : ''}</small>${bar(r.wdl)}</span><span class="opn">${n}</span><span class="ops">${pct(r.wdl)}%</span>${I('next')}</button>`; }).join('')}
    <p class="tiny">Score counts a win as 1 and a draw as half. Tap an opening to review your latest game with it.</p></div>`;
  box.querySelectorAll('[data-oplast]').forEach(b => b.onclick = () => openReview(+b.dataset.oplast));
}
// Last 7 days compared with the 7 days before: games, wins, average accuracy and minutes played (your own games).
function weekCard(games) {
  const now = Date.now(), D = 864e5, own = ownGames(games).filter(g => g.result && g.result !== '*');
  const span = (a, b) => own.filter(g => (g.date || 0) > now - b * D && (g.date || 0) <= now - a * D);
  const st = l => { const acc = l.map(g => g.sum?.acc).filter(x => x != null); return { n: l.length, w: l.filter(g => outcome(g) === 'win').length, acc: acc.length ? Math.round(acc.reduce((x, y) => x + y, 0) / acc.length) : null, min: Math.round(l.reduce((t, g) => t + (g.mt || []).reduce((x, y) => x + y, 0), 0) / 60000) }; };
  const a = st(span(0, 7)), b = st(span(7, 14));
  if (!a.n && !b.n) return '';
  const d = (x, y, u = '') => !b.n || x == null || y == null || x === y ? '<em></em>' : `<em class="${x > y ? 'up' : ''}">${x > y ? '+' : ''}${x - y}${u} vs before</em>`;
  return `<div class="card wk"><div class="ch">Last 7 days</div><div class="stats s4"><div><b>${a.n}</b><span>Games</span>${d(a.n, b.n)}</div><div><b>${a.w}</b><span>Wins</span>${d(a.w, b.w)}</div><div><b>${a.acc != null ? a.acc + '%' : '–'}</b><span>Accuracy</span>${d(a.acc, b.acc, '%')}</div><div><b>${a.min < 1 && a.n ? '<1' : a.min}m</b><span>Played</span>${d(a.min, b.min, 'm')}</div></div></div>`;
}
function showProgress() {
  checkBadges();
  refreshCal();
  const games = store.get('games', []); ensureSummaries(games);
  if (!games.length) {
    screen('progress', `${pageHead('Progress')}<div class="card center narrow"><h2>No games yet</h2><p class="sub">Play a few games and your projected Elo, graphs and what to work on show up here.</p><div style="width:100%;margin-top:12px"><button class="btn primary big" id="pp">${I('play')} Play a bot</button></div></div>`, { wide: true });
    $('#pp').onclick = showBots; addStreak(); return;
  }
  const recent = ownGames(games).slice(0, 15), info = projectElo(recent, true), est = info.elo, prov = info.n < ELO_STEADY, trend = eloTrend(ownGames(games).slice(0, 40));
  const ccLink = eloCal()?.r && est != null ? ` <button class="linkbtn" id="ccMix">${ccOn() ? 'Leave Chess.com out' : 'Count my Chess.com rating'}</button>` : '';
  const prev = trend.length > 5 ? trend[trend.length - 6].v : null, delta = est != null && prev != null ? est - prev : null;
  const sums = games.map(g => g.sum).filter(Boolean), avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const accAvg = avg(sums.slice(0, 15).map(s => s.acc)), wins = games.filter(g => outcome(g) === 'win').length;
  const unchecked = games.filter(g => g.review?.v !== 3 && g.sans.length >= 2).slice(0, 30);
  const areas = weakAreas(recent);
  const ph = p => { const v = sums.slice(0, 15).map(s => s.ph?.[p]).filter(x => x != null); return v.length ? avg(v) : null; };
  const hid = k => ptab === k ? '' : ' hidden';
  screen('progress', `${pageHead('Progress', 'How you are doing and what to work on next.')}
    <div class="ltabs ptabs">${seg('ptab', [['overview', 'Overview'], ['improve', 'Improve'], ['openings', 'Openings']], ptab)}</div>
    <section data-pt="overview"${hid('overview')}><div class="pgrid">
      <div class="card elo"><div class="sub">Projected Elo${prov && est != null ? ' <span class="chip">Provisional</span>' : ''}</div><div class="elo-n">${est ?? '–'}${prov && est != null ? '<span class="q">?</span>' : ''}</div>
        <div class="sub">${est == null ? 'Play a few games to get a number.' : info.anchored ? (info.kairos == null ? `Your Chess.com ${esc(eloCal().tc.toLowerCase())} rating (${eloCal().r}) for now. Play Kairos bots and it becomes the average of that and your Kairos games.` : `The average of your Chess.com ${esc(eloCal().tc.toLowerCase())} rating (${eloCal().r}) and your Kairos games (${info.kairos}).`) + `${delta ? ` <b class="${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '+' : ''}${delta}</b> lately.` : ''}` : prov ? `Play ${ELO_STEADY - info.n} more game${ELO_STEADY - info.n > 1 ? 's' : ''} against bots for a steadier number. New players start near ${ELO_START}.${eloCal()?.r ? '' : ' <button class="linkbtn" id="eloCC">Import from Chess.com</button> to mix in your real rating.'}` : `Based on your last ${recent.length} game${recent.length > 1 ? 's' : ''}${delta ? ` · <b class="${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '+' : ''}${delta}</b> lately` : ''}`}${ccLink}</div>
        ${lineChart(trend)}</div>
      <div class="pside">
        <div class="stats s4"><div><b>${games.length}</b><span>Games</span></div><div><b>${Math.round(wins / games.length * 100)}%</b><span>Wins</span></div><div><b>${accAvg != null ? Math.round(accAvg) + '%' : '–'}</b><span>Accuracy</span></div><div><b>${sums.length ? Math.round(Math.max(...sums.map(s => s.acc))) + '%' : '–'}</b><span>Best</span></div></div>
        ${weekCard(games)}
        ${unchecked.length ? `<div class="card chk"><b>Checking ${unchecked.length} game${unchecked.length > 1 ? 's' : ''}</b><p class="sub" id="chkStat">${chkText()}</p></div>` : ''}
        <div class="card"><div class="ch">By part of the game</div>${['opening', 'middlegame', 'endgame'].map(p => { const v = ph(p); return `<div class="phrow"><span>${LABEL_PH[p]}</span><div class="phbar"><i style="width:${v ?? 0}%"></i></div><b>${v != null ? Math.round(v) + '%' : '–'}</b></div>`; }).join('')}</div>
      </div>
      <div class="card wide2"><div class="ch">Accuracy per game</div>${barChart(games)}</div>
    </div>
    </section><section data-pt="improve"${hid('improve')}>
    ${areas.length ? `<div class="areas">${areas.map(a => { const A = a.A || AREAS[a.k]; return `<div class="card area"><b>${A.title}</b><p class="sub">${a.stat}</p><p>${A.why} ${A.tip}</p><div class="cact">${A.acts.map(([l], i) => `<button class="btn sm ${i ? '' : 'primary'}" data-area="${a.k}" data-i="${i}">${i ? '' : I('play') + ' '}${l}</button>`).join('')}</div></div>`; }).join('')}</div>`
      : `<div class="card"><p class="sub">${sums.length ? 'Nothing stands out right now. Try a stronger bot to find your next weak spot.' : 'Check a few games and your weak spots show up here.'}</p></div>`}
    </section><section data-pt="openings"${hid('openings')}><div id="pgOpen"><div class="card"><p class="sub">Loading opening names…</p></div></div></section>`, { wide: true });
  addStreak($('[data-pt="overview"]'));
  bindSeg('ptab', v => { ptab = v; $$('[data-pt]').forEach(s => s.hidden = s.dataset.pt !== v); window.scrollTo(0, 0); });
  loadEco().then(() => { if (view === 'progress' && $('#pgOpen')) drawOpenings(games); });
  $$('[data-area]').forEach(b => b.onclick = () => { const a = areas.find(x => x.k === b.dataset.area); (a.A || AREAS[a.k]).acts[+b.dataset.i][1](); });
  $$('.bar[data-game]').forEach(b => b.onclick = () => openReview(+b.dataset.game));
  $('#eloCC')?.addEventListener('click', importSheet);
  $('#ccMix')?.addEventListener('click', () => { store.set('ccMix', !ccOn()); toast(ccOn() ? 'Projected Elo counts your Chess.com rating again.' : 'Projected Elo now comes from your Kairos games only.'); showProgress(); });
  autoCheck();
}
// Games are checked automatically in the background, one at a time, whenever you're on a screen that doesn't use the
// engine (it pauses during games, reviews, puzzles and lessons, and when the app is hidden, then carries on later).
const ENGINE_VIEWS = new Set(['guess', 'game', 'review', 'analysis', 'replay', 'watch', 'puzzle', 'drill', 'lesson', 'endgame', 'situation', 'coords']);
let AC = null, acFail = 0;
const uncheckedIds = () => store.get('games', []).filter(g => g.review?.v !== 3 && g.sans?.length >= 2).slice(0, 30).map(g => g.id);
const chkText = () => AC ? `Game ${AC.k + 1} of ${AC.n}${AC.m ? `: move ${AC.i} of ${AC.m}` : ''}…` : acFail >= 3 ? "The chess engine didn't load. It'll try again later." : 'Starting…';
const chkShow = () => { const st = $('#chkStat'); if (st) st.textContent = chkText(); };
async function autoCheck() {
  if (AC || PE || document.hidden || ENGINE_VIEWS.has(view) || acFail >= 3) return;
  const ids = uncheckedIds(); if (!ids.length) return;
  const stop = () => document.hidden || ENGINE_VIEWS.has(view);
  AC = { k: 0, n: ids.length, i: 0, m: 0 }; let done = 0;
  try {
    for (const id of ids) {
      const g = store.get('games', []).find(x => x.id === id); if (!g || g.review?.v === 3) { AC.k++; continue; }
      let rp; try { rp = replay(g.sans, g.start); } catch { AC.k++; continue; }
      const ev = []; AC.m = rp.fens.length - 1;
      for (let i = 0; i < rp.fens.length; i++) {
        if (stop()) throw 'stop';
        const c = new Chess(rp.fens[i]);
        if (c.isCheckmate()) ev.push({ cp: c.turn() === 'w' ? -10000 : 10000, mate: 0, best: null, pv: [] });
        else if (c.isGameOver()) ev.push({ cp: 0, mate: null, best: null, pv: [] });
        else { const e = await evaluate(rp.fens[i], 'depth 12 movetime 500', stop, 2); if (!e) throw 'stop'; ev.push(e); }
        AC.i = Math.min(i + 1, AC.m); chkShow();
      }
      const det = (await analyzeOff(g.sans, g.start, ev, oppNameOf(g), bookPly(g))).det;
      const all = store.get('games', []), j = all.findIndex(x => x.id === g.id);
      if (j >= 0 && all[j].review?.v !== 3) { all[j].review = { v: 3, ev }; all[j].acc = sideAcc(det); all[j].sum = summarize(all[j], det); store.set('games', all); done++; }
      if (det.some(d => d?.cls === 'brilliant' && mine(g).has(d.mover)) && g.mode !== 'import') feat('brilliant');
      AC.k++; AC.m = 0; acFail = 0;
    }
  } catch (e) { if (e !== 'stop') acFail++; }
  AC = null;
  if (done && view === 'progress') showProgress(); else chkShow();
}
setInterval(autoCheck, 8000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(autoCheck, 1500); });

// ---------- Learn hub, situations ----------
const DRILLS = {
  count: { title: 'Counting points', short: 'Who is ahead?', icon: I("scale"), desc: 'Count the material: who is ahead, and by how much? Pawn 1, knight 3, bishop 3, rook 5, queen 9.', type: 'choice', gen: countingDrill },
  free: { title: 'Free pieces', short: 'Win material', icon: I("target"), desc: 'Find a capture that wins material.', type: 'move', gen: freePieceDrill },
  mate: { title: 'Mate in one', short: 'Find checkmate', icon: I("crown"), desc: 'Find the checkmate in one move.', type: 'move', gen: mateDrill },
  checks: { title: 'Count the checks', short: 'Spot every check', icon: I("bolt"), desc: 'How many different checks can the side to move give?', type: 'choice', gen: checksDrill },
  mine: { title: 'Your mistakes', short: 'From your games', icon: I("retry"), desc: 'Positions from your own reviewed games where you went wrong. Find the better move.', type: 'engine' },
};
function showLearn() {
  const dr = store.get('drills', {}), done = store.get('openingsDone', {}), egDone = store.get('endDone', {});
  const pz = pzStats(), dl = dailyPuzzle();
  // Four tabs so each part has room: Learn (study), Practice (puzzles and drills), Endgames, Tips.
  const tab = ['learn', 'practice', 'endgames', 'tips'].includes(S.ltab) ? S.ltab : 'learn';
  const bar = (n, of) => `<span class="lbar" aria-hidden="true"><i style="width:${of ? Math.round(100 * n / of) : 0}%"></i></span>`;
  // Featured card on top of each tab: a small board (or a big icon), what's next, and progress.
  const feat = (id, kicker, title, sub, prog, fen, flip, icon) => `<button class="feat" id="${id}">
      ${fen ? `<div class="fb" data-ffen="${fen}" data-flip="${flip ? 1 : 0}"></div>` : `<span class="fi">${icon}</span>`}
      <span class="grow"><span class="kick">${kicker}</span><b>${title}</b><small>${sub}</small>${prog || ''}</span>${I('next')}</button>`;
  const nextOp = OPENINGS.find(o => !done[o.id]) || OPENINGS[0], opFen = (() => { const c = new Chess(); for (const m of nextOp.moves) c.move(m); return c.fen(); })();
  const dPz = (() => { const a = PUZZLES.find(x => x[0] === dl.id); if (!a) return null; try { const c = new Chess(a[1]); c.move(a[2].split(' ')[0]); return c; } catch { return null; } })();
  const nextEg = ENDGAMES.find(e => !egDone[e.id]) || ENDGAMES[0], egN = ENDGAMES.filter(e => egDone[e.id]).length, opN = Object.keys(done).length;
  const tile = (id, icon, title, sub, end = I('next')) => `<button class="tile" id="${id}"><span class="ti">${I(icon)}</span><span class="grow"><b>${title}</b><small>${sub}</small></span>${end}</button>`;
  const body = {
    learn: `${feat('ftOp', opN ? 'Next opening' : 'Start here', nextOp.name, nextOp.blurb, `<span class="prog">${bar(opN, OPENINGS.length)}<em>${opN} of ${OPENINGS.length} learned</em></span>`, opFen, nextOp.side === 'b')}
    <div class="tiles roomy">
      ${tile('toOpen', 'open', 'All openings', 'Step through the moves, then quiz yourself.')}
      ${tile('toTrain', 'retry', 'My openings', myOps().length ? `${myOps().length} picked · ${myOps().filter(opDue).length ? `${myOps().filter(opDue).length} ready to practice` : 'all practiced'}` : 'Pick the openings you play, then train them all in one go.')}
      ${tile('toWords', 'book', 'Chess words', `${WORDS.length} words strong players use, like fork, pin and zugzwang.`)}
      ${tile('toCoords', 'eye', 'Coordinates', (b => b.w || b.b ? `Best ${b.w ?? '–'} as White · ${b.b ?? '–'} as Black` : 'Learn the square names, so you can follow games and lessons.')(store.get('coordBest', {})))}
      ${tile('toGuess', 'bulb', 'Guess the move', 'Play through famous old games as the winner and guess each move.')}
      ${tile('toAna', 'flip', 'Analysis board', 'Set up any position or paste a game, then see what the engine thinks and why.')}
    </div>`,
    practice: `${feat('ftPz', 'Daily puzzle', dl.done ? (dl.ok ? 'Solved. New one tomorrow' : 'Tried. New one tomorrow') : `${dPz ? (dPz.turn() === 'w' ? 'White' : 'Black') : 'You'} to move`, dl.done ? 'Open it again to see the answer and why it works.' : 'One a day, the same for everyone at your level. Find the best move.', `<span class="prog"><em>Puzzle rating ${Math.round(pz.r)}${pz.n < 10 ? '?' : ''}</em></span>`, dPz?.fen(), dPz?.turn() === 'b')}
    <div class="tiles roomy">
      ${tile('toPuz', 'target', 'Puzzles', 'Endless puzzles at your level, by theme.')}
      ${tile('toRev', 'retry', 'Review', srsInfo() || 'Openings you learn and puzzles you miss come back here, right before you would forget them.', srsDue().length ? `<span class="chip">${srsDue().length}</span>` : I('next'))}
    </div>
    <div class="h">Play it out</div>
    <div class="tiles roomy">
      ${tile('toCb', 'flame', 'Comeback', cbSub('comeback', 'Start a few pieces down and fight back for a win or a draw.'))}
      ${tile('toHold', 'crown', 'Hold the lead', cbSub('hold', "Start a few pieces up. Don't let them back in: win it."))}
    </div>
    <div class="h">Drills</div>
    <div class="tiles roomy">${Object.entries(DRILLS).map(([k, d]) => `<button class="tile" data-drill="${k}"><span class="ti">${d.icon}</span><span class="grow"><b>${d.title}</b><small>${d.desc}</small>${dr[k] ? `<span class="prog">${bar(dr[k].right, dr[k].total)}<em>Best streak ${dr[k].best} · ${dr[k].right}/${dr[k].total} right</em></span>` : '<span class="chip dchip">Not tried yet</span>'}</span>${I('next')}</button>`).join('')}</div>`,
    endgames: `${feat('ftEg', egN ? 'Next endgame' : 'Start here', nextEg.title, nextEg.when, `<span class="prog">${bar(egN, ENDGAMES.length)}<em>${egN} of ${ENDGAMES.length} done</em></span>`, nextEg.fen, nextEg.user === 'b')}
    <p class="sub lsub">Win the endings you should win, and hold the draws you can hold.</p>
    <div class="sitgrid roomy">${ENDGAMES.map(e => `<button class="scard" data-eg="${e.id}"><b>${e.title}</b><span class="lvl ${egDone[e.id] ? 'done' : e.level.toLowerCase()}">${egDone[e.id] ? 'Done' : e.level}</span><small>${e.when}</small>${I('next')}</button>`).join('')}</div>`,
    tips: `${feat('ftTip', 'Most useful habit', SITUATIONS[0].title, 'A 10-second check before you touch a piece. It stops most blunders.', '', null, false, I('bulb'))}
    <p class="sub lsub">What to do when… Pick the situation you're in for a short checklist.</p>
    <div class="sitgrid roomy">${SITUATIONS.map(s => `<button class="scard" data-sit="${s.id}"><b>${s.title}</b><small>${s.when}</small>${I('next')}</button>`).join('')}</div>`,
  }[tab];
  screen('learn', `${pageHead('Learn & practice', 'Puzzles, openings, drills and endgames. Everything explains why.')}
    <div class="ltabs">${seg('ltab', [['learn', `${I('book')}<span>Learn</span>`], ['practice', `${I('target')}<span>Practice</span>`], ['endgames', `${I('crown')}<span>Endgames</span>`], ['tips', `${I('bulb')}<span>Tips</span>`]], tab)}</div>
    ${body}`, { wide: true });
  bindSeg('ltab', v => { S.ltab = v; save(); showLearn(); });
  $$('.fb').forEach(el => { const bb = new Board(el, { static: true }); bb.setFlip(el.dataset.flip === '1'); bb.set(el.dataset.ffen, { animate: false }); });
  $('#ftOp')?.addEventListener('click', () => showLesson(nextOp.id));
  $('#ftPz')?.addEventListener('click', openDaily);
  $('#ftEg')?.addEventListener('click', () => showEndgame(nextEg.id));
  $('#ftTip')?.addEventListener('click', () => showSituation(SITUATIONS[0].id));
  $('#toPuz')?.addEventListener('click', showPuzzles);
  $('#toRev')?.addEventListener('click', () => srsDue().length ? runReview() : toast(srsInfo() ? 'All caught up. Come back when something is due.' : 'Learn an opening with Quiz me, or try some puzzles. They show up here to review.'));
  $$('[data-drill]').forEach(b => b.onclick = () => startDrill(b.dataset.drill));
  $('#toCb')?.addEventListener('click', () => startCb('comeback')); $('#toHold')?.addEventListener('click', () => startCb('hold'));
  $$('[data-sit]').forEach(b => b.onclick = () => showSituation(b.dataset.sit));
  $('#toOpen')?.addEventListener('click', showOpenings); $('#toGuess')?.addEventListener('click', showClassics); $('#toTrain')?.addEventListener('click', () => myOps().length ? trainOps() : showOpenings());
  $('#toWords')?.addEventListener('click', () => showWords());
  $('#toAna')?.addEventListener('click', () => showAnalysis()); $('#toCoords')?.addEventListener('click', showCoords);
  $$('[data-eg]').forEach(b => b.onclick = () => showEndgame(b.dataset.eg));
}

// ---------- Review (spaced repetition): lines you learned and puzzles you missed come back right before you'd forget them ----------
const DAY = 864e5;
const dayStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
function srsMark(key, ok) {
  const s = store.get('srs', {}), it = s[key] || { iv: 0 };
  it.iv = ok ? (it.iv ? Math.round(it.iv * 2.5) : 1) : 1;
  it.due = dayStart() + it.iv * DAY; s[key] = it; store.set('srs', s);
}
const srsDue = () => Object.entries(store.get('srs', {})).filter(([, v]) => v.due <= Date.now()).sort((a, b) => a[1].due - b[1].due).map(([k]) => k);
function srsInfo() {
  const s = store.get('srs', {}), keys = Object.keys(s); if (!keys.length) return null;
  const due = srsDue().length; if (due) return `${due} due today`;
  const next = Math.min(...keys.map(k => s[k].due)), days = Math.max(1, Math.round((next - dayStart()) / DAY));
  return `All caught up. Next in ${days} day${days > 1 ? 's' : ''}.`;
}
function runReview() {
  const k = srsDue()[0];
  if (!k) { toast('All caught up. Nothing to review today.'); return showLearn(); }
  const [t, id] = [k.slice(0, 2), k.slice(3)];
  if (t === 'op' && OPENINGS.some(o => o.id === id)) return showLesson(id, true, true);
  const a = PUZZLES.find(x => x[0] === id);
  if (t === 'pz' && a) return solvePuzzle(pzObj(a), false, true);
  const s = store.get('srs', {}); delete s[k]; store.set('srs', s); runReview();
}

// ---------- Endgame practice ----------
const GOAL_TEXT = { mate: 'Checkmate the bot.', promote: 'Make a new queen.', draw: 'Hold the draw.' };
function showEndgame(id) {
  const e = ENDGAMES.find(x => x.id === id); if (!e) return;
  screen('endgame', `${topbar(e.title)}
    <div class="lesson"><div class="lboard"><div id="board"></div></div><div class="lside">
      <p class="opl">${e.level} · You play ${e.user === 'w' ? 'White' : 'Black'}</p><p class="lead">${e.when}</p>
      <p class="sub"><b>Goal: ${GOAL_TEXT[e.goal]}</b> You play the strongest bot, so every move counts.</p>
      <ol class="steps">${e.steps.map(([t, x]) => `<li><b>${t}</b><span>${x}</span></li>`).join('')}</ol>
      <div class="stack"><button class="btn primary big" id="egGo">${I('play')} Start</button></div></div></div>`, { wide: true, nav: 'learn' });
  board = new Board($('#board'), { static: true });
  board.setFlip(e.user === 'b'); board.set(e.fen, { animate: false }); board.deal();
  board.setArrows(e.arrows.map(([f, t, c]) => ({ from: f, to: t, color: c })));
  $('#egGo').onclick = () => startEndgame(id);
}
function startEndgame(id) { const e = ENDGAMES.find(x => x.id === id); if (e) startGame({ mode: 'bot', bot: BOTS.length - 1, user: e.user, fen: e.fen, help: true, goal: id }); }
function goalCard() {
  const e = ENDGAMES.find(x => x.id === G.goal); if (!e) return '';
  return `<details class="goalcard"><summary><b>Goal: ${GOAL_TEXT[e.goal]}</b><span class="sub">The plan</span></summary><ol class="steps">${e.steps.map(([t, x]) => `<li><b>${t}</b><span>${x}</span></li>`).join('')}</ol></details>`;
}
// During an endgame: promoting wins the "make a queen" goal; losing your key piece or letting their pawn queen ends it.
function goalMove(mv, byUser) {
  const e = ENDGAMES.find(x => x.id === G.goal); if (!e) return false;
  const win = G.user === 'w' ? '1-0' : '0-1', loss = G.user === 'w' ? '0-1' : '1-0';
  if (e.goal === 'promote' && byUser && mv.promotion) { goalEnd(true, `You made a queen with ${mv.san}. That's the ending won.`, win); return true; }
  if (e.goal === 'draw' && !byUser && mv.promotion) { goalEnd(false, `Their pawn made a queen with ${mv.san}. Keep your king in front of the pawn and take the opposition when their king comes up.`, loss); return true; }
  if (e.goal !== 'draw' && !byUser && mv.captured) { goalEnd(false, `Their king took your ${NAME[mv.captured]} with ${mv.san}. Keep your pieces protected or far from their king.`, '1/2-1/2'); return true; }
  return false;
}
function goalFinish(result, reason) {
  const e = ENDGAMES.find(x => x.id === G.goal), o = result === '1/2-1/2' ? 'draw' : (result === '1-0') === (G.user === 'w') ? 'win' : 'loss';
  const draws = { Stalemate: "Stalemate: their king had no legal moves but wasn't in check, so it's a draw.", Repetition: 'The same position came up three times, so it\'s a draw.', '50-move rule': '50 moves passed with no capture or pawn move, so it\'s a draw.', 'Not enough pieces': 'Not enough pieces were left to checkmate, so it\'s a draw.' };
  if (e.goal === 'draw') return goalEnd(o === 'draw', o === 'draw' ? `You held it. ${draws[reason] || 'Draw.'}` : reason === 'Resigned' ? 'You stopped early. Read the plan and try again.' : 'Their pawn got through. Stay in front of it and keep the opposition.', result);
  if (o === 'win') return goalEnd(true, e.goal === 'mate' ? 'Checkmate! You can win this ending.' : 'You won the ending.', result);
  const tip = reason === 'Stalemate' ? ' Leave their king one free square until you can give mate.' : reason === '50-move rule' ? ' Follow the plan to push the king to the edge faster.' : reason === 'Resigned' ? '' : ' Read the plan and try again.';
  goalEnd(false, (draws[reason] || (reason === 'Resigned' ? 'You stopped early.' : 'Not this time.')) + tip, result);
}
function goalEnd(pass, text, result) {
  if (!G || G.result) return;
  const e = ENDGAMES.find(x => x.id === G.goal);
  Object.assign(G, { result, reason: pass ? 'Goal reached' : 'Goal missed', date: Date.now() }); thinking = null; G.hold = false; G.premoves = [];
  store.set('current', null);
  if (pass) { const d = store.get('endDone', {}); d[e.id] = (d[e.id] || 0) + 1; store.set('endDone', d); markDay(1200); setTimeout(confetti, 300); }
  sound.play('end'); hideCoach(); if (view === 'game') { board?.setPremove(null); drawStrips(); drawControls(); }
  setTimeout(() => {
    if (view !== 'game' || G?.goal !== e.id) return;
    const sh = openSheet(`<div class="result"><h2>${pass ? 'Done!' : 'Not yet'}</h2><p class="pexp">${esc(text)}</p>
      <div class="stack"><button class="btn primary big" id="egA">${I('retry')} ${pass ? 'Practice again' : 'Try again'}</button><button class="btn big" id="egL">All endgames</button></div></div>`);
    sh.querySelector('#egA').onclick = () => { closeSheet(); startEndgame(e.id); };
    sh.querySelector('#egL').onclick = () => { closeSheet(); showLearn(); };
  }, 700);
}

// ---------- Puzzles ----------
// Puzzle themes (from the puzzle data) in plain words: label, the chess word it links to, and why it works.
const TH = {
  mateIn1: ['Mate in 1', 'mateinx', 'The move is checkmate right away.'], mateIn2: ['Mate in 2', 'mateinx', 'Checkmate is forced in two moves: every defence loses.'],
  mateIn3: ['Mate in 3', 'mateinx', 'Checkmate is forced in three moves: every defence loses.'], mateIn4: ['Mate in 4', 'mateinx', 'Checkmate is forced in four moves.'], mateIn5: ['Mate in 5 or more', 'mateinx', 'A long forced checkmate.'],
  backRankMate: ['Back-rank mate', 'backrank', 'The king is trapped behind its own pawns on the back row.'], smotheredMate: ['Smothered mate', 'smothered', 'A knight mates a king boxed in by its own pieces.'],
  fork: ['Fork', 'fork', 'One piece attacks two targets at once, and only one can be saved.'], pin: ['Pin', 'pin', "A piece can't move without exposing something bigger behind it."],
  skewer: ['Skewer', 'skewer', 'A big piece is attacked and must move, uncovering the piece behind it.'], discoveredAttack: ['Discovered attack', 'discovered', 'Moving one piece opens a line for another, making two threats at once.'],
  doubleCheck: ['Double check', 'doublecheck', 'Two pieces give check at once, so the king has to move.'], hangingPiece: ['Free piece', 'hanging', 'A piece is left undefended and can simply be taken.'],
  trappedPiece: ['Trapped piece', null, 'A piece has no safe squares left, so it can be won.'], sacrifice: ['Sacrifice', 'sac', 'Giving up material first opens the way to something bigger.'],
  deflection: ['Deflection', 'deflection', 'A defender is forced away from what it was guarding.'], attraction: ['Attraction', null, 'A piece, often the king, is lured onto a bad square.'],
  capturingDefender: ['Removing the defender', 'deflection', 'Taking the piece that guards something wins what it was guarding.'], clearance: ['Clearance', null, 'A piece moves out of the way to open a square or line for another.'],
  interference: ['Interference', null, 'A piece steps between an enemy piece and what it defends.'], intermezzo: ['Zwischenzug', 'zwischenzug', 'An in-between move comes before the expected recapture.'],
  xRayAttack: ['X-ray', 'xray', 'A piece works through another one on the same line.'], zugzwang: ['Zugzwang', 'zugzwang', 'Every move the other side has makes things worse.'],
  promotion: ['Promotion', 'promotion', 'A pawn reaches the last row and becomes a queen.'], underPromotion: ['Underpromotion', 'promotion', 'Promoting to something other than a queen is the only way.'],
  advancedPawn: ['Advanced pawn', 'passed', 'A pawn close to promoting ties down the defence.'], enPassant: ['En passant', 'enpassant', 'The en passant capture is the key.'],
  quietMove: ['Quiet move', null, "The key move isn't a check or a capture, which makes it hard to spot."], defensiveMove: ['Defence', null, "The best move stops the opponent's threat."],
  exposedKing: ['Exposed king', null, 'The king has few defenders around it.'], castling: ['Castling', 'castle', 'Castling is part of the answer.'], equality: ['Saving move', null, 'The best move holds the balance in a tough spot.'],
};
const PZ_THEMES = { mix: ['Mixed', null], mate: ['Checkmates', t => /mate/i.test(t)], fork: ['Forks', t => /\bfork\b/.test(t)], pin: ['Pins and skewers', t => /\b(pin|skewer)\b/.test(t)], free: ['Free pieces', t => /\b(hangingPiece|trappedPiece)\b/.test(t)], sac: ['Sacrifices', t => /\b(sacrifice|deflection|attraction|capturingDefender)\b/.test(t)], end: ['Endgames', t => /ndgame/.test(t)] };
const pzObj = a => ({ id: a[0], fen: a[1], moves: a[2].split(' '), rating: a[3], themes: a[4] ? a[4].split(' ') : [] });
function pzStats() {
  const p = store.get('puz', null) || { r: null, n: 0, solved: 0, streak: 0, best: 0, seen: {} };
  if (p.r == null) p.r = clamp(projectElo(ownGames(store.get('games', [])).slice(0, 10)) || 800, 400, 2400);
  return p;
}
function pickPuzzle() {
  const p = pzStats(), f = PZ_THEMES[S.pzt || 'mix']?.[1];
  for (const w of [125, 250, 450, 4000]) { const c = PUZZLES.filter(a => Math.abs(a[3] - p.r) <= w && !p.seen[a[0]] && (!f || f(a[4]))); if (c.length) return pzObj(c[Math.floor(Math.random() * c.length)]); }
  p.seen = {}; store.set('puz', p); return pzObj(PUZZLES[Math.floor(Math.random() * PUZZLES.length)]);
}
// ---------- Daily: everything that changes each day in one place. The daily puzzle, an opening of the day (the same
// for everyone, picked by date), and a daily game that starts from that opening against a bot near your level.
const dailyOpening = () => { let h = 11; for (const ch of dayKey() + 'op') h = (h * 31 + ch.charCodeAt(0)) >>> 0; return OPENINGS[h % OPENINGS.length]; };
const dailyState = () => { const k = dayKey(), o = store.get('dailyDone', {}); return o.d === k ? o : { d: k }; };
const dailyMark = (f, v = 1) => { const s = dailyState(); s[f] = v; store.set('dailyDone', s); };
const dailyCount = () => { const s = dailyState(); return (dailyPuzzle().done ? 1 : 0) + (s.op ? 1 : 0) + (s.game ? 1 : 0); };
function showDaily() {
  const s = dailyState(), dp = dailyPuzzle(), o = dailyOpening(), st = streakInfo(), n = dailyCount();
  const pe = projectElo(ownGames(store.get('games', [])).slice(0, 15), true), bi = nearBot(pe?.elo ?? null), b = BOTS[bi];
  const first = o.moves.slice(0, 6).map((m, i) => (i % 2 ? '' : `${i / 2 + 1}.`) + m).join(' ');
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  screen('daily', `${topbar('Daily')}<p class="sub pgsub">${esc(date)}. New every day, the same for everyone.</p>
    <div class="card dlhead"><div><span class="opl">Today</span><b>${n} of 3</b><small class="sub">${n === 3 ? 'All done. See you tomorrow!' : 'done'}</small></div><div><span class="opl">Day streak</span><b>${st.n}</b><small class="sub">Best ${st.best}</small></div><div><span class="opl">Puzzle streak</span><b>${dailyRun()}</b><small class="sub">days</small></div></div>
    <div class="dlist">
      <button class="card dl" id="dlPz"><span class="ti">${I('target')}</span><span class="grow"><b>Daily puzzle</b><small>${dp.done ? (dp.ok ? 'Solved' : 'Tried') + '. A new one tomorrow.' : 'One puzzle, the same for everyone at your level.'}</small></span>${dp.done ? '<span class="chip ok">Done</span>' : '<span class="chip">New</span>'}</button>
      <div class="card dl"><span class="ti">${I('book')}</span><span class="grow"><b>Opening of the day: ${esc(o.name)}</b><small class="opm">${esc(first)}</small><small>${esc(o.blurb)}</small>
        <span class="dlbtns"><button class="btn sm" id="dlOp">Learn it</button></span></span>${s.op ? '<span class="chip ok">Done</span>' : ''}</div>
      <div class="card dl"><span class="ti">${I('play')}</span><span class="grow"><b>Daily game</b><small>Play the ${esc(o.name)} against ${b.name} (${eloText(b)}), a bot near your level. You're ${o.side === 'w' ? 'White' : 'Black'}, starting after the first few moves. It doesn't count toward your Elo.</small>
        <span class="dlbtns"><button class="btn sm primary" id="dlGame">${s.game ? 'Play again' : 'Play'}</button></span></span>${s.game ? `<span class="chip ok">${s.game === 'win' ? 'Won' : s.game === 'draw' ? 'Drew' : 'Played'}</span>` : ''}</div>
    </div>`);
  $('#dlPz').onclick = openDaily;
  $('#dlOp').onclick = () => { dailyMark('op'); showLesson(o.id); };
  $('#dlGame').onclick = () => {
    const c = new Chess(); for (const m of o.moves.slice(0, 6)) c.move(m);
    const go = () => startGame({ mode: 'bot', bot: bi, user: o.side, fen: c.fen(), rated: false, daily: true });
    const cur = store.get('current', null);
    if (cur && cur.sans.length > 1 && !cur.place) return confirmSheet('Start a new game?', `Your unfinished game${cur.oppName ? ' vs ' + esc(cur.oppName) : ''} will be lost.`, 'Start new game', go, 'Cancel');
    go();
  };
}
// The daily puzzle is the same for everyone at your level (three levels by puzzle rating), so friends can compare.
const DAILY_LV = [[0, 900, 'beginner', 400, 900], [900, 1500, 'club', 1000, 1400], [1500, 1e4, 'strong', 1600, 2000]];
function dailyPuzzle() {
  const p = pzStats(); if (p.daily?.d === dayKey()) return p.daily;
  const lv = DAILY_LV.find(([a, b]) => p.r >= a && p.r < b) || DAILY_LV[1];
  let h = 7; for (const ch of dayKey() + lv[2]) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const band = PUZZLES.filter(a => a[3] >= lv[3] && a[3] <= lv[4]), list = band.length ? band : PUZZLES;
  p.daily = { d: dayKey(), id: list[h % list.length][0], done: false, ok: false }; store.set('puz', p); return p.daily;
}
// Days in a row you did the daily puzzle (still counts until tonight if you did it yesterday).
const dailyRun = () => { const s = pzStats().dst; return s && (s.d === dayKey() || s.d === dayKey(Date.now() - DAY)) ? s.n : 0; };
const openDaily = () => { const a = PUZZLES.find(x => x[0] === dailyPuzzle().id); if (a) solvePuzzle(pzObj(a), true); };
function showPuzzles() {
  const p = pzStats(), dl = dailyPuzzle();
  screen('puzzles', `${topbar('Puzzles')}<p class="sub pgsub">Find the best move. Every puzzle comes from a real game, and each one explains why the answer works.</p>
    <div class="pzhub">
      <div class="card pzstat"><div><span class="opl">Rating</span><b>${Math.round(p.r)}${p.n < 10 ? '?' : ''}</b></div><div><span class="opl">Solved</span><b>${p.solved}</b></div><div><span class="opl">Best streak</span><b>${p.best}</b></div></div>
      <button class="tile" id="pzDaily"><span class="ti">${I('target')}</span><span class="grow"><b>Daily puzzle</b><small>${dl.done ? (dl.ok ? 'Solved. A new one tomorrow.' : 'Tried. A new one tomorrow.') : 'One a day, the same for everyone at your level.'}${dailyRun() > 1 ? ` ${dailyRun()} days in a row.` : ''}</small></span>${I('next')}</button>
      <button class="tile" id="pzSprint"><span class="ti">${I('bolt')}</span><span class="grow"><b>Puzzle Sprint</b><small>${SPRINT_MIN} minutes, as many as you can. They get harder. Three misses ends it.${sprintBest() ? ` Best: ${sprintBest()}` : ''}</small></span>${I('next')}</button>
      <div class="opf"><span class="opl">Theme</span>${seg('pzt', Object.entries(PZ_THEMES).map(([k, [l]]) => [k, l]), S.pzt || 'mix')}</div>
      <button class="btn primary big" id="pzGo">${I('play')} Start solving</button>
      <p class="tiny">Your puzzle rating goes up when you solve one on the first try without a hint, and down when you don't. A ? means it's still settling.</p>
    </div>`, { wide: true, nav: 'puzzles' });
  bindSeg('pzt', v => { S.pzt = v; save(); });
  $('#pzDaily').onclick = openDaily;
  $('#pzGo').onclick = () => solvePuzzle(pickPuzzle());
  $('#pzSprint').onclick = startSprint;
}
// ---------- Puzzle Sprint: a few minutes against the clock. Puzzles start easy and get harder with each one solved.
// A wrong move is a miss (the answer flashes up, then the next puzzle); three misses or the clock ends the run.
// Sprints don't change your puzzle rating.
const SPRINT_MIN = 3, SPRINT_MISSES = 3;
let SP = null;
const sprintBest = () => store.get('sprint', null)?.best || 0;
function startSprint() {
  SP = { end: Date.now() + SPRINT_MIN * 60000, score: 0, miss: 0, used: {}, busy: true, over: false, misses: [] };
  screen('sprint', `${topbar('Puzzle Sprint')}
    <div class="lesson"><div class="lboard"><div id="board"></div></div>
      <div class="lside"><div class="card spbar"><div><span class="opl">Time</span><b id="spT">${SPRINT_MIN}:00</b></div><div><span class="opl">Solved</span><b id="spS">0</b></div><div><span class="opl">Misses</span><b id="spM" class="spmiss">${'<i></i>'.repeat(SPRINT_MISSES)}</b></div></div>
      <p class="sub" id="spTo"></p><div id="spMsg" class="spmsg"></div><div class="controls"><button class="btn" id="spStop">End sprint</button></div></div></div>`, { wide: true, focus: true, nav: 'puzzles' });
  board = new Board($('#board'), { movable: () => SP && !SP.busy && !SP.over ? SP.user : null, dests: sq => SP.c.moves({ square: sq, verbose: true }).map(m => ({ to: m.to, promotion: m.promotion })), onMove: spMove });
  $('#spStop').onclick = () => spEnd('stopped');
  const me = SP, tick = () => { if (SP !== me || me.over) return; if (view !== 'sprint') { SP = null; return; }
    const left = Math.max(0, me.end - Date.now()), s = Math.ceil(left / 1000), el = $('#spT');
    if (el) { el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; el.classList.toggle('low', s <= 15); }
    if (!left) return spEnd('time'); setTimeout(tick, 250); };
  tick(); spNext();
}
// The next puzzle: rating climbs from 500 by about 75 a puzzle solved, the same climb for everyone, so scores compare.
function spNext() {
  const S0 = SP; if (!S0 || S0.over) return;
  const want = 500 + S0.score * 75;
  let pick = null; for (const w of [60, 150, 400, 4000]) { const c = PUZZLES.filter(a => Math.abs(a[3] - want) <= w && !S0.used[a[0]] && a[2].split(' ').length <= 6); if (c.length) { pick = c[Math.floor(Math.random() * c.length)]; break; } }
  const pz = pzObj(pick || PUZZLES[0]); S0.used[pz.id] = 1;
  const c = new Chess(pz.fen); Object.assign(S0, { pz, c, i: 0, user: c.turn() === 'w' ? 'b' : 'w', busy: true, last: null });
  board.setFlip(S0.user === 'b'); board.set(pz.fen, { animate: false }); board.setArrows([]);
  const to = $('#spTo'); if (to) to.innerHTML = `<b>${S0.user === 'w' ? 'White' : 'Black'} to move.</b> ${esc(pzGoal(pz).goal)}`;
  setTimeout(() => { if (SP !== S0 || S0.pz !== pz || S0.over) return; spPlay(pz.moves[0]); S0.i = 1; S0.busy = false; }, 450);
}
function spPlay(uci) {
  const m = SP.c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  SP.last = { from: m.from, to: m.to }; if (!board || view !== 'sprint') return m; board.set(SP.c.fen(), { last: SP.last, check: checkOf(SP.c) }); moveSound(m, SP.c); return m;
}
async function spMove(from, to, promotion) {
  const S0 = SP; if (!S0 || S0.busy || S0.over) return;
  const fen = S0.c.fen(), want = S0.pz.moves[S0.i];
  let m; try { m = new Chess(fen).move({ from, to, promotion }); } catch { board.set(fen, { last: S0.last, check: checkOf(S0.c) }); return; }
  const uci = m.from + m.to + (m.promotion || ''); S0.busy = true;
  if (uci === want || m.san.includes('#')) {
    spPlay(uci); S0.i++;
    if (S0.i >= S0.pz.moves.length || m.san.includes('#')) {
      S0.score++; const el = $('#spS'); if (el) el.textContent = S0.score; sound.play('good');
      spFlash('good', `${esc(m.san)}: solved.`); await sleep(350); if (SP === S0) spNext(); return;
    }
    await sleep(300 + PREFS.ms); if (SP !== S0 || S0.over) return;
    spPlay(S0.pz.moves[S0.i]); S0.i++; S0.busy = false; return;
  }
  // A miss: show the right move for a moment, then move on.
  S0.miss++; sound.play('bad'); S0.misses.push(S0.pz.id);
  $$('#spM i').forEach((x, k) => x.classList.toggle('on', k < S0.miss));
  board.set(fen, { last: S0.last, check: checkOf(S0.c) }); board.setArrows([{ from: want.slice(0, 2), to: want.slice(2, 4), color: 'green' }]);
  let san = want; try { san = new Chess(fen).move({ from: want.slice(0, 2), to: want.slice(2, 4), promotion: want[4] }).san; } catch {}
  spFlash('bad', `Not ${esc(m.san)}. The answer was ${esc(san)}.`);
  if (S0.miss >= SPRINT_MISSES) { await sleep(1200); if (SP === S0) spEnd('misses'); return; }
  await sleep(1300); if (SP === S0 && !S0.over) spNext();
}
function spFlash(kind, h) { const el = $('#spMsg'); if (el) el.innerHTML = `<div class="why ${kind}"><b>${h}</b></div>`; }
function spEnd(why) {
  const S0 = SP; if (!S0 || S0.over) return; S0.over = true; S0.busy = true;
  const rec = store.get('sprint', null) || { best: 0, runs: 0 }, isBest = S0.score > rec.best;
  rec.runs++; if (isBest) rec.best = S0.score; store.set('sprint', rec);
  if (S0.score) setTimeout(() => markDay(800));
  const head = why === 'time' ? "Time's up" : why === 'misses' ? 'Three misses' : 'Sprint ended';
  const sh = openSheet(`<h2>${head}</h2><p class="spres"><b>${S0.score}</b> solved</p><p class="sub">${isBest && S0.score ? 'A new best.' : `Your best: ${rec.best}.`} Each sprint starts easy and gets harder, so a higher score means you got further up.</p>
    <div class="stack"><button class="btn primary big" id="spAgain">Sprint again</button>${S0.misses.length ? `<button class="btn big" id="spRev">Try a puzzle you missed again</button>` : ''}<button class="btn big" id="spDone">Back to puzzles</button></div>`);
  sh.querySelector('#spAgain').onclick = () => { closeSheet(); startSprint(); };
  sh.querySelector('#spDone').onclick = () => { closeSheet(); SP = null; showPuzzles(); };
  const rv = sh.querySelector('#spRev'); if (rv) rv.onclick = () => { closeSheet(); const a = PUZZLES.find(x => x[0] === S0.misses[0]); SP = null; if (a) solvePuzzle(pzObj(a)); };
}
// What a puzzle asks you to find, in plain words, from its themes: the goal, and what kind of move to look for.
function pzGoal(pz) {
  const t = new Set(pz.themes), n = Math.ceil((pz.moves.length - 1) / 2), mv = n === 1 ? 'one move' : `${n} moves`;
  const mate = pz.themes.find(x => /^mateIn\d$/.test(x));
  if (mate) { const k = +mate.slice(6); return { goal: `Checkmate in ${k === 5 ? '5 or more' : k}.`, look: t.has('backRankMate') ? 'The king is stuck behind its own pawns. Look at the back row.' : t.has('smotheredMate') ? 'The king is boxed in by its own pieces. A knight check can finish it.' : t.has('sacrifice') ? 'Every check, even ones that give up material. A sacrifice opens the king.' : k === 1 ? 'Every check you can give. One of them is mate.' : 'Checks first: forcing moves leave the other side no time.' }; }
  const pick = [
    ['defensiveMove', 'Save your position: stop the threat.', 'What is your opponent threatening? Find the move that deals with it.'],
    ['equality', 'Hold the game: find the move that saves you.', 'Look for checks, trades or a defence that stops the attack.'],
    ['promotion', 'Get a pawn to the last row.', 'Clear the way for your most advanced pawn, or stop the piece guarding its square.'],
    ['underPromotion', 'Promote a pawn, maybe not to a queen.', 'Check what each promotion piece would do here.'],
    ['fork', 'Win material with a fork.', 'A square where one piece attacks two things at once (often a knight or queen, often with check).'],
    ['pin', 'Win material with a pin.', 'A piece that can\'t move because something bigger stands behind it.'],
    ['skewer', 'Win material with a skewer.', 'Attack a big piece so that, when it moves, the one behind it falls.'],
    ['discoveredAttack', 'Win material with a discovered attack.', 'Move one piece out of the way so another one attacks too.'],
    ['doubleCheck', 'Attack with a double check.', 'Moving one piece can give check with two pieces at once.'],
    ['hangingPiece', 'Win a free piece.', 'A piece with no defender, or with fewer defenders than attackers.'],
    ['trappedPiece', 'Trap and win a piece.', 'An enemy piece with no safe squares left.'],
    ['capturingDefender', 'Win material by removing a defender.', 'Which piece is guarding everything? Take it first.'],
    ['deflection', 'Win material by pulling a defender away.', 'A defender with two jobs. Make it choose.'],
    ['attraction', 'Lure a piece onto a bad square.', 'A sacrifice that drags the king or queen into a trap.'],
    ['zugzwang', 'Put your opponent in zugzwang.', 'A quiet move that leaves the other side only bad moves.'],
    ['quietMove', 'Find the winning quiet move.', 'The answer is not a check or a capture. Look for a move that creates an unstoppable threat.'],
    ['advancedPawn', 'Use your advanced pawn.', 'A pawn close to promoting. Push it or clear its path.'],
    ['exposedKing', 'Attack the open king.', 'Checks and threats near the king with few defenders.'],
  ].find(([k]) => t.has(k));
  if (pick) return { goal: pick[1], look: pick[2] };
  return { goal: t.has('endgame') ? 'Win the endgame: find the strongest move.' : 'Win material or a big advantage.', look: 'Checks, captures and threats, in that order.' };
}
let PZS = null;
function solvePuzzle(pz, daily = false, review = false) {
  const c = new Chess(pz.fen), user = c.turn() === 'w' ? 'b' : 'w';
  PZS = { pz, daily, review, c, i: 0, user, failed: false, done: false, busy: true, hint: 0, last: null };
  screen('puzzle', `${topbar(daily ? 'Daily puzzle' : 'Puzzle')}
    <div class="lesson"><div class="lboard"><div id="board"></div></div>
      <div class="lside"><div class="pzgoal" id="pzq"><span class="opl">${user === 'w' ? 'White' : 'Black'} to move</span><p class="lead"><b>Goal:</b> ${esc(pzGoal(pz).goal)}</p><p class="sub"><b>Look for:</b> ${esc(pzGoal(pz).look)}</p><p class="tiny">${(n => n === 1 ? 'You need one move.' : `You need ${n} moves; the other side answers in between.`)(Math.ceil((pz.moves.length - 1) / 2))}</p></div>
      <div id="pzmsg"></div><div class="controls" id="pzctl"></div></div></div>`, { wide: true, focus: true, nav: 'puzzles' });
  board = new Board($('#board'), { movable: () => PZS && !PZS.busy && !PZS.done ? PZS.user : null, dests: sq => PZS.c.moves({ square: sq, verbose: true }).map(m => ({ to: m.to, promotion: m.promotion })), onMove: pzMove });
  board.setFlip(user === 'b'); board.set(pz.fen, { animate: false }); board.deal();
  pzCtl();
  setTimeout(() => { if (PZS?.pz !== pz) return; pzPlay(pz.moves[0]); PZS.i = 1; PZS.busy = false; }, 800);
}
function pzPlay(uci) {
  const m = PZS.c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  PZS.last = { from: m.from, to: m.to };
  if (!board || view !== 'puzzle') return m;
  board.set(PZS.c.fen(), { last: PZS.last, check: checkOf(PZS.c) }); board.setArrows([]); moveSound(m, PZS.c); return m;
}
const pzMsg = h => { const el = $('#pzmsg'); if (el) el.innerHTML = h; };
function pzCtl() {
  const el = $('#pzctl'); if (!el || !PZS) return;
  if (!PZS.done) {
    el.innerHTML = `<button class="btn" id="pzHint" title="Hint (H)">${I('bulb')} Hint</button><button class="btn" id="pzShow">${I('eye')} Show answer</button>`;
    $('#pzHint').onclick = pzHint; $('#pzShow').onclick = pzShow;
  } else {
    el.innerHTML = `<button class="btn primary" id="pzNext" title="Next (Enter)">${PZS.daily ? 'More puzzles' : 'Next puzzle'}</button><button class="btn" id="pzBack">Puzzles</button>`;
    $('#pzNext').onclick = () => solvePuzzle(pickPuzzle());
    if (PZS.review && srsDue().length) { $('#pzNext').textContent = `Next review (${srsDue().length})`; $('#pzNext').onclick = runReview; } $('#pzBack').onclick = showPuzzles;
  }
}
function pzHint() {
  if (!PZS || PZS.done || PZS.busy) return;
  const u = PZS.pz.moves[PZS.i]; PZS.hint++; PZS.failed = true;
  board.setArrows(PZS.hint === 1 ? [{ sq: u.slice(0, 2), color: 'green' }] : [{ from: u.slice(0, 2), to: u.slice(2, 4), color: 'green' }]);
  const p = new Chess(PZS.c.fen()).get(u.slice(0, 2));
  pzMsg(`<div class="why"><b>Hint</b><p>${PZS.hint === 1 ? `Look at your ${NAME[p?.type] || 'piece'} on ${u.slice(0, 2)}. Check every check, capture and threat it has.` : 'The arrow shows the move.'} Using a hint means this one won't raise your rating.</p></div>`);
}
async function pzShow() {
  if (!PZS || PZS.done || PZS.busy) return;
  const S0 = PZS; S0.failed = true; S0.busy = true;
  while (PZS === S0 && S0.i < S0.pz.moves.length) { pzPlay(S0.pz.moves[S0.i]); S0.i++; await sleep(650 + PREFS.ms); }
  if (PZS === S0) pzDone(false);
}
async function pzMove(from, to, promotion) {
  const S0 = PZS; if (!S0 || S0.done || S0.busy) return;
  const want = S0.pz.moves[S0.i], fen = S0.c.fen();
  let m; try { m = new Chess(fen).move({ from, to, promotion }); } catch { board.set(fen, { last: S0.last, check: checkOf(S0.c) }); return; }
  const uci = m.from + m.to + (m.promotion || '');
  if (uci === want || m.san.includes('#')) {
    S0.busy = true; pzPlay(uci); S0.i++;
    if (S0.i >= S0.pz.moves.length || m.san.includes('#')) return pzDone(!S0.failed);
    pzMsg(`<div class="why good"><b>${esc(m.san)} is right.</b><p>Keep going: find the next move.</p></div>`); sound.play('good');
    await sleep(450 + PREFS.ms);
    if (PZS !== S0) return;
    pzPlay(S0.pz.moves[S0.i]); S0.i++; S0.busy = false; return;
  }
  // Wrong: put the piece back and say why it doesn't work.
  S0.failed = true; board.set(fen, { last: S0.last, check: checkOf(S0.c) }); sound.play('bad');
  pzMsg(`<div class="why bad"><b>Not ${esc(m.san)}.</b><p id="pzwhy">Checking why…</p><p class="tiny">Try again, or use a hint.</p></div>`);
  const c2 = new Chess(fen); c2.move(m.san);
  let txt = '';
  if (c2.isStalemate()) txt = `${m.san} is stalemate: their king has no moves but isn't in check, so it's only a draw.`;
  else if (c2.isDraw()) txt = `${m.san} lets the game end in a draw.`;
  else {
    try {
      const e = await evaluate(c2.fen(), 'depth 12 movetime 500'), r = e?.best && moveOf(c2.fen(), e.best);
      if (r) { const why = whyGood(c2.fen(), r, e, 30, 2); txt = `After ${m.san}, they answer ${r.san}. ${why.join(' ')}`.trim(); }
    } catch {}
  }
  if (!txt) txt = "It doesn't win anything by force. Look at checks, captures and threats first.";
  if (PZS === S0 && $('#pzwhy')) $('#pzwhy').textContent = txt;
}
function pzDone(clean) {
  const S0 = PZS; S0.done = true; S0.busy = false;
  const p = pzStats(), old = p.r, exp = 1 / (1 + Math.pow(10, (S0.pz.rating - p.r) / 400)), K = p.n < 20 ? 40 : 20;
  p.r = clamp(Math.round(p.r + K * ((clean ? 1 : 0) - exp)), 100, 3200); p.n++;
  if (clean) { p.solved++; p.streak++; p.best = Math.max(p.best, p.streak); } else p.streak = 0;
  setTimeout(() => markDay(800));
  p.seen[S0.pz.id] = 1; if (S0.daily && p.daily) {
    if (!p.daily.done) { const s = p.dst; p.dst = { d: dayKey(), n: s?.d === dayKey() ? s.n : s?.d === dayKey(Date.now() - DAY) ? s.n + 1 : 1 }; }
    p.daily.done = true; p.daily.ok = clean;
  }
  if (S0.review || !clean) srsMark('pz:' + S0.pz.id, clean);
  store.set('puz', p);
  if (clean) sound.play('good');
  // The whole answer, the ideas behind it, and why the first move works.
  const c = new Chess(S0.pz.fen); c.move({ from: S0.pz.moves[0].slice(0, 2), to: S0.pz.moves[0].slice(2, 4), promotion: S0.pz.moves[0][4] });
  const fen1 = c.fen(), sans = [];
  for (const u of S0.pz.moves.slice(1)) { try { sans.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san); } catch { break; } }
  const n0 = +fen1.split(' ')[5], blackFirst = fen1.split(' ')[1] === 'b';
  const line = sans.map((s, i) => { const w = blackFirst ? i % 2 === 1 : i % 2 === 0, no = n0 + Math.floor((i + (blackFirst ? 1 : 0)) / 2); return (w ? `${no}. ` : i === 0 ? `${no}… ` : '') + s; }).join(' ');
  const mt = S0.pz.themes.find(t => /^mateIn\d$/.test(t)), sign = S0.user === 'w' ? 1 : -1;
  const ev = { cp: mt ? 10000 * sign : 400 * sign, mate: mt ? +mt.slice(-1) * sign : null, pv: S0.pz.moves.slice(1) };
  let first = null; try { first = new Chess(fen1).move({ from: S0.pz.moves[1].slice(0, 2), to: S0.pz.moves[1].slice(2, 4), promotion: S0.pz.moves[1][4] }); } catch {}
  const why = first ? whyGood(fen1, first, ev, 30, 3) : [];
  const ideas = S0.pz.themes.map(t => TH[t]).filter(Boolean).slice(0, 3);
  const delta = p.r - old;
  pzMsg(`<div class="why ${clean ? 'good' : ''} pexp"><b>${clean ? 'Solved!' : 'The answer'}</b><p class="pzline">${esc(line)}</p>
    ${why.length ? `<p><b>Why ${esc(first.san)} works:</b> ${why.join(' ')}</p>` : ''}
    ${ideas.length ? `<ul class="pzideas">${ideas.map(([l, id, w]) => `<li>${id ? `<button type="button" class="wlink" data-word="${id}">${l}</button>` : `<b>${l}</b>`}: ${w}</li>`).join('')}</ul>` : ''}
    <p class="tiny">Puzzle rated ${S0.pz.rating}. Your rating ${Math.round(old)} → ${p.r} (${delta >= 0 ? '+' : ''}${delta}).${S0.daily && p.dst?.n > 1 ? ` Daily puzzle ${p.dst.n} days in a row.` : ''}</p></div>`);
  pzCtl();
}

// ---------- Tappable chess words: key terms in explanations open a short explainer ----------
const WORD_RX = [
  ['fork(?:s|ed|ing)?', 'fork'], ['pin(?:s|ned)?', 'pin'], ['skewer(?:s|ed)?', 'skewer'], ['discovered (?:attack|check)', 'discovered'], ['double check', 'doublecheck'],
  ['hanging|hangs|hung|en prise', 'hanging'], ['the exchange', 'exchange'], ['trade(?:s|d)?|trading', 'trade'], ['sacrifice(?:s|d)?', 'sac'], ['deflect(?:ion|s|ed)?', 'deflection'],
  ['overload(?:ed)?', 'overloaded'], ['x-rays?', 'xray'], ['zwischenzug|in-between move', 'zwischenzug'], ['desperado', 'desperado'], ['tempo|tempi', 'tempo'],
  ['back[- ]rank', 'backrank'], ['smothered mate', 'smothered'], ['(?:check)?mate in \\d+', 'mateinx'], ['passed pawns?|passer', 'passed'], ['isolated pawns?|isolani', 'isolated'],
  ['doubled pawns?', 'doubled'], ['pawn chain', 'chain'], ['en passant', 'enpassant'], ['development|develop(?:s|ed|ing)?', 'development'], ['fianchetto(?:ed)?', 'fianchetto'],
  ['outposts?', 'outpost'], ['(?:half-)?open files?', 'openfile'], ['bishop pair', 'bishoppair'], ['initiative', 'initiative'], ['compensation', 'compensation'],
  ['prophylaxis|prophylactic', 'prophylaxis'], ['weak squares?', 'weakness'], ['opposition', 'opposition'], ['zugzwang', 'zugzwang'], ['stalemate', 'stalemate'],
  ['perpetual(?: check)?', 'perpetual'], ['fortress', 'fortress'], ['castl(?:e|es|ed|ing)', 'castle'], ['promot(?:e|es|ed|ing|ion)', 'promotion'], ['gambit', 'gambit'], ['time trouble', 'timetrouble'],
];
const WRX = new RegExp('\\b(?:' + WORD_RX.map(([s]) => `(${s})`).join('|') + ')\\b', 'gi');
const WORDY = '#coachBox, #tipBox, #whyBox, #cline, #dans, #pzmsg, #lnote, .goalcard, .lside .steps, .pexp';
function wordify(root) {
  const used = new Set([...root.querySelectorAll('.wlink')].map(b => b.dataset.word));
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement?.closest('button, a, input, summary, .tag, .chip, .pzline, h1, h2, h3') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
  for (const n of nodes) {
    const t = n.nodeValue; let m, last = 0, frag = null; WRX.lastIndex = 0;
    while ((m = WRX.exec(t))) {
      const id = WORD_RX[m.slice(1).findIndex(x => x != null)][1];
      if (used.has(id)) continue; used.add(id);
      frag ||= document.createDocumentFragment();
      frag.append(t.slice(last, m.index));
      const b = document.createElement('button'); b.type = 'button'; b.className = 'wlink'; b.dataset.word = id; b.textContent = m[0]; frag.append(b);
      last = m.index + m[0].length;
    }
    if (frag) { frag.append(t.slice(last)); n.replaceWith(frag); }
  }
}
let wordT = 0;
new MutationObserver(() => { clearTimeout(wordT); wordT = setTimeout(() => $$(WORDY).forEach(wordify), 40); }).observe(document.getElementById('app'), { childList: true, subtree: true });
document.addEventListener('click', e => { const b = e.target.closest?.('.wlink'); if (b) { e.preventDefault(); e.stopPropagation(); wordSheet(b.dataset.word); } }, true);
function wordSheet(id) {
  const w = WORDS.find(x => x.id === id); if (!w) return;
  const busy = ['game', 'puzzle', 'drill', 'lesson'].includes(view);
  const sh = openSheet(`<p class="opl">Chess word</p><h2>${w.word}</h2><p class="lead">${w.short}</p>
    <div class="wsec"><b>What it means</b><p>${w.what}</p></div><div class="wsec"><b>Why it matters</b><p>${w.why}</p></div>
    <div class="stack"><button class="btn big" id="wcl">Got it</button>${busy ? '' : `<button class="btn big" id="wfull">${w.fen ? 'See it on a board' : 'Read more'}</button>`}</div>`);
  sh.querySelector('#wcl').onclick = closeSheet;
  sh.querySelector('#wfull')?.addEventListener('click', () => { closeSheet(); showWord(id); });
}

// ---------- Chess words ----------
function showWords(q = '') {
  const seen = store.get('wordsSeen', {}), qb = store.get('wordQuiz', { best: 0 });
  screen('words', `${topbar('Chess words')}
    <div class="wordtop"><p class="sub">The words strong players and commentators use, in plain language. ${Object.keys(seen).length} of ${WORDS.length} read.</p>
      <div class="wordbar"><input class="wsearch" id="wq" type="search" placeholder="Search, like fork or pin" value="${esc(q)}" aria-label="Search chess words"><button class="btn primary" id="wquiz">Quiz me${qb.best ? ` · best ${qb.best}` : ''}</button></div></div>
    <div id="wlist"></div>`, { wide: true, nav: 'learn' });
  const draw = () => {
    const t = $('#wq').value.trim().toLowerCase();
    const hit = w => !t || (w.word + ' ' + (w.aka || '') + ' ' + w.short).toLowerCase().includes(t);
    const h = WORD_GROUPS.map(g => { const ws = WORDS.filter(w => w.group === g && hit(w)); return ws.length ? `<div class="h">${g}</div><div class="wgrid">${ws.map(w => `<button class="wcard" data-w="${w.id}"><b>${w.word}${seen[w.id] ? ' <span class="wseen">Read</span>' : ''}</b><small>${w.short}</small></button>`).join('')}</div>` : ''; }).join('');
    $('#wlist').innerHTML = h || `<p class="hintline">No word matches "${esc(t)}". Try a shorter search.</p>`;
    $$('[data-w]').forEach(b => b.onclick = () => showWord(b.dataset.w));
  };
  $('#wq').addEventListener('input', draw);
  $('#wquiz').onclick = wordQuiz;
  draw();
}
function showWord(id) {
  const i = WORDS.findIndex(w => w.id === id); if (i < 0) return;
  const w = WORDS[i], seen = store.get('wordsSeen', {}); seen[id] = 1; store.set('wordsSeen', seen);
  const prev = WORDS[(i - 1 + WORDS.length) % WORDS.length], next = WORDS[(i + 1) % WORDS.length];
  const text = `<p class="opl">${w.group}</p><h2 class="wtitle">${w.word}</h2>${w.aka ? `<p class="tiny">Also called: ${w.aka}</p>` : ''}
    <p class="lead">${w.short}</p>
    <div class="wsec"><b>What it means</b><p>${w.what}</p></div>
    ${w.look ? `<div class="wsec"><b>On the board</b><p>${w.look}</p></div>` : ''}
    <div class="wsec"><b>Why it matters</b><p>${w.why}</p></div>
    <div class="wsec"><b>How you'll hear it</b><p class="wsay">${w.say}</p></div>
    <div class="nav"><button class="btn" id="wprev" aria-label="Previous word">${I('back')} ${prev.word}</button><button class="btn" id="wnext" aria-label="Next word">${next.word} ${I('next')}</button></div>`;
  screen('word', `${topbar(w.word)}
    ${w.fen ? `<div class="lesson"><div class="lboard"><div id="board"></div></div><div class="lside">${text}</div></div>` : `<div class="wonly">${text}</div>`}`, { wide: true, nav: 'learn' });
  if (w.fen) {
    board = new Board($('#board'), { static: true });
    board.setFlip(false); board.set(w.fen, { animate: false }); board.deal();
    board.setArrows((w.arrows || []).map(([f, t, c]) => ({ from: f, to: t, color: c === 'red' ? 'bad' : c })));
  }
  $('#wprev').onclick = () => showWord(prev.id);
  $('#wnext').onclick = () => showWord(next.id);
}
function wordQuiz() {
  let streak = 0, right = 0, total = 0, last = null;
  const qb = store.get('wordQuiz', { best: 0 });
  screen('wquiz', `${topbar('Chess words quiz')}
    <div class="wonly"><div class="dstats"><span class="chip" id="wqs">Streak 0</span><span class="chip">Best ${qb.best}</span><span class="chip" id="wqr">0/0</span></div>
      <div id="wqbox"></div></div>`, { wide: true, nav: 'learn' });
  const ask = () => {
    let w; do w = WORDS[Math.floor(Math.random() * WORDS.length)]; while (w === last); last = w;
    const others = WORDS.filter(x => x !== w && x.group === w.group).sort(() => Math.random() - .5);
    const pool = [...others, ...WORDS.filter(x => x !== w && x.group !== w.group).sort(() => Math.random() - .5)].slice(0, 3);
    const opts = [w, ...pool].sort(() => Math.random() - .5);
    $('#wqbox').innerHTML = `<p class="opl">Which word means…</p><p class="lead wq">${w.short.replace(new RegExp(String.raw`\b${w.word.replace(/^The /, '').split(/[ ,(]/)[0]}\b`, 'ig'), "___")}</p>
      <div class="wopts">${opts.map(o => `<button class="btn big" data-o="${o.id}">${o.word}</button>`).join('')}</div><div id="wqa"></div>`;
    $$('[data-o]').forEach(b => b.onclick = () => {
      const ok = b.dataset.o === w.id, pickd = WORDS.find(x => x.id === b.dataset.o);
      total++; if (ok) { right++; streak++; } else streak = 0;
      if (streak > qb.best) { qb.best = streak; store.set('wordQuiz', qb); }
      sound.play(ok ? 'good' : 'bad');
      $$('[data-o]').forEach(x => { x.disabled = true; x.classList.toggle('good', x.dataset.o === w.id); x.classList.toggle('bad', x === b && !ok); });
      $('#wqs').textContent = `Streak ${streak}`; $('#wqr').textContent = `${right}/${total}`;
      $('#wqa').innerHTML = `<div class="wsec ${ok ? 'wok' : 'wno'}"><b>${ok ? 'Right!' : `Not quite. It's ${w.word}.`}</b><p>${w.what}</p>${ok ? '' : `<p class="tiny">${pickd.word} means: ${pickd.short}</p>`}</div>
        <div class="stack"><button class="btn primary big" id="wqn">Next question</button><button class="btn" id="wqread">Read about ${w.word}</button></div>`;
      $('#wqn').onclick = ask; $('#wqread').onclick = () => showWord(w.id);
    });
  };
  ask();
}
function sitBody(s) { return `<p class="lead">${s.when}</p><ol class="steps">${s.steps.map(([t, x]) => `<li><b>${t}</b><span>${x}</span></li>`).join('')}</ol>`; }
function sitSheet(s) { const sh = openSheet(`<h2>${s.title}</h2>${sitBody(s)}<div class="stack"><button class="btn big" id="cl">Got it</button></div>`); sh.querySelector('#cl').onclick = closeSheet; }
function showSituation(id) {
  const s = SITUATIONS.find(x => x.id === id); if (!s) return;
  screen('situation', `${topbar(s.title)}
    <div class="lesson"><div class="lboard"><div id="board"></div></div><div class="lside">${sitBody(s)}
      <div class="stack"><button class="btn primary big" id="prac">${I('play')} Practice this position vs ${BOTS[S.bot].name}</button><p class="tiny">Change the bot in Play.</p></div></div></div>`, { wide: true, nav: 'learn' });
  board = new Board($('#board'), { static: true });
  board.setFlip(s.side === 'b'); board.set(s.fen, { animate: false }); board.deal();
  board.setArrows(s.arrows.map(([f, t, c]) => ({ from: f, to: t, color: c === 'red' ? 'bad' : c })));
  $('#prac').onclick = () => startGame({ mode: 'bot', bot: S.bot, user: s.fen.split(' ')[1], fen: s.fen });
}

// ---------- Drills ----------
function startDrill(id) {
  const d = DRILLS[id]; if (!d) return;
  const st = store.get('drills', {})[id] || { right: 0, total: 0, best: 0 };
  screen('drill', `${topbar(d.title)}
    <div class="lesson"><div class="lboard"><div id="board"></div></div>
      <div class="lside"><div class="dhead"><p class="lead" id="dq">${d.desc}</p><div class="dstats"><span class="chip" id="dstreak">Streak 0</span><span class="chip">Best ${st.best}</span><span class="chip" id="dscore">${st.right}/${st.total}</span></div></div>
      <div id="dans"></div><div class="controls" id="dctl"></div></div></div>`, { wide: true, focus: true, nav: 'learn' });
  D = { id, d, streak: 0, st };
  board = new Board($('#board'), { movable: () => D?.p && !D.done && D.d.type !== 'choice' ? D.c.turn() : null, dests: sq => D.c.moves({ square: sq, verbose: true }).map(m => ({ to: m.to, promotion: m.promotion })), onMove: drillMove });
  nextDrill();
}
function drillStats(ok) {
  const all = store.get('drills', {}), st = all[D.id] || { right: 0, total: 0, best: 0 };
  st.total++; if (ok) { st.right++; D.streak++; st.best = Math.max(st.best, D.streak); } else D.streak = 0;
  all[D.id] = st; store.set('drills', all); D.st = st;
  $('#dstreak').textContent = `Streak ${D.streak}`; $('#dscore').textContent = `${st.right}/${st.total}`;
  $('#dstreak').classList.toggle('hot', D.streak >= 3);
}
async function nextDrill() {
  if (!D) return;
  D.done = false; D.tries = 0; D.played = null; D.picked = null;
  $('#dans').innerHTML = '<p class="sub">Setting up…</p>'; $('#dctl').innerHTML = '';
  await sleep(30);
  let p;
  if (D.id === 'mine') {
    const pool = [], me = D;
    // Games in random order, stopping once there are a few positions: quick even with hundreds of games.
    const gs = store.get('games', []).filter(g => g.review?.v === 3).sort(() => Math.random() - .5);
    for (const g of gs) {
      if (pool.length >= 6) break;
      let det; try { det = await detOf(g); } catch { continue; }
      if (D !== me || view !== 'drill') return;
      const rp = replay(g.sans, g.start);
      det.forEach((d, i) => { if (mine(g).has(d.mover) && ['blunder', 'mistake', 'miss', 'missedWin'].includes(d.cls)) pool.push({ fen: rp.fens[i], ev0: g.review.ev[i], san: rp.moves[i].san, best: d.bestSan, why: d.goodWhy }); });
    }
    if (!pool.length) { $('#dans').innerHTML = `<p class="sub">No mistakes to practice yet. Play a game, open its review, and the positions where you went wrong show up here.</p>`; $('#dctl').innerHTML = `<button class="btn primary" id="dplay">${I('play')} Play a bot</button>`; $('#dplay').onclick = showBots; return; }
    p = pool[Math.floor(Math.random() * pool.length)];
  } else p = D.d.gen();
  if (!p) { $('#dans').innerHTML = '<p class="sub">Could not make a puzzle. Try again.</p>'; return; }
  D.p = p; D.c = new Chess(p.fen);
  const turn = D.c.turn();
  board.setFlip(D.d.type !== 'choice' && turn === 'b'); board.set(p.fen, { animate: false, check: checkOf(D.c) }); board.setArrows([]); board.deal();
  const side = turn === 'w' ? 'White' : 'Black';
  $('#dq').innerHTML = { count: 'Who is ahead in material, and by how much?', checks: `${side} to move. How many different checks can ${side} give?`, free: `${side} to move. Find a capture that wins material.`, mate: `${side} to move. Find checkmate in one.`, mine: `${side} to move. In your game you played <b>${esc(p.san)}</b>. Find a better move.` }[D.id];
  if (D.d.type === 'choice') {
    $('#dans').innerHTML = `<div class="choices">${p.options.map(o => `<button class="btn big" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    $$('[data-o]').forEach(b => b.onclick = () => drillChoice(b));
  } else $('#dans').innerHTML = `<p class="sub">Make your move on the board.</p>`;
  $('#dctl').innerHTML = `<button class="btn" id="dshow">${I('eye')} Show answer</button><button class="btn" id="dskip">Skip ${I('next')}</button>`;
  $('#dshow').onclick = () => drillReveal(false); $('#dskip').onclick = nextDrill;
}
function drillChoice(b) {
  if (D.done) return;
  const ok = b.dataset.o === D.p.answer; D.picked = b.dataset.o;
  $$('[data-o]').forEach(x => { x.disabled = true; if (x.dataset.o === D.p.answer) x.classList.add('right'); });
  if (!ok) b.classList.add('wrong');
  sound.play(ok ? 'good' : 'bad'); drillStats(ok); drillReveal(ok, true);
}
function drillReveal(ok, answered) {
  if (!D?.p) return;
  if (!answered && !D.done) drillStats(false);
  D.done = true; const p = D.p;
  let html = '';
  const lines = a => a.map(t => `<span class="why1">${t}</span>`).join('');
  const picked = !ok && D.picked ? [`You picked <b>${esc(D.picked)}</b>.`] : [];
  if (D.id === 'count') html = lines([...picked, esc(materialLine(p.fen, 'w')), esc(materialLine(p.fen, 'b')),
    p.answer === 'Equal' ? 'Both sides have the same, so material is <b>equal</b>.' : `${p.w > p.b ? 'White' : 'Black'} has ${Math.abs(p.w - p.b)} more, so it's <b>${esc(p.answer)}</b>.`]);
  else if (D.id === 'checks') {
    html = lines([...picked, p.checks.length ? `There ${p.checks.length === 1 ? 'is' : 'are'} <b>${p.checks.length}</b>:` : 'There are <b>no</b> checks: no move puts the enemy king under attack.',
      ...p.checks.map(c => esc(checkWhy(p.fen, c.from + c.to + (c.san.includes('=') ? c.san.split('=')[1][0].toLowerCase() : ''))))]);
    board.setArrows(p.checks.map(c => ({ from: c.from, to: c.to, color: 'green' })));
  }
  else if (D.id === 'mate') { html = lines(p.answers.map(u => esc(mateWhy(p.fen, u)))); board.setArrows(p.answers.map(u => ({ from: u.slice(0, 2), to: u.slice(2, 4), color: 'best' }))); }
  else if (D.id === 'mine') { html = `Better was <b>${esc(p.best)}</b>. <ul class="why">${p.why.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`; const u = p.ev0.best; if (u) board.setArrows([{ from: u.slice(0, 2), to: u.slice(2, 4), color: 'best' }]); }
  else if (D.id === 'free') {
    const list = ok && D.played ? [D.played] : p.answers;
    html = list.map(u => `<span class="why1">${esc(captureWhy(p.fen, u))}</span>`).join('');
    board.setArrows(p.answers.map(u => ({ from: u.slice(0, 2), to: u.slice(2, 4), color: 'best' })));
  }
  else { html = `${p.sans.length > 1 ? 'Answers' : 'Answer'}: <b>${p.sans.map(esc).join(', ')}</b>.`; board.setArrows(p.answers.map(u => ({ from: u.slice(0, 2), to: u.slice(2, 4), color: 'best' }))); }
  $('#dans').innerHTML = `<div class="dres ${ok ? 'ok' : 'no'}"><b>${ok ? pick(['Correct!', 'Nice!', 'Exactly!']) : answered ? 'Not quite.' : 'Here it is.'}</b><p>${html}</p></div>` + ($('#dans .choices')?.outerHTML || '');
  $('#dctl').innerHTML = `<button class="btn primary big" id="dnext">Next ${I('next')}</button>`;
  $('#dnext').onclick = nextDrill;
}
// Counting points: every piece listed with its value, so the total is easy to follow.
function materialLine(fen, color) {
  const n = { q: 0, r: 0, b: 0, n: 0, p: 0 };
  for (const ch of fen.split(' ')[0]) { const t = ch.toLowerCase(); if (n[t] != null && (ch === t) === (color === 'b')) n[t]++; }
  const parts = ['q', 'r', 'b', 'n', 'p'].filter(t => n[t]).map(t => `${n[t]} ${NAME[t]}${n[t] > 1 ? 's' : ''} (${n[t]} × ${VAL[t]} = ${n[t] * VAL[t]})`);
  const total = ['q', 'r', 'b', 'n', 'p'].reduce((s, t) => s + n[t] * VAL[t], 0);
  return `${color === 'w' ? 'White' : 'Black'}: ${parts.join(' + ') || 'only the king'} = ${total} points.`;
}
// Why a move gives check: which piece attacks the king, and from where (including discovered checks).
function checkWhy(fen, u) {
  const c = new Chess(fen); let m;
  try { m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }); } catch { return ''; }
  const them = m.color === 'w' ? 'b' : 'w', k = kingSq(c, them), att = typeof c.attackers === 'function' ? c.attackers(k, m.color) : [];
  const mover = m.flags.includes('k') ? m.to.replace(/^g/, 'f').replace(/^c/, 'd') : m.to;
  const direct = att.includes(m.to) || att.includes(mover), others = att.filter(s => s !== m.to && s !== mover);
  const name = s => NAME[c.get(s)?.type] || 'piece';
  const bits = [];
  if (direct) bits.push(`the ${m.flags.includes('k') || m.flags.includes('q') ? 'rook' : NAME[m.promotion || m.piece]} attacks the king on ${k}`);
  if (others.length) bits.push(`moving it uncovers an attack by the ${name(others[0])} on ${others[0]} (a discovered check)`);
  return `${m.san}: ${bits.join(', and ') || 'the king is attacked'}.`;
}
// A full, specific explanation of a checkmate: who gives check, why the check can't be blocked or taken,
// and why every escape square is closed (grouped by the piece that covers it).
function mateDetail(c, m) {
  const me = m.color, them = me === 'w' ? 'b' : 'w', k = kingSq(c, them), at = (s, col, b = c) => b.attackers(s, col);
  const P = (s, b = c) => { const p = b.get(s); return p ? `${NAME[p.type]} on ${s}` : s; };
  const checkers = at(k, me), out = [];
  if (checkers.length > 1) out.push(`It's a double check (the ${P(checkers[0])} and the ${P(checkers[1])}), so the only way out would be a king move.`);
  else {
    const cs = checkers[0], cp = c.get(cs);
    out.push(`The ${P(cs)} gives check to the king on ${k}${cs !== m.to ? ' (a discovered check: moving another piece opened the line)' : ''}.`);
    // block?
    const kf = k.charCodeAt(0), kr = +k[1], sf = cs.charCodeAt(0), sr = +cs[1], adj = Math.max(Math.abs(kf - sf), Math.abs(kr - sr)) === 1;
    out.push(cp.type === 'n' ? 'A knight check can never be blocked.' : cp.type === 'p' ? 'A pawn check can never be blocked.' : adj ? 'The checking piece is right next to the king, so there is nothing to block with.' : 'No piece can step in between to block it.');
    // capture?
    const takers = at(cs, them).filter(s => s !== k), defended = at(cs, me);
    if (at(cs, them).includes(k) && defended.length) out.push(`The king can't take it, because the ${P(defended[0])} protects it.`);
    else if (!takers.length) out.push('Nothing can take the checking piece.');
    else out.push(`The ${P(takers[0])} can't take it without leaving its own king in check.`);
  }
  // escape squares
  const b2 = new Chess(c.fen()); b2.remove(k);
  const byCover = new Map(), own = [], takeNo = [];
  for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) {
    if (!df && !dr) continue;
    const f = String.fromCharCode(k.charCodeAt(0) + df), r = +k[1] + dr; if (f < 'a' || f > 'h' || r < 1 || r > 8) continue;
    const s = f + r, p = c.get(s);
    if (p && p.color === them) { own.push(s); continue; }
    const cov = at(s, me, b2)[0]; if (!cov) continue;
    if (p && checkers.includes(s)) continue; // already explained above
    if (p) { takeNo.push(`taking the ${NAME[p.type]} on ${s} isn't allowed because the ${P(cov, b2)} protects it`); continue; }
    const key = P(cov, b2); byCover.set(key, [...(byCover.get(key) || []), s]);
  }
  const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
  const parts = [...byCover].map(([who, sq]) => `${list(sq)} ${sq.length > 1 ? 'are' : 'is'} covered by the ${who}`);
  if (own.length) parts.push(`${list(own)} ${own.length > 1 ? 'are' : 'is'} blocked by its own ${own.length > 1 ? 'pieces' : NAME[c.get(own[0]).type]}`);
  parts.push(...takeNo);
  if (parts.length) out.push(`The king can't escape: ${parts.join('; ')}.`);
  return `${m.san} is checkmate. ${out.join(' ')}`;
}
// Why a move is or isn't checkmate.
function mateWhy(fen, u) {
  const c = new Chess(fen); let m;
  try { m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }); } catch { return ''; }
  if (c.isCheckmate()) return mateDetail(c, m);
  if (c.inCheck()) {
    const rep = c.moves({ verbose: true }), kingMove = rep.find(x => x.piece === 'k'), cap = rep.find(x => x.to === m.to), block = rep.find(x => x.piece !== 'k' && x.to !== m.to);
    const way = kingMove ? `the king can step to ${kingMove.to} (${kingMove.san})` : cap ? `the checking piece can be taken (${cap.san})` : block ? `the check can be blocked (${block.san})` : 'there is a way out';
    return `${m.san} is check, but not mate: ${way}.`;
  }
  return `${m.san} isn't even check, so it can't be checkmate. Checkmate always starts with a check.`;
}
// Why a capture is (or isn't) a free piece: what it takes, what can take back, and the net result in points.
function captureWhy(fen, u) {
  const c = new Chess(fen); let m;
  try { m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }); } catch { return ''; }
  if (m.san.includes('#')) return `${m.san} is checkmate!`;
  if (!m.captured) return `${m.san} doesn't take anything. Look for a capture.`;
  const won = VAL[m.captured], mine = VAL[m.piece] || 0, what = `${m.san} takes the ${NAME[m.captured]} (${won})`;
  const backs = c.moves({ verbose: true }).filter(x => x.to === m.to).sort((a, b) => VAL[a.piece] - VAL[b.piece]);
  if (!backs.length) return won >= 3 ? `${what} and nothing can take back, so it's a free piece.` : `${what} for free, but that's only a pawn. There's a bigger piece to win.`;
  const r = backs[0], net = won - mine, back = `the ${NAME[r.piece]} on ${r.from} can take back (${r.san})`;
  if (net >= 2) return `${what}. Then ${back} and win your ${NAME[m.piece]} (${mine}), but you still come out ${net} points ahead.`;
  if (net >= 0) return `${what}, but ${back} and win your ${NAME[m.piece]} (${mine}). That's ${net ? `only ${net} point up` : 'an even trade'}, not a free piece.`;
  return `${what}, but ${back} and win your ${NAME[m.piece]} (${mine}). You'd lose ${-net} points.`;
}
async function drillMove(from, to, promotion) {
  if (!D?.p || D.done) return;
  const fen = D.c.fen();
  let mv; try { mv = D.c.move({ from, to, promotion }); } catch { board.set(fen); return; }
  board.set(D.c.fen(), { last: { from, to }, check: checkOf(D.c) }); moveSound(mv, D.c);
  let ok;
  if (D.id === 'mine') {
    $('#dans').innerHTML = '<p class="sub">Checking…</p>';
    ok = uciOf(mv) === D.p.ev0.best;
    D.lastEv = null;
    if (!ok) { try { const ev = await evaluate(D.c.fen(), 'depth 12 movetime 600'); D.lastEv = ev; ok = !!ev && lossFor(D.p.ev0, ev, mv.color) < 4; } catch {} }
    if (!D) return;
  } else ok = D.p.answers.includes(from + to);
  D.played = from + to + (promotion || '');
  if (ok) { sound.play('good'); drillStats(D.tries === 0); drillReveal(true, true); return; }
  D.tries++; sound.play('bad');
  const why = D.id === 'free' ? captureWhy(fen, D.played) : D.id === 'mate' ? mateWhy(fen, D.played)
    : D.id === 'mine' ? `${mv.san} isn't it: after it, ${D.lastEv ? standing(D.lastEv) : 'you still lose ground'}. Look for a move that keeps more.`
    : `${mv.san} doesn't do it.`;
  $('#dans').innerHTML = `<div class="dres no"><b>Not that one.</b><p>${esc(why)} Try again${D.tries >= 2 ? ', or tap Show answer' : ''}.</p></div>`;
  setTimeout(() => { if (D && !D.done) { D.c = new Chess(D.p.fen); board.set(D.p.fen, { check: checkOf(D.c) }); } }, 800);
}

// ---------- Openings ----------
// ---------- Guess the move: play through famous old games as the winner and guess each of their moves. 2 points for
// the move that was played, 1 if the engine rates yours just as good (within 0.3 pawns). The game always goes on with
// the real move.
let GM = null;
function showClassics() {
  const best = store.get('guessBest', {});
  screen('classics', `${topbar('Guess the move')}<p class="sub pgsub">Play through famous old games as the winner and guess each move. 2 points for the move that was played, 1 if the engine says yours is just as good.</p>
    <div class="oplist">${CLASSICS.map(g => `<button class="oprow clrow" data-cl="${g.id}"><div class="opt"><div class="opn"><b>${esc(g.title)}</b><span class="eco">${g.year}</span></div><p class="opm">${esc(g.white)} vs ${esc(g.black)}</p><small>${esc(g.blurb)}</small><span class="chips"><span class="chip">You play ${g.side === 'w' ? 'White' : 'Black'}</span>${best[g.id] != null ? `<span class="chip ok">Best ${best[g.id]}%</span>` : ''}</span></div>${I('next')}</button>`).join('')}</div>`, { wide: true, nav: 'learn' });
  $$('[data-cl]').forEach(b => b.onclick = () => startGuess(b.dataset.cl));
}
const gmWho = () => GM.g[GM.g.side === 'w' ? 'white' : 'black'];
const gmNote = i => GM.g.notes?.[`${Math.floor(i / 2) + 1}${i % 2 ? 'b' : 'w'}`] || '';
function startGuess(id) {
  const g = CLASSICS.find(x => x.id === id); if (!g) return;
  engine.start().catch(() => {});
  GM = { g, c: new Chess(), i: 0, pts: 0, max: 0, same: 0, n: 0, busy: true, msg: '' };
  screen('guess', `${topbar('Guess the move')}
    <div class="lesson"><div class="lboard"><div id="board"></div></div>
      <div class="lside"><div class="card"><b>${esc(g.title)}</b><p class="sub">${esc(g.white)} vs ${esc(g.black)}, ${esc(g.where)} ${g.year}. You play ${g.side === 'w' ? 'White' : 'Black'}.</p></div>
        <div id="gmsg" class="mcard"></div><div class="controls" id="gctl"></div><div class="lmoves" id="gmoves"></div></div></div>`, { wide: true, focus: true, nav: 'learn' });
  board = new Board($('#board'), { movable: () => GM && !GM.busy && GM.i < GM.g.sans.length && GM.c.turn() === GM.g.side ? GM.g.side : null, dests: sq => GM.c.moves({ square: sq, verbose: true }).map(m => ({ to: m.to, promotion: m.promotion })), onMove: guessMove });
  board.setFlip(g.side === 'b'); board.set(GM.c.fen(), { animate: false }); board.deal();
  gmDraw(); setTimeout(gmAuto, 700);
}
function gmPlay(san) { const m = GM.c.move(san); GM.i++; board.set(GM.c.fen(), { last: { from: m.from, to: m.to }, check: checkOf(GM.c) }); moveSound(m, GM.c); return m; }
async function gmAuto() {
  const g0 = GM;
  while (GM === g0 && view === 'guess' && GM.i < GM.g.sans.length && GM.c.turn() !== GM.g.side) {
    gmDraw(); await sleep(600); if (GM !== g0 || view !== 'guess') return;
    const i = GM.i; gmPlay(GM.g.sans[i]); const nt = gmNote(i); if (nt) GM.msg = `<p><b>${esc(GM.g.sans[i])}:</b> ${esc(nt)}</p>`;
  }
  if (GM !== g0 || view !== 'guess') return;
  if (GM.i >= GM.g.sans.length) return gmEnd();
  GM.busy = false; gmDraw();
}
async function gmNext(res, ply) {
  const g0 = GM, nt = gmNote(ply); GM.msg = res + (nt ? `<p>${esc(nt)}</p>` : '');
  if (GM.i >= GM.g.sans.length) return gmEnd();
  gmDraw(); await sleep(900); if (GM === g0) gmAuto();
}
async function guessMove(from, to, promotion) {
  if (!GM || GM.busy) return;
  const g0 = GM, ply = GM.i, fen = GM.c.fen(), real = new Chess(fen).move(GM.g.sans[ply]), t = new Chess(fen); let mine;
  try { mine = t.move({ from, to, promotion: promotion || 'q' }); } catch { return gmDraw(); }
  GM.busy = true; GM.n++; GM.max += 2;
  const uci = m => m.from + m.to + (m.promotion || ''), myU = uci(mine), realU = uci(real);
  if (myU === realU) { GM.pts += 2; GM.same++; gmPlay(real.san); sound.play('good'); return gmNext(`<p class="lmsg"><b>${esc(real.san)}: that's the move!</b> +2</p>`, ply); }
  board.set(t.fen(), { last: { from, to } }); GM.msg = '<p class="sub">Checking your move…</p>'; gmDraw();
  let d = null;
  try {
    const r = await engine.search(fen, `depth 12 movetime 700 searchmoves ${myU} ${realU}`, { MultiPV: 2, UCI_LimitStrength: 'false', 'Skill Level': 20 });
    const cp = s => s.type === 'cp' ? s.v : s.v > 0 ? 10000 - s.v * 10 : -10000 - s.v * 10, a = r?.all?.find(x => x.pv?.[0] === myU), b = r?.all?.find(x => x.pv?.[0] === realU);
    if (a && b) d = cp(a) - cp(b);
  } catch {}
  if (GM !== g0 || view !== 'guess') return;
  board.set(fen, { animate: false }); gmPlay(real.san);
  let res;
  if (d != null && d >= -30) { GM.pts += 1; res = `<p class="lmsg"><b>You played ${esc(mine.san)}.</b> ${d > 50 ? 'The engine likes yours even more than' : 'The engine says it is just as good as'} ${esc(real.san)}, the move played. +1</p>`; }
  else res = `<p><b>You played ${esc(mine.san)}.</b> ${esc(gmWho())} played <b>${esc(real.san)}</b>${d == null ? '' : d < -900 ? ', which wins by force' : `, about ${pawnsTxt(-d)} pawns better`}. +0</p>`;
  gmNext(res, ply);
}
function gmSkip() {
  if (!GM || GM.busy) return;
  GM.busy = true; GM.n++; GM.max += 2; const ply = GM.i, m = gmPlay(GM.g.sans[ply]);
  gmNext(`<p>The move was <b>${esc(m.san)}</b>. +0</p>`, ply);
}
function gmEnd() {
  const pct = Math.round(GM.pts / Math.max(1, GM.max) * 100), best = store.get('guessBest', {}), was = best[GM.g.id];
  if (was == null || pct > was) { best[GM.g.id] = pct; store.set('guessBest', best); }
  markDay(600); sound.play('good'); GM.busy = true;
  GM.msg += `<div class="why good"><b>${esc(GM.g.result)}</b><p>You scored ${GM.pts} of ${GM.max} (${pct}%) and found ${GM.same} of ${GM.n} moves exactly.${was != null && pct > was ? ' A new best!' : ''}</p></div>`;
  gmDraw();
}
function gmDraw() {
  if (view !== 'guess' || !GM) return;
  const done = GM.i >= GM.g.sans.length, yours = !done && GM.c.turn() === GM.g.side;
  $('#gmsg').innerHTML = `${GM.msg}${done ? '' : `<p class="sub">${yours ? (GM.busy ? '' : `Your move: what did ${esc(gmWho())} play here?`) : 'Their move…'}</p>`}<p class="tiny">Score ${GM.pts} of ${GM.max}</p>`;
  $('#gctl').innerHTML = done ? `<button class="btn primary" id="gAgain">${I('retry')} Play again</button><button class="btn" id="gList">More games</button>` : `<button class="btn" id="gShow"${yours && !GM.busy ? '' : ' disabled'}>Show the move</button>`;
  $('#gmoves').innerHTML = GM.g.sans.slice(0, GM.i).map((s, i) => `${i % 2 === 0 ? `${i / 2 + 1}. ` : ''}${esc(s)}`).join(' ');
  $('#gShow')?.addEventListener('click', gmSkip); $('#gAgain')?.addEventListener('click', () => startGuess(GM.g.id)); $('#gList')?.addEventListener('click', showClassics);
}

// ---------- My openings: pick the ones you play, then train them all in one go. One you slip on comes back again at
// the end of the same session and sooner next time (spaced repetition); ones you know come back less often.
const myOps = () => store.get('myOps', []).filter(id => OPENINGS.some(o => o.id === id));
const opDue = id => (store.get('srs', {})['op:' + id]?.due ?? 0) <= Date.now();
let TR = null;
function trainOps() {
  const ids = myOps(); if (!ids.length) return toast('Open an opening and tap Add to my openings first.');
  const s = store.get('srs', {}), due = k => s['op:' + k]?.due ?? 0;
  TR = { q: [...ids].sort((a, b) => due(a) - due(b)).slice(0, 6), i: 0, again: new Set() }; TR.n = TR.q.length;
  showLesson(TR.q[0], true, true);
}
function trainNext() {
  if (!TR) return;
  if (L?.wrong && !TR.again.has(L.o.id)) { TR.again.add(L.o.id); TR.q.push(L.o.id); }
  if (++TR.i >= TR.q.length) { const n = TR.n, a = TR.again.size; TR = null; toast(`Training done: ${n} opening${n > 1 ? 's' : ''}${a ? `, ${a} practiced twice` : ', no slips'}.`); return showOpenings(); }
  showLesson(TR.q[TR.i], true, true);
}
const myOpsCard = () => { const ids = myOps(), due = ids.filter(opDue).length;
  return `<div class="card myops"><div class="tips-h">My openings</div>${ids.length ? `<p class="sub">${ids.map(id => esc(OPENINGS.find(o => o.id === id).name)).join(' · ')}</p><p class="sub">${due ? `${due} ready to practice.` : 'All practiced. Each one comes back right before you would forget it.'}</p><div class="cact"><button class="btn sm primary" id="train">${I('play')} Train my openings</button></div>`
    : '<p class="sub">Open an opening and tap <b>Add to my openings</b>. Then train them all here in one go. The ones you slip on come back sooner.</p>'}</div>`; };
function showOpenings() {
  TR = null;
  const done = store.get('openingsDone', {});
  const nDone = OPENINGS.filter(o => done[o.id]).length;
  screen('openings', `${topbar('Openings')}<p class="sub pgsub">Learn the first moves and the idea behind each one, then quiz yourself. ${nDone} of ${OPENINGS.length} learned.</p>${myOpsCard()}
    <div class="opbar"><div class="opf"><span class="opl">Side</span>${seg('oside', [['all', 'Both'], ['w', 'White'], ['b', 'Black']], S.oside || 'all')}</div><div class="opf"><span class="opl">Level</span>${seg('olvl', [['all', 'All'], ['Beginner', 'Beginner'], ['Intermediate', 'Intermediate'], ['Advanced', 'Advanced']], S.olvl || 'all')}</div></div>
    <div id="opgrid"></div>
    <div class="card" style="margin-top:16px"><div class="tips-h"><span class="cav">${KN()}</span>Opening basics</div><p class="sub">Whatever you play: take the center, bring out knights and bishops, castle early, and don't move the same piece twice without a reason.</p><div style="margin-top:10px"><button class="btn sm" data-sit="opening">Read more</button></div></div>`, { wide: true });
  const order = { Beginner: 0, Intermediate: 1, Advanced: 2 };
  const firstMoves = o => o.moves.slice(0, 6).map((m, i) => (i % 2 ? '' : `${i / 2 + 1}.`) + m).join(' ') + (o.moves.length > 6 ? ' …' : '');
  const row = o => `<button class="oprow" data-op="${o.id}"><div class="opb" data-fen="${o.id}"></div>
    <div class="opt"><div class="opn"><b>${o.name}</b>${o.eco ? `<span class="eco">${o.eco}</span>` : ''}</div>
      <p class="opm">${esc(firstMoves(o))}</p><small>${o.blurb}</small>
      <span class="chips"><span class="chip">${o.level}</span><span class="chip">${o.moves.length} moves</span>${done[o.id] ? '<span class="chip ok">Learned ✓</span>' : ''}${myOps().includes(o.id) ? '<span class="chip">Mine</span>' : ''}</span></div>${I('next')}</button>`;
  const draw = () => {
    const side = S.oside || 'all', lvl = S.olvl || 'all';
    const list = OPENINGS.filter(o => (side === 'all' || o.side === side) && (lvl === 'all' || o.level === lvl)).sort((a, b) => order[a.level] - order[b.level]);
    const group = (s, title) => { const g = list.filter(o => o.side === s); return g.length ? `<div class="h">${title} <span class="faint">${g.length}</span></div><div class="oplist">${g.map(row).join('')}</div>` : ''; };
    $('#opgrid').innerHTML = (group('w', 'Openings for White') + group('b', 'Openings for Black')) || '<p class="sub" style="padding:16px 0">No openings match these filters.</p>';
    $$('[data-op]').forEach(b => b.onclick = () => showLesson(b.dataset.op));
    $$('.opb').forEach(el => { const o = OPENINGS.find(x => x.id === el.dataset.fen), c = new Chess(); for (const m of o.moves) c.move(m); const bb = new Board(el, { static: true }); bb.setFlip(o.side === 'b'); bb.set(c.fen(), { animate: false, last: lastOf(c) }); });
  };
  bindSeg('olvl', v => { S.olvl = v; draw(); });
  draw();
  bindSeg('oside', v => { S.oside = v; draw(); });
  $('#train')?.addEventListener('click', trainOps);
  $$('[data-sit]').forEach(b => b.onclick = () => showSituation(b.dataset.sit));
}
function showLesson(id, quiz = false, review = false) {
  const o = OPENINGS.find(x => x.id === id); if (!o) return;
  L = { o, line: -1, ply: 0, mode: quiz ? 'quiz' : 'learn', review };
  screen('lesson', `${topbar(o.name)}
    <div class="lesson"><div class="lboard"><div id="board"></div></div>
      <div class="lside"><div class="seg2">${seg('lmode', [['learn', 'Learn the moves'], ['quiz', 'Quiz me']], quiz ? 'quiz' : 'learn')}</div>
        <div id="llines" class="llines"></div>
        <div id="lnote" class="mcard"></div>
        <div class="nav" id="lnav"><button class="btn" data-l="first" aria-label="Start">${I('first')}</button><button class="btn" data-l="prev" aria-label="Back">${I('back')}</button><button class="btn" data-l="next" aria-label="Next">${I('next')}</button><button class="btn" data-l="last" aria-label="End">${I('last')}</button></div>
        <div class="lmoves" id="lmoves"></div>
        ${o.plan || o.face ? `<div class="card lplan">${o.plan ? `<p><b>Plan after the opening:</b> ${esc(o.plan)}</p>` : ''}${o.face ? `<p><b>If someone plays it against you:</b> ${esc(o.face)}</p>` : ''}</div>` : ''}
        <div class="stack"><button class="btn" id="lmine">${myOps().includes(o.id) ? 'Remove from my openings' : 'Add to my openings'}</button><button class="btn" id="lplay">${I('play')} Play from here vs ${BOTS[S.bot].name}</button></div></div></div>`, { wide: true, focus: true, nav: 'openings' });
  board = new Board($('#board'), { movable: () => L && !L.busy && L.ply < L.moves.length && new Chess(L.fens[L.ply]).turn() === L.o.side ? L.o.side : null, dests: sq => new Chess(L.fens[L.ply]).moves({ square: sq, verbose: true }).map(m => ({ to: m.to, promotion: m.promotion })), onMove: lessonMove });
  board.setFlip(o.side === 'b');
  setLine(quiz ? randomLine() : -1, 0);
  board.set(L.fens[0], { animate: false }); board.deal();
  $$('[data-l]').forEach(b => b.onclick = () => lessonGo(b.dataset.l));
  bindSeg('lmode', v => { L.mode = v; setLine(v === 'quiz' ? randomLine() : -1, 0); L.wrong = 0; L.msg = ''; L.showHint = false; lessonDraw(false); lessonAuto(900); });
  $('#lplay').onclick = () => startGame({ mode: 'bot', bot: S.bot, user: o.side, fen: L.fens[L.ply] });
  $('#lmine').onclick = e => { const m = store.get('myOps', []), k = m.indexOf(o.id); if (k < 0) m.push(o.id); else m.splice(k, 1); store.set('myOps', m);
    e.currentTarget.textContent = k < 0 ? 'Remove from my openings' : 'Add to my openings'; toast(k < 0 ? 'Added to My openings. Train them from the Openings page.' : 'Removed from My openings.'); };
  lessonDraw(false); lessonAuto(1200);
}
// Which line the lesson follows: -1 = main line, otherwise a variation. Quizzes pick one at random, so the other side
// doesn't always answer the same way.
function randomLine() { const n = L.o.vars?.length || 0; return n && Math.random() < .55 ? Math.floor(Math.random() * n) : -1; }
function setLine(k, ply) {
  const o = L.o, v = k >= 0 ? o.vars[k] : null, sans = v ? v.full : o.moves;
  const c = new Chess(), fens = [c.fen()], moves = [];
  for (const s of sans) { moves.push(c.move(s)); fens.push(c.fen()); }
  Object.assign(L, { line: k, v, fens, moves, notes: v ? v.fullNotes : o.notes, ply: clamp(ply, 0, moves.length) });
}
function lessonGo(k) {
  if (!L) return;
  if (L.mode === 'quiz') { if (k === 'first' || k === 'prev') { setLine(randomLine(), 0); L.wrong = 0; L.msg = ''; lessonDraw(); lessonAuto(); } return; }
  const n = L.moves.length, b = L.ply;
  L.ply = k === 'first' ? 0 : k === 'last' ? n : clamp(L.ply + (k === 'next' ? 1 : -1), 0, n);
  L.msg = '';
  if (L.ply !== b) { if (L.ply > b) moveSound(L.moves[L.ply - 1], new Chess(L.fens[L.ply])); else sound.play('move'); }
  lessonDraw();
}
function lessonDraw(animate = true) {
  if (view !== 'lesson' || !L) return;
  const { o, fens, moves, ply, v } = L, m = moves[ply - 1];
  board.set(fens[ply], { last: m ? { from: m.from, to: m.to } : null, check: checkOf(new Chess(fens[ply])), animate });
  const nextM = moves[ply];
  board.setArrows(L.mode === 'learn' && nextM ? [{ from: nextM.from, to: nextM.to, color: 'green' }] : L.mode === 'quiz' && L.showHint && nextM ? [{ from: nextM.from, to: nextM.to, color: 'hint' }] : []);
  // line picker (learn mode): the main line and every variation, each with its condition
  const ll = $('#llines');
  if (ll) {
    ll.innerHTML = L.mode === 'learn' && o.vars?.length ? `<div class="h">Lines</div><div class="lchips"><button class="lchip${L.line < 0 ? ' on' : ''}" data-line="-1">Main line</button>${o.vars.map((x, i) => `<button class="lchip${L.line === i ? ' on' : ''}" data-line="${i}">${esc(x.name)}</button>`).join('')}</div>` : '';
    ll.querySelectorAll('[data-line]').forEach(b => b.onclick = () => { const k = +b.dataset.line; setLine(k, k >= 0 ? o.vars[k].at : 0); L.msg = ''; sound.play('pop'); lessonDraw(false); lessonAuto(700); });
  }
  const note = $('#lnote'), cond = i => v && i === v.at ? `<p class="lwhen">${esc(v.when)}:</p>` : '';
  if (L.mode === 'learn') {
    const item = i => { const mm = moves[i]; return `<div class="lnote-i">${cond(i)}<div class="clh"><span class="tag ${mm.color === o.side ? 't-best' : 't-good'}">${mm.color === o.side ? 'Your move' : 'Their move'}</span><b>${plyNo(fens[0], i)} ${esc(mm.san)}</b></div><p>${esc(L.notes[i] || '')}</p></div>`; };
    const yourTurn = ply < moves.length && moves[ply].color === o.side;
    const head = v && ply === v.at ? `<div class="clh"><span class="tag t-explore">${esc(v.name)}</span></div><p class="lwhen">${esc(v.when)}.</p><p class="sub">The moves before this are the same as the main line.</p>` : `<div class="clh"><span class="tag t-explore">${o.side === 'w' ? 'You play White' : 'You play Black'}</span></div><p><b>${o.name}${v ? ': ' + esc(v.name) : ''}.</b> ${o.blurb}</p>`;
    note.innerHTML = (ply === 0 || (v && ply === v.at) ? head : (ply >= 2 && moves[ply - 2].color === o.side ? item(ply - 2) : '') + item(ply - 1))
      + (L.msg ? `<p class="lmsg">${L.msg}</p>` : '')
      + (ply >= moves.length ? `<p class="sub">That is the end of this line.${o.vars?.length ? ' Pick another line above, or' : ' Now'} try <b>Quiz me</b>.</p>` : yourTurn ? '<p class="sub">Your move: play the green arrow on the board.</p>' : '');
  } else {
    const lastOpp = ply > 0 && moves[ply - 1].color !== o.side && v && ply - 1 >= v.at ? `${cond(ply - 1)}<p><b>${esc(moves[ply - 1].san)}:</b> ${esc(L.notes[ply - 1] || '')}</p>` : '';
    note.innerHTML = ply >= moves.length ? `<div class="clh"><span class="tag t-best">★ Done</span></div><p><b>You know the ${o.name}${v ? `: ${esc(v.name)}` : ''}!</b> ${L.wrong ? `${L.wrong} slip${L.wrong > 1 ? 's' : ''} along the way.` : 'No slips. Perfect.'}</p>${o.vars?.length ? '<p class="sub">Each quiz picks a line at random, so the other side may answer differently next time.</p>' : ''}<div class="cact">${TR && TR.q[TR.i] === o.id ? (x => `<button class="btn sm primary" id="trNext">${TR.i + 1 < TR.q.length + x ? 'Next opening' : 'Finish'} (${TR.i + 1} of ${TR.q.length + x})</button>`)(L.wrong && !TR.again.has(o.id) ? 1 : 0) : ''}<button class="btn sm${TR ? '' : ' primary'}" id="again">Again</button>${!TR && L.review && srsDue().length ? `<button class="btn sm" id="nextRev">Next review (${srsDue().length})</button>` : ''}</div>`
      : `<div class="clh"><span class="tag t-retry">Quiz</span><b>Move ${plyNo(fens[0], ply)}</b></div>${lastOpp}<p>${L.msg || `Play the next move for ${o.side === 'w' ? 'White' : 'Black'}.`}</p>${L.wrong ? `<div class="cact"><button class="btn sm" id="qhint">${I('bulb')} Show me</button></div>` : ''}`;
    $('#again')?.addEventListener('click', () => { setLine(randomLine(), 0); L.wrong = 0; L.msg = ''; lessonDraw(); lessonAuto(); });
    $('#nextRev')?.addEventListener('click', runReview); $('#trNext')?.addEventListener('click', trainNext);
    $('#qhint')?.addEventListener('click', () => { L.showHint = true; lessonDraw(false); });
  }
  $('#lnav').style.display = L.mode === 'learn' ? '' : 'none';
  const n0 = v ? v.at : -1;
  $('#lmoves').innerHTML = moves.map((mm, i) => `<span class="${i < ply ? 'done' : ''} ${mm.color === o.side ? 'mine' : ''}${i === n0 ? ' vstart' : ''}">${i % 2 === 0 ? `${i / 2 + 1}. ` : ''}${esc(mm.san)}</span>`).join(' ');
}
async function lessonAuto(wait = 600) {
  if (!L) return;
  const mode = L.mode, line = L.line;
  while (L && L.mode === mode && L.line === line && L.ply < L.moves.length && L.moves[L.ply].color !== L.o.side) {
    L.busy = true; await sleep(wait); wait = 600; if (!L || L.mode !== mode || L.line !== line) { if (L) L.busy = false; return; }
    L.ply++; moveSound(L.moves[L.ply - 1], new Chess(L.fens[L.ply])); lessonDraw();
  }
  if (L) L.busy = false;
  if (L && L.mode === 'quiz' && L.ply >= L.moves.length) lessonDone();
}
async function lessonMove(from, to, promotion) {
  if (!L) return;
  const want = L.moves[L.ply];
  if (L.mode === 'learn') {
    if (want && want.from === from && want.to === to) { L.ply++; L.msg = ''; moveSound(want, new Chess(L.fens[L.ply])); lessonDraw(); lessonAuto(); }
    else { L.msg = 'Not this one here. Follow the green arrow.'; sound.play('bad'); lessonDraw(false); }
    return;
  }
  if (want.from === from && want.to === to) {
    L.ply++; L.msg = pick(['Correct!', 'Right!', 'Yes!']) + ' ' + (L.notes[L.ply - 1] || ''); L.showHint = false;
    moveSound(want, new Chess(L.fens[L.ply])); lessonDraw(); lessonAuto();
    return;
  }
  // Not this line's move. Another known line of this opening from the same position counts as right.
  const fen = L.fens[L.ply], ply = L.ply, c = new Chess(fen);
  let mv; try { mv = c.move({ from, to, promotion: promotion || 'q' }); } catch { return lessonDraw(false); }
  const sameStart = k => { const line = k < 0 ? L.o.moves : L.o.vars[k].full; return line.length > ply && L.moves.slice(0, ply).every((m, i) => line[i] === m.san) && line[ply] === mv.san; };
  const other = [-1, ...L.o.vars.map((_, i) => i)].find(k => k !== L.line && sameStart(k));
  if (other !== undefined) {
    setLine(other, ply + 1); L.showHint = false;
    L.msg = `Also a book move${other >= 0 ? ` (${esc(L.o.vars[other].name)})` : ' (the main line)'}. ${esc(L.notes[ply] || '')} The quiz follows this line now.`;
    moveSound(mv, c); lessonDraw(); lessonAuto(); return;
  }
  // Not in the book: ask the engine whether it is still a good move, so a fine move isn't called wrong.
  L.busy = true; L.msg = 'Checking your move…'; lessonDraw(false); board.set(c.fen(), { last: { from, to }, animate: true });
  let ok = false, loss = null;
  try { const e0 = await evaluate(fen, 'depth 12 movetime 500'), e1 = await evaluate(c.fen(), 'depth 12 movetime 500'); loss = lossFor(e0, e1, mv.color); ok = loss < 4; } catch {}
  if (!L || L.fens[L.ply] !== fen) return;
  L.busy = false;
  const book = `The book move is <b>${esc(want.san)}</b>: ${esc(L.notes[ply] || '')}`;
  if (ok) { L.msg = `<b>${esc(mv.san)}</b> is a good move too, but it isn't the line you're learning. ${book} Play the book move to go on.`; L.showHint = true; sound.play('move'); }
  else { L.wrong++; L.msg = loss != null && loss >= 10 ? `<b>${esc(mv.san)}</b> loses ground here (the engine says it costs about ${Math.round(loss)}% of your winning chances). Think about the idea of this opening and try again.` : 'Not the book move. Think about the idea of this opening and try again.'; sound.play('bad'); }
  lessonDraw(false);
}
function lessonDone() {
  const done = store.get('openingsDone', {}); done[L.o.id] = Date.now(); store.set('openingsDone', done); markDay(1200);
  srsMark('op:' + L.o.id, !L.wrong);
  sound.play("good"); lessonDraw(false);
}

// ---------- Theme ----------
function showTheme(tab = S.ttab || 'look') {
  S.ttab = tab;
  const tabs = [['look', 'Look'], ['board', 'Board'], ['pieces', 'Pieces'], ['bg', 'Background'], ['sounds', 'Sounds'], ['more', 'More']];
  let body = '';
  // Look: the whole app's style. Minimal = quiet, flat and monochrome. Colorful = bright accents, chunky buttons, livelier motion.
  if (tab === 'look') body = `<div class="looks">${[['colorful', 'Colorful', 'Bright colors, bouncy buttons and smooth motion. More personality.'], ['minimal', 'Minimal', 'Quiet and flat. Black, white and grey, so nothing distracts you.']].map(([k, n, d]) => `<button class="lookc" data-look="${k}" aria-pressed="${(S.look === 'minimal' ? 'minimal' : 'colorful') === k}">
      <span class="lk lk-${k}"><i></i><i></i><i></i><i></i><b></b></span><span class="grow"><b>${n}</b><small>${d}</small></span></button>`).join('')}</div>
    <div class="accwrap"><div class="h">Main color</div><div class="accents">${Object.entries(ACCENTS).map(([k, [n, c]]) => `<button class="acc" data-acc="${k}" style="--c:${c}" aria-label="${n}" title="${n}" aria-pressed="${(ACCENTS[S.accent] ? S.accent : 'blue') === k}"></button>`).join('')}</div>
    <p class="sub">Used for buttons, the menu and highlights.</p></div>
    <div style="margin-top:20px"><button class="btn" id="reWelcome">Run the welcome setup again</button></div>`;
  if (tab === 'board') body = `<div class="swgrid">${Object.entries(BOARDS).map(([k, [n, a, b]]) => `<button class="swb" data-t="${k}" aria-pressed="${S.theme === k}"><i style="--a:${a};--b:${b}"></i><span>${n}</span></button>`).join('')}</div>`;
  if (tab === 'pieces') body = `<div class="swgrid">${Object.entries(PIECE_SETS).map(([k, n]) => `<button class="swp" data-p="${k}" aria-pressed="${S.set === k}"><span class="pp">${pieceSvg('n', 'w', '', k)}${pieceSvg('q', 'b', '', k)}</span><span>${n}</span></button>`).join('')}</div>`;
  if (tab === 'bg') body = `<div class="swgrid">${Object.entries(BGS).map(([k, [n, c]]) => `<button class="swb" data-bg="${k}" aria-pressed="${S.bg === k}"><i style="background:${c};border:1px solid rgba(255,255,255,.12)"></i><span>${n}</span></button>`).join('')}</div>`;
  if (tab === 'sounds') body = `${sw('snd', 'Sounds', 'Moves, captures, checks and more', S.soundOn)}<div class="h">Style</div>${seg('sndt', SOUND_THEMES, S.snd)}<div class="h">Volume</div><input type="range" class="range" id="vol" min="0" max="100" value="${S.vol}"><div style="margin-top:12px"><button class="btn" id="test">${I('sound')} Play a test</button></div>${IS_MOBILE && 'vibrate' in navigator ? sw('buzz', 'Vibrate on moves', 'A tiny buzz when a piece moves, a firmer one for captures and checks', S.buzz !== false) : ''}`;
  if (tab === 'more') body = `<button class="tile friendrow" id="toAcct2"><span class="ti">${I('users')}</span><span class="grow"><b>${account() ? 'Account: ' + esc(account().name) : 'Account'}</b><small>${account() ? 'Friends, sync, password' : 'Optional. Keep your games on every device, add friends'}</small></span>${I('next')}</button>
    ${account() ? '' : `<label class="field"><span>Your name</span><input id="nm" maxlength="20" value="${esc(S.name)}" placeholder="Shown to friends you play online"></label>`}
    <div class="h">Text size</div>${seg('ts', [['normal', 'Normal'], ['large', 'Large'], ['xl', 'Extra large']], S.ts)}
    ${sw('hc', 'High contrast', 'Brighter text, clearer lines and bolder pieces', S.hc)}
    <div class="h">Highlight color</div>${seg('hl', [['theme', 'Board'], ['gold', 'Gold'], ['blue', 'Blue'], ['green', 'Green'], ['pink', 'Pink']], S.hl)}
    <div class="h">Board size (computer screens)</div><input type="range" class="range" id="size" min="60" max="100" value="${S.size}"><p class="sub gtnote" id="sizeNote">${S.size >= 100 ? 'As big as fits your screen.' : S.size + '% of the biggest that fits.'} Same on every screen. You can also drag the board's bottom-right corner.</p>
    <div class="h">Piece movement</div>${seg('anim', [['off', 'Instant'], ['fast', 'Fast'], ['normal', 'Normal'], ['slow', 'Slow'], ['vslow', 'Very slow']], S.anim)}
    <div class="h">Bot reply speed</div>${seg('bsp', [['fast', 'Quick'], ['normal', 'Normal'], ['slow', 'Relaxed']], S.botSpeed)}
    ${sw('coords', 'Coordinates', 'Letters and numbers on the board', S.coords)}${sw('dots', 'Show legal moves', 'Dots where a piece can go', S.dots)}${sw('last', 'Highlight last move', '', S.last)}
    ${sw('aq', 'Always promote to a queen', 'Skip the promotion picker', S.autoQueen)}${sw('wn', "Show what's new after updates", 'A short note about new features after Kairos updates', S.whatsNew !== false)}${sw('voice', 'Read coach notes out loud', "Uses your device's own voice. Nothing is sent anywhere.", !!S.voice)}${sw('askw', 'Coach asks "why this move?"', 'Sometimes asks what you were going for before explaining a mistake', S.askWhy !== false)}<label class="field" style="margin-top:12px"><span>Your coach's name</span><input id="cnm" maxlength="14" placeholder="Kai" value="${esc(S.coachName || '')}"></label>${sw("ex", "Explain bot moves", "Say why the bot played each move", S.explain)}${sw("co", "Coach in bot games", 'Feedback on every move, plus situation tips', S.coach)}
    <div class="stack">${showGetApp() ? '<button class="btn primary" id="getApp2">Get the Kairos app</button>' : ''}${showWinApp() ? '<a class="btn" href="get.html?windows">Download the Windows app (updates itself)</a>' : ''}<button class="btn" id="fbBug">${I('flag')} Report a bug</button><button class="btn" id="fbIdea">${I('bulb')} Suggest an idea</button><button class="btn" id="reTour">Take the tour</button><button class="btn" id="news">What's new</button><button class="btn" id="about">About &amp; licences</button><button class="btn danger" id="wipe">Delete saved games</button></div>
    ${(a => isAdmin() ? `<div class="h">Admin tools</div><div class="admbox">${sw('admShots', 'Allow screenshots', 'Pieces stay visible when you take a screenshot or switch apps during a game. Only on this device, only for your account.', !!a?.shots)}</div>` : '')(store.get('admin', null))}
    <p class="vertap" id="verTap">Kairos ${document.querySelector('meta[name="version"]')?.content || ''}</p>`;
  screen('theme', `${pageHead('Theme', 'Make the board yours.')}
    <div class="themewrap"><div class="tprev"><div id="board"></div><p class="tiny tcap" id="tcap" aria-live="polite"></p></div>
      <div class="tside"><div class="ttabs">${tabs.map(([k, l]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</div><div class="tbody">${body}</div></div></div>`, { wide: true });
  board = new Board($('#board'), { movable: () => 'both', dests: sq => new Chess(board.fen).moves({ square: sq, verbose: true }).map(m => ({ to: m.to, promotion: m.promotion })), onMove: (f, t, p) => { const c = new Chess(board.fen); try { const m = c.move({ from: f, to: t, promotion: p }); board.set(c.fen(), { last: { from: f, to: t }, check: checkOf(c) }); moveSound(m, c); } catch { board.set(board.fen); } } });
  board.set('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3', { animate: false, last: { from: 'f1', to: 'c4' } });
  $$('[data-tab]').forEach(b => b.onclick = () => showTheme(b.dataset.tab));
  const upd = (k, v) => { S[k] = v; save(); apply(); };
  $('#reWelcome')?.addEventListener('click', () => showWelcome());
  $('#reTour')?.addEventListener('click', () => startTour());
  $$('.acc').forEach(b => b.onclick = () => { upd('accent', b.dataset.acc); $$('.acc').forEach(x => x.setAttribute('aria-pressed', x === b)); sound.play('pop'); });
  $$('.lookc').forEach(b => b.onclick = () => { upd('look', b.dataset.look); $$('.lookc').forEach(x => x.setAttribute('aria-pressed', x === b)); sound.play('pop'); });
  $$('.swb[data-t]').forEach(b => b.onclick = () => { upd('theme', b.dataset.t); $$('.swb[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); sound.play('pop'); });
  $$('.swp[data-p]').forEach(b => b.onclick = () => { upd('set', b.dataset.p); $$('.swp[data-p]').forEach(x => x.setAttribute('aria-pressed', x === b)); board.deal(); sound.play('pop'); });
  $$('.swb[data-bg]').forEach(b => b.onclick = () => { upd('bg', b.dataset.bg); $$('.swb[data-bg]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#snd')?.addEventListener('change', e => upd('soundOn', e.target.checked));
  $('#buzz')?.addEventListener('change', e => { upd('buzz', e.target.checked); if (e.target.checked) navigator.vibrate?.(22); });
  bindSeg('sndt', v => { upd('snd', v); sound.play('move'); });
  $('#vol')?.addEventListener('input', e => upd('vol', +e.target.value));
  $('#test')?.addEventListener('click', () => { sound.play('move'); setTimeout(() => sound.play('capture'), 350); setTimeout(() => sound.play('check'), 700); });
  $('#size')?.addEventListener('input', e => { upd('size', +e.target.value); const n = $('#sizeNote'); if (n) n.firstChild.textContent = S.size >= 100 ? 'As big as fits your screen.' : S.size + '% of the biggest that fits.'; });
  // Each change shows itself on the preview board, which then stays that way.
  const P0 = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';
  let demoT = []; const cap = t => { const el = $('#tcap'); if (el) el.innerHTML = t; };
  const reset = () => { demoT.forEach(clearTimeout); demoT = []; board.select(null); board.set(P0, { animate: false, last: { from: 'f1', to: 'c4' } }); };
  const play = (fen, u) => { if (view !== 'theme') return fen; const c = new Chess(fen), m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4) }); board.set(c.fen(), { last: { from: m.from, to: m.to } }); moveSound(m, c); return c.fen(); };
  const ANIM_N = { off: 'Instant', fast: 'Fast', normal: 'Normal', slow: 'Slow', vslow: 'Very slow' }, BSP_N = { fast: 'Quick', normal: 'Normal', slow: 'Relaxed' };
  bindSeg('ts', v => upd('ts', v));
  $('#hc')?.addEventListener('change', e => upd('hc', e.target.checked));
  bindSeg('hl', v => { upd('hl', v); cap('Highlight color changed. It shows on the last move and selected piece.'); });
  bindSeg('anim', v => { upd('anim', v); reset(); demoT.push(setTimeout(() => { play(P0, 'f8c5'); cap(`Piece movement: <b>${ANIM_N[v]}</b>. That's how fast pieces move.`); }, 250)); });
  bindSeg('bsp', v => {
    upd('botSpeed', v); reset();
    const [w0, w1] = BOTWAIT[v] || BOTWAIT.normal, wait = Math.round(w0 + w1 / 2);
    demoT.push(setTimeout(() => { const f = play(P0, 'g8f6'); cap(`You played Nf6. The bot is thinking…`); demoT.push(setTimeout(() => { play(f, 'd2d3'); cap(`Bot reply speed: <b>${BSP_N[v]}</b>. The bot answered after about ${(wait / 1000).toFixed(1)}s.`); }, wait)); }, 250));
  });
  const SW_N = {
    coords: on => `Coordinates are <b>${on ? 'on' : 'off'}</b>.`,
    dots: on => { reset(); board.select('f8'); return on ? 'Legal moves are <b>shown</b>: the bishop can go to the dotted squares.' : 'Legal moves are <b>hidden</b>: no dots when you pick up a piece.'; },
    last: on => `Last move highlight is <b>${on ? 'on' : 'off'}</b>${on ? ': the squares of the last move are colored' : ''}.`,
    autoQueen: on => on ? 'A pawn that reaches the end <b>becomes a queen</b> right away.' : 'A pawn that reaches the end <b>lets you pick</b> what it becomes.',
    coach: on => `The coach is <b>${on ? 'on' : 'off'}</b> in bot games.`,
    explain: on => `Bot move explanations are <b>${on ? 'on' : 'off'}</b>.`,
  };
  [['coords', 'coords'], ['dots', 'dots'], ['last', 'last'], ['aq', 'autoQueen'], ["co", "coach"], ["ex", "explain"]].forEach(([id, k]) => $('#' + id)?.addEventListener('change', e => { upd(k, e.target.checked); cap(SW_N[k](e.target.checked)); }));
  $('#nm')?.addEventListener('change', e => { const v = e.target.value.trim(); upd('name', v ? cleanName(v) : ''); });
  $('#about')?.addEventListener('click', about);
  $('#news')?.addEventListener('click', () => newsSheet(NEWS, 'All updates'));
  $('#voice')?.addEventListener('change', e => { upd('voice', e.target.checked); if (e.target.checked) { if (window.speechSynthesis) speak(`Hi, I'm ${coachName()}. I'll read my notes out loud.`); else toast("This device doesn't have a built-in voice."); } else window.speechSynthesis?.cancel(); });
  $('#askw')?.addEventListener('change', e => upd('askWhy', e.target.checked));
  $('#cnm')?.addEventListener('change', e => { const v = e.target.value.trim(); if (rudeName(v)) { toast("That name isn't allowed. Try another."); e.target.value = S.coachName || ''; return; } upd('coachName', v ? cleanName(v).slice(0, 14) : ''); e.target.value = S.coachName; toast(`Your coach is now ${coachName()}`); });
  $('#wn')?.addEventListener('change', e => { upd('whatsNew', e.target.checked); toast(e.target.checked ? "What's new notes are on" : "What's new notes are off"); });
  $('#toAcct2')?.addEventListener('click', () => showAccount());
  $('#fbBug')?.addEventListener('click', () => showFeedback('bug'));
  $('#admShots')?.addEventListener('change', e => { if (!isAdmin()) return; store.set('admin', { shots: e.target.checked }); hidePcs(false); toast(e.target.checked ? 'Screenshots allowed on this device' : 'Screenshot protection back on'); });
  $('#fbIdea')?.addEventListener('click', () => showFeedback('idea'));
  $('#getApp2')?.addEventListener('click', appSheet);
  $('#wipe')?.addEventListener('click', () => confirmSheet('Delete all saved games?', 'This cannot be undone.', 'Delete all', () => { store.set('games', []); store.set('current', null); toast('Saved games deleted'); }, 'Cancel'));
}
// ---------- Bugs & ideas: sent to Kairos's to-do list (GitHub), where duplicates are merged ----------
// What the app was doing, sent with a bug report (no names, no game moves, nothing you typed elsewhere).
const appState = () => [`Screen: ${lastScreen}`, `Version: ${MY_VER}`, `Device: ${device()}`, `Look: ${S.look}`, `Signed in: ${account() ? 'yes' : 'no'}`,
  `Engine: ${engine.name || 'not started'}`, `Online: ${navigator.onLine ? 'yes' : 'no'}`, G && !G.result ? `In a game: ${G.mode}` : ''].filter(Boolean).join('\n');
function showFeedback(kind = 'idea', err = '') {
  const draft = store.get('fbDraft', {}), rep = bugReport(err, appState());
  screen('feedback', `${topbar('Bugs & ideas')}
    <div class="fbpg">
      <div class="fbmain">
        ${seg('fbk', [['bug', 'Report a bug'], ['idea', 'Suggest an idea']], kind)}
        <label class="field"><span id="fbl"></span><textarea id="fbt" maxlength="1000" rows="8"></textarea></label>
        <p class="fbpub">${I('eye')} Reports are public: anyone can read them on the Kairos to-do list on GitHub. Don't include your name, email or other personal details.</p>
        <div class="fbrow"><button class="btn primary big" id="fbs">Send</button><p class="sub" id="fbm" aria-live="polite"></p></div>
      </div>
      <aside class="card fbside">
        <b id="fbsh"></b>
        <p class="sub" id="fbsp"></p>
        <details class="fberr" id="fbdet"><summary>See exactly what's sent</summary><pre>${esc(rep)}</pre></details>
        <p class="tiny">No name or account is sent. Reports go on Kairos's public to-do list on GitHub, so leave out personal details.</p>
      </aside>
    </div>`, { nav: 'theme' });
  const t = $('#fbt'), L = { bug: ['What went wrong? What were you doing when it happened?', 'e.g. The clock kept running after I resigned'], idea: ['What should Kairos add or change?', 'e.g. A puzzle rush mode'] };
  const setKind = k => {
    kind = k; $('#fbl').textContent = L[k][0]; t.placeholder = L[k][1];
    $('#fbsh').textContent = k === 'bug' ? 'Sent with your report' : 'Sent with your idea';
    $('#fbsp').textContent = k === 'bug' ? `What you type, plus details that help find the problem: the error${err ? ' that just happened' : 's from this visit, if any'}, the screen you were on, the Kairos version, your device (${device()}), a few settings, and a short log of the screens you opened.` : `What you type, the Kairos version and your device (${device()}).`;
    $('#fbdet').hidden = k !== 'bug';
  };
  setKind(kind); t.value = draft[kind] || '';
  bindSeg('fbk', v => { draft[kind] = t.value; setKind(v); t.value = draft[v] || ''; });
  t.oninput = () => { draft[kind] = t.value; store.set('fbDraft', draft); };
  $('#fbs').onclick = async () => {
    const text = t.value.trim(), msg = $('#fbm');
    if (!navigator.onLine) { msg.textContent = "You're offline. What you typed is kept, so send it when you're back online."; return; }
    if (text.length < 5 && !(kind === 'bug' && err)) { msg.textContent = kind === 'bug' ? 'Say a few words about what went wrong.' : 'Say a few words about your idea.'; t.focus(); return; }
    const sent = store.get('fbSent', []).filter(x => Date.now() - x < 3600000);
    if (sent.length >= 5) { msg.textContent = "That's 5 reports this hour. Thanks! Try again a bit later."; return; }
    const b = $('#fbs'); b.disabled = true; b.textContent = 'Sending…'; msg.textContent = '';
    try {
      await sendFeedback(kind, text, kind === 'bug' ? bugReport(err, appState()) : '');
      store.set('fbSent', [...sent, Date.now()]); delete draft[kind]; store.set('fbDraft', draft);
      if (view !== 'feedback') return;
      $('.fbpg').innerHTML = `<div class="card center fbdone">${I(kind === 'bug' ? 'flag' : 'bulb')}<h2>Thanks! It's on the list.</h2><p class="sub">${kind === 'bug' ? 'The bug is on the to-do list. If someone else already reported it, yours was added to theirs.' : 'Your idea is on the list to look at. Similar ideas get combined.'}</p><div class="stack"><button class="btn big" id="fbMore">Send another</button><button class="btn primary big" id="fbDone">Done</button></div></div>`;
      $('#fbMore').onclick = () => showFeedback(kind);
      $('#fbDone').onclick = () => go('home');
    } catch {
      if (view !== 'feedback') return;
      b.disabled = false; b.textContent = 'Send'; msg.textContent = "Couldn't send. Check your connection and try again. What you typed is kept.";
    }
  };
}
// Something broke: a bar offers to report it, with the error details filled in. Each error is offered once per visit.
const errSeen = new Set();
function onAppError(m, stack) {
  m = String(m || '').slice(0, 300);
  if (!m || /^Script error|ResizeObserver loop|Failed to fetch|NetworkError|Load failed|AbortError|extension:\/\//i.test(m + ' ' + (stack || ''))) return;
  if (errSeen.has(m) || view === 'feedback') return; errSeen.add(m);
  const err = (m + (stack ? '\n' + String(stack).split('\n').slice(0, 6).join('\n') : '') + `\nScreen: ${view}`).slice(0, 1500);
  $('.errbar')?.remove();
  const bar = document.createElement('div'); bar.className = 'errbar'; bar.setAttribute('role', 'alert');
  bar.innerHTML = `<span class="grow">Something went wrong.</span><button class="btn sm primary">Report it</button><button class="ib" aria-label="Dismiss">${I('x')}</button>`;
  document.body.append(bar);
  const [rep, x] = bar.querySelectorAll('button');
  rep.onclick = () => { bar.remove(); showFeedback('bug', err); };
  x.onclick = () => bar.remove();
  setTimeout(() => bar.remove(), 20000);
}
addEventListener('error', e => onAppError(e.message, e.error?.stack));
addEventListener('unhandledrejection', e => onAppError(e.reason?.message || e.reason, e.reason?.stack));
function about() {

  openSheet(`<h2>About Kairos</h2>
    <p>Kairos is a free chess practice app. Play bots of every strength, play friends, learn openings, drill skills, and review every game with a coach. No ads. Accounts are optional: without one, your games stay on this device.</p>
    <p>Bot ratings and game ratings are rough guides, not official ratings. Kairos is not affiliated with chess.com, Lichess, FIDE or the Stockfish team.</p>
    <p><b>Online games</b> run through Kairos's own server (Google Firebase), so players and people watching never see each other's IP address. Without an account, each device gets a random id. The moves and the names players chose are kept so game links (…/live and …/replay) keep working.</p>
    <p><b>Bug reports and ideas</b> you choose to send (what you type, any error details, the Kairos version and your device type, no name) are stored briefly in Google Firebase, then moved to the public Kairos to-do list on GitHub, where anyone can read them. Don't put personal details in them.</p>
    <p><b>Accounts</b> (optional) are a username and password, stored with Google Firebase. Your games, progress and settings are kept with your account so they follow you to other devices. Other Kairos players can see your profile: your username, when you joined and were last online, your totals and (unless you hide them) your last 10 games. Deleting your account (Theme › More › Account) deletes everything it keeps online.</p>
    <p><b>Open-source parts</b><br>
    Chess engine: <a href="https://stockfishchess.org" target="_blank" rel="noopener">Stockfish</a> 17.1 (backup: Stockfish 10), GPL-3.0 (<a href="https://github.com/official-stockfish/Stockfish" target="_blank" rel="noopener">source</a>), browser build by <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">stockfish.js</a>.<br>
    Chess rules: <a href="https://github.com/jhlywa/chess.js" target="_blank" rel="noopener">chess.js</a>, BSD-2-Clause.<br>
    Piece sets: Classic by Colin M.L. Burnett (GPLv2+); Merida by Armando Hernandez Marroquin (GPLv2+); Bold by Maxime Chupin (GPLv3+); Rounded by Alexis Luengas (Apache 2.0); Glass, Fantasy and Celtic by Maurizio Monge (MIT); Toy by RhosGFX (CC0); Shapes by flugsio (CC BY-SA 4.0). Collected via the open-source Lichess project.<br>
    Puzzles: the <a href="https://database.lichess.org/#puzzles" target="_blank" rel="noopener">Lichess puzzle database</a>, public domain (CC0).<br>
    Font: Inter, SIL Open Font License. Sounds, bots, lessons and art made for Kairos.</p>
    <div class="stack"><button class="btn big" id="cl">Close</button></div>`).querySelector('#cl').onclick = closeSheet;
}

// ---------- Keys + start ----------
document.addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea, [contenteditable]')) return;
  if (view === 'review') { if (e.key === 'ArrowRight') rv('next'); else if (e.key === 'ArrowLeft') rv('prev'); else if (e.key === 'Home') rv('first'); else if (e.key === 'End') rv('last'); }
  else if (view === 'game' && G) { const p = G.viewPly ?? G.sans.length; if (e.key === 'ArrowLeft') viewPly(p - 1); else if (e.key === 'ArrowRight') viewPly(p + 1); }
  else if (view === 'lesson') { if (e.key === 'ArrowRight') lessonGo('next'); else if (e.key === 'ArrowLeft') lessonGo('prev'); }
  else if (view === 'puzzle' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('button, a')) {   // Enter or right arrow: next puzzle. H: hint.
    if ((e.key === 'Enter' || e.key === 'ArrowRight') && $('#pzNext')) { e.preventDefault(); $('#pzNext').click(); }
    else if ((e.key || '').toLowerCase() === 'h' && $('#pzHint')) $('#pzHint').click();
  }
  if (e.key === 'f' && ['game', 'review', 'lesson', 'drill'].includes(view)) toggleFS();
});
const app = $('#app');
shell(); apply();
// ---------- Welcome setup (first visit only): pick the look, board, pieces, background and your level ----------
const LEVELS_ONB = [['new', 'New to chess', 'Learning how the pieces move', 0], ['casual', 'I know the rules', 'I play for fun now and then', 3], ['club', 'I play a lot', 'Around 1000 to 1400 online', 5], ['strong', "I'm strong", 'Over 1500 online', 7]];
function showWelcome(step = 0) {
  $('#onb')?.remove();
  const steps = ['hi', 'look', 'board', 'bg', 'level', 'done'], k = steps[step], last = steps.length - 1;
  const pressed = (a, b) => `aria-pressed="${a === b}"`;
  const lookNow = S.look === 'colorful' ? 'colorful' : 'minimal';
  const body = {
    hi: `<span class="mark onbmark">${KN()}</span><h2>Welcome to Kairos</h2><p class="sub">Free chess practice with a coach that explains every move. Set it up your way in about 30 seconds. You can change all of it later in Theme.</p>`,
    look: `<h2>Pick a look</h2><p class="sub">How the whole app looks. Try both, it changes right away.</p>
      <div class="looks">${[['minimal', 'Minimal', 'Quiet and flat. Black, white and grey, so nothing distracts you.'], ['colorful', 'Colorful', 'Bright colors, bouncy buttons and smooth motion. More personality.']].map(([v, n, d]) => `<button class="lookc" data-ov="look" data-v="${v}" ${pressed(lookNow, v)}><span class="lk lk-${v}"><i></i><i></i><i></i><i></i><b></b></span><span class="grow"><b>${n}</b><small>${d}</small></span></button>`).join('')}</div>
      <div class="onbacc${lookNow === 'colorful' ? '' : ' off'}"><div><div class="h">Main color</div><div class="accents">${Object.entries(ACCENTS).map(([v, [n, c]]) => `<button class="acc" data-ov="accent" data-v="${v}" style="--c:${c}" aria-label="${n}" title="${n}" ${pressed(ACCENTS[S.accent] ? S.accent : 'blue', v)}></button>`).join('')}</div></div></div>`,
    board: `<h2>Board and pieces</h2><div class="onbprev"><div class="onbb" id="onbB"></div></div>
      <div class="h">Board</div><div class="swgrid onbsw">${Object.entries(BOARDS).map(([v, [n, a, b]]) => `<button class="swb" data-ov="theme" data-v="${v}" ${pressed(S.theme, v)}><i style="--a:${a};--b:${b}"></i><span>${n}</span></button>`).join('')}</div>
      <div class="h">Pieces</div><div class="swgrid onbsw">${Object.entries(PIECE_SETS).filter(([v]) => v !== 'invisible').map(([v, n]) => `<button class="swp" data-ov="set" data-v="${v}" ${pressed(S.set, v)}><span class="pp">${pieceSvg('n', 'w', '', v)}${pieceSvg('q', 'b', '', v)}</span><span>${n}</span></button>`).join('')}</div>`,
    bg: `<h2>Background</h2><p class="sub">The color behind everything.</p><div class="swgrid onbsw">${Object.entries(BGS).map(([v, [n, c]]) => `<button class="swb" data-ov="bg" data-v="${v}" ${pressed(S.bg, v)}><i style="background:${c};border:1px solid rgba(255,255,255,.12)"></i><span>${n}</span></button>`).join('')}</div>`,
    level: `<h2>How well do you play?</h2><p class="sub">We'll start you against a bot at your level. You can pick any bot later.</p>
      <div class="looks">${LEVELS_ONB.map(([v, n, d, bot]) => `<button class="lookc onblvl" data-lvl="${bot}" ${pressed(S.bot, bot)}>${avatar(BOTS[bot])}<span class="grow"><b>${n}</b><small>${d} · first bot: ${BOTS[bot].name} (${eloText(BOTS[bot])})</small></span></button>`).join('')}</div>`,
    done: `<span class="mark onbmark">${KN()}</span><h2>You're all set</h2><p class="sub">Everything is saved on this device. Change it any time in Theme.</p>`,
  }[k];
  const d = document.createElement('div'); d.id = 'onb'; d.className = 'onb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Welcome setup');
  d.innerHTML = `<div class="onbc">
    <div class="onbtop"><span class="onbdots">${steps.map((_, i) => `<i class="${i === step ? 'on' : i < step ? 'past' : ''}"></i>`).join('')}</span>${step < last ? '<button class="linkbtn" id="onbSkip">Skip</button>' : ''}</div>
    <div class="onbbody">${body}</div>
    <div class="onbnav">${step > 0 && step < last ? `<button class="btn" id="onbBack">${I('back')} Back</button>` : '<span></span>'}<button class="btn primary big" id="onbNext">${step === 0 ? "Let's go" : step === last ? 'Start playing' : 'Next'}</button></div></div>`;
  document.body.append(d);
  const end = () => { store.set('onb', 1); save(); d.classList.add('out'); setTimeout(() => d.remove(), 250); showHome(); if (!store.get('tour', 0)) startTour.t = setTimeout(() => startTour(), 700); };
  d.querySelector('#onbSkip')?.addEventListener('click', end);
  d.querySelector('#onbBack')?.addEventListener('click', () => showWelcome(step - 1));
  d.querySelector('#onbNext').onclick = () => step === last ? end() : showWelcome(step + 1);
  d.querySelectorAll('[data-ov]').forEach(b => b.onclick = () => {
    const key = b.dataset.ov; S[key] = b.dataset.v; save(); apply(); sound.play('pop');
    d.querySelectorAll(`[data-ov="${key}"]`).forEach(x => x.setAttribute('aria-pressed', x === b));
    if (key === 'look') d.querySelector('.onbacc')?.classList.toggle('off', b.dataset.v !== 'colorful');
  });
  d.querySelectorAll('[data-lvl]').forEach(b => b.onclick = () => { S.bot = +b.dataset.lvl; save(); sound.play('pop'); d.querySelectorAll('[data-lvl]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  const bel = d.querySelector('#onbB'); if (bel) { const bb = new Board(bel, { static: true }); bb.set(START_FEN, { animate: false }); }
  if (step > 0 || $('#onb.seen')) d.classList.add('seen');
}
// ---------- Intro tour: a few short stops that point at where things are. Runs once after the welcome setup;
// Theme › More can run it again. The highlighted thing stays visible; the rest of the screen is dimmed.
const navBtn = k => [...document.querySelectorAll(`.nv[data-nav="${k}"]`)].find(e => e.offsetParent);
const TOUR = [
  { nav: 'home', el: () => navBtn('home'), t: 'Home', d: 'Where you start: pick up a game you left, see your streak, and find your games.' },
  { nav: 'bots', el: () => navBtn('bots'), t: 'Play', d: '18 bots, from total beginner to the strongest engine there is. Pick one, choose a clock and play. You can play a friend here too.' },
  { nav: 'bots', el: () => $('#toRival'), t: 'Meet your rival', d: 'A bot at your level. Three honest placement games find where you are, then it keeps up as you improve, remembers your games and talks back in the personality you pick.' },
  { nav: 'learn', el: () => navBtn('learn'), t: 'Learn', d: 'Lessons, openings, endgames and practice, including puzzles made from your own mistakes.' },
  { nav: 'progress', el: () => navBtn('progress'), t: 'Progress', d: 'Your Projected Elo, badges, and what to work on next.' },
  { nav: 'theme', el: () => navBtn('theme'), t: 'Theme', d: "Boards, pieces, sounds and settings. More has your account, What's new, and this tour again." },
];
function startTour(i = 0) {
  $('#tour')?.remove(); clearTimeout(startTour.t);
  const s = TOUR[i]; if (!s) return endTour();
  if (view !== s.nav) navBtn(s.nav)?.click();
  const d = document.createElement('div'); d.id = 'tour'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Tour of Kairos');
  d.innerHTML = `<div class="tring"></div><div class="tcard"><div class="ttop"><span class="onbdots">${TOUR.map((_, j) => `<i class="${j === i ? 'on' : j < i ? 'past' : ''}"></i>`).join('')}</span><button class="linkbtn" id="tSkip">Skip tour</button></div>
    <b>${s.t}</b><p>${s.d}</p><div class="tnav">${i ? `<button class="btn" id="tBack">${I('back')} Back</button>` : '<span></span>'}<button class="btn primary" id="tNext">${i === TOUR.length - 1 ? 'Done' : 'Next'}</button></div></div>`;
  document.body.append(d);
  const place = () => {
    const el = s.el(), ring = d.querySelector('.tring'), card = d.querySelector('.tcard');
    if (!el) { ring.hidden = true; card.style.top = ''; card.style.bottom = '24px'; return; }
    el.scrollIntoView({ block: 'nearest' });
    const r = el.getBoundingClientRect(), p = 6;
    Object.assign(ring.style, { left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + p * 2 + 'px', height: r.height + p * 2 + 'px' }); ring.hidden = false;
    if (innerWidth >= 760 && r.right < innerWidth * .3) { Object.assign(card.style, { left: r.right + p + 16 + 'px', transform: 'none', bottom: '', top: clamp(r.top - 8, 12, innerHeight - card.offsetHeight - 12) + 'px' }); return; }
    card.style.left = ''; card.style.transform = '';
    const below = r.top + r.height / 2 < innerHeight / 2;
    card.style.top = below ? Math.min(innerHeight - card.offsetHeight - 12, r.bottom + p + 12) + 'px' : '';
    card.style.bottom = below ? '' : Math.max(12, innerHeight - r.top + p + 12) + 'px';
  };
  requestAnimationFrame(() => requestAnimationFrame(place));
  d._re = () => place(); addEventListener('resize', d._re);
  d.querySelector('#tNext').onclick = () => { removeEventListener('resize', d._re); startTour(i + 1); };
  d.querySelector('#tBack')?.addEventListener('click', () => { removeEventListener('resize', d._re); startTour(i - 1); });
  d.querySelector('#tSkip').onclick = endTour;
  d.querySelector('#tNext').focus();
}
function endTour() { const d = $('#tour'); if (d) { removeEventListener('resize', d._re); d.remove(); } store.set('tour', 1); }
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#tour')) endTour(); });
// ---------- Import your games from Lichess and Chess.com (their free public game lists). Imported games get the full review. ----------
const SRC = { lichess: 'Lichess', chesscom: 'Chess.com', pgn: 'Pasted game' };
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const LI_REASON = { mate: 'Checkmate', resign: 'Resigned', outoftime: 'Out of time', stalemate: 'Stalemate', draw: 'Draw', timeout: 'Left the game', insufficientMaterialClaim: 'Not enough pieces' };
const CC_LOSS = { checkmated: 'Checkmate', resigned: 'Resigned', timeout: 'Out of time', abandoned: 'Left the game', lose: 'Lost' };
const CC_DRAW = { agreed: 'Draw agreed', repetition: 'Repetition', stalemate: 'Stalemate', insufficient: 'Not enough pieces', '50move': '50-move rule', timevsinsufficient: 'Draw' };
// Time each move took, from the clock left after every move (ms), the starting time and the increment.
const spentMs = (left, base, inc) => left.map((c, i) => Math.max(100, Math.round((i >= 2 ? left[i - 2] : base) - c + inc)));
async function fetchLichess(name, max = 25, o = {}) {
  const r = await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(name)}?${o.since ? `since=${o.since}&rated=true` : `max=${max}`}&clocks=true&moves=true&finished=true`, { headers: { Accept: 'application/x-ndjson' } });
  if (r.status === 404) throw new Error('nouser');
  if (!r.ok) throw new Error('net');
  const out = [], me0 = name.toLowerCase();
  for (const line of (await r.text()).split('\n')) {
    if (!line.trim()) continue;
    let x; try { x = JSON.parse(line); } catch { continue; }
    if (o.std && (x.variant !== 'standard' || x.initialFen || (o.rated && !x.rated))) continue;
    if (!['standard', 'fromPosition'].includes(x.variant) || !x.moves || ['aborted', 'noStart', 'created', 'started', 'unknownFinish'].includes(x.status)) continue;
    const wn = x.players?.white?.user?.name || 'Anonymous', bn = x.players?.black?.user?.name || 'Anonymous';
    const me = wn.toLowerCase() === me0 ? 'w' : bn.toLowerCase() === me0 ? 'b' : null; if (!me) continue;
    const sans = x.moves.split(' '), left = (x.clocks || []).slice(0, x.moves.split(" ").length).map(c => c * 10), base = (x.clock?.initial || 0) * 1000, inc = (x.clock?.increment || 0) * 1000;
    out.push({ ext: 'li:' + x.id, src: 'lichess', user: me, myName: me === 'w' ? wn : bn, oppName: me === 'w' ? bn : wn, myRating: x.players?.[me === 'w' ? 'white' : 'black']?.rating || null, oppRating: x.players?.[me === 'w' ? 'black' : 'white']?.rating || null, speed: x.speed || null, sans, start: x.initialFen || null,
      result: x.winner ? (x.winner === 'white' ? '1-0' : '0-1') : '1/2-1/2', reason: LI_REASON[x.status] || 'Game over', date: x.createdAt,
      mt: left.length === sans.length && base ? spentMs(left, base, inc) : [], tc: base ? { base, inc, all: 1 } : null });
  }
  return out;
}
async function fetchChesscom(name, nMonths = 3, o = {}) {
  const me0 = name.toLowerCase(), a = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(me0)}/games/archives`);
  if (a.status === 404) throw new Error('nouser');
  if (!a.ok) throw new Error('net');
  const months = ((await a.json()).archives || []).slice(-nMonths).reverse(), out = [];
  for (const m of months) {
    if (out.length >= (o.all ? 1e9 : 25)) break;
    const r = await fetch(m); if (!r.ok) continue;
    for (const x of ((await r.json()).games || []).reverse()) {
      if (out.length >= (o.all ? 1e9 : 25)) break;
      if (x.rules !== 'chess' || !x.pgn) continue;
      if ((o.rated && !x.rated) || (o.since && (x.end_time || 0) * 1000 < o.since)) continue;
      const me = x.white?.username?.toLowerCase() === me0 ? 'w' : x.black?.username?.toLowerCase() === me0 ? 'b' : null; if (!me) continue;
      const c = new Chess(); try { c.loadPgn(x.pgn); } catch { continue; }
      const sans = c.history(); if (!sans.length) continue;
      const fen = x.pgn.match(/\[FEN "([^"]+)"\]/)?.[1], start = fen && fen !== START_FEN ? fen : null;
      if (o.std && start) continue;
      const wr = x.white.result, br = x.black.result, result = wr === 'win' ? '1-0' : br === 'win' ? '0-1' : '1/2-1/2';
      const reason = result === '1/2-1/2' ? CC_DRAW[wr] || 'Draw' : CC_LOSS[result === '1-0' ? br : wr] || 'Game over';
      const tc = String(x.time_control || ''), left = [...x.pgn.matchAll(/\[%clk (\d+):(\d+):(\d+(?:\.\d+)?)\]/g)].map(k => ((+k[1] * 60 + +k[2]) * 60 + +k[3]) * 1000);
      const timed = !tc.includes('/') && left.length === sans.length, base = parseFloat(tc) * 1000, inc = (parseFloat(tc.split('+')[1]) || 0) * 1000;
      out.push({ ext: 'cc:' + (x.uuid || x.url), src: 'chesscom', user: me, myName: me === 'w' ? x.white.username : x.black.username, oppName: me === 'w' ? x.black.username : x.white.username, myRating: (me === 'w' ? x.white : x.black).rating || null, oppRating: (me === 'w' ? x.black : x.white).rating || null, speed: x.time_class || null,
        sans, start, result, reason, date: (x.end_time || 0) * 1000, mt: timed && base ? spentMs(left, base, inc) : [], tc: timed && base ? { base, inc, all: 1 } : null });
    }
  }
  return out;
}
function addImported(list) {
  const games = store.get('games', []), have = new Set(games.map(g => g.ext).filter(Boolean)), ids = new Set(games.map(g => g.id));
  let n = 0, id = Date.now();
  for (const x of list) { if (have.has(x.ext)) { const o = games.find(g => g.ext === x.ext); if (o && !o.tc && x.tc) Object.assign(o, { tc: x.tc, mt: x.mt }); if (o && o.myRating == null && x.myRating != null) Object.assign(o, { myRating: x.myRating, oppRating: x.oppRating, speed: x.speed }); continue; } while (ids.has(id)) id++; ids.add(id); games.push({ id, mode: 'import', hints: 0, ...x }); n++; }
  games.sort((a, b) => (b.date || 0) - (a.date || 0));
  store.set('games', games.slice(0, 150));
  return n;
}
// Auto-import: accounts you imported from are checked for newly finished games when Kairos opens, when you come back
// to it, and every two minutes while it's open. Only public game lists are read, same as a manual import.
// Anyone who imported before this existed gets their last account checked automatically too.
if (store.get('linked', null) === null) { const u = store.get('importUser', null); store.set('linked', u?.name ? { [u.site]: u.name } : {}); }
const linkedAccounts = () => store.get('linked', {});
function linkAccount(site, name, on) { const l = linkedAccounts(); if (on && name) l[site] = name; else delete l[site]; store.set('linked', l); if (site === 'chesscom' && !on) store.set('eloCal', null); }
function linkedHtml() {
  const l = Object.entries(linkedAccounts()); if (!l.length) return '';
  return `<p class="tiny linked">${I('retry')} New games come in by themselves from ${l.map(([s, n]) => `<b>${esc(n)}</b> on ${SRC[s]} <button class="tlink" data-unlink="${s}">Stop</button>`).join(' · ')}</p>`;
}
let autoBusy = false;
async function autoImport(force = false) {
  const l = Object.entries(linkedAccounts());
  if (!l.length || autoBusy || !navigator.onLine || document.hidden) return;
  if (!force && Date.now() - (store.get('lastSync', 0) || 0) < 90000) return;
  autoBusy = true; store.set('lastSync', Date.now());
  try {
    for (const [site, name] of l) {
      let list; try { list = site === 'lichess' ? await fetchLichess(name, 10) : await fetchChesscom(name, new Date().getDate() <= 2 ? 2 : 1); } catch { continue; }
      const n = addImported(list);
      if (site === 'chesscom' && (n || Date.now() - (eloCal()?.at || 0) > 6 * 3600e3)) await chesscomRating(name).catch(() => {});
      if (n) { toast(`${n} new game${n > 1 ? 's' : ''} from ${SRC[site]}.`, ['Open your games', showGames]); if (view === 'games') showGames(); else if (view === 'home') showHome(); }
    }
  } finally { autoBusy = false; }
}
setTimeout(autoImport, 4000);
setInterval(autoImport, 120000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) autoImport(); });
// ---------- Player lookup: anyone's public profile on Chess.com or Lichess, their ratings and recent games ----------
const fmtDay = t => t ? new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '–';
const ago = t => { if (!t) return '–'; const m = (Date.now() - t) / 60000; return m < 5 ? 'just now' : m < 60 ? `${Math.round(m)} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : m < 43200 ? (Math.round(m / 1440) === 1 ? "1 day ago" : `${Math.round(m / 1440)} days ago`) : fmtDay(t); };
async function lookupChesscom(name) {
  const u = encodeURIComponent(name.toLowerCase()), [p, s] = await Promise.all([fetch(`https://api.chess.com/pub/player/${u}`), fetch(`https://api.chess.com/pub/player/${u}/stats`)]);
  if (p.status === 404) throw new Error('nouser');
  if (!p.ok || !s.ok) throw new Error('net');
  const pj = await p.json(), sj = await s.json(), rec = { win: 0, loss: 0, draw: 0 };
  const R = [['chess_bullet', 'Bullet'], ['chess_blitz', 'Blitz'], ['chess_rapid', 'Rapid'], ['chess_daily', 'Daily']].filter(([k]) => sj[k]?.last).map(([k, l]) => {
    const r = sj[k].record || {}; rec.win += r.win || 0; rec.loss += r.loss || 0; rec.draw += r.draw || 0;
    return { l, r: sj[k].last.rating, best: sj[k].best?.rating, n: (r.win || 0) + (r.loss || 0) + (r.draw || 0) };
  });
  if (sj.tactics?.highest?.rating) R.push({ l: 'Puzzles', r: sj.tactics.highest.rating, best: null, n: null, peak: true });
  return { site: 'chesscom', name: pj.username || name, title: pj.title || '', joined: (pj.joined || 0) * 1000, seen: (pj.last_online || 0) * 1000, closed: /closed/.test(pj.status || ''), R, rec };
}
async function lookupLichess(name) {
  const r = await fetch(`https://lichess.org/api/user/${encodeURIComponent(name)}`);
  if (r.status === 404) throw new Error('nouser');
  if (!r.ok) throw new Error('net');
  const j = await r.json(), P = j.perfs || {};
  const R = [['bullet', 'Bullet'], ['blitz', 'Blitz'], ['rapid', 'Rapid'], ['classical', 'Classical'], ['puzzle', 'Puzzles']].filter(([k]) => P[k]?.games).map(([k, l]) => ({ l, r: P[k].rating, best: null, n: P[k].games, prov: P[k].prov }));
  return { site: 'lichess', name: j.username || name, title: j.title || '', joined: j.createdAt, seen: j.seenAt, closed: !!(j.disabled || j.tosViolation), R, rec: { win: j.count?.win || 0, loss: j.count?.loss || 0, draw: j.count?.draw || 0 } };
}
// Projected Elo for any player: Kairos checks each of their recent games with the engine, then works it out the same
// way as your own (Glicko over their results against each opponent's rating, mixed with how accurately they played).
// It starts from scratch (800, very unsure), so it's Kairos's own estimate, not their site rating. Nothing is saved.
const PEC = {}, PEG = {}, PE_DAYS = 60; let PE = null;   // PEG: checked games by id, so a second run skips them
const otherGameRating = (acc, n, opp, s) => acc == null ? null : mixRating(ratingFromAcc(shortAcc(acc, n)), opp, s);
function projectOther(rows) {   // rows oldest first
  let r = ELO_START, rd = RD_NEW, n = 0;
  for (const x of rows) if (x.opp && x.s != null) { [r, rd] = glicko(r, rd, x.opp, BOT_RD, x.s); n++; }
  const accs = rows.filter(x => (x.rn ?? x.n) >= 10 && (x.racc ?? x.acc) != null).map(x => x.racc ?? x.acc);
  if (accs.length) {
    const m = ratingFromAcc(accs.reduce((a, b) => a + b, 0) / accs.length), v = ACC_SD ** 2 / accs.length + ACC_SYS ** 2;
    if (!n) { r = m; rd = Math.sqrt(v); } else { const w1 = 1 / (rd * rd), w2 = 1 / v; r = (r * w1 + m * w2) / (w1 + w2); rd = Math.sqrt(1 / (w1 + w2)); }
  }
  if (!n && !accs.length) return null;
  return { elo: Math.round(clamp(r, 100, 3300)), rd: Math.round(rd), n: Math.max(n, accs.length), acc: accs.length ? accs.reduce((a, b) => a + b, 0) / accs.length : null };
}
async function projOther(key, p, games, site) {
  const box = $('#lpe'); if (!box || PE) return;
  void games;
  const me = PE = { stop: false }, stale = () => me.stop || view !== 'lookup', rows = [];
  $('#lpeGo')?.setAttribute('disabled', '');
  box.innerHTML = `<div class="card peprog"><div class="grow"><b>Finding ${esc(p.name)}'s games</b><p class="sub">Every rated game from the last 2 months…</p></div></div>`;
  // Every rated game of normal chess from the last 2 months. Custom games (a set-up start position, Chess960 and other
  // variants) and unrated games are left out.
  let list; const since = Date.now() - PE_DAYS * 864e5;
  try { list = site === 'lichess' ? await fetchLichess(p.name, 0, { since, rated: true, std: true }) : await fetchChesscom(p.name, 3, { all: true, rated: true, std: true, since }); }
  catch { if (PE === me) PE = null; if (view === 'lookup') { $('#lpe').innerHTML = `<p class="sub">Couldn't load their games from ${SRC[site]}. Try again in a moment.</p>`; $('#lpeGo')?.removeAttribute('disabled'); } return; }
  list = list.filter(g => g.sans?.length).sort((a, b) => (b.date || 0) - (a.date || 0));
  if (!list.length) { if (PE === me) PE = null; $('#lpe').innerHTML = `<p class="sub">${esc(p.name)} has no rated games in the last 2 months, so there's nothing to work it out from.</p>`; $('#lpeGo')?.removeAttribute('disabled'); return; }
  // Thinking time per position shrinks for big lists, so even hundreds of games finish in a few minutes.
  const total = list.reduce((s, g) => s + g.sans.length + 1, 0), mt = clamp(Math.round(240000 / total), 40, 150), t0 = Date.now(); let done = 0;
  const prog = (gi, i, m) => { const el = $('#lpe'); if (!el) return; const pct = Math.round(done / total * 100);
    if (!el.querySelector('#peStop')) { el.innerHTML = `<div class="card peprog"><div class="grow"><b>Checking ${esc(p.name)}'s games</b><p class="sub" id="peTxt"></p><div class="pebar"><i></i></div></div><button class="btn sm" id="peStop">Stop</button></div>`; $('#peStop').onclick = () => { me.stop = true; }; }
    const left = done > 30 ? Math.round((Date.now() - t0) / done * (total - done) / 1000) : null;
    $('#peTxt').textContent = `Game ${gi + 1} of ${list.length}: move ${Math.min(i + 1, m)} of ${m}${left != null ? ` · about ${left >= 90 ? Math.round(left / 60) + ' min' : left + ' s'} left` : ''}`; el.querySelector('.pebar i').style.width = pct + '%'; };
  let stopped = false;
  try {
    for (let gi = 0; gi < list.length; gi++) {
      const g = list[gi], s = g.result === '1/2-1/2' ? .5 : g.result === '1-0' || g.result === '0-1' ? ((g.result === '1-0') === (g.user === 'w') ? 1 : 0) : null;
      const hit = PEG[g.ext]; if (hit) { rows.push({ g, s, opp: g.oppRating, ...hit }); done += g.sans.length + 1; continue; }
      let rp; try { rp = replay(g.sans, g.start); } catch { rows.push({ g, s, opp: g.oppRating, acc: null, n: 0, gr: null }); done += g.sans.length + 1; continue; }
      const ev = [], m = rp.fens.length - 1;
      for (let i = 0; i < rp.fens.length; i++) {
        if (stale()) throw 'stop';
        prog(gi, i, m); done++;
        const c = new Chess(rp.fens[i]);
        if (c.isCheckmate()) ev.push({ cp: c.turn() === 'w' ? -10000 : 10000, mate: 0, best: null, pv: [] });
        else if (c.isGameOver()) ev.push({ cp: 0, mate: null, best: null, pv: [] });
        else { const e = await evaluate(rp.fens[i], `depth 10 movetime ${mt}`, stale, 2); if (!e) throw 'stop'; ev.push(e); }
      }
      const book = (() => { try { return bookPly({ sans: g.sans, start: g.start }); } catch { return 0; } })();
      const det = (await analyzeOff(g.sans, g.start, ev, 'Opponent', book)).det, mv = det.filter(d => d.mover === g.user);
      const ra = rateAcc(det, new Set([g.user])), acc = mv.length ? mv.reduce((x, d) => x + d.acc, 0) / mv.length : null, r = { acc, n: mv.length, racc: ra.acc, rn: ra.n, gr: ra.n >= 8 ? otherGameRating(ra.acc, ra.n, g.oppRating, s) : null };
      if (g.ext) PEG[g.ext] = r; rows.push({ g, s, opp: g.oppRating, ...r });
    }
  } catch (e) { stopped = true; if (e !== 'stop') console.warn('projected elo: ' + (e?.message || e)); }
  // Games not checked yet (Stop pressed) still count by their result.
  const checked = rows.length; if (stopped) for (const g of list.slice(rows.length)) rows.push({ g, s: g.result === '1/2-1/2' ? .5 : (g.result === '1-0') === (g.user === 'w') ? 1 : 0, opp: g.oppRating, acc: null, n: 0, gr: null });
  if (PE === me) PE = null;
  if (view !== 'lookup') return;
  const res = { proj: projectOther(rows.slice().sort((a, b) => (a.g.date || 0) - (b.g.date || 0))), rows, part: stopped, checked, of: list.length };
  if (!stopped) PEC[key] = res;
  drawPE(res, p, site); $('#lpeGo')?.removeAttribute('disabled');
}
function drawPE(res, p, site) {
  const el = $('#lpe'); if (!el) return;
  const pr = res.proj, real = p.R.filter(x => x.l !== 'Puzzles');
  const o = x => x.s === 1 ? 'win' : x.s === 0 ? 'loss' : 'draw';
  el.innerHTML = `<div class="card pecard">
    <div class="pehead"><div><span class="opl">Projected Elo</span><div class="elo-n">${pr?.elo ?? '–'}${pr && pr.n < ELO_STEADY ? '<small>?</small>' : ''}</div></div>
      ${pr ? `<div class="pemeta"><b>±${pr.rd}</b><small>how sure</small></div>${pr.acc != null ? `<div class="pemeta"><b>${Math.round(pr.acc)}%</b><small>accuracy</small></div>` : ''}` : ''}</div>
    <p class="sub">Worked out like your own Projected Elo, from every rated game ${esc(p.name)} played on ${SRC[site]} in the last 2 months (${res.of} game${res.of === 1 ? '' : 's'}; custom games, variants and unrated games left out)${res.part ? `. Stopped early: ${res.checked} checked move by move, the rest count by result only` : ''}. Each result counts against the opponent's rating, plus how accurately they played. Kairos's own estimate, not an official rating.</p>
    ${real.length ? `<p class="sub pereal">On ${SRC[site]}: ${real.map(x => `${x.l} <b>${x.r}</b>`).join(' · ')}</p>` : ''}
    <div class="perows">${res.rows.slice(0, 300).map((x, i) => `<button class="perow" data-pg="${i}" aria-label="Replay the game vs ${esc(x.g.oppName)}"><span class="res ${o(x)}">${{ win: 'W', loss: 'L', draw: '½' }[o(x)]}</span><span class="grow">vs ${esc(x.g.oppName)}${x.opp ? ` <small>(${x.opp})</small>` : ''}</span><span class="pea">${x.acc != null ? Math.round(x.acc) + '%' : '–'}</span><span class="peg">${x.gr ?? '–'}</span>${I('next')}</button>`).join('')}
      <div class="perow peh"><span></span><span class="grow"></span><span class="pea">accuracy</span><span class="peg">game rating</span><span class="pesp"></span></div></div>
  </div>`;
  el.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => replayLooked(res.rows[+b.dataset.pg].g));
}
// Open a looked-up player's game in Replay (Review is one tap from there).
const replayLooked = g => showReplay(0, true, { id: 0, shared: true, white: g.user === 'w' ? g.myName : g.oppName, black: g.user === 'b' ? g.myName : g.oppName, sans: g.sans, start: g.start, result: g.result, reason: g.reason, date: g.date, mt: g.mt, tc: g.tc, wr: g.user === 'w' ? g.myRating : g.oppRating, br: g.user === 'b' ? g.myRating : g.oppRating });
let LOOK = null; // the last search, so Back from a replay shows the same results again
function showLookup(site, name) {
  if (site === undefined && !LOOK) { try { LOOK = JSON.parse(sessionStorage.getItem("kairos:look") || "null"); } catch {} }
  if (site === undefined) { site = LOOK?.site || store.get('lookSite', 'chesscom'); name = LOOK?.name || ''; }
  if (!SRC[site] && site !== 'kairos') site = 'chesscom';
  store.set('lookRecent', store.get('lookRecent', []).filter(r => SRC[r.site] && r.name));
  const recent = store.get('lookRecent', []);
  screen('lookup', `${topbar('Look up a player')}
    <div class="narrow lookup">
      ${seg('lsite', [['kairos', 'Kairos'], ['chesscom', 'Chess.com'], ['lichess', 'Lichess']], site)}
      <form class="lform" id="lform"><input id="lname" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Username" value="${esc(name)}" aria-label="Username"><button class="btn primary" type="submit">Search</button></form>
      ${recent.length ? `<div class="lchips">${recent.filter(r => SRC[r.site]).map(r => `<button class="lchip" data-lk="${r.site}:${esc(r.name)}">${esc(r.name)} <span class="sub">${SRC[r.site]}</span></button>`).join('')}</div>` : ''}
      <div id="lout"><p class="sub">See anyone's ratings and recent games. Only public profiles are read, and nothing is saved except your recent searches on this device.</p></div>
    </div>`, { nav: 'games' });
  let cur = site;
  bindSeg('lsite', v => { cur = v; store.set('lookSite', v); });
  const run = async (s, n) => {
    if (needNet('Looking up players')) return;
    const out = $('#lout');
    if (s === 'kairos') return kairosLook(n, out);
    if (!/^[A-Za-z0-9_-]{2,30}$/.test(n)) { out.innerHTML = '<p class="sub">Type a username (letters, numbers, - and _ only).</p>'; return; }
    out.innerHTML = `<div class="card center"><div class="spinner"></div><p class="sub">Looking up ${esc(n)} on ${SRC[s]}…</p></div>`;
    let p, games = [];
    try { [p, games] = await Promise.all([s === 'lichess' ? lookupLichess(n) : lookupChesscom(n), (s === 'lichess' ? fetchLichess(n, 10) : fetchChesscom(n, new Date().getDate() <= 3 ? 2 : 1)).catch(() => [])]); }
    catch (e) { if (view === 'lookup') out.innerHTML = `<p class="sub">${e.message === 'nouser' ? `There's no player called <b>${esc(n)}</b> on ${SRC[s]}.` : `Couldn't reach ${SRC[s]}. Check your connection and try again.`}</p>`; return; }
    if (view !== 'lookup') return;
    LOOK = { site: s, name: p.name }; try { sessionStorage.setItem("kairos:look", JSON.stringify(LOOK)); } catch {}
    store.set('lookRecent', [{ site: s, name: p.name }, ...store.get('lookRecent', []).filter(r => !(r.site === s && r.name.toLowerCase() === p.name.toLowerCase()))].slice(0, 6));
    games = games.slice(0, 10);
    const tot = p.rec.win + p.rec.loss + p.rec.draw, pc = k => tot ? Math.round(p.rec[k] / tot * 100) : 0;
    out.innerHTML = `<div class="card lcard">
        <div class="lhead"><span class="av friend">${esc(p.name[0].toUpperCase())}</span><div class="grow"><b>${p.title ? `<span class="chip">${esc(p.title)}</span> ` : ''}${esc(p.name)}</b><small>${SRC[s]} · joined ${fmtDay(p.joined)} · online ${ago(p.seen)}</small></div></div>
        ${p.closed ? '<p class="sub">This account is closed.</p>' : ''}
        ${p.R.length ? `<div class="lrates">${p.R.map(x => `<div><span>${x.l}</span><b>${x.r}${x.prov ? '?' : ''}</b><small>${x.peak ? 'highest' : x.best ? `best ${x.best}` : x.n != null ? `${x.n.toLocaleString()} game${x.n === 1 ? "" : "s"}` : ''}</small></div>`).join('')}</div>` : '<p class="sub">No rated games yet.</p>'}
        ${tot ? `<div class="lrec"><div class="bar"><i class="w" style="width:${pc('win')}%"></i><i class="d" style="width:${pc('draw')}%"></i><i class="l" style="width:${pc('loss')}%"></i></div><small>${p.rec.win.toLocaleString()} won · ${p.rec.draw.toLocaleString()} drawn · ${p.rec.loss.toLocaleString()} lost</small></div>` : ''}
        ${games.length ? `<button class="btn lpeb" id="lpeGo">${I('chart')} Projected Elo</button>` : ''}
      </div>
      <div id="lpe"></div>
      <div class="h">Recent games</div>
      <div class="list">${games.length ? games.map((g, i) => { const o = g.result === '1/2-1/2' ? 'draw' : (g.result === '1-0') === (g.user === 'w') ? 'win' : 'loss';
        return `<button class="row" data-lg="${i}"><span class="res ${o}">${{ win: 'W', loss: 'L', draw: '½' }[o]}</span><span class="grow"><b>${o === 'win' ? 'Won' : o === 'loss' ? 'Lost' : 'Drew'} vs ${esc(g.oppName)}</b><small>${esc(g.reason)} · ${mvN(Math.ceil(g.sans.length / 2))} · ${ago(g.date)}</small></span>${I('next')}</button>`; }).join('') : '<p class="sub">No recent games found.</p>'}</div>
      ${games.length ? '<p class="tiny">Tap a game to replay it with the real move times. Save keeps it under Your games › Watched.</p>' : ''}`;
    const pk = s + ':' + p.name.toLowerCase();
    $('#lpeGo')?.addEventListener('click', () => projOther(pk, p, games, s));
    if (PEC[pk]) drawPE(PEC[pk], p, s);
    $$('[data-lg]').forEach(b => b.onclick = () => replayLooked(games[+b.dataset.lg]));
  };
  $('#lform').onsubmit = e => { e.preventDefault(); run(cur, $('#lname').value.trim()); };
  $$("#app [data-lk]").forEach(b => b.onclick = () => { const [s, n] = b.dataset.lk.split(':'); cur = s; store.set('lookSite', s); $$('[data-seg="lsite"] [data-v]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === s)); $('#lname').value = n; run(s, n); });
  if (name) run(site, name);
}
async function kairosLook(n, out) {
  if (!/^[A-Za-z0-9_]{1,20}$/.test(n)) { out.innerHTML = '<p class="sub">Kairos usernames are letters, numbers and _.</p>'; return; }
  out.innerHTML = `<div class="card center"><div class="spinner"></div><p class="sub">Looking up ${esc(n)} on Kairos…</p></div>`;
  let r; try { r = await findPlayer(n); } catch { if (view === 'lookup') out.innerHTML = "<p class=\"sub\">Couldn't reach Kairos. Check your connection and try again.</p>"; return; }
  if (view !== 'lookup') return;
  LOOK = { site: 'kairos', name: n };
  out.innerHTML = r.length ? `<div class="list">${r.map(p => playerRow(p)).join('')}</div>` : `<p class="sub">There's no Kairos player called <b>${esc(n)}</b>. Players only show up here if they made an account.</p>`;
  out.querySelectorAll('[data-p]').forEach(b => b.onclick = () => showProfile(b.dataset.p));
}

// ---------- Optional accounts: username + password, friends, challenges, the same progress on every device ----------
const onlineText = p => isOnline(p) ? '<i class="odot on"></i>Online now' : `<i class="odot"></i>Online ${ago(p.seen?.toMillis?.() || 0)}`;
const pdate = t => t?.toMillis?.() || 0;
// The crown for the person who made Kairos. Usernames can't be shared and the join date can't be changed (the database
// rules make sure), so a later account that took the same name couldn't show it.
const isOwner = p => p?.lower === 'caden' && pdate(p.joined) > 0 && pdate(p.joined) < Date.UTC(2026, 11, 10, 12);
const crown = p => isOwner(p) ? `<span class="owner" title="Made Kairos" aria-label="Owner">${I('crown')}</span>` : '';
// What other players see on your profile: totals from your Kairos games (bots and online), and your last 10 games.
function profileData() {
  const gs = store.get('games', []).filter(g => g.mode === 'bot' || g.mode === 'online');
  const stats = { games: gs.length, win: 0, loss: 0, draw: 0 };
  for (const g of gs) { const o = outcome(g); if (o in stats) stats[o]++; }
  const e = gs.length ? projectElo(gs.slice(0, 15), true) : null;
  if (e?.elo != null) { stats.elo = e.elo; stats.sure = e.n >= ELO_STEADY; }
  // Streak (with the day it was last kept, so it shows 0 once it lapses) and earned badges.
  const s = streakInfo(), got = store.get('badgesGot', {});
  stats.streak = s.n; stats.sbest = s.best; stats.sday = s.n ? dayKey(s.today ? Date.now() : Date.now() - 864e5) : '';
  stats.bdg = BADGES.filter(b => got[b[0]]).map(b => b[0]);
  const recent = store.get('profShow', true) ? gs.slice(0, 10).map(g => ({ o: outcome(g), opp: oppNameOf(g).slice(0, 30), m: g.mode, n: Math.ceil(g.sans.length / 2), r: String(g.reason || '').slice(0, 30), d: g.date || 0, l: g.link || null })) : [];
  return { stats, recent };
}
setHooks({
  profile: profileData,
  onPulled(keys) {
    if (keys.includes('prefs')) { Object.assign(S, DEF, store.get('prefs', {})); if (account()) S.name = account().name; apply(); }
    if (['home', 'games', 'progress', 'account'].includes(view) && !$('.scrim')) go(view);
  },
  onSignedOut() { toast('You were signed out. Sign in again under Theme › More › Account.'); if (view === 'account') showAccount(); },
  onFriends(fresh) { if (fresh.length) toast(fresh.length > 1 ? `${fresh.length} new friend requests` : 'New friend request. See Friends.'); if (view === 'friends') showFriends(); },
  onChallenge(list) { for (const c of list) if (!isBlocked(c.from)) challengeBar(c); },
});
if (account() && S.name !== account().name) { S.name = account().name; save(); }
function challengeBar(c) {
  $('#chbar')?.remove();
  const d = document.createElement('div'); d.id = 'chbar'; d.className = 'updbar'; d.setAttribute('role', 'alert');
  d.innerHTML = `<span><b>${esc(c.fromName)}</b> challenges you${TIME_LABEL[c.time] && c.time !== 'none' ? ` (${TIME_LABEL[c.time]})` : ''}</span><button class="btn sm primary" id="chGo">Play</button><button class="ib" id="chNo" aria-label="No thanks">${I('x')}</button>`;
  document.body.append(d); sound.play('pop');
  d.querySelector('#chNo').onclick = () => { d.remove(); dropChallenge(c.id); };
  d.querySelector('#chGo').onclick = () => {
    if (view === 'game' && G && !G.result && G.mode === 'online') return toast('Finish your online game first.');
    d.remove(); dropChallenge(c.id); showJoin(c.code, true);
  };
  setTimeout(() => d.isConnected && d.remove(), 5 * 60000);
}
function challengeFriend(p) {
  if (needNet('Challenging a friend')) return;
  if (!isOnline(p)) toast(`${p.name} isn't online right now. They'll see your challenge if they open Kairos in the next 15 minutes.`);
  showInvite({ to: p });
}
function showAccount(mode = 'make') {
  const a = account();
  if (a) {
    screen('account', `${topbar('Account')}
      <div class="narrow acct">
        <div class="card lcard"><div class="lhead"><span class="av friend">${esc(a.name[0].toUpperCase())}</span><div class="grow"><b>${esc(a.name)}</b><small>Signed in. Your games, progress and settings are saved to your account.</small></div></div></div>
        <div class="stack"><button class="btn" id="afr">${I('users')} Friends</button><button class="btn" id="aprof">${I('eye')} Your public profile</button><button class="btn" id="async">${I('retry')} Sync now</button></div>
        ${sw('pshow', 'Show my recent games on my profile', 'Other players see your last 10 games. Your totals are always shown.', store.get('profShow', true))}
        <div class="h">Sign-in</div>
        <div class="stack"><button class="btn" id="apwc">Change password</button><button class="btn" id="aout">Sign out</button><button class="btn danger" id="adel">Delete account</button></div>
        <p class="tiny">There's no email on your account, so a forgotten password can't be reset. Keep it somewhere safe.</p>
      </div>`, { nav: 'theme' });
    $('#afr').onclick = showFriends;
    $('#aprof').onclick = () => showProfile(a.uid);
    $('#async').onclick = async () => { if (needNet('Syncing')) return; $('#async').disabled = true; await syncNow(true); await pushNow().catch(() => {}); toast('Synced'); if (view === 'account') $('#async').disabled = false; };
    $('#pshow').onchange = e => store.set('profShow', e.target.checked);
    $('#apwc').onclick = passwordSheet;
    $('#aout').onclick = signOutSheet;
    $('#adel').onclick = deleteSheet;
    return;
  }
  const make = mode === 'make';
  screen('account', `${topbar('Account')}
    <div class="narrow acct">
      <p class="sub">Accounts are optional. Everything in Kairos works without one. With an account:</p>
      <ul class="perks"><li>Your games and progress are kept if you switch phones or clear your browser</li><li>The same games, stats and settings on your phone and computer</li><li>Friends, who's online, and challenges</li><li>Other players can look you up by username</li></ul>
      ${seg('amode', [['make', 'Make an account'], ['in', 'Sign in']], mode)}
      <form class="card aform" id="aform" novalidate>
        <label class="field"><span>Username</span><input id="aname" maxlength="20" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="${make ? '3 to 20 letters, numbers or _' : ''}"></label>
        <p class="tiny ahint" id="ahint" aria-live="polite"></p>
        <label class="field"><span>Password</span><input id="apw" type="password" maxlength="100" autocomplete="${make ? 'new-password' : 'current-password'}" placeholder="${make ? 'At least 8 characters' : ''}"></label>
        ${make ? '<label class="field"><span>Password again</span><input id="apw2" type="password" maxlength="100" autocomplete="new-password"></label>' : ''}
        <label class="chk"><input type="checkbox" id="ashow"> Show password</label>
        <p class="sub amsg" id="amsg" aria-live="polite"></p>
        <button class="btn primary big" type="submit" id="ago">${make ? 'Make my account' : 'Sign in'}</button>
        ${make ? "<p class=\"tiny\">No email needed. Write your password down somewhere safe: without an email, a forgotten password can't be reset.</p>" : ''}
      </form>
      <p class="tiny">Public to other Kairos players: your username, when you joined and were last online, your totals and (unless you hide them) your last 10 games. Your settings and progress stay private.</p>
    </div>`, { nav: 'theme' });
  bindSeg('amode', v => showAccount(v));
  $('#ashow').onchange = e => $$('#apw, #apw2').forEach(i => i.type = e.target.checked ? 'text' : 'password');
  let chk = 0;
  if (make) $('#aname').oninput = () => {
    const n = $('#aname').value.trim(), h = $('#ahint'), my = ++chk, bad = nameProblem(n);
    h.className = 'tiny ahint'; h.textContent = n.length >= 3 ? bad : '';
    if (bad || !navigator.onLine) return;
    setTimeout(async () => { if (my !== chk) return; try { const t = await nameTaken(n); if (my === chk && view === 'account') { h.textContent = t ? 'That username is taken.' : `${n} is free.`; h.className = 'tiny ahint ' + (t ? 'bad' : 'ok'); } } catch {} }, 450);
  };
  $('#aform').onsubmit = async e => {
    e.preventDefault();
    const n = $('#aname').value.trim(), pw = $('#apw').value, msg = $('#amsg');
    if (needNet(make ? 'Making an account' : 'Signing in')) return;
    if (make) { const p = nameProblem(n) || pwProblem(pw) || (pw !== $('#apw2').value ? "The two passwords don't match." : ''); if (p) { msg.textContent = p; return; } }
    $('#ago').disabled = true; msg.textContent = make ? 'Making your account…' : 'Signing in…';
    try {
      const a = await (make ? signUp(n, pw) : signIn(n, pw));
      S.name = a.name; save();
      toast(make ? `Welcome, ${a.name}. Your games and progress now save to your account.` : `Signed in as ${a.name}. Bringing in your games…`);
      showAccount();
    } catch (err) { if (view !== 'account') return; msg.textContent = err.message; $('#ago').disabled = false; }
  };
}
function passwordSheet() {
  const sh = openSheet(`<h2>Change password</h2>
    <label class="field"><span>Current password</span><input id="p0" type="password" autocomplete="current-password"></label>
    <label class="field"><span>New password</span><input id="p1" type="password" autocomplete="new-password" placeholder="At least 8 characters"></label>
    <label class="field"><span>New password again</span><input id="p2" type="password" autocomplete="new-password"></label>
    <p class="sub" id="pm" aria-live="polite"></p>
    <div class="stack"><button class="btn primary big" id="pgo">Change password</button><button class="btn big" id="pcl">Cancel</button></div>`);
  sh.querySelector('#pcl').onclick = closeSheet;
  sh.querySelector('#pgo').onclick = async () => {
    const [a, b, c] = ['#p0', '#p1', '#p2'].map(s => sh.querySelector(s).value), m = sh.querySelector('#pm');
    if (needNet('Changing your password')) return;
    if (b !== c) { m.textContent = "The new passwords don't match."; return; }
    sh.querySelector('#pgo').disabled = true; m.textContent = 'Changing…';
    try { await changePassword(a, b); closeSheet(); toast('Password changed'); } catch (e) { m.textContent = e.message; sh.querySelector('#pgo').disabled = false; }
  };
}
function signOutSheet() {
  const sh = openSheet(`<h2>Sign out?</h2><p>Your games and progress stay saved in your account. Do you also want them removed from this device (for a shared phone or computer)?</p>
    <div class="stack"><button class="btn primary big" id="o1">Sign out, keep them here</button><button class="btn big" id="o2">Sign out and remove them from this device</button><button class="btn big" id="o3">Cancel</button></div>`);
  sh.querySelector('#o3').onclick = closeSheet;
  const out = async clear => { sh.querySelectorAll('button').forEach(b => b.disabled = true); await signOut(clear); closeSheet(); if (clear) { location.reload(); return; } toast('Signed out'); showAccount('in'); };
  sh.querySelector('#o1').onclick = () => out(false);
  sh.querySelector('#o2').onclick = () => out(true);
}
function deleteSheet() {
  const sh = openSheet(`<h2>Delete your account?</h2><p>This deletes your username, profile, friends and everything saved to your account online. It can't be undone.</p>
    <label class="field"><span>Your password</span><input id="d0" type="password" autocomplete="current-password"></label>
    <label class="chk"><input type="checkbox" id="d1"> Also remove my games and progress from this device</label>
    <p class="sub" id="dm" aria-live="polite"></p>
    <div class="stack"><button class="btn danger big" id="dgo">Delete my account</button><button class="btn big" id="dcl">Cancel</button></div>`);
  sh.querySelector('#dcl').onclick = closeSheet;
  sh.querySelector('#dgo').onclick = async () => {
    const m = sh.querySelector('#dm'), clear = sh.querySelector('#d1').checked;
    if (needNet('Deleting your account')) return;
    sh.querySelector('#dgo').disabled = true; m.textContent = 'Deleting…';
    try { await deleteAccount(sh.querySelector('#d0').value, clear); closeSheet(); if (clear) { location.reload(); return; } toast('Account deleted. Your games are still on this device.'); showAccount(); }
    catch (e) { m.textContent = e.message; sh.querySelector('#dgo').disabled = false; }
  };
}
function reportName(p) {
  const R = [['rude', 'Rude or offensive'], ['fake', 'Pretending to be someone'], ['other', 'Something else']];
  let why = 'rude';
  const sh = openSheet(`<h2>Report ${esc(p.name)}</h2><p class="sub">Tell us what's wrong with this username. We'll look at it and may remove it.</p>${seg('rwhy', R, why)}
    <label class="field" style="margin-top:12px"><span>More details (optional)</span><input id="rtx" maxlength="200"></label><p class="sub" id="rm"></p>
    <div class="stack"><button class="btn primary big" id="rgo">Send report</button><button class="btn big" id="rcl">Cancel</button></div>`);
  bindSeg('rwhy', v => { why = v; });
  sh.querySelector('#rcl').onclick = closeSheet;
  sh.querySelector('#rgo').onclick = async () => {
    if (needNet('Reporting')) return;
    sh.querySelector('#rgo').disabled = true;
    const label = R.find(r => r[0] === why)[1], more = sh.querySelector('#rtx').value.trim();
    try { await sendFeedback('report', `Player name: ${p.name} (account ${p.uid}). Reason: ${label}.${more ? ' ' + more : ''}`); closeSheet(); toast('Thanks. Report sent.'); }
    catch { sh.querySelector('#rm').textContent = "Couldn't send. Check your connection and try again."; sh.querySelector('#rgo').disabled = false; }
  };
}
// A friend's streak counts only if they kept it today or yesterday (their profile saves the day it was last kept).
const liveStreak = st => st.streak && (st.sday === dayKey() || st.sday === dayKey(Date.now() - 864e5)) ? st.streak : 0;
async function showProfile(uid) {
  screen('profile', `${topbar('Player')}<div class="narrow" id="pout"><div class="card center"><div class="spinner"></div></div></div>`, { nav: 'games' });
  let p; try { p = await getProfile(uid); } catch {}
  if (view !== 'profile') return;
  if (!p) { $('#pout').innerHTML = `<p class="sub">${navigator.onLine ? "This player doesn't exist any more." : "You're offline. Profiles need internet."}</p>`; return; }
  const a = account(), mine = a?.uid === uid, st = p.stats || {}, tot = (st.win || 0) + (st.loss || 0) + (st.draw || 0), pc = k => tot ? Math.round((st[k] || 0) / tot * 100) : 0;
  const fs = a && !mine ? friendState(uid) : null;
  const act = mine ? '<p class="tiny">This is how other players see your profile.</p>'
    : !a ? `<p class="tiny"><button class="linkbtn" id="toAcct">Make a free account</button> to add ${esc(p.name)} as a friend and challenge them.</p>`
    : `<div class="row2">${fs === 'friends' ? `<button class="btn primary" id="pch">${I('play')} Challenge</button><button class="btn" id="prm">Remove friend</button>` : fs === 'sent' ? '<button class="btn" disabled>Friend request sent</button>' : fs === 'received' ? `<button class="btn primary" id="padd">Accept friend request</button>` : `<button class="btn primary" id="padd">${I('users')} Add friend</button>`}</div>`;
  $('#pout').innerHTML = `<div class="card lcard">
      <div class="lhead"><span class="av friend">${esc(p.name[0].toUpperCase())}</span><div class="grow"><b>${esc(p.name)}${crown(p)}</b><small>${isOwner(p) ? 'Made Kairos · ' : ''}${onlineText(p)} · joined ${fmtDay(pdate(p.joined))}</small></div></div>
      <div class="lrates"><div><span>Games</span><b>${st.games || 0}</b><small>on Kairos</small></div><div><span>Rating</span><b>${st.elo != null ? st.elo + (st.sure ? '' : '?') : '–'}</b><small>projected</small></div><div><span>Streak</span><b>${liveStreak(st)}</b><small>best ${st.sbest || 0} day${(st.sbest || 0) === 1 ? "" : "s"}</small></div></div>
      ${tot ? `<div class="lrec"><div class="bar"><i class="w" style="width:${pc('win')}%"></i><i class="d" style="width:${pc('draw')}%"></i><i class="l" style="width:${pc('loss')}%"></i></div><small>${st.win || 0} won · ${st.draw || 0} drawn · ${st.loss || 0} lost</small></div>` : ''}
      ${act}</div>
    ${(b => `<div class="h">Badges <span class="sub">${b.length} of ${BADGES.length}</span></div>${b.length ? `<div class="pbdgs">${b.map(([, t, d]) => `<span class="pbdg" title="${esc(d)}">${I('medal')}${esc(t)}</span>`).join('')}</div>` : `<p class="sub">${mine ? 'No badges yet. Win games and solve puzzles to earn them.' : 'No badges yet.'}</p>`}`)(BADGES.filter(x => (Array.isArray(st.bdg) ? st.bdg : []).includes(x[0])))}
    <div class="h">Recent games</div>
    <div class="list">${(p.recent || []).length ? p.recent.map((g, i) => { const w = { win: 'W', loss: 'L', draw: '½' }[g.o] || '·';
      const inner = `<span class="res ${esc(g.o)}">${w}</span><span class="grow"><b>${g.o === 'win' ? 'Won' : g.o === 'loss' ? 'Lost' : 'Drew'} vs ${esc(g.opp)}</b><small>${g.m === 'bot' ? 'Bot' : 'Online'} · ${esc(g.r)} · ${mvN(g.n)} · ${ago(g.d)}</small></span>`;
      return g.l && gameIdOk(g.l) ? `<button class="row" data-pl="${i}">${inner}${I('next')}</button>` : `<div class="row">${inner}</div>`; }).join('') : `<p class="sub">${mine && !store.get('profShow', true) ? 'You hid your recent games.' : 'No games to show.'}</p>`}</div>
    ${mine ? '' : `<p class="tiny"><button class="linkbtn" id="prep">Report this username</button>${a ? ` · <button class="linkbtn" id="pblk">${isBlocked(uid) ? 'Unblock' : 'Block'} ${esc(p.name)}</button>` : ''}</p>`}`;
  $('#pblk')?.addEventListener('click', () => isBlocked(uid) ? (setBlocked(uid, false), toast(`Unblocked ${p.name}`), showProfile(uid))
    : confirmSheet(`Block ${esc(p.name)}?`, "They're removed from your friends, and you won't see their friend requests or challenges. They aren't told.", 'Block', async () => { setBlocked(uid, true); await removeFriend(uid).catch(() => {}); toast(`Blocked ${p.name}`); showProfile(uid); }, 'Cancel'));
  $$('[data-pl]').forEach(b => b.onclick = () => openGoLink(linkPath(p.recent[+b.dataset.pl].l, 'replay')));
  $('#toAcct')?.addEventListener('click', () => showAccount());
  $('#prep')?.addEventListener('click', () => reportName(p));
  $('#pch')?.addEventListener('click', () => challengeFriend(p));
  $('#prm')?.addEventListener('click', () => confirmSheet(`Remove ${esc(p.name)}?`, 'They will no longer be in your friends list.', 'Remove', async () => { await removeFriend(uid).catch(() => {}); toast('Removed'); showProfile(uid); }, 'Cancel'));
  $('#padd')?.addEventListener('click', async e => { if (needNet('Adding friends')) return; e.target.disabled = true; try { await addFriend(uid); toast(fs === 'received' ? `You and ${p.name} are now friends` : 'Friend request sent'); } catch { toast("Couldn't send. Try again."); } if (view === 'profile') setTimeout(() => showProfile(uid), 400); });
}
const isBlocked = uid => store.get('blocked', []).includes(uid);
const setBlocked = (uid, on) => { const b = store.get('blocked', []).filter(x => x !== uid); if (on) b.push(uid); store.set('blocked', b.slice(-500)); };
const playerRow = (p, extra = '') => `<div class="row prow"><button class="grow popen" data-p="${esc(p.uid)}"><span class="av friend">${esc(p.name[0].toUpperCase())}</span><span class="grow"><b>${esc(p.name)}${crown(p)}</b><small>${onlineText(p)}</small></span></button>${extra}</div>`;
async function showFriends() {
  const a = account();
  screen('friends', `${topbar('Friends')}<div class="narrow">
    ${a ? '' : `<div class="card"><p>Make a free account to add friends, see who's online and challenge them. No email needed.</p><button class="btn primary" id="toAcct">Make an account</button></div>`}
    <form class="lform" id="fsearch"><input id="fq" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Find a Kairos player by username" aria-label="Username"><button class="btn primary" type="submit">Search</button></form>
    <div id="fres"></div><div id="flist">${a ? '<div class="card center"><div class="spinner"></div></div>' : ''}</div></div>`, { nav: 'bots' });
  $('#toAcct')?.addEventListener('click', () => showAccount());
  const bindRows = root => root.querySelectorAll('[data-p]').forEach(b => b.onclick = () => showProfile(b.dataset.p));
  $('#fsearch').onsubmit = async e => {
    e.preventDefault(); const q = $('#fq').value.trim(), out = $('#fres');
    if (needNet('Finding players')) return;
    if (!/^[A-Za-z0-9_]{1,20}$/.test(q)) { out.innerHTML = '<p class="sub">Usernames are letters, numbers and _.</p>'; return; }
    out.innerHTML = '<p class="sub">Searching…</p>';
    let r = []; try { r = (await findPlayer(q)).filter(p => !isBlocked(p.uid)); } catch { out.innerHTML = "<p class=\"sub\">Couldn't search. Check your connection.</p>"; return; }
    if (view !== 'friends') return;
    out.innerHTML = r.length ? `<div class="h">Players</div><div class="list">${r.map(p => playerRow(p)).join('')}</div>` : `<p class="sub">No Kairos player called ${esc(q)}.</p>`;
    bindRows(out);
  };
  if (!a) return;
  if (needNet('Friends')) { $('#flist').innerHTML = ''; return; }
  let L; try { L = await friendList(); } catch { if (view === 'friends') $('#flist').innerHTML = "<p class=\"sub\">Couldn't load your friends. Check your connection.</p>"; return; }
  if (view !== 'friends') return;
  L.incoming = L.incoming.filter(r => !isBlocked(r.p.uid));
  $('#flist').innerHTML = `
    ${L.incoming.length ? `<div class="h">Friend requests</div><div class="list">${L.incoming.map(r => playerRow(r.p, `<button class="btn sm primary" data-acc="${esc(r.p.uid)}">Accept</button><button class="btn sm" data-dec="${esc(r.p.uid)}">Decline</button>`)).join('')}</div>` : ''}
    <div class="h">Your friends</div>
    <div class="list">${L.friends.length ? L.friends.map(r => playerRow(r.p, `<button class="btn sm${isOnline(r.p) ? ' primary' : ''}" data-ch="${esc(r.p.uid)}">Challenge</button>`)).join('') : '<p class="sub">No friends yet. Search for a username above, then tap Add friend.</p>'}</div>
    ${L.sent.length ? `<div class="h">Waiting for them to accept</div><div class="list">${L.sent.map(r => playerRow(r.p, `<button class="btn sm" data-dec="${esc(r.p.uid)}">Cancel</button>`)).join('')}</div>` : ''}
    <p class="tiny">Your username: <b>${esc(a.name)}</b>. Friends can find you with it.</p>`;
  bindRows($('#flist'));
  const all = [...L.friends, ...L.incoming, ...L.sent].map(r => r.p);
  $$('[data-acc]').forEach(b => b.onclick = async () => { b.disabled = true; await addFriend(b.dataset.acc).catch(() => toast("Couldn't accept. Try again.")); showFriends(); });
  $$('[data-dec]').forEach(b => b.onclick = async () => { b.disabled = true; await removeFriend(b.dataset.dec).catch(() => {}); showFriends(); });
  $$('[data-ch]').forEach(b => b.onclick = () => challengeFriend(all.find(p => p.uid === b.dataset.ch)));
}
// Friends who are online, on the Play a friend screen.
async function friendStrip() {
  const box = $('#fstrip'); if (!box) return;
  if (!account()) { box.innerHTML = `<button class="tile friendrow" id="fsAcct"><span class="ti">${I('users')}</span><span class="grow"><b>Friends</b><small>Optional free account: add friends and challenge them</small></span>${I('next')}</button>`; $('#fsAcct').onclick = () => showFriends(); return; }
  box.innerHTML = `<button class="tile friendrow" id="fsAll"><span class="ti">${I('users')}</span><span class="grow"><b>Friends</b><small id="fsSub">Loading…</small></span>${I('next')}</button>`;
  $('#fsAll').onclick = () => showFriends();
  if (!navigator.onLine) { $('#fsSub').textContent = 'Offline'; return; }
  try { const L = await friendList(), on = L.friends.filter(r => isOnline(r.p)); if (view !== 'friend') return;
    $('#fsSub').textContent = L.friends.length ? `${on.length} online${on.length ? ': ' + on.slice(0, 3).map(r => r.p.name).join(', ') : ''}${L.incoming.length ? ` · ${L.incoming.length} request${L.incoming.length > 1 ? 's' : ''}` : ''}` : L.incoming.length ? `${L.incoming.length} friend request${L.incoming.length > 1 ? 's' : ''}` : 'Add friends and challenge them';
  } catch { if (view === 'friend') $('#fsSub').textContent = 'Couldn\'t load'; }
}

function importSheet() {


  const last = store.get('importUser', { site: 'lichess', name: '' });
  let site = last.site;
  const sh = openSheet(`<h2>Import your games</h2><p class="sub">Bring in your recent games from another site and review them here with the coach. Only your public games are read.</p>
    ${seg('isite', [['lichess', 'Lichess'], ['chesscom', 'Chess.com']], site)}
    <label class="field" style="margin-top:12px"><span>Your username there</span><input id="iuser" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(last.name)}"></label>
    ${sw('iauto', 'Keep importing new games', 'Games you finish there show up here by themselves while Kairos is open', true)}
    <p class="sub" id="imsg" aria-live="polite"></p>
    <div class="stack"><button class="btn primary big" id="igo">Import recent games</button><button class="btn big" id="icl">Cancel</button></div>`);
  bindSeg('isite', v => { site = v; });
  sh.querySelector('#icl').onclick = closeSheet;
  const go = async () => {
    if (needNet('Importing games')) return;
    const name = sh.querySelector('#iuser').value.trim(), msg = sh.querySelector('#imsg'), btn = sh.querySelector('#igo');
    if (!/^[A-Za-z0-9_-]{2,30}$/.test(name)) { msg.textContent = 'Type your username (letters, numbers, - and _ only).'; return; }
    btn.disabled = true; msg.textContent = `Getting your games from ${SRC[site]}…${site === "chesscom" ? " Chess.com can take up to a minute." : ""}`;
    try {
      const list = await (site === 'lichess' ? fetchLichess(name) : fetchChesscom(name));
      store.set('importUser', { site, name });
      linkAccount(site, name, sh.querySelector('#iauto').checked);
      const n = addImported(list); closeSheet();
      if (site === 'chesscom') chesscomRating(name, false).catch(() => {});
      toast(n ? `Imported ${n} game${n > 1 ? 's' : ''} from ${SRC[site]}. Tap one to review it.` : list.length ? 'No new games. You already have these.' : `No finished games found for ${name}.`);
      if (view === 'games') showGames();
    } catch (e) {
      btn.disabled = false;
      msg.textContent = e.message === 'nouser' ? `There's no player called ${name} on ${SRC[site]}.` : `Couldn't reach ${SRC[site]}. Check your connection and try again.`;
    }
  };
  sh.querySelector('#igo').onclick = go;
  sh.querySelector('#iuser').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  if (!last.name) sh.querySelector('#iuser').focus();
}

// ---------- Analysis board: any position or game, your own moves, the engine's view and why ----------
let AN = null;
// Play a bot from any position: pick the bot and your side. The game is a normal practice game (saved and reviewed),
// but it doesn't count toward your Projected Elo because it didn't start from the usual position.
function playFromSheet(fen) {
  const c = new Chess(fen);
  if (c.isGameOver()) return toast('The game is already over in this position.');
  let bot = S.bot, side = c.turn();
  const sh = openSheet(`<h2>Play from here</h2><p class="sub">Play this position against a bot. It's saved and reviewed like any game, but doesn't count toward your Elo.</p>
    <div class="h">Opponent</div><div class="pfbot"><button class="ib" id="pfPrev" aria-label="Easier bot">${I('back')}</button><div class="grow" id="pfBot"></div><button class="ib" id="pfNext" aria-label="Stronger bot">${I('next')}</button></div>
    <div class="h">You play</div>${seg('pfside', [['w', 'White'], ['b', 'Black']], side)}
    <div class="stack"><button class="btn primary big" id="pfGo">Play</button><button class="btn big" id="pfNo">Cancel</button></div>`);
  const draw = () => { const b = BOTS[bot]; sh.querySelector('#pfBot').innerHTML = `<b>${esc(b.name)}</b> <span class="sub">${esc(b.tag || '\x7e' + botRating(b))}</span>`; sh.querySelector('#pfPrev').disabled = bot <= 0; sh.querySelector('#pfNext').disabled = bot >= BOTS.length - 1; };
  sh.querySelector('#pfPrev').onclick = () => { bot = Math.max(0, bot - 1); draw(); };
  sh.querySelector('#pfNext').onclick = () => { bot = Math.min(BOTS.length - 1, bot + 1); draw(); };
  bindSeg("pfside", v => { side = v; });
  sh.querySelector('#pfNo').onclick = closeSheet;
  sh.querySelector('#pfGo').onclick = () => { closeSheet(); startGame({ mode: "bot", bot, user: side, fen, help: true, rated: false }); };
  draw();
}
function showAnalysis(fen = null, sans = [], cur = 0, flip = null) {
  const c = new Chess(fen || undefined), line = [];
  for (const s of sans) { try { const m = c.move(s); line.push({ san: m.san, from: m.from, to: m.to, flags: m.flags, captured: m.captured, promotion: m.promotion, fen: c.fen() }); } catch { break; } }
  AN = { start: fen || START_FEN, line, cur: clamp(cur, 0, line.length), evc: {}, tok: 0, best: false, thr: store.get('anThr', false), lines: store.get('anLines', false), thc: {} };
  screen('analysis', `${topbar('Analysis board', `<button class="ib" id="flipb" aria-label="Flip board">${I('flip')}</button>`)}
    <div class="play rvw">
      <div class="stage">
        <div class="boardbox ev"><div class="evalv" id="evalv"><i></i><span></span></div><div id="board"></div></div>
        <div class="nav"><button class="btn" data-an="first" aria-label="Start">${I('first')}</button><button class="btn" data-an="prev" aria-label="Previous move">${I('back')}</button><button class="btn" data-an="next" aria-label="Next move">${I('next')}</button><button class="btn" data-an="last" aria-label="End">${I('last')}</button></div>
      </div>
      <aside class="side">
        <div class="cline" id="aninfo"></div>
        <div class="anbtns"><button class="btn sm" id="anSetup">Set up a position</button><button class="btn sm" id="anPaste">Paste a game or FEN</button><button class="btn sm" id="anCopy">${I('copy')} Copy</button><button class="btn sm" id="anReset">Start position</button><button class="btn sm" id="anPlay">${I('play')} Play from here</button></div>
        <div><div class="h">Moves</div><div class="mlist" id="anlist"></div></div>
      </aside>
    </div>`, { wide: true, focus: true, nav: 'learn' });
  board = new Board($('#board'), {
    movable: () => { const k = new Chess(anFen()); return k.isGameOver() ? null : k.turn(); },
    dests: sq => new Chess(anFen()).moves({ square: sq, verbose: true }).map(m => ({ to: m.to, promotion: m.promotion })),
    onMove: anMove,
  });
  board.setFlip(flip ?? (AN.start.split(" ")[1] === "b" && !sans.length));
  $('#flipb').onclick = () => { board.setFlip(!board.flip); anDraw(false); };
  $$('[data-an]').forEach(b => b.onclick = () => anGo(b.dataset.an));
  $('#anSetup').onclick = setupSheet;
  $('#anPaste').onclick = pasteSheet;
  $('#anCopy').onclick = () => copySheet();
  $('#anReset').onclick = () => showAnalysis();
  $('#anPlay').onclick = () => playFromSheet(AN.line[AN.cur - 1]?.fen || AN.start);
  anDraw(false); board.deal(); anEval();
}
const anFen = () => AN.cur ? AN.line[AN.cur - 1].fen : AN.start;
function anMove(from, to, promotion) {
  const c = new Chess(anFen()); let m; try { m = c.move({ from, to, promotion }); } catch { return anDraw(false); }
  moveSound(m, c);
  const nx = AN.line[AN.cur];
  if (nx && nx.from === m.from && nx.to === m.to && nx.promotion === m.promotion) AN.cur++;
  else { AN.line = AN.line.slice(0, AN.cur); AN.line.push({ san: m.san, from: m.from, to: m.to, flags: m.flags, captured: m.captured, promotion: m.promotion, fen: c.fen() }); AN.cur++; }
  anDraw(true); anEval();
}
function anGo(k) {
  const b = AN.cur, n = AN.line.length;
  AN.cur = k === 'first' ? 0 : k === 'last' ? n : clamp(AN.cur + (k === 'next' ? 1 : -1), 0, n);
  if (AN.cur > b) moveSound(AN.line[AN.cur - 1], new Chess(anFen())); else if (AN.cur < b) sound.play('move');
  anDraw(true); anEval();
}
async function anEval() {
  const a = AN, fen = anFen(), tok = ++a.tok; if (a.evc[fen]) return anThreat();
  const c = new Chess(fen);
  if (c.isGameOver()) { a.evc[fen] = { cp: c.isCheckmate() ? (c.turn() === 'w' ? -10000 : 10000) : 0, mate: c.isCheckmate() ? 0 : null, best: null, pv: [] }; return anDraw(false); }
  try {
    const ev = await evaluate(fen, 'depth 15 movetime 1200', () => AN !== a || tok !== a.tok, 3);
    if (!ev || AN !== a) return;
    a.evc[fen] = ev; if (anFen() === fen) { anDraw(false); anThreat(); }
  } catch { if (AN === a && anFen() === fen) { const el = $('#aninfo'); if (el) el.innerHTML = `<div class="mcard"><p class="sub">The chess engine didn't load. Check your connection.</p></div>`; } }
}
// Threats: what the other side would play if it were their move (the engine looks at the same position with the
// turn passed). Not shown when the side to move is in check.
async function anThreat() {
  const a = AN, fen = anFen(); if (!a?.thr || (a.thc ||= {})[fen] !== undefined) return;
  const c = new Chess(fen); if (c.isGameOver() || c.inCheck()) { a.thc[fen] = null; return; }
  const p = fen.split(' '); p[1] = p[1] === 'w' ? 'b' : 'w'; p[3] = '-'; const nf = p.join(' ');
  let ev = null; try { ev = await evaluate(nf, 'depth 12 movetime 600', () => AN !== a || anFen() !== fen); } catch {}
  if (AN !== a || anFen() !== fen) return;
  const mv = ev?.best ? moveOf(nf, ev.best) : null;
  a.thc[fen] = mv ? { uci: ev.best, san: mv.san, who: p[1] === 'w' ? 'White' : 'Black' } : null;
  anDraw(false);
}
function anDraw(animate) {
  if (view !== 'analysis' || !AN || !board) return;
  const fen = anFen(), c = new Chess(fen), m = AN.cur ? AN.line[AN.cur - 1] : null, ev = AN.evc[fen], over = c.isGameOver();
  board.set(fen, { animate, last: m ? { from: m.from, to: m.to } : null, check: checkOf(c) });
  const th = AN.thr && !over ? AN.thc?.[fen] : null;
  board.setArrows([AN.best && ev?.best && !over ? arr(ev.best, 'best') : null, th ? arr(th.uci, 'bad') : null].filter(Boolean));
  { const sans = AN.line.slice(0, AN.cur).map(x => x.san), key = AN.start + '|' + sans.join(' '), lab = AN.cur ? AN.lab?.[key] : null;
    board.setBadge(lab && m ? { sq: m.to, cls: lab } : null);
    if (AN.cur && !lab && AN.labBusy !== key) { const a = AN; a.labBusy = key; labelLast(sans, a.start === START_FEN ? null : a.start, () => AN !== a || view !== 'analysis').then(l => { if (a.labBusy === key) a.labBusy = null; if (!l) return; (a.lab ||= {})[key] = l; if (AN === a && view === 'analysis' && a.start + '|' + a.line.slice(0, a.cur).map(x => x.san).join(' ') === key) anDraw(false); }); } }
  const evEl = $('#evalv');
  if (evEl) { const w = ev ? winPct(ev.cp) : 50; evEl.classList.toggle('flip', board.flip); evEl.querySelector('i').style.height = w + '%'; const sp = evEl.querySelector('span'); sp.textContent = evalText(ev); sp.className = (w >= 50) !== board.flip ? '' : 'top'; }
  const bm = ev?.best && !over ? moveOf(fen, ev.best) : null, why = bm ? whyGood(fen, bm, ev, 30).slice(0, 2) : [];
  const st = over ? (c.isCheckmate() ? `Checkmate. ${c.turn() === 'w' ? 'Black' : 'White'} wins.` : c.isStalemate() ? 'Stalemate: a draw. The side to move has no legal move but is not in check.' : c.isInsufficientMaterial() ? 'Draw: not enough pieces left to checkmate.' : c.isThreefoldRepetition() ? 'Draw by repetition.' : 'Draw by the 50-move rule.') : ev ? standing(ev)[0].toUpperCase() + standing(ev).slice(1) + '.' : 'The engine is thinking…';
  $('#aninfo').innerHTML = `<div class="mcard"><div class="clh">${(l => l ? `<span class="tag t-${l}">${SYM[l] || ''} ${esc(m.san)} · ${LABEL[l]}</span>` : `<span class="tag t-explore">${m ? esc(m.san) : 'Position'}</span>`)(AN.cur && m ? AN.lab?.[AN.start + '|' + AN.line.slice(0, AN.cur).map(x => x.san).join(' ')] : null)}<span class="sub">${over ? '' : (c.turn() === 'w' ? 'White' : 'Black') + ' to move'}</span></div>
    <p>${esc(st)}</p>
    ${AN.lines && !over && ev?.lines?.length ? `<div class="anlines">${ev.lines.slice(0, 3).map(l => `<button class="anl" data-anl="${l.pv[0]}"><b>${l.mate == null && l.cp > 0 ? "+" : ""}${evalText(l)}</b><span>${esc(lineText(fen, playLine(fen, l.pv, 6).sans))}</span></button>`).join('')}</div>` : ''}
    ${AN.best && bm ? `<div class="why good"><b>Best move: ${esc(bm.san)}</b><ul>${why.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    ${th ? `<div class="why bad"><b>Threat: ${th.who} wants to play ${esc(th.san)}</b></div>` : ''}
    ${over ? '' : `<div class="cact"><button class="btn sm" id="anBest">${AN.best ? 'Hide best move' : 'Show best move'}</button><button class="btn sm" id="anThr">${AN.thr ? 'Hide threats' : 'Show threats'}</button><button class="btn sm" id="anLines">${AN.lines ? 'Hide top lines' : 'Top lines'}</button></div>`}
    <p class="tiny">Move pieces for both sides to try any idea. Moves you play from an earlier spot replace the ones after it.</p></div>`;
  $('#anBest')?.addEventListener('click', () => { AN.best = !AN.best; anDraw(false); });
  $('#anLines')?.addEventListener('click', () => { AN.lines = !AN.lines; store.set('anLines', AN.lines); anDraw(false); });
  $$('[data-anl]').forEach(b => b.onclick = () => { const u = b.dataset.anl; anMove(u.slice(0, 2), u.slice(2, 4), u[4]); });
  $('#anThr')?.addEventListener('click', () => { AN.thr = !AN.thr; store.set('anThr', AN.thr); anDraw(false); if (AN.evc[anFen()]) anThreat(); });
  const el = $('#anlist'), [, side, , , , n] = AN.start.split(' '), off = side === 'b' ? 1 : 0, n0 = +n || 1;
  const chip = j => j < 0 || j >= AN.line.length ? '<span></span>' : `<button class="chip2${AN.cur === j + 1 ? ' on' : ''}" data-anp="${j + 1}">${esc(AN.line[j].san)}</button>`;
  let h = ''; for (let k = -off; k < AN.line.length; k += 2) h += `<div class="mrow"><span class="no">${n0 + (k + off) / 2}.</span>${chip(k)}${chip(k + 1)}</div>`;
  el.innerHTML = AN.line.length ? h : '<p class="sub">No moves yet. Move a piece to start.</p>';
  el.querySelectorAll('[data-anp]').forEach(b => b.onclick = () => { AN.cur = +b.dataset.anp; sound.play('move'); anDraw(true); anEval(); });
}
// Position editor: pick a piece below, tap squares to place it (tap again to remove).
function setupSheet() {
  const pos = {}; for (const row of new Chess(anFen()).board()) for (const p of row) if (p) pos[p.square] = p.color + p.type;
  let pick = 'wp', turn = new Chess(anFen()).turn();
  const pal = c => ['k', 'q', 'r', 'b', 'n', 'p'].map(t => `<button class="edp" data-pc="${c}${t}" aria-label="${c === 'w' ? 'White' : 'Black'} ${NAME[t]}">${pieceSvg(t, c, '')}</button>`).join('');
  const sh = openSheet(`<h2>Set up a position</h2><p class="sub">Pick a piece, then tap squares to place it. Tap a square again to clear it.</p>
    <div class="edboard"><div id="edb"></div></div>
    <div class="edpal">${pal('w')}<button class="edp" data-pc="x" aria-label="Eraser">${I('x')}</button></div><div class="edpal">${pal('b')}</div>
    <div class="h">To move</div>${seg('edturn', [['w', 'White'], ['b', 'Black']], turn)}
    <p class="sub" id="edmsg" aria-live="polite"></p>
    <div class="stack"><button class="btn primary big" id="edok">Analyze this position</button><div class="row2"><button class="btn" id="edstart">Start position</button><button class="btn" id="edclear">Clear board</button></div><button class="btn" id="edx">Cancel</button></div>`, 'wide');
  const eb = new Board(sh.querySelector('#edb'), { static: true });
  const toFen = () => {
    const rows = []; for (let r = 8; r >= 1; r--) { let s = '', e = 0; for (const f of 'abcdefgh') { const p = pos[f + r]; if (!p) { e++; continue; } if (e) { s += e; e = 0; } s += p[0] === 'w' ? p[1].toUpperCase() : p[1]; } rows.push(s + (e || '')); }
    let cs = ''; if (pos.e1 === 'wk') { if (pos.h1 === 'wr') cs += 'K'; if (pos.a1 === 'wr') cs += 'Q'; } if (pos.e8 === 'bk') { if (pos.h8 === 'br') cs += 'k'; if (pos.a8 === 'br') cs += 'q'; }
    return `${rows.join('/')} ${turn} ${cs || '-'} - 0 1`;
  };
  const draw = () => { eb.set(toFen(), { animate: false }); sh.querySelectorAll('[data-pc]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pc === pick)); };
  sh.querySelector('#edb').addEventListener('pointerdown', e => { const sq = eb.at(e.clientX, e.clientY); if (!sq) return; if (pick === 'x' || pos[sq] === pick) delete pos[sq]; else pos[sq] = pick; sound.play('move'); draw(); });
  sh.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => { pick = b.dataset.pc; draw(); });
  bindSeg('edturn', v => { turn = v; });
  sh.querySelector('#edstart').onclick = () => { Object.keys(pos).forEach(k => delete pos[k]); for (const row of new Chess().board()) for (const p of row) if (p) pos[p.square] = p.color + p.type; draw(); };
  sh.querySelector('#edclear').onclick = () => { Object.keys(pos).forEach(k => delete pos[k]); draw(); };
  sh.querySelector('#edx').onclick = closeSheet;
  sh.querySelector('#edok').onclick = () => {
    const msg = sh.querySelector('#edmsg'), pcs = Object.entries(pos), cnt = p => pcs.filter(([, v]) => v === p).length;
    if (cnt('wk') !== 1 || cnt('bk') !== 1) return msg.textContent = 'Each side needs exactly one king.';
    if (pcs.some(([s, v]) => v[1] === 'p' && (s[1] === '1' || s[1] === '8'))) return msg.textContent = "Pawns can't stand on the first or last row.";
    const fen = toFen(); let c;
    try { c = new Chess(fen); } catch { return msg.textContent = "That position isn't possible in a real game."; }
    const other = fen.replace(` ${turn} `, ` ${turn === 'w' ? 'b' : 'w'} `);
    try { if (new Chess(other).inCheck()) return msg.textContent = `${turn === 'w' ? 'Black' : 'White'} is in check, so it must be ${turn === 'w' ? 'Black' : 'White'}'s move.`; } catch {}
    void c; closeSheet(); showAnalysis(fen);
  };
  draw();
}
function readGameText(t) {
  t = t.trim(); if (!t) return null;
  if (/^([1-8pnbrqkPNBRQK]+\/){7}[1-8pnbrqkPNBRQK]+(\s|$)/.test(t)) { try { const c = new Chess(t.split(/\s+/).length >= 4 ? t : t.split(/\s+/)[0] + ' w - - 0 1'); return { fen: c.fen(), sans: [] }; } catch { return null; } }
  try { const c = new Chess(); c.loadPgn(t); const fen = t.match(/\[FEN "([^"]+)"\]/)?.[1] || null; const sans = c.history(); return sans.length || fen ? { fen, sans } : null; } catch { return null; }
}
function pasteSheet() {
  const sh = openSheet(`<h2>Paste a game or position</h2><p class="sub">Paste a PGN (a whole game) or a FEN (one position) from any chess site, book or tournament. A whole game can be saved and reviewed move by move.</p>
    <textarea id="ptx" class="ta" rows="7" spellcheck="false" placeholder="1. e4 e5 2. Nf3 Nc6 …"></textarea><p class="sub" id="pmsg" aria-live="polite"></p>
    <p class="sub"><button class="linkbtn" id="pfile">Open a .pgn file</button><input type="file" id="pfin" accept=".pgn,.txt,application/x-chess-pgn,text/plain" hidden></p>
    <div id="pside" hidden><span class="opl">Which side were you?</span>${seg('pside', [['w', 'White'], ['b', 'Black']], 'w')}</div>
    <div class="stack"><button class="btn primary big" id="prv" hidden>Save and review</button><button class="btn big" id="pok">Analyze</button><button class="btn big" id="px">Cancel</button></div>`);
  sh.querySelector('#px').onclick = closeSheet;
  // A whole game can be saved to Your games and reviewed like any other game (a book, a tournament, another site).
  let side = 'w';
  bindSeg('pside', v => { side = v; });
  const ta = sh.querySelector('#ptx'), upd8 = () => { const g = readGameText(ta.value), full = !!g && g.sans.length >= 4; sh.querySelector('#prv').hidden = sh.querySelector('#pside').hidden = !full; };
  ta.addEventListener('input', upd8);
  sh.querySelector('#pfile').onclick = () => sh.querySelector('#pfin').click();
  sh.querySelector('#pfin').onchange = async e => { const f = e.target.files?.[0]; if (!f) return; if (f.size > 2e6) { sh.querySelector('#pmsg').textContent = 'That file is too big.'; return; }
    const t = await f.text(), first = t.split(/\n\s*\n(?=\[Event )/)[0]; ta.value = first; upd8(); if (first.length < t.length) sh.querySelector('#pmsg').textContent = 'That file has several games. The first one is loaded.'; };
  sh.querySelector('#prv').onclick = () => {
    const t = ta.value, g = readGameText(t); if (!g || g.sans.length < 4) return;
    const tag = k => (t.split("\n").find(l => l.startsWith("[" + k + " \"")) || "").split("\"")[1] || '', res = tag('Result'), when = Date.parse(tag('Date').replace(/\./g, '-').replace(/-\?\?/g, '')) || Date.now();
    let h = 7; for (const ch of g.sans.join(' ')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const rec = { ext: 'pgn:' + h, src: 'pgn', rated: false, user: side, myName: tag(side === 'w' ? 'White' : 'Black') || 'You', oppName: tag(side === 'w' ? 'Black' : 'White') || 'Opponent',
      sans: g.sans, start: g.fen && g.fen !== START_FEN ? g.fen : null, result: ['1-0', '0-1', '1/2-1/2'].includes(res) ? res : '*', reason: res === '1/2-1/2' ? 'Draw' : ['1-0', '0-1'].includes(res) ? 'Game over' : 'Unfinished', date: when, mt: [], tc: null };
    const n = addImported([rec]), id = store.get('games', []).find(x => x.ext === rec.ext)?.id;
    closeSheet(); toast(n ? 'Saved to Your games.' : 'You already saved this game.'); if (id != null) openReview(id);
  };
  sh.querySelector('#pok').onclick = () => { const g = readGameText(sh.querySelector('#ptx').value); if (!g) { sh.querySelector('#pmsg').textContent = "That doesn't look like a PGN or a FEN. Check it and try again."; return; } closeSheet(); showAnalysis(g.fen, g.sans); };
  sh.querySelector('#ptx').focus();
}
function copyText(t, what) { navigator.clipboard?.writeText(t).then(() => toast(`${what} copied`), () => toast("Couldn't copy. Select the text and copy it yourself.")); }
function copySheet() {
  const g = { start: AN.start === START_FEN ? null : AN.start, sans: AN.line.slice(0, AN.cur).map(m => m.san), result: '*', date: Date.now() };
  const sh = openSheet(`<h2>Copy</h2><p class="sub"><b>FEN</b> is this one position. <b>PGN</b> is every move up to here. Both can be pasted into other chess sites.</p>
    <div class="stack"><button class="btn primary big" id="cf">${I('copy')} Copy FEN</button><button class="btn big" id="cp">${I('copy')} Copy PGN</button><button class="btn big" id="cx">Close</button></div>`);
  sh.querySelector('#cf').onclick = () => { copyText(anFen(), 'FEN'); closeSheet(); };
  sh.querySelector('#cp').onclick = () => { copyText(pgnOf(g, { w: 'White', b: 'Black' }), 'PGN'); closeSheet(); };
  sh.querySelector('#cx').onclick = closeSheet;
}

// ---------- Coordinates trainer: a square name shows up, tap that square. 30 seconds. ----------
let CT = null;
function showCoords() {
  const best = store.get('coordBest', {});
  screen('coords', `${topbar('Coordinates')}
    <div class="play">
      <div class="stage"><div class="boardbox edge coordtrain"><div id="board"></div><div class="ctq" id="ctq" aria-live="polite"></div></div></div>
      <aside class="side">
        <div class="card"><b>Find the square</b><p class="sub">A square name like <b>e4</b> shows on the board. Tap that square as fast as you can. You have 30 seconds. Knowing the squares helps you follow games, lessons and what strong players say.</p></div>
        <div class="h">Play as</div>${seg('ctside', [['w', 'White'], ['r', 'Random'], ['b', 'Black']], S.ctSide || 'w')}
        <div class="ctstat" id="ctstat"></div>
        <div class="stack"><button class="btn primary big" id="ctgo">${I('play')} Start</button></div>
        <p class="tiny" id="ctbest">Best score: White ${best.w ?? '–'} · Black ${best.b ?? '–'}</p>
      </aside>
    </div>`, { wide: true, focus: true, nav: 'learn' });
  board = new Board($('#board'), { static: true });
  board.set('8/8/8/8/8/8/8/8 w - - 0 1', { animate: false });
  board.setFlip((S.ctSide || 'w') === 'b');
  bindSeg('ctside', v => { S.ctSide = v; save(); if (!CT?.on) board.setFlip(v === 'b'); });
  $('#board').addEventListener('pointerdown', e => ctTap(board.at(e.clientX, e.clientY)));
  $('#ctgo').onclick = ctStart;
  CT = null; $('#ctstat').innerHTML = '';
}
const ctNew = prev => { let s; do s = 'abcdefgh'[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8)); while (s === prev); return s; };
function ctStart() {
  const side = S.ctSide === 'r' ? (Math.random() < .5 ? 'w' : 'b') : S.ctSide || 'w';
  board.setFlip(side === 'b'); board.setArrows([]);
  CT = { on: true, side, score: 0, miss: 0, end: Date.now() + 30000, target: ctNew() };
  $('#ctgo').disabled = true; $('#ctq').textContent = CT.target; sound.play('pop');
  const tick = setInterval(() => {
    if (view !== 'coords' || !CT?.on) return clearInterval(tick);
    const left = Math.max(0, CT.end - Date.now());
    $('#ctstat').innerHTML = `<div><b>${Math.ceil(left / 1000)}</b><span>seconds</span></div><div><b>${CT.score}</b><span>found</span></div><div><b>${CT.miss}</b><span>missed</span></div>`;
    if (!left) { clearInterval(tick); ctEnd(); }
  }, 100);
  timers.push(tick);
}
function ctTap(sq) {
  if (!CT?.on || !sq) return;
  const t = CT.target;
  if (sq === t) { CT.score++; sound.play('move'); board.setArrows([{ sq, color: 'best' }]); }
  else { CT.miss++; sound.play('bad'); board.setArrows([{ sq, color: 'bad' }, { sq: t, color: 'best' }]); }
  CT.target = ctNew(t); $('#ctq').textContent = CT.target;
  const c = CT; setTimeout(() => { if (CT === c && view === 'coords') board.setArrows([]); }, 450);
}
function ctEnd() {
  const c = CT; c.on = false; $('#ctq').textContent = ''; board.setArrows([]);
  const best = store.get('coordBest', {}), rec = c.score > (best[c.side] || 0);
  if (rec) { best[c.side] = c.score; store.set('coordBest', best); }
  sound.play(rec ? 'good' : 'end');
  $('#ctstat').innerHTML = `<div class="card"><b>${c.score} square${c.score === 1 ? '' : 's'} in 30 seconds${rec ? ' · New best!' : ''}</b><p class="sub">${c.miss ? `${c.miss} missed. ` : 'No misses. '}${c.score < 10 ? 'Tip: find the file (letter) first, then count up the rank (number).' : c.score < 20 ? 'Nice. Try the other side too: it feels very different.' : 'Great speed. You know the board.'}</p></div>`;
  $('#ctbest').textContent = `Best score: White ${best.w ?? '–'} · Black ${best.b ?? '–'}`;
  $('#ctgo').disabled = false; $('#ctgo').innerHTML = `${I('retry')} Play again`;
}

// ---------- Share a game: a link holding the whole game (opens its replay on any device), or the PGN ----------
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
function gameNames(g, watched) {
  if (watched) return { w: g.white || 'White', b: g.black || 'Black' };
  if (g.mode === 'local') return { w: 'White', b: 'Black' };
  return { [g.user]: g.mode === 'import' ? g.myName : (S.name || 'You'), [g.user === 'w' ? 'b' : 'w']: oppNameOf(g) };
}
function pgnOf(g, names) {
  const d = new Date(g.date || Date.now()), pad = n => String(n).padStart(2, '0');
  const head = { Event: 'Kairos game', Site: 'Kairos', Date: `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`, White: names.w, Black: names.b, Result: g.result || '*' };
  if (g.start) Object.assign(head, { SetUp: '1', FEN: g.start });
  const [, side, , , , n] = (g.start || START_FEN).split(' '); let no = +n || 1, black = side === 'b'; const out = [];
  g.sans.forEach((s, i) => { if (!black) out.push(no + '.'); else if (i === 0) out.push(no + '...'); out.push(s); if (black) no++; black = !black; });
  out.push(g.result || '*');
  return Object.entries(head).map(([k, v]) => `[${k} "${String(v).replace(/["\\]/g, '')}"]`).join('\n') + '\n\n' + out.join(' ') + '\n';
}
// Short game links: each move is stored as its number among the legal moves (1-2 characters), move times as
// tenths of a second in a compact number code, plus names, result, date and clock. Old long links still open.
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const REASONS = ['Checkmate', 'Resigned', 'Time', 'Out of time', 'Stalemate', 'Repetition', 'Not enough pieces', '50-move rule', 'Draw agreed', 'Draw', 'Left the game', 'Game over', 'Lost'];
const vEnc = v => { v = Math.max(0, Math.round(+v || 0)); let s = ''; while (v >= 32) { s += A64[32 + (v % 32)]; v = Math.floor(v / 32); } return s + A64[v]; };
function vDec(s, at) { let v = 0, mul = 1; for (;;) { const d = A64.indexOf(s[at.i++]); if (d < 0) throw new Error('bad'); if (d < 32) return v + d * mul; v += (d - 32) * mul; mul *= 32; } }
const vAll = s => { const at = { i: 0 }, out = []; while (at.i < s.length) out.push(vDec(s, at)); return out; };
const encF = s => encodeURIComponent(s).replace(/\./g, '%2E');
function shareLink(g, names) {
  if (g.link && gameIdOk(g.link)) return BASE() + linkPath(g.link, 'replay');
  try { return shortLink(g, names); } catch {
    const p = { w: names.w, b: names.b, s: g.sans.join(" "), r: g.result, t: g.reason, d: g.date };
    if (g.start) p.f = g.start;
    if ((g.mt || []).length === g.sans.length) p.m = g.mt.map(x => Math.round(x / 100));
    return location.origin + location.pathname + "#g=" + b64e(JSON.stringify(p));
  }
}
function shortLink(g, names) {
  const c = new Chess(g.start || undefined); let mv = '';
  for (const s of g.sans) { const list = c.moves(), i = list.indexOf(c.move(s).san); if (i < 0) throw new Error("move");mv += i < 62 ? A64[i] : '_' + vEnc(i - 62); }
  const tc = g.tc?.base && (g.mt || []).length === g.sans.length ? vEnc(g.tc.base / 1000) + vEnc(g.tc.inc / 1000) + vEnc(g.tc.all ? 1 : 0) : '';
  const ri = REASONS.indexOf(g.reason);
  const f = ['2', encF(String(names.w).slice(0, 30)), encF(String(names.b).slice(0, 30)), mv,
    (g.mt || []).length === g.sans.length ? g.mt.map(x => vEnc(x / 100)).join('') : '',
    { '1-0': 'w', '0-1': 'b', '1/2-1/2': 'd' }[g.result] || 'u', ri >= 0 ? A64[ri] : encF(String(g.reason || '').slice(0, 30)),
    vEnc((g.date || Date.now()) / 60000), tc, g.start ? encF(g.start) : ''];
  while (!f[f.length - 1]) f.pop();
  return location.origin + location.pathname + '#g=' + f.join('.');
}
function readShort(code) {
  const f = code.split('.'), dec = s => decodeURIComponent(s || '');
  const start = f[9] ? dec(f[9]) : null, c = new Chess(start || undefined), sans = [], ms = f[3] || '';
  for (let k = 0; k < ms.length && sans.length < 600;) {
    let i; if (ms[k] === '_') { const at = { i: k + 1 }; i = 62 + vDec(ms, at); k = at.i; } else { i = A64.indexOf(ms[k]); k++; }
    const list = c.moves(); if (i < 0 || i >= list.length) break; sans.push(c.move(list[i]).san);
  }
  const t = f[8] ? vAll(f[8]) : null, rc = f[6] || '';
  return { w: dec(f[1]), b: dec(f[2]), s: sans.join(' '), m: f[4] ? vAll(f[4]) : null, r: { w: '1-0', b: '0-1', d: '1/2-1/2' }[f[5]] || '*',
    t: rc.length === 1 && A64.indexOf(rc) < REASONS.length ? REASONS[A64.indexOf(rc)] : dec(rc), d: f[7] ? vAll(f[7])[0] * 60000 : Date.now(), f: start,
    c: t && t[0] ? { base: t[0] * 1000, inc: (t[1] || 0) * 1000, all: t[2] ? 1 : undefined } : null };
}
function shareSheet(g, watched = false) {
  const names = gameNames(g, watched), url = shareLink(g, names);
  const sh = openSheet(`<h2>Share this game</h2><p class="sub">The link holds the whole game, so it opens the replay on any device. Nothing is uploaded. The PGN can be pasted into any chess site.</p>
    <div class="stack"><button class="btn primary big" id="shL">${I('copy')} Copy link</button><button class="btn big" id="shP">${I('copy')} Copy PGN</button>${navigator.share ? `<button class="btn big" id="shN">${I('share')} Share…</button>` : ''}<button class="btn big" id="shX">Close</button></div>`);
  sh.querySelector('#shL').onclick = () => { copyText(url, 'Link'); closeSheet(); };
  sh.querySelector('#shP').onclick = () => { copyText(pgnOf(g, names), 'PGN'); closeSheet(); };
  sh.querySelector('#shN')?.addEventListener('click', () => { navigator.share({ title: `${names.w} vs ${names.b}`, url }).catch(() => {}); closeSheet(); });
  sh.querySelector('#shX').onclick = closeSheet;
}
// Opening a shared link: show the replay. "Save" keeps it under Games › Watched.
function openShared(code) {
  let p; try { p = code.startsWith('2.') ? readShort(code) : JSON.parse(b64d(code)); } catch { return false; }
  if (!p || typeof p.s !== 'string') return false;
  const g = { id: 0, shared: true, white: cleanName(p.w || 'White'), black: cleanName(p.b || 'Black'), sans: p.s ? p.s.split(' ').slice(0, 600) : [], start: p.f || null,
    result: ['1-0', '0-1', '1/2-1/2'].includes(p.r) ? p.r : '*', reason: String(p.t || '').slice(0, 40), date: +p.d || Date.now(), mt: Array.isArray(p.m) ? p.m.map(x => +x * 100) : [], tc: p.c?.base > 0 ? { base: +p.c.base, inc: +p.c.inc || 0, all: p.c.all ? 1 : undefined } : null };
  showReplay(0, true, g); return true;
}
function saveShared(g) {
  const list = store.get('watched', []);
  if (list.some(x => x.white === g.white && x.black === g.black && x.sans.join(' ') === g.sans.join(' '))) return toast('Already saved in Your games › Watched.');
  list.unshift({ ...g, id: Date.now(), shared: undefined }); store.set('watched', list.slice(0, 50));
  toast('Saved to Your games › Watched.', ['Open', showGames]);
}

// ---------- Back button (phone back, browser back): return to the page you came from, or Home ----------
let curRoute = null, pendingRoute = null, navBack = false;
const navStack = [];
function navPush() {
  const r = pendingRoute; pendingRoute = null;
  if (!r) { if (!navBack && curRoute) { navStack.push(curRoute); history.pushState({ k: navStack.length }, ''); } curRoute = null; saveRoute(null); return; }
  if (!navBack && curRoute && (curRoute[0] !== r[0] || JSON.stringify(curRoute[1]) !== JSON.stringify(r[1]))) {
    navStack.push(curRoute); if (navStack.length > 40) navStack.shift();
    history.pushState({ k: navStack.length }, '');
  }
  curRoute = r; saveRoute(r);
}
// Refresh keeps you where you were: the current screen is remembered for this tab (sessionStorage, so a new tab
// still opens Home) and opened again on load.
const ROUTE_FN = {};
const routeJson = r => [r[0].rk, r[1].some(x => x instanceof Event || typeof x === 'function') ? [] : r[1]];
function saveRoute(r) {
  try {
    sessionStorage.setItem('kairos:nav', JSON.stringify(navStack.filter(x => x[0]?.rk).slice(-20).map(routeJson)));
    if (!r) return sessionStorage.removeItem('kairos:route');
    sessionStorage.setItem('kairos:route', JSON.stringify(routeJson(r)));
  } catch {}
}
// After a refresh, Back still goes to the pages you came from (the browser keeps this tab's history entries).
let savedNav = null;
function restoreNav() {
  try { for (const [k, a] of savedNav || []) if (ROUTE_FN[k]) navStack.push([ROUTE_FN[k], a || []]); saveRoute(curRoute); } catch {}
}
function restoreRoute() {
  let r; try { r = JSON.parse(sessionStorage.getItem('kairos:route') || 'null'); savedNav = JSON.parse(sessionStorage.getItem("kairos:nav") || "[]"); } catch {}
  if (!r || !ROUTE_FN[r[0]] || r[0] === 'showHome' || r[0] === 'showFriend') return false;
  try {
    if (r[0] === 'showGame') { const cur = store.get('current', null); if (!cur || cur.mode === 'online') return false; resumeGame(); if (view === 'game') restoreNav(); return view === 'game'; }
    ROUTE_FN[r[0]](...(r[1] || [])); if (view && view !== 'home') { restoreNav(); return true; } return false;
  } catch { return false; }
}
const routed = fn => { const w = function (...a) { pendingRoute = [w, a]; return fn.apply(this, a); }; w.rk = fn.name; ROUTE_FN[fn.name] = w; return w; };
showHome = routed(showHome); showGames = routed(showGames); showBots = routed(showBots); showFriend = routed(showFriend); showGame = routed(showGame);
openReview = routed(openReview); showProgress = routed(showProgress); showLearn = routed(showLearn); showEndgame = routed(showEndgame);
showPuzzles = routed(showPuzzles); solvePuzzle = routed(solvePuzzle); showWords = routed(showWords); showWord = routed(showWord); wordQuiz = routed(wordQuiz);
showReplay = routed(showReplay); showSituation = routed(showSituation); startDrill = routed(startDrill); showOpenings = routed(showOpenings); showLesson = routed(showLesson); showTheme = routed(showTheme);
showAnalysis = routed(showAnalysis); showLookup = routed(showLookup); showFeedback = routed(showFeedback); showCoords = routed(showCoords);
addEventListener('popstate', () => {
  if ($('.scrim')) { closeSheet(); history.pushState({}, ''); return; }
  if (view === 'game' && G?.mode === 'online' && !G.result) { history.pushState({}, ''); return goBack(); }
  if (view === 'watch') { W = null; closeLink(); }
  if (view === 'invite' || view === 'join') closeLink();
  const r = navStack.pop() || [showHome, []];
  navBack = true; try { r[0](...r[1]); } finally { navBack = false; }
});

const jc = new URLSearchParams(location.search).get('join'), goP = new URLSearchParams(location.search).get('go');
const sharedG = location.hash.startsWith("#g=") ? location.hash.slice(3) : null;
if (sharedG) history.replaceState(null, "", location.pathname + location.search);
if (goP) { history.replaceState(null, '', location.pathname); openGoLink(goP); } else if (jc && /^\d{6}$/.test(jc)) showJoin(jc); else if (jc) { history.replaceState(null, '', location.pathname); showHome(); toast("That invite is from an older version of Kairos. Ask your friend for a new code."); } else if (!(sharedG && openShared(sharedG))) { if (FIRST_VISIT || !restoreRoute()) showHome(); if (FIRST_VISIT || new URLSearchParams(location.search).has('welcome')) showWelcome(); }
// Offline support and home-screen install (service worker). Not on plain http other than localhost.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

// ---------- Update notice: every open copy (website or app) checks for a newer version and offers to update ----------
const MY_VER = document.querySelector('meta[name="version"]')?.content || '0';
let newVer = null;
const isNewer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
async function checkUpdate() {
  if (newVer || document.hidden || !navigator.onLine) return;
  try {
    const t = await (await fetch(location.pathname + '?vcheck=' + Date.now(), { cache: 'no-store' })).text();
    const v = t.match(/name="version" content="([\d.]+)"/)?.[1];
    if (v && isNewer(v, MY_VER)) { newVer = v; showUpdateBar(); }
  } catch {}
}
function showUpdateBar() {
  if ($('#upd')) return;
  const d = document.createElement('div'); d.id = 'upd'; d.className = 'updbar'; d.setAttribute('role', 'status');
  d.innerHTML = `<span>A new version of Kairos is available.</span><button class="btn sm primary" id="updGo">${IS_MOBILE ? 'Update' : 'Refresh'}</button><button class="ib" id="updX" aria-label="Later">${I('x')}</button>`;
  document.body.append(d); sound.play('pop');
  d.querySelector('#updGo').onclick = () => {
    if (view === 'game' && G?.mode === 'online' && !G.result) return toast(`Finish your online game first, then ${IS_MOBILE ? 'update' : 'refresh'}.`);
    if (view === 'game' && G && !G.result) saveCurrent();
    location.reload();
  };
  d.querySelector('#updX').onclick = () => { d.remove(); setTimeout(showUpdateBar, 10 * 60000); };
}
setTimeout(checkUpdate, 4000); setInterval(checkUpdate, 60000);
// ---------- What's new: after an update, a short note about each new feature (what it is, how to use it, where it is).
// On by default; Theme › More has the switch and the full list. Newest first; v = the version it arrived in.
const NEWS = [
  { v: '0.84', title: 'Move labels judged by rating, like Chess.com', go: () => showGames(), where: 'Game review, and the coach during games',
    what: 'Like Chess.com, moves are now judged on your own rating: newer players get a little more room before a slip counts as a mistake, and a smaller sacrifice can still be Brilliant. Your rating is your Projected Elo (or your Chess.com or Lichess rating for imported games).',
    how: 'Open any game in Games and step through the review.' },
  { v: '0.83', title: 'Move labels like Chess.com', go: () => showGames(), where: 'Game review, and the coach during games',
    what: 'Brilliant, Great, Miss and the rest now follow the rules Chess.com publishes. Brilliant means a good sacrifice: a piece, or even a pawn, that your opponent can\'t safely take. Great means a key move that changed the game. Miss means you didn\'t punish your opponent\'s mistake. The same move gets the same label at every rating. Your old games are relabeled too.',
    how: 'Open any game in Games and step through the review, or watch the labels as you play a bot.' },
  { v: '0.83', title: 'Fair time-outs', go: () => showBots(), where: 'Any timed game',
    what: 'If your clock runs out but your opponent only has a king (or a king and one bishop or knight), the game is now a draw, as in the official rules.',
    how: 'Nothing to do: it just works in timed games.' },
  { v: '0.82', title: 'Leave Chess.com out of your rating', go: () => showProgress(), where: 'Progress › Projected Elo',
    what: 'If your Chess.com rating does not match how you really play, you can now leave it out. Projected Elo then comes from your Kairos games only. You can count it again any time.',
    how: 'With a Chess.com account linked, open Progress and tap "Leave Chess.com out" under Projected Elo.' },
  { v: '0.81', title: 'Fairer ratings', go: () => showBots(), where: 'Play, and Progress › Projected Elo',
    what: 'The three easiest bots now show ratings that match how they really play: Io about 150, Echo about 250 and Iris about 400. Moves made after a game is already lost no longer count toward your rating either. Your Projected Elo is worked out again with these numbers, so it may go down a little. It is now closer to your real level.',
    how: 'Nothing to do. Open Progress to see your updated Projected Elo.' },
  { v: '0.78', title: 'One thing to work on', where: 'The card at the end of a game',
    what: 'After a game with the coach on, the coach names the one habit that cost you most, like moving too fast or leaving pieces unprotected, with a button straight to the lesson or drill for it.',
    how: 'Finish a game with the coach on and look at what the coach says on the result card.' },
  { v: '0.78', title: 'New line alert', go: () => showLines(), where: 'Progress › Line collection',
    what: 'When a bot says a rare, epic or legendary line you have not heard before, a small dot appears on Progress, and the Line collection card shows how many are new.',
    how: 'Play bots and keep an eye on the Progress tab. Open Line collection to see the new lines.' },
  { v: '0.78', title: 'Focus on Home', where: 'Home',
    what: 'Once a few of your games have been checked, Home shows the one thing costing you the most, with a tap straight to the drill for it.',
    how: 'Play and finish a few games, then look for the Focus card on Home.' },
  { v: '0.72', title: 'Line collection', go: () => showLines(), where: 'Progress › Badges › Line collection',
    what: 'Every personality now has about 300 lines, and each has its own nickname, a first-meeting line, a finisher and a big moment when you take its queen. Rare and epic lines turn up by chance. Legendary ones you earn, like beating a Very hard bot. Everything a bot says to you is saved.',
    how: 'Play bots with different personalities, then open Line collection under Badges on the Progress page to see what you have found and what is still locked.' },
  { v: '0.71', title: 'Bots talk more', go: () => showBots(), where: 'Any bot game',
    what: 'Bots now chat through the whole game: small talk, comments on your moves, trades, checks and who is ahead. Lines never repeat until a bot has used them all, and bots with a personality always stay in character.',
    how: 'Just play. Pick a personality in Play › Game settings. What they say shows in a card next to the board.' },
  { v: '0.68', title: 'Smooth rating graphs', go: () => showProgress(), where: 'Progress, and your Rival',
    what: 'Rating graphs are now smooth curves. Point at any spot to see what your rating was then.',
    how: 'Hover with the mouse, or touch and drag on a phone.' },
  { v: '0.68', title: 'Meet your coach, Kai', go: () => showTheme('more'), where: 'Theme › More',
    what: 'The knight coach now has a name, can read its notes out loud, and sometimes asks "why this move?" before explaining a mistake.',
    how: "Turn on 'Read coach notes out loud' or rename your coach in Theme › More." },
  { v: '0.68', title: 'Import a game from a file', go: () => pasteSheet(), where: 'Games › Paste a game',
    what: 'Paste a PGN or open a .pgn file from anywhere (a book, a tournament, another site), then save it and get the full review.',
    how: 'Paste the game, pick which side you were, and tap Save and review.' },
  { v: '0.68', title: 'Block players', where: "A player's profile",
    what: "Block someone and you won't see their friend requests or challenges. Names with rude words are filtered everywhere.",
    how: "Open their profile and tap Block. Unblock the same way." },
  { v: '0.67', title: 'Daily', go: () => showDaily(), where: 'Home › Daily',
    what: 'Everything daily in one place: the daily puzzle, an opening of the day, and a daily game that starts from that opening.',
    how: 'Open Daily on Home. Do all three to finish the day, and keep your streak going.' },
  { v: '0.67', title: 'Smarter help after a loss', go: () => showBots(), where: 'Result card, and Play',
    what: 'After a loss to a bot far above you, the result card suggests one closer to your level. The strongest bots are now marked Very hard.',
    how: "Tap the suggestion to play it right away. The coach's explanations are also longer and clearer, and mistakes now show the better plan." },
  { v: '0.67', title: 'Projected Elo, simpler', go: () => showProgress(), where: 'Progress',
    what: 'With a Chess.com account linked, Projected Elo is now the average of your Chess.com rating and your Kairos games, to the exact point.',
    how: 'Import from Chess.com in Progress to link it. Without it, Projected Elo comes from your Kairos games only.' },
  { v: '0.66', title: 'Tour of Kairos', go: () => startTour(), where: 'Theme › More › Take the tour',
    what: 'A quick walk through where everything is: Play, your rival, Learn, Progress and Theme.',
    how: 'Tap Show me, then Next at each stop. New players get it once after the welcome setup.' },
  { v: '0.65', title: 'Rival stats', go: () => showRival(), where: 'Play › Rival',
    what: 'Your record against your rival: win rate, streaks, last 5 games, biggest comeback, closest game, and a chart of its rating.',
    how: 'Play your rival and the stats fill in. Win 3 in a row and it steps up faster, so it keeps up if you improve quickly.' },
  { v: '0.64', title: 'New bot personalities', go: () => showBots(), where: 'Play › Game settings, and Rival › Customize',
    what: 'Five ways for bots to talk: Funny, Rude (laughs when you slip up, all in fun), Motivating (deep and inspiring), Cocky, Egotistical (thinks it beats you at everything, so winning feels great) and Kind. Your rival also remembers your games: it brings up your best moves, and calls you out when you repeat a blunder.',
    how: 'Pick a bot, open Game settings and choose its personality, or use it for every bot. Your rival has the same choices under Customize.' },
  { v: '0.63', title: 'Rival', go: () => showRival(), where: 'Play › Rival',
    what: 'A bot that plays at your level and keeps up as you improve.',
    how: "Play three placement games first. They're honest games: no hints, no take-backs and no restarts, and the coach only marks your moves (like Blunder or Brilliant) until the review. After that, your rival levels up when you win and eases off when you lose. Tap Customize to give it a name, a personality and a play style." },
  { v: '0.63', title: 'Bot personalities', go: () => showBots(), where: 'Play › Game settings',
    what: 'Pick how each bot talks: Funny, Rude (all in fun), Motivating, Cocky, Kind, or its own way.',
    how: 'Pick a bot, open Game settings and choose its personality. Each bot remembers its own.' },
  { v: '0.63', title: "What's new", go: () => showTheme('more'), where: 'Theme › More',
    what: 'Notes like this one, shown once after an update.',
    how: "Tap a note's button to go straight to the new feature. Turn them off, or read past updates, in Theme › More." },
  { v: '0.62', title: 'Smoother and steadier', where: 'Everywhere',
    what: 'Fixes for freezing, boards running off the screen, and blank screens.',
    how: "Nothing to do. New games are checked in the background now, the board always fits (Theme › More › Board size), and if part of Kairos doesn't download you get a Try again button." },
];
const newsItem = n => `<div class="news"><div class="nwhead"><b>${esc(n.title)}</b><span class="chip">${esc(n.v)}</span></div><p>${esc(n.what)}</p><p class="sub"><b>How:</b> ${esc(n.how)}</p><p class="sub"><b>Where:</b> ${esc(n.where)}</p>${n.go ? `<button class="btn sm" data-ngo="${NEWS.indexOf(n)}">Show me</button>` : ''}</div>`;
function newsSheet(list, title, sub = '') {
  const sh = openSheet(`<h2>${title}</h2>${sub ? `<p class="sub nwsub">${sub}</p>` : ''}<div class="newslist">${list.map(newsItem).join('')}</div>
    <div class="stack">${list.length < NEWS.length ? '<button class="btn" id="nwAll">All updates</button>' : ''}<button class="btn primary big" id="nwOk">Got it</button></div>
    ${sw('nwShow', "Show what's new after updates", 'You can also change this in Theme › More.', S.whatsNew !== false)}`, 'nwsheet');
  sh.querySelector('#nwShow').onchange = e => { S.whatsNew = e.target.checked; save(); toast(e.target.checked ? "What's new notes are on" : "What's new notes are off"); };
  sh.querySelectorAll('[data-ngo]').forEach(b => b.onclick = () => { closeSheet(); NEWS[+b.dataset.ngo].go(); });
  sh.querySelector('#nwOk').onclick = closeSheet;
  sh.querySelector('#nwAll')?.addEventListener('click', () => { closeSheet(); setTimeout(() => newsSheet(NEWS, 'All updates'), 50); });
}
// Once per new version. Brand-new players skip it (everything is new to them); players from before this note see the current version's.
(function whatsNew(tries = 0) {
  const seen = store.get('seenVer', null);
  if (seen === MY_VER) return;
  const old = seen == null && !FIRST_VISIT && (store.get('games', []).length || (store.get('days', null) || []).length);
  if (seen == null && !old) return store.set('seenVer', MY_VER);
  const list = NEWS.filter(n => seen == null ? n.v === MY_VER : isNewer(n.v, seen) && !isNewer(n.v, MY_VER));
  if (!list.length || S.whatsNew === false) return store.set('seenVer', MY_VER);
  if (view === 'game' || $('.scrim') || $('#onb') || $('#tour')) return tries < 60 && setTimeout(() => whatsNew(tries + 1), 5000);
  store.set('seenVer', MY_VER); newsSheet(list, "What's new", 'Things that have been added since you last played!');
})();
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });

// ---- Custom controls: no plain browser widgets anywhere. Runs on every render, so new screens get them too. ----
// Dropdowns: the real <select> stays (hidden) so existing onchange code keeps working; a themed button + list drives it.
function fancySelect(sel) {
  sel.dataset.fx = 1;
  const wrap = document.createElement('div'); wrap.className = 'dd';
  sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(sel); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dd-btn';
  btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); wrap.appendChild(btn);
  // Spoken name: the field's label (its <label>, aria-label, or the heading just before it) plus the current choice.
  const name = sel.getAttribute('aria-label') || sel.labels?.[0]?.textContent.trim() || (wrap.previousElementSibling?.matches('.h, .lbl, h3, h4') ? wrap.previousElementSibling.textContent.trim() : '');
  const lab = () => { const t = sel.options[sel.selectedIndex]?.text || ''; btn.innerHTML = `<span>${esc(t)}</span>${I('down')}`; if (name) btn.setAttribute('aria-label', `${name}: ${t}`); };
  let list = null, act = 0;
  const outside = e => { if (!wrap.contains(e.target) && !list?.contains(e.target)) close(); };
  const onScroll = e => { if (list && !list.contains(e.target)) close(); };
  function close(focus) {
    if (!list) return; list.remove(); list = null; btn.setAttribute('aria-expanded', 'false'); wrap.classList.remove('open');
    document.removeEventListener('pointerdown', outside, true); removeEventListener('scroll', onScroll, true); removeEventListener('resize', close);
    if (focus) btn.focus();
  }
  const mark = () => list.querySelectorAll('[role=option]').forEach((o, i) => { o.classList.toggle('act', i === act); if (i === act) o.scrollIntoView({ block: 'nearest' }); });
  const pick = i => { if (sel.selectedIndex !== i) { sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true })); } lab(); close(true); };
  function open() {
    list = document.createElement('div'); list.className = 'dd-list'; list.setAttribute('role', 'listbox');
    list.innerHTML = [...sel.options].map((o, i) => `<button type="button" role="option" tabindex="-1" aria-selected="${i === sel.selectedIndex}" data-i="${i}"><span>${esc(o.text)}</span>${i === sel.selectedIndex ? I('check') : ''}</button>`).join('');
    document.body.appendChild(list);
    const r = btn.getBoundingClientRect(), h = list.offsetHeight, below = innerHeight - r.bottom - 8;
    list.style.left = r.left + 'px'; list.style.width = r.width + 'px';
    list.style.top = (below < h && r.top > below ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
    list.onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); };
    list.onpointermove = e => { const b = e.target.closest('[data-i]'); if (b && +b.dataset.i !== act) { act = +b.dataset.i; mark(); } };
    btn.setAttribute('aria-expanded', 'true'); wrap.classList.add('open'); act = Math.max(0, sel.selectedIndex); mark();
    document.addEventListener('pointerdown', outside, true); addEventListener('scroll', onScroll, true); addEventListener('resize', close);
  }
  btn.onclick = () => (list ? close() : open());
  btn.onkeydown = e => {
    const n = sel.options.length, k = e.key;
    if (!list) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(k)) { e.preventDefault(); open(); } return; }
    if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Home' || k === 'End') { e.preventDefault(); act = k === 'Home' ? 0 : k === 'End' ? n - 1 : (act + (k === 'ArrowDown' ? 1 : -1) + n) % n; mark(); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); pick(act); }
    else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (k === 'Tab') close();
  };
  sel.addEventListener('change', lab); lab();
}
// Number boxes: themed - / + buttons instead of the browser's tiny arrows.
function fancyNumber(inp) {
  inp.dataset.fx = 1;
  const wrap = document.createElement('div'); wrap.className = 'nstep';
  inp.parentNode.insertBefore(wrap, inp);
  const mk = (d, icon, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'nbtn'; b.innerHTML = I(icon); b.setAttribute('aria-label', label);
    b.onclick = () => { d < 0 ? inp.stepDown() : inp.stepUp(); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }; return b; };
  wrap.append(mk(-1, 'minus', 'Less'), inp, mk(1, 'plus', 'More'));
  // The −/+ buttons sit inside the box's <label>; point the label at the box itself, or tapping its words would press −.
  const lb = inp.closest('label'); if (lb && !lb.htmlFor) { inp.id ||= 'n' + Math.random().toString(36).slice(2, 8); lb.htmlFor = inp.id; }
}
// Sliders: the filled part of the track follows the value.
const fillRange = r => r.style.setProperty('--p', ((r.value - (r.min || 0)) / ((r.max || 100) - (r.min || 0)) * 100) + '%');
document.addEventListener('input', e => { if (e.target.matches?.('input[type=range]')) fillRange(e.target); });
const enhance = () => {
  document.querySelectorAll('select:not([data-fx])').forEach(fancySelect);
  document.querySelectorAll('input[type=number]:not([data-fx])').forEach(fancyNumber);
  document.querySelectorAll('input[type=range]:not([data-fx])').forEach(r => { r.dataset.fx = 1; fillRange(r); });
};
new MutationObserver(enhance).observe(document.body, { childList: true, subtree: true }); enhance();
// Hover hints: a themed tooltip instead of the browser's plain grey box (mouse only; touch has no hover).
{
  let tip = null, cur = null, tm = 0;
  const hide = () => { clearTimeout(tm); tip?.remove(); tip = null; if (cur) { if (cur.dataset.tip && !cur.title) cur.title = cur.dataset.tip; cur = null; } };
  document.addEventListener('mouseover', e => {
    if (e.sourceCapabilities?.firesTouchEvents) return;
    const t = e.target.closest?.('[title]'); if (t === cur) return; hide(); if (!t || !t.title) return;
    cur = t; t.dataset.tip = t.title; t.removeAttribute('title');
    tm = setTimeout(() => {
      if (cur !== t || !t.isConnected) return;
      tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('role', 'tooltip'); tip.textContent = t.dataset.tip; document.body.appendChild(tip);
      const r = t.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px';
      tip.style.top = (r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8) + 'px';
    }, 350);
  });
  document.addEventListener('mouseout', e => { if (cur && !cur.contains(e.relatedTarget)) hide(); });
  addEventListener('scroll', hide, true); document.addEventListener('pointerdown', hide, true);
}
