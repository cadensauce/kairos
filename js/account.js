// Optional Kairos accounts: a username and a password, nothing else (no email, no phone, no server of our own).
// Firebase needs an "email" for password sign-in, so the username becomes a made-up address on a domain that can't
// receive mail (.invalid is reserved for exactly that). Nothing is ever sent to it.
//
// Firestore (rules in firestore.rules):
//   usernames/{name}        which account owns a username (lowercase), so names are unique
//   profiles/{uid}          public: name, when joined, last online, stats, recent games (can be hidden)
//   users/{uid}/data/{key}  private: settings and progress, one document per saved key
//   users/{uid}/games/{id}  private: your saved games, one document each
//   friends/{uidA_uidB}     a friend request (pending) or a friendship
//   challenges/{id}         "play me": a game code sent to a friend
import { fire } from './net.js?v=100';

const DOMAIN = 'players.kairos.invalid';
const mail = n => `${String(n).toLowerCase()}@${DOMAIN}`;
const LS = k => 'kairos:' + k;
const rd = (k, d) => { try { const v = localStorage.getItem(LS(k)); return v == null ? d : JSON.parse(v); } catch { return d; } };
const wr = (k, v) => { try { if (v == null) localStorage.removeItem(LS(k)); else localStorage.setItem(LS(k), JSON.stringify(v)); } catch {} };
const ms = t => t?.toMillis?.() ?? 0;

// What follows you to other devices. Things that only make sense on one device (the game in progress, dismissed
// banners, drafts) stay put.
export const SYNC_KEYS = ['prefs', 'linedex', 'puz', 'srs', 'drills', 'openingsDone', 'endDone', 'coordBest', 'wordsSeen', 'wordQuiz', 'watched', 'linked', 'importUser', 'lookRecent', 'lookSite', 'profShow', 'eloCal', 'days', 'bestStreak', 'badgesGot', 'feats', 'ladder', 'myOps', 'guessBest', 'cbStats', 'sprint', 'rival', 'dailyDone', 'blocked'];

// ---------- Usernames ----------
const BAD_IN = atob('ZnVjayxzaGl0LGN1bnQsbmlnZyxmYWcsYml0Y2gsd2hvcmUsc2x1dCxuYXppLGhpdGxlcixraWtlLGNoaW5rLHJldGFyZCxwb3JuLGRpY2sscHVzc3kscGVuaXMsdmFnaW5hLHRyYW5ueSxkeWtlLG1vbGVzdCxra2ssaml6eix3YW5rLHR3YXQsYm9vYixob3JueSxudWRlLG5ha2VkLHJhcGlzdCxwZWRvcGhpbGU=').split(',');
const BAD_IS = atob('YXNzLGN1bSxzZXgsdGl0LHRpdHMsYW5hbCxob2UsaG9lcyxyYXBlLHJhcGVyLHBlZG8sc3BpYyxjb2NrLGtpbGwsZGll').split(',');
const RESERVED = ['admin', 'kairos', 'moderator', 'support', 'official', 'staff', 'system', 'anonymous', 'friend', 'player', 'guest'];
// Any name a person types (rival, display name, online opponent): true if it has a word that isn't allowed.
export function rudeName(n) {
  const lo = String(n || '').toLowerCase(), leet = lo.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/[^a-z]/g, '');
  const words = lo.split(/[^a-z]+/).filter(Boolean);
  return BAD_IN.some(b => leet.includes(b)) || BAD_IS.some(b => words.includes(b));
}
export function nameProblem(n) {
  n = String(n || '');
  if (n.length < 3) return 'Usernames need at least 3 characters.';
  if (!/^[A-Za-z0-9_]{3,20}$/.test(n)) return 'Use 3 to 20 letters, numbers or _ (no spaces).';
  const lo = n.toLowerCase(), leet = lo.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/_/g, '');
  const words = lo.split(/[_0-9]+/).filter(Boolean);
  if (RESERVED.some(r => leet === r || leet.startsWith(r) && /^(kairos|admin|moderator|official|staff|support)/.test(leet))) return 'That name is reserved. Try another.';
  if (BAD_IN.some(b => leet.includes(b) || lo.includes(b)) || BAD_IS.some(b => leet === b || words.includes(b))) return "That name isn't allowed. Try another.";
  return '';
}
export function pwProblem(p) {
  if (String(p || '').length < 8) return 'Passwords need at least 8 characters.';
  if (String(p).length > 100) return 'That password is too long.';
  return '';
}
function authMsg(e) {
  const c = e?.code || '';
  if (/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c)) return 'Wrong username or password.';
  if (/too-many-requests/.test(c)) return 'Too many tries. Wait a few minutes, then try again.';
  if (/email-already-in-use|credential-already-in-use|taken/.test(c) || e?.message === 'taken') return 'That username is taken. Try another.';
  if (/weak-password/.test(c)) return 'Pick a longer password.';
  if (/network|unavailable/.test(c) || !navigator.onLine) return 'No connection. Check your internet and try again.';
  if (/requires-recent-login/.test(c)) return 'Please type your password again.';
  if (/operation-not-allowed/.test(c)) return 'Accounts are switched off right now. Try again later.';
  return 'Something went wrong. Try again.';
}
const fail = e => { const x = new Error(authMsg(e)); x.code = e?.code || e?.message; return x; };

