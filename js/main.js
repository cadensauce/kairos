import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/dist/esm/chess.js';
import { Board, pieceSvg } from './board.js';
import { engine, evaluate } from './engine.js';
import { sound } from './sound.js';
import { BOTS, LINES, eloText, pick } from './bots.js';
import { winPct, lossFor, classify, explain, ideaOf, analyzeGame, sideAcc, gameTips, moveOf, uciOf, LABEL, SYM, NAME, VAL } from './coach.js';
import { Link, newCode } from './net.js';

// ---------- Helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const store = {
  get(k, d) { try { const v = localStorage.getItem('kairos:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('kairos:' + k, JSON.stringify(v)); } catch {} },
};
const P = {
  back: 'M15 18l-6-6 6-6', next: 'M9 18l6-6-6-6', first: 'M18 18l-6-6 6-6M6 6v12', last: 'M6 18l6-6-6-6M18 6v12',
  sound: 'M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14', mute: 'M11 5L6 9H2v6h4l5 4V5zM22 9l-6 6M16 9l6 6',
  expand: 'M8 3H3v5M21 8V3h-5M3 16v5h5M16 21h5v-5', shrink: 'M3 8h5V3M16 3v5h5M8 21v-5H3M21 16h-5v5',
  flip: 'M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4', info: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 16v-4M12 8h.01',
  gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
  bulb: 'M9 18h6M10 22h4M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z', undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 010 10h-4',
  flag: 'M4 22V4M4 4h13l-2 4 2 4H4', share: 'M4 12v8h16v-8M16 6l-4-4-4 4M12 2v13', copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  users: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8',
  bot: 'M5 8h14v11H5zM12 4v4M9 13h.01M15 13h.01M9 16h6', chart: 'M3 3v18h18M7 14l4-4 3 3 5-6', retry: 'M1 4v6h6M3.5 15a9 9 0 102.1-9.4L1 10',
  half: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 2v20', x: 'M18 6L6 18M6 6l12 12',
};
const I = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const KNIGHT = pieceSvg('n', 'w', '');
const avatar = (b, cls = '') => `<span class="av ${cls}" style="--h:${b.hue}">${b.name[0]}</span>`;
const cleanName = n => String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20) || 'Friend';
function toast(msg) { $('.toast')?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 3500); }
function openSheet(inner, cls = '') {
  closeSheet();
  const d = document.createElement('div'); d.className = 'scrim';
  d.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true">${inner}</div>`;
  d.addEventListener('click', e => { if (e.target === d) closeSheet(); });
  document.body.append(d); return d.querySelector('.sheet');
}
function closeSheet() { $('.scrim')?.remove(); }
function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#efc75e', '#ffffff', '#8fd9b0', '#f0a0a8', '#8fc3f0'];
  box.innerHTML = Array.from({ length: 60 }, () => `<i style="left:${Math.random() * 100}%;background:${cols[Math.floor(Math.random() * cols.length)]};--dx:${(Math.random() - .5) * 240}px;--r:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * .4}s"></i>`).join('');
  document.body.append(box); setTimeout(() => box.remove(), 2600);
}
function kingSq(c, color) { for (const row of c.board()) for (const p of row) if (p && p.type === 'k' && p.color === color) return p.square; }
function checkOf(c) { return c.inCheck() ? kingSq(c, c.turn()) : null; }
function moveSound(mv, c) {
  sound.play(c.isCheckmate() ? 'capture' : c.inCheck() ? 'check' : mv.promotion ? 'promote' : mv.flags.includes('k') || mv.flags.includes('q') ? 'castle' : mv.captured ? 'capture' : 'move');
}
function captured(fen) {
  const start = { p: 8, n: 2, b: 2, r: 2, q: 1 }, cnt = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
  for (const ch of fen.split(' ')[0]) { const t = ch.toLowerCase(); if (cnt.w[t] != null) cnt[ch === t ? 'b' : 'w'][t]++; }
  const mat = c => Object.entries(cnt[c]).reduce((s, [t, n]) => s + VAL[t] * n, 0);
  return { lost: c => ['q', 'r', 'b', 'n', 'p'].flatMap(t => Array(Math.max(0, start[t] - cnt[c][t])).fill(t)), diff: mat('w') - mat('b') };
}
const capsHtml = (fen, color) => { const cap = captured(fen), opp = color === 'w' ? 'b' : 'w', adv = color === 'w' ? cap.diff : -cap.diff; return `${cap.lost(opp).map(t => pieceSvg(t, opp, 'mini')).join('')}${adv > 0 ? `<span class="adv">+${adv}</span>` : ''}`; };

// ---------- State ----------
const S = {
  bot: store.get('bot', 3), color: store.get('color', 'w'), coach: store.get('coach', true), theme: store.get('theme', 'walnut'),
  name: store.get('name', ''), time: store.get('time', 'none'), autoFlip: store.get('autoFlip', true), flip: false,
};
document.documentElement.dataset.theme = S.theme;
const TIMES = { none: null, '3+2': { base: 180000, inc: 2000 }, '5+0': { base: 300000, inc: 0 }, '10+0': { base: 600000, inc: 0 } };
const TIME_LABEL = { none: 'No clock', '3+2': '3 | 2', '5+0': '5 min', '10+0': '10 min' };
const THEMES = { walnut: ['Walnut', '#ead8b9', '#b48a62'], slate: ['Slate', '#b5b5bb', '#6f6f78'], sea: ['Sea', '#dce5ea', '#7f9cad'], plum: ['Plum', '#ece0ed', '#9c7fa4'] };
const DEMO = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'cxd4', 'Bb4+', 'Nc3', 'Nxe4', 'O-O'];
let view = 'home', G = null, C = null, board = null, R = null, link = null, timers = [], thinking = null;

// ---------- Screens ----------
function screen(name, html, wide = false) {
  timers.forEach(clearInterval); timers = []; closeSheet(); board = null;
  view = name; app.className = 'app' + (wide ? ' wide' : '');
  app.innerHTML = `<div class="screen">${html}</div>`; window.scrollTo(0, 0);
  $$('[data-fs]').forEach(b => b.onclick = toggleFS);
  $$('[data-sound]').forEach(b => b.onclick = () => { sound.set(!sound.on); chrome(); });
  $$('[data-home]').forEach(b => b.onclick = goBack);
  chrome();
}
function chrome() {
  $$('[data-sound]').forEach(b => { b.innerHTML = I(sound.on ? 'sound' : 'mute'); b.setAttribute('aria-label', sound.on ? 'Mute sounds' : 'Turn sounds on'); });
  $$('[data-fs]').forEach(b => { b.innerHTML = I(document.fullscreenElement ? 'shrink' : 'expand'); b.setAttribute('aria-label', document.fullscreenElement ? 'Leave full screen' : 'Full screen'); });
}
function topbar(title, extra = '') {
  return `<header class="top"><button class="ib" data-home aria-label="Back">${I('back')}</button><div class="grow title">${title}</div>${extra}<button class="ib" data-sound></button>${document.fullscreenEnabled ? '<button class="ib" data-fs></button>' : ''}</header>`;
}
function toggleFS() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => toast("Full screen isn't available here"));
}
document.addEventListener('fullscreenchange', chrome);
function seg(name, opts, val) { return `<div class="seg" data-seg="${name}">${opts.map(([k, l]) => `<button class="btn" data-v="${k}" aria-pressed="${k === val}">${l}</button>`).join('')}</div>`; }
function bindSeg(name, fn) { const el = $(`[data-seg="${name}"]`); el?.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { el.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); sound.play('pop'); fn(b.dataset.v); }); }
function goBack() {
  if (view === 'game' && G && G.mode === 'online' && !G.result) {
    const sh = openSheet(`<h2>Leave this game?</h2><p>Leaving counts as resigning.</p><div class="stack"><button class="btn primary big" id="y">Resign and leave</button><button class="btn big" id="n">Stay</button></div>`);
    sh.querySelector('#n').onclick = closeSheet;
    sh.querySelector('#y').onclick = () => { link?.send({ t: 'resign' }); finish(G.user === 'w' ? '0-1' : '1-0', 'Resigned', true); closeLink(); showHome(); };
    return;
  }
  if (view === 'invite') closeLink();
  showHome();
}
function closeLink() { link?.close(); link = null; }

