// Online play through Kairos's own Firebase project (no direct device-to-device connection, so players and
// watchers never see each other's IP address). Each game has a room named by a 6-digit code:
//   rooms/{code}            host, guest (anonymous sign-in ids), when it was made, and the game for people watching
//   rooms/{code}/msgs/{id}  messages between the two players (moves, draw offers, rematches…)
//   rooms/{code}/viewers/   who is watching right now (a heartbeat each minute)
//   pairs/{uidA_uidB}       how many games these two devices have played (for link numbers)
//   games/{w~vs~b~n[~k]}    the game behind a short link: …/kairos/w/vs/b/n/live (or /replay), plus /k if taken
// The sign-in is invisible (anonymous) unless the player makes a Kairos account (username + password, js/account.js).
const V = '10.12.2';
const CFG = {   // public web config; access is controlled by firestore.rules
  apiKey: 'AIzaSyBFft3Cv5AtymwnzLZe370qpl9gx06mqmo',
  authDomain: 'kairos-ad520.firebaseapp.com',
  projectId: 'kairos-ad520',
  storageBucket: 'kairos-ad520.firebasestorage.app',
  messagingSenderId: '129160913407',
  appId: '1:129160913407:web:86fd9a65b3f6cffce547ca',
};
const ROOM_LIFE = 6 * 3600e3;   // a code can be reused 6 hours after it was made
let ready = null;
export function fire() {
  ready ??= (async () => {
    const [app, auth, fs] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
    ]);
    const a = app.initializeApp(CFG, 'kairos');
    const au = auth.getAuth(a);
    await au.authStateReady();
    if (!au.currentUser) await auth.signInAnonymously(au);
    // uid is read fresh each time: signing in to a Kairos account (js/account.js) changes it.
    return { fs, db: fs.getFirestore(a), auth, au, get uid() { return au.currentUser?.uid; } };
  })().catch(e => { ready = null; throw e; });
  return ready;
}
export const newCode = () => String(Math.floor(Math.random() * 1e6)).padStart(6, '0');
export const fmtCode = c => String(c).replace(/^(\d{3})(\d{3})$/, '$1 $2');
const ms = t => t?.toMillis?.() ?? Date.now();
const plain = m => JSON.parse(JSON.stringify(m));   // Firestore refuses undefined values

// Short links. A name becomes lowercase letters, numbers and dashes.
export const slugName = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 20).replace(/-+$/, '') || 'player';
export const gameIdOk = id => /^[a-z0-9-]{1,20}~vs~[a-z0-9-]{1,20}~\d{1,6}(~\d{1,3})?$/.test(id || '');
export function linkPath(id, mode) { const [w, , b, n, k] = id.split('~'); return `${w}/vs/${b}/${n}/${mode}${k ? '/' + k : ''}`; }
export function parsePath(p) {   // "bob/vs/alice/3/live/1" -> { id: 'bob~vs~alice~3~1', mode: 'live' }
  const s = String(p || '').replace(/^\/+|\/+$/g, '').split('/');
  if (s.length < 5 || s.length > 6 || s[1] !== 'vs' || !['live', 'replay'].includes(s[4])) return null;
  const id = `${s[0]}~vs~${s[2]}~${s[3]}${s[5] ? '~' + s[5] : ''}`;
  return gameIdOk(id) ? { id, mode: s[4] } : null;
}
export async function readGame(id) {
  if (!gameIdOk(id)) return null;
  const { fs, db } = await fire(), s = await fs.getDoc(fs.doc(db, 'games', id));
  return s.exists() ? s.data() : null;
}