// ---------- Who's signed in ----------
let acct = rd('acct', null);   // { uid, name } while signed in on this device
export const account = () => acct;
let hooks = {};
export function setHooks(h) { hooks = h; }
const live = { offs: [], timers: [] };
function stopLive() { live.offs.forEach(f => { try { f(); } catch {} }); live.timers.forEach(clearInterval); live.offs = []; live.timers = []; }

export async function nameTaken(name) {
  const { fs, db } = await fire();
  return (await fs.getDoc(fs.doc(db, 'usernames', name.toLowerCase()))).exists();
}
// Make an account from this device's invisible sign-in, so everything already linked to it (game links) carries on.
export async function signUp(name, pw) {
  const p = nameProblem(name) || pwProblem(pw); if (p) throw new Error(p);
  const F = await fire(), { fs, db, auth, au } = F, lower = name.toLowerCase();
  if (!au.currentUser?.isAnonymous) { await auth.signOut(au); await auth.signInAnonymously(au); }
  const user = au.currentUser;
  const nref = fs.doc(db, 'usernames', lower);
  try {
    await fs.runTransaction(db, async t => {
      if ((await t.get(nref)).exists()) throw new Error('taken');
      t.set(nref, { uid: user.uid, at: fs.serverTimestamp() });
    });
  } catch (e) { throw fail(e); }
  try { await auth.linkWithCredential(user, auth.EmailAuthProvider.credential(mail(name), pw)); }
  catch (e) { await fs.deleteDoc(nref).catch(() => {}); throw fail(e); }
  await user.getIdToken(true);   // so the database sees the new password sign-in right away
  await fs.setDoc(fs.doc(db, 'profiles', user.uid), { name, lower, joined: fs.serverTimestamp(), seen: fs.serverTimestamp(), stats: {}, recent: [] });
  wr('syncedUid', null);
  acct = { uid: user.uid, name }; wr('acct', acct);
  start();
  return acct;
}
export async function signIn(name, pw) {
  if (!name || !pw) throw new Error('Type your username and password.');
  const F = await fire(), { fs, db, auth, au } = F;
  try { await auth.signInWithEmailAndPassword(au, mail(name), pw); } catch (e) { throw fail(e); }
  const s = await fs.getDoc(fs.doc(db, 'profiles', F.uid)).catch(() => null);
  acct = { uid: F.uid, name: s?.get('name') || name }; wr('acct', acct);
  start();
  return acct;
}
// clear: also remove this account's progress from this device (for shared phones and computers).
export async function signOut(clear = false) {
  stopLive();
  const F = await fire(), { auth, au } = F;
  if (acct && navigator.onLine) await pushNow().catch(() => {});
  await auth.signOut(au).catch(() => {});
  await auth.signInAnonymously(au).catch(() => {});
  acct = null; wr('acct', null); wr('syncedUid', null); wr('syncT', null); wr('syncG', null);
  if (clear) for (const k of [...SYNC_KEYS, 'games', 'current']) wr(k, null);
}
async function reauth(pw) {
  const F = await fire(), { auth, au } = F;
  try { await auth.reauthenticateWithCredential(au.currentUser, auth.EmailAuthProvider.credential(mail(acct.name), pw)); } catch (e) { throw fail(e); }
  return F;
}
export async function changePassword(oldPw, newPw) {
  const p = pwProblem(newPw); if (p) throw new Error(p);
  const F = await reauth(oldPw);
  try { await F.auth.updatePassword(F.au.currentUser, newPw); } catch (e) { throw fail(e); }
}
// Deletes everything the account has online. Games and progress on this device stay unless clear is set.
export async function deleteAccount(pw, clear) {
  const F = await reauth(pw), { fs, db, auth, au } = F, uid = F.uid;
  stopLive();
  const dels = [];
  for (const sub of ['data', 'games']) (await fs.getDocs(fs.collection(db, 'users', uid, sub))).forEach(d => dels.push(d.ref));
  (await fs.getDocs(fs.query(fs.collection(db, 'friends'), fs.where('users', 'array-contains', uid)))).forEach(d => dels.push(d.ref));
  for (const f of ['from', 'to']) (await fs.getDocs(fs.query(fs.collection(db, 'challenges'), fs.where(f, '==', uid)))).forEach(d => dels.push(d.ref));
  dels.push(fs.doc(db, 'profiles', uid), fs.doc(db, 'usernames', acct.name.toLowerCase()));
  for (let i = 0; i < dels.length; i += 400) { const b = fs.writeBatch(db); dels.slice(i, i + 400).forEach(r => b.delete(r)); await b.commit(); }
  try { await auth.deleteUser(au.currentUser); } catch (e) { throw fail(e); }
  await auth.signInAnonymously(au).catch(() => {});
  acct = null; wr('acct', null); wr('syncedUid', null); wr('syncT', null); wr('syncG', null);
  if (clear) for (const k of [...SYNC_KEYS, 'games', 'current']) wr(k, null);
}

