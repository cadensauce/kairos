// Bug reports and ideas: saved to a write-only list in Kairos's Firebase project (nobody can read it from the app).
// Every hour a GitHub job turns new ones into checklist items (GitHub Issues), merging duplicates.
// Only what the player types, the error text, the Kairos version and the device type are sent. No names, no accounts.
import { fire } from './net.js?v=100';
export function device() {
  const u = navigator.userAgent;
  const os = /Android/.test(u) ? 'Android' : /iPhone|iPad|iPod/.test(u) ? 'iPhone/iPad' : /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'Mac' : /CrOS/.test(u) ? 'Chromebook' : /Linux/.test(u) ? 'Linux' : 'Other';
  const br = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Firefox\//.test(u) ? 'Firefox' : /CriOS|Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'Other';
  const app = window.__TAURI__ || /Tauri|wv\)/.test(u) ? ' app' : matchMedia('(display-mode: standalone)').matches ? ' home screen' : '';
  return `${os} · ${br}${app} · ${innerWidth}px`.slice(0, 60);
}
export async function sendFeedback(kind, text, err = '') {
  const { fs, db } = await fire();
  const ver = document.querySelector('meta[name="version"]')?.content || '?';
  await fs.addDoc(fs.collection(db, 'feedback'), {
    app: 'kairos', kind, text: String(text).slice(0, 1000), err: String(err).slice(0, 1500),
    ver: ver.slice(0, 20), dev: device(), at: fs.serverTimestamp(),
  });
}

// A short log kept in memory on this device (never saved): screens opened, errors and warnings. A bug report sends the
// last lines, so problems can be found without asking. Links lose their query and usernames, and long ids are cut.
const LOG = [];
const scrub = s => String(s)
  .replace(/https?:\/\/[^\s)'"]+/g, u => u.split(/[?#]/)[0].replace(/\/(player|user|users|profiles|games|rooms)\/[^/]+/g, '/$1/…'))
  .replace(/[A-Za-z0-9_-]{20,}/g, '…').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '…').slice(0, 160);
export function logEv(s) { LOG.push(`${new Date().toTimeString().slice(0, 8)} ${scrub(s)}`); if (LOG.length > 60) LOG.shift(); }
for (const k of ['error', 'warn']) {
  const o = console[k].bind(console);
  console[k] = (...a) => { try { logEv(`${k}: ${a.map(x => x instanceof Error ? x.message : typeof x === 'string' ? x : (() => { try { return JSON.stringify(x); } catch { return String(x); } })()).join(' ')}`); } catch {} o(...a); };
}
addEventListener('error', e => logEv(e.message ? `error: ${e.message} (${scrub(e.filename || '').split('/').pop()}:${e.lineno || 0})` : `failed to load: ${scrub(e.target?.src || e.target?.href || 'a file')}`), true);
addEventListener('unhandledrejection', e => logEv(`promise: ${e.reason?.message || e.reason}`));
addEventListener('offline', () => logEv('went offline')); addEventListener('online', () => logEv('back online'));
// The text sent with a bug report (max 1500 characters): the error, the app's state, then as much recent log as fits.
export function bugReport(err, state) {
  const head = `${err ? scrub(err.trim()).slice(0, 600) + '\n\n' : ''}${state}\n\nRecent log:\n`, out = [];
  for (let i = LOG.length - 1; i >= 0; i--) { if (head.length + out.join('\n').length + LOG[i].length + 1 > 1500) break; out.unshift(LOG[i]); }
  return (head + (out.join('\n') || '(nothing yet)')).slice(0, 1500);
}