// ---------- Home ----------
function outcome(g) {
  if (g.result === '1/2-1/2') return 'draw';
  if (g.mode === 'local') return g.result === '1-0' ? 'white' : 'black';
  return (g.result === '1-0') === (g.user === 'w') ? 'win' : 'loss';
}
const oppNameOf = g => g.mode === 'bot' ? BOTS[g.bot].name : g.mode === 'online' ? cleanName(g.oppName) : 'Two players';
function gameRow(g) {
  const o = outcome(g), acc = g.acc && (g.mode === 'local' ? null : g.acc[g.user]);
  const word = { win: 'W', loss: 'L', draw: '½', white: 'W', black: 'B' }[o];
  const title = g.mode === 'local' ? `${o === 'draw' ? 'Draw' : o === 'white' ? 'White won' : 'Black won'} · two players` : `${o === 'win' ? 'Won' : o === 'loss' ? 'Lost' : 'Drew'} vs ${esc(oppNameOf(g))}`;
  return `<button class="row" data-game="${g.id}"><span class="res ${o}">${word}</span><span class="grow"><b>${title}</b><small>${esc(g.reason)} · ${Math.ceil(g.sans.length / 2)} moves · ${new Date(g.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small></span>${acc != null ? `<span class="acc-pill">${Math.round(acc)}%</span>` : `<span class="sub">Review</span>`}${I('next')}</button>`;
}
function showHome() {
  const games = store.get('games', []), cur = store.get('current', null);
  const wins = games.filter(g => outcome(g) === 'win').length, accs = games.map(g => g.mode !== 'local' && g.acc?.[g.user]).filter(x => typeof x === 'number');
  const h = new Date().getHours(), hi = h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const curName = cur ? (cur.mode === 'bot' ? 'vs ' + BOTS[cur.bot].name : 'Two-player game') : '';
  screen('home', `
    <header class="top"><div class="logo grow"><span class="mark">${KNIGHT}</span>Kairos</div>
      <button class="ib" data-sound></button><button class="ib" id="set" aria-label="Settings">${I('gear')}</button></header>
    <section class="hero">
      <div><p class="eyebrow">${hi}${S.name ? ', ' + esc(S.name) : ''} 👋</p><h1>Ready for a game?</h1><p class="sub">Play, look back, get better. Every game teaches you something.</p></div>
      <div class="hero-board"><div id="hb"></div></div>
    </section>
    ${cur ? `<button class="card cont" id="cont"><span class="av me">${KNIGHT}</span><span class="grow"><b>Continue your game</b><small>${curName} · move ${Math.floor(cur.sans.length / 2) + 1}</small></span><span class="btn primary sm">Resume</span></button>` : ''}
    <div class="tiles">
      <button class="tile hot" id="tBot"><span class="ti">${I('bot')}</span><span class="grow"><b>Play a bot</b><small>8 bots, from first game to master</small></span><span class="faces">${BOTS.slice(0, 4).map(b => avatar(b)).join('')}</span></button>
      <button class="tile" id="tFriend"><span class="ti">${I('users')}</span><span class="grow"><b>Play a friend</b><small>Send a link, or share this screen</small></span>${I('next')}</button>
      <button class="tile" id="tGames"><span class="ti">${I('chart')}</span><span class="grow"><b>Review your games</b><small>${games.length ? `${games.length} game${games.length > 1 ? 's' : ''} saved` : 'See every move and what to fix'}</small></span>${I('next')}</button>
    </div>
    ${games.length ? `<div class="stats"><div><b>${games.length}</b><span>Games</span></div><div><b>${wins}</b><span>Wins</span></div><div><b>${accs.length ? Math.round(Math.max(...accs)) + '%' : '–'}</b><span>Best accuracy</span></div></div>
      <div class="h">Recent games</div>${games.slice(0, 3).map(gameRow).join('')}` : ''}
    <p class="foot">Kairos is free and runs on your device. Not affiliated with any chess site or federation. <button id="abt">About &amp; licences</button></p>`);
  const hb = new Board($('#hb'), { static: true }); let c = new Chess(), i = 0; hb.set(c.fen(), { animate: false });
  timers.push(setInterval(() => {
    if (i >= DEMO.length) { c = new Chess(); i = 0; hb.set(c.fen()); return; }
    const m = c.move(DEMO[i++]); hb.set(c.fen(), { last: { from: m.from, to: m.to } });
  }, 1400));
  $('#tBot').onclick = showBots; $('#tFriend').onclick = showFriend; $('#tGames').onclick = showGames;
  $('#cont')?.addEventListener('click', resumeGame);
  $('#set').onclick = settings; $('#abt').onclick = about;
  $$('[data-game]').forEach(el => el.onclick = () => openReview(+el.dataset.game));
}
function showGames() {
  const games = store.get('games', []);
  screen('games', `${topbar('Your games')}${games.length ? games.map(gameRow).join('') : '<p class="sub" style="padding:24px 0">No games yet. Finished games show up here so you can review them.</p>'}`);
  $$('[data-game]').forEach(el => el.onclick = () => openReview(+el.dataset.game));
}

// ---------- Bot picker ----------
function showBots() {
  engine.start().catch(() => {});
  screen('bots', `${topbar('Play a bot')}
    <div class="card botstage" id="stage"></div>
    <div class="botgrid">${BOTS.map((b, i) => `<button class="botpick" data-bot="${i}" aria-pressed="${i === S.bot}">${avatar(b)}<b>${b.name}</b><small>${eloText(b)}</small></button>`).join('')}</div>
    <div class="h">You play</div>${seg('color', [['w', 'White'], ['r', 'Random'], ['b', 'Black']], S.color)}
    <label class="switch-row" style="margin-top:8px"><span class="grow"><b>Coach</b><small>Warns you before a blunder and cheers good moves</small></span><input type="checkbox" id="coach" ${S.coach ? 'checked' : ''}><i class="sw"></i></label>
    <div class="sticky"><button class="btn primary big" id="play"></button></div>`);
  const stage = () => {
    const b = BOTS[S.bot];
    $('#stage').innerHTML = `${avatar(b, 'xl')}<div class="grow"><div class="bname">${b.name} <span class="chip">${b.elo ? 'Rating ' + eloText(b) : 'Full strength'}</span></div><div class="sub">${b.blurb}</div><div class="bubble pop">${esc(b.greet)}</div></div>`;
    $('#play').textContent = 'Play ' + b.name;
  };
  stage();
  $$('[data-bot]').forEach(el => el.onclick = () => { S.bot = +el.dataset.bot; store.set('bot', S.bot); $$('[data-bot]').forEach(x => x.setAttribute('aria-pressed', x === el)); sound.play('pop'); stage(); });
  bindSeg('color', v => { S.color = v; store.set('color', v); });
  $('#coach').onchange = e => { S.coach = e.target.checked; store.set('coach', S.coach); };
  $('#play').onclick = () => {
    const cur = store.get('current', null);
    if (cur && cur.sans.length > 1 && !confirm('Start a new game? Your unfinished game will be lost.')) return;
    startGame({ mode: 'bot', bot: S.bot, user: S.color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : S.color });
  };
}