// ---------- Sync: the same games, stats and settings on every device ----------
// Each setting/progress key is one document with its last-changed time; the newer copy wins. Games are one
// document each. The first time a device joins an account, both sides are merged instead (nothing is lost).
let pushT = null, q = Promise.resolve(), lastPull = 0;
const queue = fn => (q = q.catch(() => {}).then(fn));   // one sync at a time; a failure doesn't block the next
export function touched(k) {
  if (!acct || !(k === 'games' || SYNC_KEYS.includes(k))) return;
  if (k !== 'games') { const T = rd('syncT', {}); T[k] = Date.now(); wr('syncT', T); }
  clearTimeout(pushT); pushT = setTimeout(() => pushNow().catch(() => {}), 4000);
}
const gk = g => String(g.id ?? g.ext ?? g.date).replace(/\//g, '_');
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + ':' + s.length; };
const plainObj = x => x && typeof x === 'object' && !Array.isArray(x);
// Both sides kept: objects joined key by key, counts and records keep the higher number, lists joined.
function merge(a, b) {
  if (plainObj(a) && plainObj(b)) { const o = { ...a }; for (const k of Object.keys(b)) o[k] = k in a ? merge(a[k], b[k]) : b[k]; return o; }
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (Array.isArray(a) && Array.isArray(b)) {
    const key = x => plainObj(x) && x.id != null ? 'i' + x.id : JSON.stringify(x), seen = new Set(), out = [];
    for (const x of [...b, ...a]) { const k = key(x); if (!seen.has(k)) { seen.add(k); out.push(x); } }
    return out;
  }
  return b ?? a;
}
async function ready() {
  const F = await fire();
  if (!acct) return null;
  if (F.uid !== acct.uid || F.au.currentUser?.isAnonymous) { stopLive(); acct = null; wr('acct', null); hooks.onSignedOut?.(); return null; }
  return F;
}
// Send what changed on this device (no reads).
export const pushNow = () => queue(push0);
async function push0() {
  if (!acct || !navigator.onLine) return;
  const F = await ready(); if (!F) return;
  const { fs, db } = F, uid = F.uid, T = rd('syncT', {}), P = rd('syncP', {}), ops = [];
  for (const k of SYNC_KEYS) if ((T[k] || 0) > (P[k] || 0)) {
    const v = localStorage.getItem(LS(k));
    if (v != null && v.length < 900000) ops.push(['set', fs.doc(db, 'users', uid, 'data', k), { v, t: T[k] }]);
    P[k] = T[k];
  }
  const H = rd('syncG', null);
  if (H) {
    const games = rd('games', []), now = {};
    for (const g of games) { const id = gk(g), s = JSON.stringify(g), h = hash(s); now[id] = h; if (H[id] !== h && s.length < 900000) ops.push(['set', fs.doc(db, 'users', uid, 'games', id), { v: s, d: g.date || 0 }]); }
    for (const id of Object.keys(H)) if (!(id in now)) ops.push(['del', fs.doc(db, 'users', uid, 'games', id)]);
    await commit(fs, db, ops); ops.length = 0;
    wr('syncG', now);
  }
  await commit(fs, db, ops);
  wr('syncP', P);
  publish(F).catch(() => {});
}
async function commit(fs, db, ops) {
  for (let i = 0; i < ops.length; i += 100) {
    const b = fs.writeBatch(db);
    for (const [op, ref, data] of ops.slice(i, i + 100)) op === 'set' ? b.set(ref, data) : b.delete(ref);
    await b.commit();
  }
}
// Full two-way sync: on start, when the app comes back to the front, and after signing in.
export const syncNow = force => queue(() => sync0(force)).catch(() => {});
async function sync0(force) {
  if (!acct || !navigator.onLine || (!force && Date.now() - lastPull < 60000)) return;
  const F = await ready(); if (!F) return;
  lastPull = Date.now();
  const { fs, db } = F, uid = F.uid, first = rd('syncedUid', null) !== uid;
  const T = rd('syncT', {}), P = first ? {} : rd('syncP', {}), pulled = [], ops = [];
  const remote = {}; (await fs.getDocs(fs.collection(db, 'users', uid, 'data'))).forEach(d => remote[d.id] = d.data());
  for (const k of SYNC_KEYS) {
    const r = remote[k], lv = localStorage.getItem(LS(k));
    if (first && r && lv != null) {
      let m; try { m = k === 'prefs' ? { ...JSON.parse(lv), ...JSON.parse(r.v) } : merge(JSON.parse(r.v), JSON.parse(lv)); } catch { continue; }
      wr(k, m); pulled.push(k); T[k] = Date.now(); ops.push(['set', fs.doc(db, 'users', uid, 'data', k), { v: JSON.stringify(m), t: T[k] }]); P[k] = T[k];
    } else if (r && (r.t || 0) > (T[k] || 0)) { localStorage.setItem(LS(k), r.v); T[k] = P[k] = r.t; pulled.push(k); }
    else if (lv != null && (!r || (T[k] || 0) > (r.t || 0))) { T[k] = T[k] || Date.now(); if (lv.length < 900000) ops.push(['set', fs.doc(db, 'users', uid, 'data', k), { v: lv, t: T[k] }]); P[k] = T[k]; }
  }
  // Games: H is what both sides agreed on last time, so we can tell "deleted here" from "new over there".
  const H = first ? {} : rd('syncG', {}) || {}, R = new Map();
  (await fs.getDocs(fs.collection(db, 'users', uid, 'games'))).forEach(d => R.set(d.id, d.get('v')));
  const local = rd('games', []), L = new Map(local.map(g => [gk(g), g])), out = new Map();
  let changed = false;
  for (const [id, raw] of R) {
    const l = L.get(id), rh = hash(raw);
    if (!l) { if (H[id]) { ops.push(['del', fs.doc(db, 'users', uid, 'games', id)]); continue; } try { out.set(id, JSON.parse(raw)); changed = true; } catch {} continue; }
    const lh = hash(JSON.stringify(l));
    if (lh === rh || H[id] === rh) out.set(id, l);                       // same, or only changed here (pushed below)
    else if (H[id] === lh) { try { out.set(id, JSON.parse(raw)); changed = true; } catch { out.set(id, l); } }   // only changed over there
    else { let r; try { r = JSON.parse(raw); } catch {} out.set(id, r && r.review && !l.review ? r : l); changed ||= out.get(id) !== l; }
  }
  for (const [id, l] of L) if (!R.has(id)) { if (H[id] && !first) changed = true; else out.set(id, l); }   // deleted on another device
  const all = [...out.values()].sort((a, b) => (b.date || 0) - (a.date || 0)), keep = all.slice(0, 150), now = {};
  for (const g of keep) { const id = gk(g), s = JSON.stringify(g), h = hash(s); now[id] = h; if (R.get(id) !== s && s.length < 900000) ops.push(['set', fs.doc(db, 'users', uid, 'games', id), { v: s, d: g.date || 0 }]); }
  for (const g of all.slice(150)) ops.push(['del', fs.doc(db, 'users', uid, 'games', gk(g))]);
  if (changed || keep.length !== local.length) { wr('games', keep); pulled.push('games'); }
  await commit(fs, db, ops);
  wr('syncT', T); wr('syncP', P); wr('syncG', now); wr('syncedUid', uid);
  if (pulled.length) hooks.onPulled?.(pulled);
  publish(F).catch(() => {});
}