// Same shape as the old peer-to-peer link, so the game code didn't have to change.
// h: { onOpen, onMessage, onClose, onError, onWatcher, onWatchers(count) }
export class Link {
  constructor(h) { this.h = h; this.isHost = false; this.code = null; this.watchers = new Set(); this.off = []; this.timers = []; this.n = 0; this.other = null; this.lastPing = 0; this.closed = false; this.meta = {}; }
  get peer() { return { disconnected: !navigator.onLine }; }   // used by the "opponent left" timer
  get connected() { return !this.closed && navigator.onLine && !!this.other; }
  // Host: make a room with a free 6-digit code. Resolves with the code.
  async host() {
    const F = this.F = await fire(), { fs, db, uid } = F;
    this.isHost = true;
    for (let i = 0; i < 10 && !this.code; i++) {
      const code = newCode(), ref = fs.doc(db, 'rooms', code);
      const ok = await fs.runTransaction(db, async t => {
        const s = await t.get(ref);
        if (s.exists() && Date.now() - ms(s.get('at')) < ROOM_LIFE) return false;
        t.set(ref, { host: uid, guest: null, at: fs.serverTimestamp(), watch: null });
        return true;
      }).catch(e => { if (i === 9) throw e; return false; });
      if (ok) this.code = code;
    }
    if (!this.code) throw new Error('nocode');
    if (this.closed) return this.code;
    await this.listen();
    const vref = fs.collection(db, 'rooms', this.code, 'viewers');
    let snapDocs = [];
    const count = () => {
      const now = Date.now(), act = new Set(snapDocs.filter(d => d.id !== uid && now - ms(d.get('at')) < 150000).map(d => d.id));
      const grew = [...act].some(v => !this.watchers.has(v)), changed = grew || act.size !== this.watchers.size;
      this.watchers = act;
      if (grew) this.h.onWatcher?.();
      if (changed) this.h.onWatchers?.(act.size);
    };
    this.off.push(fs.onSnapshot(vref, s => { snapDocs = s.docs; count(); }, () => {}));
    this.timers.push(setInterval(count, 30000));
    return this.code;
  }
  // Join by code. Takes the free seat, or rejoins your own seat; if both seats are taken you watch instead.
  async join(code, meta) {
    if (meta) this.meta = meta;
    if (this.code === code && this.seat) { await this.send({ t: '_open', name: this.meta.name || '' }); return; }   // reconnect
    const F = this.F = await fire(), { fs, db, uid } = F;
    this.code = code;
    const ref = fs.doc(db, 'rooms', code);
    const role = await fs.runTransaction(db, async t => {
      const s = await t.get(ref);
      if (!s.exists()) return 'none';
      const r = s.data(), old = Date.now() - ms(r.at) > 2 * ROOM_LIFE;
      if (r.host === uid) return old ? 'none' : 'self';
      if (r.guest === uid) return 'play';
      if (r.guest == null) { if (old) return 'none'; t.update(ref, { guest: uid }); return 'play'; }
      return 'watch';
    });
    if (role === 'none' || role === 'self') { const e = new Error(role); e.type = role === 'none' ? 'peer-unavailable' : 'self'; throw e; }
    if (role === 'watch') return this.watch(code);
    this.seat = true;
    await this.listen();
    await this.send({ t: '_open', name: this.meta.name || '' });
  }
  // Watch a room live without taking a seat (short /live links always do this).
  async watch(code) {
    const F = this.F = await fire(), { fs, db, uid } = F;
    if (this.closed) return;
    this.code = code; this.watching = true;
    const beat = () => fs.setDoc(fs.doc(db, 'rooms', code, 'viewers', uid), { at: fs.serverTimestamp() }).catch(() => {});
    beat(); this.timers.push(setInterval(beat, 60000));
    let first = true;
    this.off.push(fs.onSnapshot(fs.doc(db, 'rooms', code), s => {
      if (!s.exists()) { this.h.onMessage?.({ t: 'watch-gone' }); return; }
      const w = s.get('watch');
      if (w) this.h.onMessage?.(w);
      else if (first) this.h.onMessage?.({ t: 'watch-wait' });
      first = false;
    }, e => this.h.onError?.(e)));
  }
  // Messages from the other player. Messages already there when we start listening are old: skip them.
  listen() {
    const { fs, db, uid } = this.F;
    return new Promise(res => {
      let first = true;
      this.off.push(fs.onSnapshot(fs.collection(db, 'rooms', this.code, 'msgs'), s => {
        const fresh = first ? [] : s.docChanges().filter(c => c.type === 'added' && c.doc.get('from') !== uid).map(c => c.doc.data()).sort((a, b) => a.n - b.n);
        if (first) { first = false; res(); }
        for (const d of fresh) {
          const m = d.m || {};
          this.other = d.from;
          if (m.t === '_open') { if (m.name) this.h.onMessage?.({ t: 'hello', name: m.name }); this.h.onOpen?.(); continue; }
          this.h.onMessage?.(m);
        }
      }, e => { if (first) { first = false; res(); } this.h.onError?.(e); }));
    });
  }
  send(m) {
    if (this.closed || !this.F || !this.code || this.watching) return Promise.resolve();
    if (m?.t === 'ping') { if (Date.now() - this.lastPing < 10000) return Promise.resolve(); this.lastPing = Date.now(); }
    const { fs, db, uid } = this.F;
    return fs.addDoc(fs.collection(db, 'rooms', this.code, 'msgs'), { from: uid, m: plain(m), n: ++this.n, at: fs.serverTimestamp() }).catch(() => {});
  }
  // Host only: the game as people watching see it.
  broadcast(m) {
    if (!this.isHost || this.closed || !this.F) return;
    const { fs, db } = this.F;
    fs.updateDoc(fs.doc(db, 'rooms', this.code), { watch: plain(m) }).catch(() => {});
  }
  // Host only: give this game its short link (both players' devices count the games they've played together).
  async claim(white, black) {
    const { fs, db, uid } = this.F, other = this.other;
    if (!this.isHost || !other) throw new Error('noguest');
    const pref = fs.doc(db, 'pairs', [uid, other].sort().join('_')), base = `${slugName(white)}~vs~${slugName(black)}`;
    return fs.runTransaction(db, async t => {
      const p = await t.get(pref), n = (p.exists() ? p.get('n') : 0) + 1;
      let id = null;
      for (let k = 0; k < 8 && !id; k++) { const c = `${base}~${n}${k ? '~' + k : ''}`; if (!(await t.get(fs.doc(db, 'games', c))).exists()) id = c; }
      if (!id) throw new Error('taken');
      t.set(pref, { n });
      t.set(fs.doc(db, 'games', id), { host: uid, room: this.code, live: true, white: String(white).slice(0, 20), black: String(black).slice(0, 20), at: fs.serverTimestamp() });
      return id;
    });
  }
  // Host only: when the game ends, keep it for /replay links.
  saveGame(id, m) {
    if (!this.isHost || !id || !m || !this.F) return;
    const { fs, db } = this.F;
    fs.updateDoc(fs.doc(db, 'games', id), plain({ live: false, sans: m.sans || [], mt: m.mt || [], start: m.start || null, result: m.result || null, reason: m.reason || null, tc: m.tc || null, date: Date.now() })).catch(() => {});
  }
  close() {
    this.closed = true;
    this.off.forEach(f => { try { f(); } catch {} }); this.off = [];
    this.timers.forEach(clearInterval); this.timers = [];
    if (this.watching && this.F) { const { fs, db, uid } = this.F; fs.deleteDoc(fs.doc(db, 'rooms', this.code, 'viewers', uid)).catch(() => {}); }
    this.watchers.clear();
  }
}