// ---------- Friend ----------
function showFriend() {
  screen('friend', `${topbar('Play a friend')}
    <div class="h">Clock</div>${seg('time', Object.entries(TIME_LABEL), S.time)}
    <div class="card opt"><div class="opt-h">${I('share')}<b>Online</b></div>
      <p class="sub">Send your friend a link. They open it and you play live, each on your own device.</p>
      <div class="h" style="margin-top:0">You play</div>${seg('ocolor', [['w', 'White'], ['r', 'Random'], ['b', 'Black']], S.color)}
      <div style="margin-top:12px"><button class="btn primary big" id="invite">Create invite link</button></div></div>
    <div class="card opt"><div class="opt-h">${I('users')}<b>Same device</b></div>
      <p class="sub">Pass the phone or sit across the table.</p>
      <label class="switch-row"><span class="grow"><b>Turn the board each move</b></span><input type="checkbox" id="af" ${S.autoFlip ? 'checked' : ''}><i class="sw"></i></label>
      <button class="btn big" id="local">Start a two-player game</button></div>
    <p class="foot">Online games connect your device straight to your friend's. Nothing is stored on a server.</p>`);
  bindSeg('time', v => { S.time = v; store.set('time', v); });
  bindSeg('ocolor', v => { S.color = v; store.set('color', v); });
  $('#af').onchange = e => { S.autoFlip = e.target.checked; store.set('autoFlip', S.autoFlip); };
  $('#local').onclick = () => startGame({ mode: 'local', user: 'w', time: TIMES[S.time] });
  $('#invite').onclick = showInvite;
}
async function showInvite() {
  const code = newCode(), url = location.origin + location.pathname + '?join=' + code;
  S.pending = { color: S.color, time: S.time };
  closeLink(); link = new Link(netHandlers());
  screen('invite', `${topbar('Invite a friend')}
    <div class="card center"><div class="spinner"></div><h2>Waiting for your friend</h2>
      <p class="sub">Send them this link. The game starts as soon as they open it.</p>
      <div class="code">${code.toUpperCase()}</div><div class="linkbox">${esc(url)}</div>
      <div class="row2"><button class="btn" id="copy">${I('copy')} Copy link</button>${navigator.share ? `<button class="btn primary" id="share">${I('share')} Share</button>` : ''}</div>
      <p class="sub" id="nstat">Getting ready…</p></div>`);
  $('#copy').onclick = () => navigator.clipboard?.writeText(url).then(() => toast('Link copied'), () => toast('Copy failed. Select the link and copy it.'));
  $('#share')?.addEventListener('click', () => navigator.share({ title: 'Play chess with me on Kairos', url }).catch(() => {}));
  try { await link.host(code); if (view === 'invite') $('#nstat').textContent = 'Ready. Keep this page open.'; }
  catch { if (view === 'invite') $('#nstat').textContent = "Couldn't start online play. Check your connection and try again."; }
}
function showJoin(code) {
  screen('join', `${topbar('Game invite')}
    <div class="card center">${pieceSvg('n', 'w', 'hero-n pc')}<h2>You're invited to play chess</h2><p class="sub">Your friend is waiting. Tap join to start.</p>
    <label class="field" style="width:100%;text-align:left"><span>Your name (optional)</span><input id="nm" maxlength="20" value="${esc(S.name)}" placeholder="Shown to your friend"></label>
    <div style="width:100%;margin-top:12px"><button class="btn primary big" id="join">Join game</button></div><p class="sub" id="jstat"></p></div>`);
  $('#join').onclick = async () => {
    S.name = cleanName($('#nm').value) === 'Friend' && !$('#nm').value.trim() ? '' : cleanName($('#nm').value); store.set('name', S.name);
    $('#join').disabled = true; $('#jstat').textContent = 'Connecting…';
    closeLink(); link = new Link(netHandlers());
    try { await link.join(code); }
    catch { $('#jstat').textContent = "Couldn't connect. Check your connection and try again."; $('#join').disabled = false; }
  };
}
function netHandlers() {
  return {
    onOpen() {
      if (link.isHost) {
        if (G && G.mode === 'online' && !G.result) {
          link.send({ t: 'sync', sans: G.sans, clock: G.clock, color: G.user === 'w' ? 'b' : 'w', time: G.time, name: S.name || 'Friend' });
          G.netDown = false; drawStrips(); toast('Your friend is back'); return;
        }
        const inv = S.pending || { color: 'r', time: 'none' }, hc = inv.color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : inv.color;
        link.send({ t: 'start', color: hc === 'w' ? 'b' : 'w', time: TIMES[inv.time], name: S.name || 'Friend' });
        startGame({ mode: 'online', user: hc, time: TIMES[inv.time], oppName: S.oppName || 'Friend' });
      } else {
        link.send({ t: 'hello', name: S.name || 'Friend' });
        if (G && G.mode === 'online' && G.netDown) { G.netDown = false; drawStrips(); toast('Reconnected'); }
      }
    },
    onMessage: onNet,
    onClose() {
      if (G && G.mode === 'online' && !G.result) {
        G.netDown = true; drawStrips(); toast('Connection lost. Trying to reconnect…');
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
  if (m.t === 'hello') { S.oppName = cleanName(m.name); if (G && G.mode === 'online') { G.oppName = S.oppName; drawStrips(); if (view === 'game') $('.title').textContent = 'vs ' + G.oppName; } return; }
  if (m.t === 'start') {
    history.replaceState(null, '', location.pathname);
    startGame({ mode: 'online', user: m.color === 'b' ? 'b' : 'w', time: m.time || null, oppName: cleanName(m.name) }); return;
  }
  if (!G || G.mode !== 'online') return;
  switch (m.t) {
    case 'sync': {
      const c = new Chess(), fens = [c.fen()];
      try { for (const s of m.sans) { c.move(s); fens.push(c.fen()); } } catch { return; }
      C = c; G.sans = [...m.sans]; G.fens = fens; G.clock = m.clock || G.clock; G.turnStart = Date.now(); G.netDown = false;
      syncBoard(false); toast('Back in sync'); return;
    }
    case 'move': {
      if (G.result) return;
      let mv; try { mv = C.move(m.san); } catch { return; }
      if (m.clock) G.clock = m.clock;
      afterMove(mv, false); return;
    }
    case 'resign': return finish(G.user === 'w' ? '1-0' : '0-1', 'Resigned');
    case 'flag': return finish(m.color === 'w' ? '0-1' : '1-0', 'Time');
    case 'draw!': return finish('1/2-1/2', 'Draw agreed');
    case 'draw-no': return toast(`${G.oppName || 'Your friend'} said no to a draw`);
    case 'draw?': {
      if (G.result) return;
      sound.play('pop');
      const sh = openSheet(`<h2>Draw offer</h2><p>${esc(G.oppName || 'Your friend')} offers a draw.</p><div class="stack"><button class="btn primary big" id="y">Accept draw</button><button class="btn big" id="n">Keep playing</button></div>`);
      sh.querySelector('#y').onclick = () => { link?.send({ t: 'draw!' }); finish('1/2-1/2', 'Draw agreed'); };
      sh.querySelector('#n').onclick = () => { link?.send({ t: 'draw-no' }); closeSheet(); };
      return;
    }
    case 'rematch?': {
      sound.play('pop');
      const sh = openSheet(`<h2>Rematch?</h2><p>${esc(G.oppName || 'Your friend')} wants another game. Colors swap.</p><div class="stack"><button class="btn primary big" id="y">Play again</button><button class="btn big" id="n">No thanks</button></div>`);
      sh.querySelector('#y').onclick = () => { link?.send({ t: 'rematch!' }); if (link?.isHost) rematchOnline(); else closeSheet(); };
      sh.querySelector('#n').onclick = closeSheet;
      return;
    }
    case 'rematch!': if (link?.isHost) rematchOnline(); return;
  }
}
function rematchOnline() {
  const hc = G.user === 'w' ? 'b' : 'w', time = G.time, opp = G.oppName;
  link.send({ t: 'start', color: hc === 'w' ? 'b' : 'w', time, name: S.name || 'Friend' });
  startGame({ mode: 'online', user: hc, time, oppName: opp });
}

// ---------- Game ----------
function startGame(cfg) {
  C = new Chess();
  G = {
    id: Date.now(), mode: cfg.mode, bot: cfg.bot ?? null, user: cfg.user, oppName: cfg.oppName || '', sans: [], fens: [C.fen()],
    time: cfg.time || null, clock: cfg.time ? { w: cfg.time.base, b: cfg.time.base } : null, turnStart: Date.now(),
    coach: cfg.mode === 'bot' && S.coach, autoFlip: S.autoFlip, hints: 0,
  };
  S.flip = false; thinking = null;
  if (G.mode !== 'online') saveCurrent();
  sound.play('start'); showGame();
  if (G.mode === 'bot') { say(BOTS[G.bot].greet); maybeBot(); prepCoach(); }
}
function resumeGame() {
  const cur = store.get('current', null); if (!cur) return showHome();
  C = new Chess(); const fens = [C.fen()];
  try { for (const s of cur.sans) { C.move(s); fens.push(C.fen()); } } catch { store.set('current', null); return showHome(); }
  G = { ...cur, fens, time: null, clock: null, turnStart: Date.now(), hints: cur.hints || 0 };
  S.flip = false; thinking = null; showGame();
  if (G.mode === 'bot') { maybeBot(); prepCoach(); }
}
function saveCurrent() { if (G.mode !== 'online') store.set('current', { id: G.id, mode: G.mode, bot: G.bot, user: G.user, oppName: G.oppName, sans: G.sans, coach: G.coach, autoFlip: G.autoFlip, hints: G.hints }); }
const orient = () => G.mode === 'local' ? (G.autoFlip ? C.turn() === 'b' : S.flip) : (G.user === 'b') !== S.flip;
function gameMovable() {
  if (!G || G.result || G.viewPly != null || view !== 'game') return null;
  if (G.mode === 'local') return C.turn();
  if (C.turn() !== G.user) return null;
  if (G.mode === 'bot' && (thinking === G.id || G.hold)) return null;
  if (G.mode === 'online' && G.netDown) return null;
  return G.user;
}
function showGame() {
  const title = G.mode === 'bot' ? `vs ${BOTS[G.bot].name}` : G.mode === 'local' ? 'Two players' : 'vs ' + esc(G.oppName || 'Friend');
  screen('game', `${topbar(title, `<button class="ib" id="flipb" aria-label="Flip board">${I('flip')}</button>`)}
    <div class="play">
      <div class="stage"><div class="pstrip" id="sTop"></div><div class="boardbox"><div id="board"></div></div><div class="pstrip" id="sBot"></div></div>
      <aside class="side"><div id="coachBox"></div><div class="movelist" id="moves"></div><div class="controls" id="ctl"></div></aside>
    </div>`, true);
  board = new Board($('#board'), { movable: gameMovable, dests: sq => C.moves({ square: sq, verbose: true }).map(m => ({ to: m.to, promotion: m.promotion })), onMove: userMove });
  board.setFlip(orient()); syncBoard(false);
  $('#flipb').onclick = () => { if (G.mode === 'local') { S.flip = !board.flip; G.autoFlip = false; } else S.flip = !S.flip; board.setFlip(G.mode === 'local' ? S.flip : orient()); drawStrips(); };
  if (G.clock) timers.push(setInterval(tick, 200));
}
function syncBoard(animate = true) {
  if (view !== 'game' || !board) return;
  G.viewPly = null;
  const h = C.history({ verbose: true }), l = h[h.length - 1];
  board.set(C.fen(), { last: l ? { from: l.from, to: l.to } : null, check: checkOf(C), animate });
  board.setArrows(G.hintArrow ? [G.hintArrow] : []);
  drawStrips(); drawMoves(); drawControls();
}
function stripHtml(color) {
  const me = G.mode !== 'local' && color === G.user;
  let name, av, sub = '';
  if (G.mode === 'bot' && !me) { const b = BOTS[G.bot]; name = b.name; av = avatar(b); sub = eloText(b); }
  else if (G.mode === 'local') { name = color === 'w' ? 'White' : 'Black'; av = `<span class="av plain">${pieceSvg('k', color, '')}</span>`; }
  else if (me) { name = S.name || 'You'; av = `<span class="av me">${esc(name[0].toUpperCase())}</span>`; }
  else { name = G.oppName || 'Friend'; av = `<span class="av friend">${esc(name[0].toUpperCase())}</span>`; sub = G.netDown ? '<span class="warn">Disconnected</span>' : ''; }
  const fen = G.viewPly != null ? G.fens[G.viewPly] : C.fen();
  const dots = G.mode === 'bot' && !me && thinking === G.id ? '<span class="dots"><i></i><i></i><i></i></span>' : '';
  const retry = G.mode === 'bot' && !me && G.engineError ? '<button class="btn sm" id="retryEng">Try again</button>' : '';
  const bubble = G.mode === 'bot' && !me && G.bubble ? `<div class="bubble pop">${esc(G.bubble)}</div>` : '';
  const clock = G.clock ? `<div class="clock" data-clock="${color}"></div>` : '';
  return `${av}<div class="grow"><div class="pname">${esc(name)} <span class="sub">${sub}</span>${dots}</div><div class="caps">${capsHtml(fen, color)}</div></div>${bubble}${retry}${clock}`;
}
function drawStrips() {
  if (view !== 'game' || !board) return;
  const top = board.flip ? 'w' : 'b';
  $('#sTop').innerHTML = stripHtml(top); $('#sBot').innerHTML = stripHtml(top === 'w' ? 'b' : 'w');
  $('#retryEng')?.addEventListener('click', () => { G.engineError = false; drawStrips(); maybeBot(); });
  tick();
}
const clockLeft = c => G.clock[c] - (!G.result && C.turn() === c && G.sans.length > 0 ? Date.now() - G.turnStart : 0);
function fmt(ms) {
  ms = Math.max(0, ms); const s = Math.floor(ms / 1000);
  return ms < 10000 ? `${s}.${Math.floor(ms % 1000 / 100)}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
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
    if (t === G.user && left <= 0) { link?.send({ t: 'flag', color: t }); finish(t === 'w' ? '0-1' : '1-0', 'Time'); }
    else if (t !== G.user && left < -2000) finish(t === 'w' ? '0-1' : '1-0', 'Time');
  } else if (left <= 0) finish(t === 'w' ? '0-1' : '1-0', 'Time');
}
function drawMoves() {
  const el = $('#moves'); if (!el) return;
  const cur = G.viewPly ?? G.sans.length;
  const btn = i => `<button class="mvb${cur === i + 1 ? ' on' : ''}" data-ply="${i + 1}">${esc(G.sans[i])}</button>`;
  let h = '';
  for (let i = 0; i < G.sans.length; i += 2) h += `<div class="mp"><span class="no">${i / 2 + 1}.</span>${btn(i)}${i + 1 < G.sans.length ? btn(i + 1) : '<span></span>'}</div>`;
  const who = G.mode === 'bot' ? BOTS[G.bot].name : G.oppName || 'your friend';
  el.innerHTML = h || `<p class="hintline">${G.mode === 'local' ? 'White moves first.' : G.user === 'w' ? 'You play White. Your move!' : `You play Black. ${esc(who)} moves first.`}</p>`;
  el.querySelectorAll('[data-ply]').forEach(b => b.onclick = () => viewPly(+b.dataset.ply));
  const a = el.querySelector('.on');
  if (a) { if (el.scrollWidth > el.clientWidth + 2) el.scrollLeft = a.offsetLeft - el.clientWidth / 2; else el.scrollTop = a.offsetTop - el.clientHeight / 2; }
}
function viewPly(p) {
  if (!G || view !== 'game') return;
  p = clamp(p, 0, G.sans.length);
  if (p === G.sans.length) return syncBoard(true);
  G.viewPly = p;
  const c = new Chess(G.fens[p]), h = new Chess(G.fens[p - 1] || G.fens[0]);
  let last = null; if (p > 0) { try { const m = h.move(G.sans[p - 1]); last = { from: m.from, to: m.to }; } catch {} }
  board.set(G.fens[p], { last, check: checkOf(c) }); board.setArrows([]);
  sound.play('move'); drawStrips(); drawMoves();
}
function drawControls() {
  const el = $('#ctl'); if (!el) return;
  if (G.result) {
    el.innerHTML = `<button class="btn primary" id="rev">${I('chart')} Review game</button><button class="btn" id="again">${I('retry')} ${G.mode === 'online' ? 'Rematch' : 'Play again'}</button>`;
    $('#rev').onclick = () => openReview(G.id); $('#again').onclick = rematch; return;
  }
  const busy = thinking === G.id || G.hold;
  if (G.mode === 'bot') {
    const my = C.turn() === G.user && !busy, canUndo = !busy && G.sans.length >= (G.user === 'w' ? 1 : 2);
    el.innerHTML = `<button class="btn" id="hint" ${my ? '' : 'disabled'}>${I('bulb')} Hint</button><button class="btn" id="undo" ${canUndo ? '' : 'disabled'}>${I('undo')} Undo</button><button class="btn" id="resign">${I('flag')} Resign</button>`;
    $('#hint').onclick = hint; $('#undo').onclick = () => takeBack(C.turn() === G.user ? 2 : 1);
  } else if (G.mode === 'local') {
    el.innerHTML = `<button class="btn" id="undo" ${G.sans.length ? '' : 'disabled'}>${I('undo')} Undo</button><button class="btn" id="draw">${I('half')} Draw</button><button class="btn" id="resign">${I('flag')} Resign</button>`;
    $('#undo').onclick = () => takeBack(1);
    $('#draw').onclick = () => confirmSheet('Call it a draw?', 'Both players agree to a draw.', 'Draw', () => finish('1/2-1/2', 'Draw agreed'));
  } else {
    el.innerHTML = `<button class="btn" id="draw" ${G.netDown ? 'disabled' : ''}>${I('half')} Offer draw</button><button class="btn" id="resign">${I('flag')} Resign</button>`;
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
function confirmSheet(title, text, yes, fn) {
  const sh = openSheet(`<h2>${title}</h2><p>${text}</p><div class="stack"><button class="btn primary big" id="y">${yes}</button><button class="btn big" id="n">Keep playing</button></div>`);
  sh.querySelector('#n').onclick = closeSheet; sh.querySelector('#y').onclick = () => { closeSheet(); fn(); };
}
function userMove(from, to, promotion) {
  if (!gameMovable()) { syncBoard(); return; }
  const fenBefore = C.fen();
  let mv; try { mv = C.move({ from, to, promotion }); } catch { syncBoard(); return; }
  afterMove(mv, true, fenBefore);
}
function afterMove(mv, byUser, fenBefore) {
  if (G.clock) {
    const now = Date.now();
    if (!(G.mode === 'online' && !byUser) && G.sans.length > 0) G.clock[mv.color] += G.time.inc - (now - G.turnStart);
    G.turnStart = now;
  }
  G.sans.push(mv.san); G.fens.push(C.fen()); G.hintArrow = null;
  moveSound(mv, C); hideCoach();
  syncBoard(true);
  if (G.mode === 'online' && byUser) link?.send({ t: 'move', san: mv.san, clock: G.clock });
  if (C.isGameOver()) return endByRules();
  saveCurrent();
  if (G.mode === 'local' && G.autoFlip) setTimeout(() => { if (view === 'game' && board && G && !G.result) { board.setFlip(orient()); drawStrips(); } }, 450);
  if (G.mode === 'bot') {
    if (byUser) {
      if (mv.captured && VAL[mv.captured] >= 5) say(pick(LINES.loseBig).replace('{p}', NAME[mv.captured]));
      G.coach ? coachCheck(mv, fenBefore) : maybeBot();
    } else {
      if (mv.captured && VAL[mv.captured] >= 5) say(pick(LINES.takeBig).replace('{p}', NAME[mv.captured]));
      else if (C.inCheck() && Math.random() < .5) say(pick(LINES.check));
      prepCoach();
    }
  }
}
function endByRules() {
  if (C.isCheckmate()) return finish(C.turn() === 'w' ? '0-1' : '1-0', 'Checkmate');
  finish('1/2-1/2', C.isStalemate() ? 'Stalemate' : C.isThreefoldRepetition() ? 'Repetition' : C.isInsufficientMaterial() ? 'Not enough pieces' : '50-move rule');
}
function finish(result, reason, quiet) {
  if (!G || G.result) return;
  Object.assign(G, { result, reason, date: Date.now() }); thinking = null; G.hold = false;
  const rec = { id: G.id, mode: G.mode, bot: G.bot, user: G.user, oppName: G.oppName, sans: G.sans, result, reason, date: G.date, hints: G.hints };
  const games = store.get('games', []); games.unshift(rec); store.set('games', games.slice(0, 100));
  if (G.mode !== 'online') store.set('current', null);
  sound.play('end'); hideCoach();
  if (G.mode === 'bot') { const o = outcome(G); say(pick(o === 'win' ? LINES.botLoses : o === 'loss' ? LINES.botWins : LINES.draw)); }
  if (view === 'game') { drawStrips(); drawControls(); }
  if (outcome(G) === 'win' || (G.mode === 'local' && result !== '1/2-1/2')) setTimeout(confetti, 300);
  if (!quiet || view === 'game') setTimeout(resultSheet, 700);
}
function resultSheet() {
  if (view !== 'game' || !G?.result) return;
  const o = outcome(G);
  const title = G.mode === 'local' ? (o === 'draw' ? 'Draw' : o === 'white' ? 'White wins!' : 'Black wins!') : o === 'win' ? 'You won!' : o === 'loss' ? 'You lost' : 'Draw';
  const why = { Checkmate: 'by checkmate', Resigned: 'by resignation', Time: 'on time', Stalemate: 'by stalemate', Repetition: 'by repetition', 'Not enough pieces': 'not enough pieces left to mate', '50-move rule': 'by the 50-move rule', 'Draw agreed': 'by agreement' }[G.reason] || G.reason;
  const kc = G.mode === 'local' ? (o === 'black' ? 'b' : 'w') : o === 'loss' ? (G.user === 'w' ? 'b' : 'w') : G.user;
  const b = G.mode === 'bot' ? BOTS[G.bot] : null;
  const sh = openSheet(`<div class="result"><div class="crown">${pieceSvg(o === 'draw' ? 'p' : 'k', kc, 'pc')}</div><h2>${title}</h2><p>${esc(why)} · ${Math.ceil(G.sans.length / 2)} moves</p>
    ${b && G.bubble ? `<div class="say">${avatar(b)}<div class="bubble">${esc(G.bubble)}</div></div>` : ''}
    <div class="stack"><button class="btn primary big" id="rv">${I('chart')} Review this game</button><button class="btn big" id="ag">${I('retry')} ${G.mode === 'online' ? 'Ask for a rematch' : 'Play again'}</button><button class="btn big" id="hm">Home</button></div></div>`);
  sh.querySelector('#rv').onclick = () => openReview(G.id);
  sh.querySelector('#ag').onclick = () => { closeSheet(); rematch(); };
  sh.querySelector('#hm').onclick = () => { if (G.mode === 'online') closeLink(); showHome(); };
}
function rematch() {
  if (G.mode === 'online') { if (link?.connected) { link.send({ t: 'rematch?' }); toast('Rematch asked'); } else toast('Your friend is not connected'); return; }
  if (G.mode === 'bot') return startGame({ mode: 'bot', bot: G.bot, user: S.color === 'r' ? (G.user === 'w' ? 'b' : 'w') : G.user });
  startGame({ mode: 'local', user: 'w', time: G.time });
}
function say(text) {
  if (!G) return;
  G.bubble = text; clearTimeout(G.bubT);
  G.bubT = setTimeout(() => { if (G && G.bubble === text && !G.result) { G.bubble = null; drawStrips(); } }, 6000);
  drawStrips();
}
async function botMove(b) {
  const legal = C.moves({ verbose: true }), rand = () => { const m = legal[Math.floor(Math.random() * legal.length)]; return { from: m.from, to: m.to, promotion: m.promotion }; };
  if (b.rnd && Math.random() < b.rnd) return rand();
  const r = await engine.search(C.fen(), b.go, b.opts), u = r?.best;
  if (!u || u === '(none)') return rand();
  return { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] };
}
async function maybeBot() {
  if (!G || G.mode !== 'bot' || G.result || C.turn() === G.user || thinking === G.id || G.hold) return;
  const id = G.id, fen0 = C.fen(), t0 = Date.now();
  thinking = id; drawStrips(); drawControls();
  let m;
  try { m = await botMove(BOTS[G.bot]); }
  catch {
    if (thinking === id) thinking = null;
    if (G && G.id === id) { G.engineError = true; drawStrips(); drawControls(); toast("The chess engine didn't load. Check your connection, then tap Try again."); }
    return;
  }
  await sleep(Math.max(0, 400 + Math.random() * 500 - (Date.now() - t0)));
  if (thinking === id) thinking = null;
  if (!G || G.id !== id || C.fen() !== fen0) { if (G && G.mode === 'bot' && !G.result) maybeBot(); return; }
  let mv; try { mv = C.move(m); } catch { drawStrips(); return; }
  afterMove(mv, false);
}
function takeBack(n) {
  if (!G || G.result) return;
  for (let i = 0; i < n && G.sans.length; i++) { C.undo(); G.sans.pop(); G.fens.pop(); }
  G.hold = false; G.hintArrow = null; hideCoach(); saveCurrent(); sound.play('move'); syncBoard(true);
  if (G.mode === 'local' && G.autoFlip) setTimeout(() => { if (view === 'game' && board) { board.setFlip(orient()); drawStrips(); } }, 350);
  if (G.mode === 'bot') { prepCoach(); maybeBot(); }
}
function prepCoach() {
  if (G?.mode === 'bot' && G.coach && !G.result && C.turn() === G.user) G.pre = { fen: C.fen(), p: evaluate(C.fen(), 'depth 10 movetime 300').catch(() => null) };
}
async function coachCheck(mv, fenBefore) {
  const id = G.id, fenAfter = C.fen();
  thinking = id; drawStrips(); drawControls();
  let evB = null, evA = null;
  try { evB = await (G.pre && G.pre.fen === fenBefore ? G.pre.p : evaluate(fenBefore, 'depth 10 movetime 300')); evA = await evaluate(fenAfter, 'depth 10 movetime 300'); } catch {}
  if (thinking === id) thinking = null;
  if (!G || G.id !== id || C.fen() !== fenAfter) return;
  if (evB && evA) {
    const loss = lossFor(evB, evA, mv.color), cls = classify(loss, uciOf(mv), evB.best, 2);
    if (cls === 'blunder' || cls === 'mistake') {
      const ex = explain({ fen: fenBefore, fenAfter, move: mv, best: evB.best, reply: evA.best, evB, evA, cls, loss, ply: G.sans.length - 1, opp: BOTS[G.bot].name });
      if (cls === 'blunder') {
        G.hold = true; drawStrips(); drawControls(); sound.play('warn');
        showCoach({ tone: 'warn', title: 'Wait! That could be a blunder', text: ex.text, actions: [
          { label: 'Take it back', primary: true, fn: () => takeBack(1) },
          { label: 'Play on', fn: () => { G.hold = false; hideCoach(); drawControls(); maybeBot(); } },
        ] });
        return;
      }
      showCoach({ tone: 'info', title: 'Not the best move', text: ex.text, auto: 7000 });
    } else if (cls === 'best' && Math.random() < .35) showCoach({ tone: 'good', title: pick(['Nice move!', 'Great find!', 'Strong move!']), text: 'That is exactly what the engine would play.', auto: 3500 });
  }
  drawStrips(); drawControls(); maybeBot();
}
function showCoach({ tone, title, text, actions = [], auto }) {
  const el = $('#coachBox'); if (!el) return;
  el.innerHTML = `<div class="coach ${tone}"><span class="cav">${KNIGHT}</span><div class="grow"><b>${title}</b><p>${text}</p>${actions.length ? `<div class="cact">${actions.map((a, i) => `<button class="btn sm ${a.primary ? 'primary' : ''}" data-a="${i}">${a.label}</button>`).join('')}</div>` : ''}</div></div>`;
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => actions[+b.dataset.a].fn());
  clearTimeout(el._t); if (auto) el._t = setTimeout(() => { if (el.isConnected) el.innerHTML = ''; }, auto);
}
function hideCoach() { const el = $('#coachBox'); if (el) { clearTimeout(el._t); el.innerHTML = ''; } }
async function hint() {
  if (!G || G.mode !== 'bot' || C.turn() !== G.user || thinking === G.id || G.hold) return;
  const id = G.id, fen = C.fen(); $('#hint').disabled = true;
  let ev; try { ev = await evaluate(fen, 'depth 12 movetime 700'); } catch { toast("The engine didn't load. Check your connection."); drawControls(); return; }
  if (!G || G.id !== id || C.fen() !== fen || !ev?.best) return;
  const m = moveOf(fen, ev.best); if (!m) return;
  G.hints++; G.hintArrow = { from: m.from, to: m.to, color: 'hint' }; board?.setArrows([G.hintArrow]);
  showCoach({ tone: 'info', title: 'Hint', text: `Look at your ${NAME[m.piece]} on ${m.from}. ${ideaOf(m, G.sans.length) || `Try <b>${m.san}</b>.`}`, auto: 8000 });
  drawControls();
}

// ---------- Review ----------
function replay(sans) {
  const c = new Chess(), fens = [c.fen()], moves = [], legal = [];
  for (const s of sans) { legal.push(c.moves().length); moves.push(c.move(s)); fens.push(c.fen()); }
  return { fens, moves, legal };
}
const mine = g => g.mode === 'local' ? new Set(['w', 'b']) : new Set([g.user]);
const nameOf = (g, color) => g.mode === 'local' ? (color === 'w' ? 'White' : 'Black') : color === g.user ? (S.name || 'You') : oppNameOf(g);
const moveNo = i => `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'}`;
function openReview(id) {
  const g = store.get('games', []).find(x => x.id === id); if (!g) return toast('Game not found');
  R = { g, ...replay(g.sans), ply: 0, det: null, explore: null, retry: null, tok: 0 };
  if (g.review?.v === 2) R.det = analyzeGame(R.fens, R.moves, R.legal, g.review.ev, oppNameOf(g));
  S.flip = false; showReview();
  if (!R.det) runAnalysis(R);
}
function showReview() {
  screen('review', `${topbar('Game review', `<button class="ib" id="flipb" aria-label="Flip board">${I('flip')}</button>`)}
    <div class="play">
      <div class="stage">
        <div class="pstrip" id="sTop"></div>
        <div class="boardbox ev"><div class="evalv" id="evalv"><i></i><span></span></div><div id="board"></div></div>
        <div class="pstrip" id="sBot"></div>
        <div class="cline" id="cline"></div>
        <div class="nav"><button class="btn" data-go="first" aria-label="Start">${I('first')}</button><button class="btn" data-go="prev" aria-label="Previous move">${I('back')}</button><button class="btn" data-go="next" aria-label="Next move">${I('next')}</button><button class="btn" data-go="last" aria-label="End">${I('last')}</button></div>
      </div>
      <aside class="side"><div id="sum"></div><div><div class="h" style="margin-top:0">Moves</div><div class="mlist" id="mlist"></div></div></aside>
    </div>`, true);
  board = new Board($('#board'), {
    movable: () => { if (R.retry) return R.retry.state === 'ask' ? R.retry.c.turn() : null; const c = curChess(); return c.isGameOver() ? null : c.turn(); },
    dests: sq => (R.retry ? R.retry.c : curChess()).moves({ square: sq, verbose: true }).map(m => ({ to: m.to, promotion: m.promotion })),
    onMove: reviewMove,
  });
  board.setFlip((R.g.user === 'b') !== S.flip);
  $('#flipb').onclick = () => { S.flip = !S.flip; board.setFlip((R.g.user === 'b') !== S.flip); drawPly(false); };
  $$('[data-go]').forEach(b => b.onclick = () => rv(b.dataset.go));
  drawSummary(); drawPly(false);
}
const curChess = () => R.explore ? R.explore.c : new Chess(R.fens[R.ply]);
async function runAnalysis(r) {
  const n = r.fens.length, ev = []; r.error = false;
  for (let i = 0; i < n; i++) {
    if (R !== r) return;
    const fen = r.fens[i], c = new Chess(fen);
    if (c.isCheckmate()) ev.push({ cp: c.turn() === 'w' ? -10000 : 10000, mate: 0, best: null });
    else if (c.isGameOver()) ev.push({ cp: 0, mate: null, best: null });
    else {
      let e; try { e = await evaluate(fen, 'depth 12 movetime 700'); } catch { r.error = true; if (R === r) drawSummary(); return; }
      ev.push(e);
    }
    if (R === r) { const pt = $('#ptxt'), rg = $('#pring'); const pct = Math.round((i + 1) / n * 100); if (pt) pt.textContent = `Looking at move ${Math.min(i + 1, n - 1)} of ${n - 1}…`; if (rg) { rg.style.setProperty('--v', pct); const lb = rg.closest('.ring')?.querySelector('b'); if (lb) lb.textContent = pct + '%'; } }
  }
  r.g.review = { v: 2, ev }; r.det = analyzeGame(r.fens, r.moves, r.legal, ev, oppNameOf(r.g)); r.g.acc = sideAcc(r.det);
  const games = store.get('games', []), k = games.findIndex(x => x.id === r.g.id);
  if (k >= 0) { games[k].review = r.g.review; games[k].acc = r.g.acc; store.set('games', games); }
  if (R === r) { sound.play('good'); drawSummary(); drawPly(false); }
}
function ring(v, cls = '') { return `<div class="ring ${cls}"><svg viewBox="0 0 44 44"><circle class="rt" cx="22" cy="22" r="19" pathLength="100"/><circle class="rv" cx="22" cy="22" r="19" pathLength="100" style="--v:${v == null ? 0 : v.toFixed(1)}"/></svg><b>${v == null ? '–' : Math.round(v)}</b></div>`; }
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
  const acc = sideAcc(R.det), my = mine(g), a = g.mode === 'local' ? 'w' : g.user, b = a === 'w' ? 'b' : 'w';
  const cnt = (c, k) => R.det.filter(d => d.mover === c && d.cls === k).length;
  const tips = gameTips(R.det, my);
  const moments = R.det.map((d, i) => ({ d, i })).filter(({ d }) => my.has(d.mover) && (d.cls === 'blunder' || d.cls === 'mistake')).slice(0, 6);
  const next = g.mode === 'bot' && outcome(g) === 'win' && g.bot < BOTS.length - 1 ? BOTS[g.bot + 1] : null;
  el.innerHTML = `
    <div class="card sumcard">
      <div class="accrow"><div class="accbox">${ring(acc[a])}<span>${esc(nameOf(g, a))}</span></div><div class="accbox">${ring(acc[b], 'them')}<span>${esc(nameOf(g, b))}</span></div></div>
      <div class="counts"><span class="hd">Accuracy out of 100</span><span class="n hd">${esc(nameOf(g, a)).slice(0, 8)}</span><span class="n hd">${esc(nameOf(g, b)).slice(0, 8)}</span>
      ${['best', 'good', 'inaccuracy', 'mistake', 'blunder'].map(k => `<span class="t-${k}"><i class="dot"></i>${LABEL[k]}</span><span class="n">${cnt(a, k)}</span><span class="n">${cnt(b, k)}</span>`).join('')}</div>
    </div>
    <div id="graph"></div>
    <div class="card"><div class="tips-h"><span class="cav">${KNIGHT}</span>Coach's notes</div>${tips.map(t => `<div class="tip"><b>${t.title}</b><p>${esc(t.text)}</p></div>`).join('')}</div>
    ${moments.length ? `<div class="card"><div class="tips-h">Key moments</div><p class="sub" style="margin-bottom:6px">Try these positions again and find a better move.</p>${moments.map(({ d, i }) => `<div class="mo"><button class="mo-j" data-ply="${i + 1}"><span class="tag t-${d.cls}">${SYM[d.cls]} ${LABEL[d.cls]}</span><b>${moveNo(i)} ${esc(R.moves[i].san)}</b></button><button class="btn sm" data-retry="${i}">${I('retry')} Retry</button></div>`).join('')}</div>` : ''}
    ${next ? `<button class="tile hot" id="nextBot">${avatar(next)}<span class="grow"><b>Next challenge: ${next.name}</b><small>You beat ${BOTS[g.bot].name}. Ready for ${next.elo ? eloText(next) : 'full strength'}?</small></span>${I('next')}</button>` : ''}`;
  el.querySelectorAll('.mo-j').forEach(b => b.onclick = () => { R.explore = null; R.retry = null; R.ply = +b.dataset.ply; drawPly(); });
  el.querySelectorAll('[data-retry]').forEach(b => b.onclick = () => startRetry(+b.dataset.retry));
  $('#nextBot')?.addEventListener('click', () => { S.bot = g.bot + 1; store.set('bot', S.bot); showBots(); });
}
function drawGraph() {
  const el = $('#graph'); if (!el || !R.det) return;
  const ev = R.g.review.ev, n = Math.max(1, ev.length - 1), pts = ev.map((e, i) => `${i},${(100 - winPct(e.cp)).toFixed(1)}`).join(' ');
  const marks = R.det.map((d, i) => d.cls === 'blunder' || d.cls === 'mistake' ? `<line class="gm t-${d.cls}" x1="${i + 1}" x2="${i + 1}" y1="0" y2="100" vector-effect="non-scaling-stroke"/>` : '').join('');
  const p = R.explore ? R.explore.base : R.retry ? R.retry.i : R.ply;
  el.innerHTML = `<svg class="graph" viewBox="0 0 ${n} 100" preserveAspectRatio="none" aria-label="Who was ahead during the game"><rect class="gb" width="${n}" height="100"/><polygon class="gw" points="0,100 ${pts} ${n},100"/><line class="gmid" x1="0" x2="${n}" y1="50" y2="50" vector-effect="non-scaling-stroke"/>${marks}<line class="gcur" x1="${p}" x2="${p}" y1="0" y2="100" vector-effect="non-scaling-stroke"/></svg>`;
  el.firstChild.onclick = e => { const b = e.currentTarget.getBoundingClientRect(); R.explore = null; R.retry = null; R.ply = clamp(Math.round((e.clientX - b.left) / b.width * n), 0, R.moves.length); drawPly(); };
}
function evalText(e) {
  if (!e) return '';
  if (e.mate === 0) return e.cp > 0 ? '1-0' : '0-1';
  if (e.mate != null) return 'M' + Math.abs(e.mate);
  const v = Math.abs(e.cp / 100); return v >= 10 ? Math.round(v) : v.toFixed(1);
}
function lastAt(p) { const m = R.moves[p - 1]; return m ? { from: m.from, to: m.to } : null; }
function drawPly(animate = true) {
  if (view !== 'review' || !R || !board) return;
  const g = R.g, ex = R.explore, rt = R.retry;
  let fen, last, ev = null, arrows = [], badge = null;
  if (rt) {
    fen = rt.c.fen(); last = rt.last;
    if (rt.state === 'answer') { const b = g.review.ev[rt.i].best; if (b) arrows.push({ from: b.slice(0, 2), to: b.slice(2, 4), color: 'best' }); }
    ev = g.review.ev[rt.i];
  } else if (ex) {
    fen = ex.fens[ex.fens.length - 1]; const m = ex.moves[ex.moves.length - 1]; last = m ? { from: m.from, to: m.to } : lastAt(ex.base);
    ev = ex.ev; if (ev?.best) arrows.push({ from: ev.best.slice(0, 2), to: ev.best.slice(2, 4), color: 'best' });
  } else {
    fen = R.fens[R.ply]; last = lastAt(R.ply); ev = g.review?.ev?.[R.ply] || null;
    const d = R.det?.[R.ply - 1];
    if (d) {
      badge = { sq: R.moves[R.ply - 1].to, cls: d.cls };
      const b = g.review.ev[R.ply - 1].best;
      if (!['best', 'forced'].includes(d.cls) && b) arrows.push({ from: b.slice(0, 2), to: b.slice(2, 4), color: 'best' });
    }
  }
  board.set(fen, { last, check: checkOf(new Chess(fen)), animate });
  board.setArrows(arrows); board.setBadge(badge);
  const evEl = $('#evalv');
  if (evEl) {
    const w = ev ? winPct(ev.cp) : 50; evEl.classList.toggle('flip', board.flip);
    evEl.querySelector('i').style.height = w + '%';
    const sp = evEl.querySelector('span'); sp.textContent = evalText(ev);
    sp.className = (w >= 50) !== board.flip ? '' : 'top';
  }
  drawCline(); drawReviewStrips(fen); drawGraph(); drawMlist();
}
function drawReviewStrips(fen) {
  const g = R.g, top = board.flip ? 'w' : 'b', acc = R.det ? sideAcc(R.det) : null;
  const strip = c => {
    const name = nameOf(g, c), av = g.mode === 'bot' && c !== g.user ? avatar(BOTS[g.bot]) : g.mode === 'local' ? `<span class="av plain">${pieceSvg('k', c, '')}</span>` : c === g.user ? `<span class="av me">${esc(name[0].toUpperCase())}</span>` : `<span class="av friend">${esc(name[0].toUpperCase())}</span>`;
    return `${av}<div class="grow"><div class="pname">${esc(name)}</div><div class="caps">${capsHtml(fen, c)}</div></div>${acc && acc[c] != null ? `<span class="chip">${Math.round(acc[c])}% accuracy</span>` : ''}`;
  };
  $('#sTop').innerHTML = strip(top); $('#sBot').innerHTML = strip(top === 'w' ? 'b' : 'w');
}
function drawCline() {
  const el = $('#cline'); if (!el) return;
  const g = R.g, rt = R.retry, ex = R.explore;
  let h;
  if (rt) {
    const d = R.det[rt.i], side = d.mover === 'w' ? 'White' : 'Black';
    const body = {
      ask: `Find a better move for ${side}. In the game, ${g.mode !== 'local' && d.mover === g.user ? 'you' : esc(nameOf(g, d.mover))} played <b>${esc(R.moves[rt.i].san)}</b>.${rt.tries ? ' Not quite, try another move.' : ''}`,
      check: 'Checking your move…',
      wrong: `<b>${esc(rt.san)}</b> isn't it. Have another go.`,
      solved: `Yes! <b>${esc(rt.san)}</b> works.${d.bestSan && d.bestSan !== rt.san ? ` The engine's top pick was <b>${esc(d.bestSan)}</b>.` : ''}`,
      answer: `The best move was <b>${esc(d.bestSan)}</b>. ${esc(ideaOf(moveOf(R.fens[rt.i], g.review.ev[rt.i].best), rt.i))}`,
    }[rt.state];
    const nextI = R.det.findIndex((x, i) => i > rt.i && mine(g).has(x.mover) && (x.cls === 'blunder' || x.cls === 'mistake'));
    const btns = rt.state === 'solved' || rt.state === 'answer'
      ? `${nextI >= 0 ? `<button class="btn sm primary" id="rNext">Next mistake</button>` : ''}<button class="btn sm" id="rDone">Done</button>`
      : `<button class="btn sm" id="rShow" ${rt.state === 'check' ? 'disabled' : ''}>Show answer</button><button class="btn sm" id="rDone">Stop</button>`;
    h = `<div class="cl"><span class="cav">${KNIGHT}</span><div class="grow"><div class="clh"><span class="tag t-retry">${I('retry')} Try again</span><b>${moveNo(rt.i)}</b></div><p>${body}</p><div class="cact">${btns}</div></div></div>`;
    el.innerHTML = h;
    $('#rNext')?.addEventListener('click', () => startRetry(nextI));
    $('#rDone')?.addEventListener('click', () => { R.retry = null; R.ply = rt.i + 1; drawPly(); });
    $('#rShow')?.addEventListener('click', () => { rt.state = 'answer'; rt.c = new Chess(R.fens[rt.i]); rt.last = lastAt(rt.i); drawPly(); });
    return;
  }
  if (ex) {
    let line = '';
    ex.sans.forEach((s, k) => { const i = ex.base + k; line += (k === 0 || i % 2 === 0 ? `${moveNo(i)} ` : '') + esc(s) + ' '; });
    const bm = ex.ev?.best ? moveOf(ex.fens[ex.fens.length - 1], ex.ev.best) : null, over = ex.c.isGameOver();
    h = `<div class="cl"><span class="cav">${KNIGHT}</span><div class="grow"><div class="clh"><span class="tag t-explore">Your own moves</span></div><p><b>${line}</b></p><p class="sub">${over ? (ex.c.isCheckmate() ? 'Checkmate!' : 'Game over.') : ex.ev ? `Best here: <b>${esc(bm?.san || '')}</b> · ${evalWord(ex.ev)}` : 'Thinking…'}</p><div class="cact"><button class="btn sm" id="exBack">${I('back')} Back to the game</button></div></div></div>`;
    el.innerHTML = h;
    $('#exBack').onclick = () => { R.ply = ex.base; R.explore = null; drawPly(); };
    return;
  }
  if (R.ply === 0) {
    el.innerHTML = `<div class="cl"><span class="cav">${KNIGHT}</span><p>${R.det ? 'Here is your game. Step through it with the arrows, or move any piece to try your own ideas. Right-click and drag to draw arrows.' : 'Your coach is checking every move. You can step through the game already.'}</p></div>`;
    return;
  }
  const i = R.ply - 1, m = R.moves[i], d = R.det?.[i];
  if (!d) { el.innerHTML = `<div class="cl"><span class="cav">${KNIGHT}</span><p><b>${moveNo(i)} ${esc(m.san)}</b></p></div>`; return; }
  const my = mine(g).has(d.mover);
  const text = my ? esc(d.text) : `${esc(nameOf(g, d.mover))} played ${esc(m.san)}.${d.cls !== 'best' && d.cls !== 'forced' && d.bestSan ? ` Best was ${esc(d.bestSan)}.` : ''}`;
  el.innerHTML = `<div class="cl"><span class="cav">${KNIGHT}</span><div class="grow"><div class="clh"><span class="tag t-${d.cls}">${SYM[d.cls]} ${LABEL[d.cls]}</span><b>${moveNo(i)} ${esc(m.san)}</b><span class="sub">${evalWord(g.review.ev[R.ply])}</span></div><p>${text}</p>${my && ['inaccuracy', 'mistake', 'blunder'].includes(d.cls) ? `<div class="cact"><button class="btn sm" id="tryIt">${I('retry')} Try to find a better move</button></div>` : ''}</div></div>`;
  $('#tryIt')?.addEventListener('click', () => startRetry(i));
}
function evalWord(e) {
  if (!e) return '';
  if (e.mate === 0) return 'checkmate';
  if (e.mate != null) return `${e.mate > 0 ? 'White' : 'Black'} mates in ${Math.abs(e.mate)}`;
  const v = e.cp / 100; if (Math.abs(v) < .3) return 'about equal';
  return `${v > 0 ? 'White' : 'Black'} +${Math.abs(v).toFixed(1)}`;
}
function drawMlist() {
  const el = $('#mlist'); if (!el) return;
  const cur = R.explore ? R.explore.base : R.retry ? R.retry.i : R.ply;
  const chip = j => {
    if (j >= R.moves.length) return '<span></span>';
    const d = R.det?.[j];
    return `<button class="chip2${cur === j + 1 ? ' on' : ''}" data-ply="${j + 1}">${d ? `<i class="dot t-${d.cls}"></i>` : ''}${esc(R.moves[j].san)}${d && ['inaccuracy', 'mistake', 'blunder'].includes(d.cls) ? `<span class="sym t-${d.cls}">${SYM[d.cls]}</span>` : ''}</button>`;
  };
  let h = '';
  for (let i = 0; i < R.moves.length; i += 2) h += `<div class="mrow"><span class="no">${i / 2 + 1}.</span>${chip(i)}${chip(i + 1)}</div>`;
  el.innerHTML = h || '<p class="sub">No moves were played.</p>';
  el.querySelectorAll('[data-ply]').forEach(b => b.onclick = () => { R.explore = null; R.retry = null; R.ply = +b.dataset.ply; drawPly(); });
}
function rv(k) {
  if (!R) return;
  if (R.retry) { R.ply = R.retry.i; R.retry = null; if (k === 'prev' || k === 'next') { drawPly(); return; } }
  if (R.explore) {
    if (k === 'prev') {
      const ex = R.explore; ex.sans.pop(); ex.fens.pop(); ex.moves.pop(); ex.c = new Chess(ex.fens[ex.fens.length - 1]); ex.ev = null;
      if (!ex.sans.length) { R.ply = ex.base; R.explore = null; } else exploreEval();
      sound.play('move'); drawPly(); return;
    }
    R.ply = R.explore.base; R.explore = null;
  }
  const n = R.moves.length, before = R.ply;
  R.ply = k === 'first' ? 0 : k === 'last' ? n : clamp(R.ply + (k === 'next' ? 1 : -1), 0, n);
  if (R.ply !== before) { if (k === 'next') { const c = new Chess(R.fens[R.ply]); moveSound(R.moves[R.ply - 1], c); } else sound.play('move'); }
  drawPly();
}
function reviewMove(from, to, promotion) {
  if (R.retry) return retryMove(from, to, promotion);
  const c = R.explore ? R.explore.c : new Chess(R.fens[R.ply]);
  let mv; try { mv = c.move({ from, to, promotion }); } catch { drawPly(); return; }
  moveSound(mv, c);
  if (!R.explore) {
    const real = R.moves[R.ply];
    if (real && uciOf(real) === uciOf(mv)) { R.ply++; drawPly(); return; }
    R.explore = { base: R.ply, c, sans: [], fens: [R.fens[R.ply]], moves: [], ev: null };
  }
  const ex = R.explore; ex.sans.push(mv.san); ex.fens.push(c.fen()); ex.moves.push(mv); ex.ev = null;
  drawPly(); exploreEval();
}
async function exploreEval() {
  const ex = R?.explore; if (!ex) return;
  const fen = ex.c.fen(), tok = ++R.tok, r = R;
  if (ex.c.isGameOver()) { ex.ev = { cp: ex.c.isCheckmate() ? (ex.c.turn() === 'w' ? -10000 : 10000) : 0, mate: ex.c.isCheckmate() ? 0 : null, best: null }; drawPly(false); return; }
  try {
    const ev = await evaluate(fen, 'depth 12 movetime 700', () => R !== r || tok !== r.tok);
    if (!ev || R !== r || R.explore !== ex || ex.c.fen() !== fen) return;
    ex.ev = ev; drawPly(false);
  } catch {}
}
function startRetry(i) {
  if (!R?.det) return;
  R.explore = null; R.ply = i;
  R.retry = { i, c: new Chess(R.fens[i]), tries: 0, state: 'ask', last: lastAt(i) };
  board.setFlip(R.det[i].mover === 'b');
  sound.play('pop'); drawPly();
  if (innerWidth < 900) $('#board')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
async function retryMove(from, to, promotion) {
  const rt = R.retry;
  let mv; try { mv = rt.c.move({ from, to, promotion }); } catch { drawPly(); return; }
  rt.last = { from: mv.from, to: mv.to }; rt.san = mv.san; rt.state = 'check'; moveSound(mv, rt.c); drawPly();
  const ev0 = R.g.review.ev[rt.i];
  let ok = uciOf(mv) === ev0.best;
  if (!ok) { try { const ev = await evaluate(rt.c.fen(), 'depth 11 movetime 600'); ok = !!ev && lossFor(ev0, ev, mv.color) < 4; } catch {} }
  if (R?.retry !== rt) return;
  if (ok) { rt.state = 'solved'; sound.play('good'); confetti(); }
  else {
    rt.state = 'wrong'; rt.tries++; sound.play('bad');
    setTimeout(() => { if (R?.retry === rt && rt.state === 'wrong') { rt.c = new Chess(R.fens[rt.i]); rt.last = lastAt(rt.i); rt.state = 'ask'; drawPly(); } }, 1200);
  }
  drawPly(false);
}

// ---------- Settings + about ----------
function settings() {
  const sh = openSheet(`<h2>Settings</h2>
    <label class="field"><span>Your name</span><input id="nm" maxlength="20" value="${esc(S.name)}" placeholder="Shown to friends you play online"></label>
    <div class="h">Board</div><div class="themes">${Object.entries(THEMES).map(([k, [n, a, b]]) => `<button class="theme" data-t="${k}" aria-pressed="${S.theme === k}"><i style="--a:${a};--b:${b}"></i>${n}</button>`).join('')}</div>
    <label class="switch-row" style="margin-top:8px"><span class="grow"><b>Sounds</b></span><input type="checkbox" id="snd" ${sound.on ? 'checked' : ''}><i class="sw"></i></label>
    <label class="switch-row"><span class="grow"><b>Coach in bot games</b><small>Warns you before blunders</small></span><input type="checkbox" id="co" ${S.coach ? 'checked' : ''}><i class="sw"></i></label>
    <div class="stack"><button class="btn primary big" id="done">Done</button><button class="btn danger" id="about">About &amp; licences</button><button class="btn danger" id="wipe">Delete saved games</button></div>`);
  sh.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S.theme = b.dataset.t; store.set('theme', S.theme); document.documentElement.dataset.theme = S.theme; sh.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  sh.querySelector('#snd').onchange = e => { sound.set(e.target.checked); chrome(); };
  sh.querySelector('#co').onchange = e => { S.coach = e.target.checked; store.set('coach', S.coach); };
  sh.querySelector('#done').onclick = () => { const v = sh.querySelector('#nm').value.trim(); S.name = v ? cleanName(v) : ''; store.set('name', S.name); closeSheet(); if (view === 'home') showHome(); };
  sh.querySelector('#about').onclick = about;
  sh.querySelector('#wipe').onclick = () => { if (confirm('Delete all saved games? This cannot be undone.')) { store.set('games', []); store.set('current', null); closeSheet(); showHome(); } };
}
function about() {
  openSheet(`<h2>About Kairos</h2>
    <p>Kairos is a free chess practice app. Play bots of every strength, play friends, and review every game with a coach. No ads, no accounts. Your games stay on this device.</p>
    <p>Bot ratings are rough guides, not official ratings. Kairos is not affiliated with chess.com, Lichess, FIDE or the Stockfish team.</p>
    <p><b>Online games</b> connect your device straight to your friend's (peer to peer) using the free PeerJS service to find each other. Your friend's device and that service can see your IP address, as with any website. Moves are not stored anywhere.</p>
    <p><b>Open-source parts</b><br>
    Chess engine: <a href="https://stockfishchess.org" target="_blank" rel="noopener">Stockfish</a> 10, GPL-3.0 (<a href="https://github.com/official-stockfish/Stockfish" target="_blank" rel="noopener">source</a>), browser build by <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">stockfish.js</a>.<br>
    Chess rules: <a href="https://github.com/jhlywa/chess.js" target="_blank" rel="noopener">chess.js</a>, BSD-2-Clause. Online play: <a href="https://github.com/peers/peerjs" target="_blank" rel="noopener">PeerJS</a>, MIT.<br>
    Font: Inter, SIL Open Font License. Pieces, sounds and art made for Kairos.</p>
    <div class="stack"><button class="btn big" id="cl">Close</button></div>`).querySelector('#cl').onclick = closeSheet;
}

// ---------- Keys + start ----------
document.addEventListener('keydown', e => {
  if (e.target.closest?.('input')) return;
  if (view === 'review') { if (e.key === 'ArrowRight') rv('next'); else if (e.key === 'ArrowLeft') rv('prev'); else if (e.key === 'Home') rv('first'); else if (e.key === 'End') rv('last'); }
  else if (view === 'game' && G) { const p = G.viewPly ?? G.sans.length; if (e.key === 'ArrowLeft') viewPly(p - 1); else if (e.key === 'ArrowRight') viewPly(p + 1); }
  if (e.key === 'f' && (view === 'game' || view === 'review')) toggleFS();
});
const app = $('#app');
const jc = new URLSearchParams(location.search).get('join');
if (jc && /^[a-z0-9]{4,10}$/i.test(jc)) showJoin(jc.toLowerCase()); else showHome();