// ---------- Public profile ----------
let lastPub = '';
async function publish(F) {
  if (!acct || !hooks.profile) return;
  const p = hooks.profile(), s = JSON.stringify(p);
  if (s === lastPub) return;
  await F.fs.updateDoc(F.fs.doc(F.db, 'profiles', F.uid), { stats: p.stats, recent: p.recent, seen: F.fs.serverTimestamp() });
  lastPub = s;
}
export const isOnline = p => Date.now() - ms(p?.seen) < 4 * 60000;
export async function findPlayer(name) {
  const { fs, db } = await fire(), lo = String(name || '').toLowerCase();
  if (!/^[a-z0-9_]{1,20}$/.test(lo)) return [];
  const exact = await fs.getDoc(fs.doc(db, 'usernames', lo));
  const ids = exact.exists() ? [exact.get('uid')] : [];
  const q = await fs.getDocs(fs.query(fs.collection(db, 'profiles'), fs.orderBy('lower'), fs.startAt(lo), fs.endAt(lo + ''), fs.limit(8)));
  const out = new Map(); q.forEach(d => out.set(d.id, { uid: d.id, ...d.data() }));
  for (const id of ids) if (!out.has(id)) { const s = await fs.getDoc(fs.doc(db, 'profiles', id)); if (s.exists()) out.set(id, { uid: id, ...s.data() }); }
  return [...out.values()].sort((a, b) => (a.lower === lo ? -1 : 0) - (b.lower === lo ? -1 : 0) || a.lower.localeCompare(b.lower));
}
export async function getProfile(uid) {
  const { fs, db } = await fire(), s = await fs.getDoc(fs.doc(db, 'profiles', uid));
  return s.exists() ? { uid, ...s.data() } : null;
}

