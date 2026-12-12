// Kairos service worker: Kairos works without internet once it has been opened online one time.
// On install it saves everything practice needs: the app, the chess engine, all piece sets, openings, the font.
// Pages: network first (so updates show up), saved copy when offline.
// Files: saved copy first, refreshed in the background.
// Big files that never change (engine, pieces, chess rules library) live in a separate cache that updates keep,
// so a new version of Kairos doesn't download them again.
const CACHE = 'kairos-v101';
const STATIC = 'kairos-static-1';
const HOSTS = [location.host, 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
const APP = ['./', 'js/vendor/chess.js?v=101', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'css/app.css?v=101', 'data/openings.json', 'js/feedback.js?v=101', 'js/account.js?v=101', 'js/board.js?v=101','js/bots.js?v=101','js/talk.js?v=101','js/lines/own.js?v=101','js/lines/funny.js?v=101','js/lines/rude.js?v=101','js/lines/motivating.js?v=101','js/lines/cocky.js?v=101','js/lines/ego.js?v=101','js/lines/kind.js?v=101','js/coach.js?v=101','js/endgames.js?v=101','js/classics.js?v=101','js/sumworker.js?v=101','js/engine.js?v=101','js/learn.js?v=101','js/main.js?v=101','js/net.js?v=101','js/openings-more.js?v=101','js/puzzles.js?v=101','js/sound.js?v=101','js/words.js?v=101'];
const KEEP = [
  'engine/stockfish-17.1-lite-single-03e3232.js', 'engine/stockfish-17.1-lite-single-03e3232.wasm',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400..800&display=swap',
  'pieces/cburnett/bB.svg','pieces/cburnett/bK.svg','pieces/cburnett/bN.svg','pieces/cburnett/bP.svg','pieces/cburnett/bQ.svg','pieces/cburnett/bR.svg','pieces/cburnett/wB.svg','pieces/cburnett/wK.svg','pieces/cburnett/wN.svg','pieces/cburnett/wP.svg','pieces/cburnett/wQ.svg','pieces/cburnett/wR.svg','pieces/celtic/bB.svg','pieces/celtic/bK.svg','pieces/celtic/bN.svg','pieces/celtic/bP.svg','pieces/celtic/bQ.svg','pieces/celtic/bR.svg','pieces/celtic/wB.svg','pieces/celtic/wK.svg','pieces/celtic/wN.svg','pieces/celtic/wP.svg','pieces/celtic/wQ.svg','pieces/celtic/wR.svg','pieces/chessnut/bB.svg','pieces/chessnut/bK.svg','pieces/chessnut/bN.svg','pieces/chessnut/bP.svg','pieces/chessnut/bQ.svg','pieces/chessnut/bR.svg','pieces/chessnut/wB.svg','pieces/chessnut/wK.svg','pieces/chessnut/wN.svg','pieces/chessnut/wP.svg','pieces/chessnut/wQ.svg','pieces/chessnut/wR.svg','pieces/fantasy/bB.svg','pieces/fantasy/bK.svg','pieces/fantasy/bN.svg','pieces/fantasy/bP.svg','pieces/fantasy/bQ.svg','pieces/fantasy/bR.svg','pieces/fantasy/wB.svg','pieces/fantasy/wK.svg','pieces/fantasy/wN.svg','pieces/fantasy/wP.svg','pieces/fantasy/wQ.svg','pieces/fantasy/wR.svg','pieces/kiwen/bB.svg','pieces/kiwen/bK.svg','pieces/kiwen/bN.svg','pieces/kiwen/bP.svg','pieces/kiwen/bQ.svg','pieces/kiwen/bR.svg','pieces/kiwen/wB.svg','pieces/kiwen/wK.svg','pieces/kiwen/wN.svg','pieces/kiwen/wP.svg','pieces/kiwen/wQ.svg','pieces/kiwen/wR.svg','pieces/merida/bB.svg','pieces/merida/bK.svg','pieces/merida/bN.svg','pieces/merida/bP.svg','pieces/merida/bQ.svg','pieces/merida/bR.svg','pieces/merida/wB.svg','pieces/merida/wK.svg','pieces/merida/wN.svg','pieces/merida/wP.svg','pieces/merida/wQ.svg','pieces/merida/wR.svg','pieces/mpchess/bB.svg','pieces/mpchess/bK.svg','pieces/mpchess/bN.svg','pieces/mpchess/bP.svg','pieces/mpchess/bQ.svg','pieces/mpchess/bR.svg','pieces/mpchess/wB.svg','pieces/mpchess/wK.svg','pieces/mpchess/wN.svg','pieces/mpchess/wP.svg','pieces/mpchess/wQ.svg','pieces/mpchess/wR.svg','pieces/rhosgfx/bB.svg','pieces/rhosgfx/bK.svg','pieces/rhosgfx/bN.svg','pieces/rhosgfx/bP.svg','pieces/rhosgfx/bQ.svg','pieces/rhosgfx/bR.svg','pieces/rhosgfx/wB.svg','pieces/rhosgfx/wK.svg','pieces/rhosgfx/wN.svg','pieces/rhosgfx/wP.svg','pieces/rhosgfx/wQ.svg','pieces/rhosgfx/wR.svg','pieces/shapes/bB.svg','pieces/shapes/bK.svg','pieces/shapes/bN.svg','pieces/shapes/bP.svg','pieces/shapes/bQ.svg','pieces/shapes/bR.svg','pieces/shapes/wB.svg','pieces/shapes/wK.svg','pieces/shapes/wN.svg','pieces/shapes/wP.svg','pieces/shapes/wQ.svg','pieces/shapes/wR.svg','pieces/spatial/bB.svg','pieces/spatial/bK.svg','pieces/spatial/bN.svg','pieces/spatial/bP.svg','pieces/spatial/bQ.svg','pieces/spatial/bR.svg','pieces/spatial/wB.svg','pieces/spatial/wK.svg','pieces/spatial/wN.svg','pieces/spatial/wP.svg','pieces/spatial/wQ.svg','pieces/spatial/wR.svg',
];
// Save each file on its own, so one failure doesn't stop the rest.
const fill = (name, urls, skipHave) => caches.open(name).then(c => Promise.all(urls.map(async u => {
  if (skipHave && await c.match(u)) return;
  try { const r = await fetch(u, { cache: 'reload' }); if (r.ok || r.type === 'opaque') await c.put(u, r); } catch {}
})));

self.addEventListener('install', e => {
  e.waitUntil(Promise.all([fill(CACHE, APP), fill(STATIC, KEEP, true)]));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('kairos-') && k !== CACHE && k !== STATIC).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || !HOSTS.includes(url.host) || url.searchParams.has('vcheck')) return;
  if (req.mode === 'navigate') {
    // Fresh page from the network, but if it takes over 4 seconds (slow or flaky Wi-Fi) the saved copy opens instead.
    e.respondWith((async () => {
      // no-cache: always ask GitHub whether the page changed (it lets browsers reuse a copy for 10 minutes otherwise, so
      // right after an update you could get the old page with some new files, which can stop it from opening).
      const net = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'manual' }).then(res => { if (res.ok && url.pathname.endsWith('/')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./', copy)); } return res; });
      const saved = await caches.match('./');
      if (!saved) return net;
      return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 4000))]);
    })());
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreVary: true });
    const net = fetch(req).then(async res => {
      if (res.ok || res.type === 'opaque') { const c = await caches.open(KEEP.some(k => req.url.endsWith(k)) ? STATIC : CACHE); c.put(req, res.clone()); }
      return res;
    }).catch(() => hit || Response.error());
    return hit || net;
  })());
});