// ---------- Friends and challenges ----------
const pairId = (a, b) => [a, b].sort().join('_');
let friendDocs = [], challengeDocs = [];
export const friendState = uid => { const f = friendDocs.find(d => d.users.includes(uid)); return !f ? 'none' : f.state === 'friends' ? 'friends' : f.from === acct?.uid ? 'sent' : 'received'; };
export async function addFriend(uid) {
  const F = await ready(); if (!F || uid === F.uid) return;
  // Look in your own list (a direct read of a request that doesn't exist yet isn't allowed by the rules).
  const { fs, db } = F, id = pairId(F.uid, uid), ref = fs.doc(db, 'friends', id), s = (await loadFriends(F)).find(d => d.id === id);
  if (s) { if (s.state === 'pending' && s.from !== F.uid) await fs.updateDoc(ref, { state: 'friends', t: fs.serverTimestamp() }); return; }
  await fs.setDoc(ref, { users: [F.uid, uid].sort(), from: F.uid, state: 'pending', t: fs.serverTimestamp() });
}
export async function removeFriend(uid) {
  const F = await ready(); if (!F) return;
  await F.fs.deleteDoc(F.fs.doc(F.db, 'friends', pairId(F.uid, uid)));
}
// Everyone on your list with their public profile (name, online), split into friends and requests.
export async function friendList() {
  const F = await ready(); if (!F) return { friends: [], incoming: [], sent: [] };
  const docs = friendDocs.length ? friendDocs : await loadFriends(F);
  const profs = await Promise.all(docs.map(d => getProfile(d.users.find(u => u !== F.uid)).catch(() => null)));
  const rows = docs.map((d, i) => ({ ...d, p: profs[i] })).filter(r => r.p);
  return { friends: rows.filter(r => r.state === 'friends').sort((a, b) => isOnline(b.p) - isOnline(a.p) || a.p.lower.localeCompare(b.p.lower)), incoming: rows.filter(r => r.state === 'pending' && r.from !== F.uid), sent: rows.filter(r => r.state === 'pending' && r.from === F.uid) };
}
async function loadFriends(F) {
  const s = await F.fs.getDocs(F.fs.query(F.fs.collection(F.db, 'friends'), F.fs.where('users', 'array-contains', F.uid)));
  return (friendDocs = s.docs.map(d => ({ id: d.id, ...d.data() })));
}
export async function sendChallenge(toUid, code, time) {
  const F = await ready(); if (!F) throw new Error('signin');
  const r = await F.fs.addDoc(F.fs.collection(F.db, 'challenges'), { from: F.uid, fromName: acct.name, to: toUid, code, time: String(time || 'none').slice(0, 12), at: F.fs.serverTimestamp() });
  return r.id;
}
export async function dropChallenge(id) {
  const F = await fire(); if (!id) return;
  await F.fs.deleteDoc(F.fs.doc(F.db, 'challenges', id)).catch(() => {});
}
export const challenges = () => challengeDocs.filter(c => Date.now() - ms(c.at) < 15 * 60000);

// ---------- While signed in: keep online status fresh, listen for friend requests and challenges ----------
export async function start() {
  stopLive();
  const F = await ready(); if (!F) return;
  const { fs, db } = F, uid = F.uid;
  const beat = () => { if (!document.hidden && navigator.onLine && acct) fs.updateDoc(fs.doc(db, 'profiles', uid), { seen: fs.serverTimestamp() }).catch(() => {}); };
  beat(); live.timers.push(setInterval(beat, 2 * 60000));
  live.timers.push(setInterval(() => { if (!document.hidden) syncNow(); }, 5 * 60000));
  live.offs.push(fs.onSnapshot(fs.query(fs.collection(db, 'friends'), fs.where('users', 'array-contains', uid)), s => {
    const before = new Set(friendDocs.filter(d => d.state === 'pending' && d.from !== uid).map(d => d.id));
    friendDocs = s.docs.map(d => ({ id: d.id, ...d.data() }));
    const fresh = friendDocs.filter(d => d.state === 'pending' && d.from !== uid && !before.has(d.id));
    hooks.onFriends?.(fresh);
  }, () => {}));
  live.offs.push(fs.onSnapshot(fs.query(fs.collection(db, 'challenges'), fs.where('to', '==', uid)), s => {
    const added = s.docChanges().filter(c => c.type === 'added').map(c => ({ id: c.doc.id, ...c.doc.data() }));
    challengeDocs = s.docs.map(d => ({ id: d.id, ...d.data() }));
    hooks.onChallenge?.(added.filter(c => Date.now() - ms(c.at) < 15 * 60000 || c.at == null));
  }, () => {}));
  syncNow(true);
}
if (acct) addEventListener('load', () => setTimeout(() => start().catch(() => {}), 300));
document.addEventListener('visibilitychange', () => { if (!document.hidden && acct) { syncNow(); fire().then(F => acct && F.fs.updateDoc(F.fs.doc(F.db, 'profiles', F.uid), { seen: F.fs.serverTimestamp() })).catch(() => {}); } });
addEventListener('pagehide', () => { if (acct) pushNow().catch(() => {}); });
