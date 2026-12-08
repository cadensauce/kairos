// Bug reports and ideas: saved to a write-only list in Firebase (nobody can read it from the app).
// Every hour a GitHub job turns new ones into checklist items (GitHub Issues), merging duplicates.
// Only what the player types, the error text, the Kairos version and the device type are sent. No names, no accounts.
const CFG = {
  apiKey: 'AIzaSyAGyc1udyqVakTuZJ0Iqb8Lb9uy4IHdO2w',   // public web config (access is controlled by Firestore rules)
  authDomain: 'scoreline-41f14.firebaseapp.com',
  projectId: 'scoreline-41f14',
  appId: '1:1040992391318:web:e81c4da4942a8e351eb2b7',
};
const V = '10.12.2', APP_CHECK_KEY = '6LcfWyouAAAAAAuoOwM2PIf6SVBsYC0RoTbzzqz9';
let ready = null;
function connect() {
  ready ??= (async () => {
    const [app, fs] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
    ]);
    const a = app.initializeApp(CFG, 'kairos-feedback');
    // App Check proves the report comes from the real site (invisible, no puzzles). Skipped off the live site.
    if (location.hostname === 'cadensauce.github.io') try {
      const ac = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app-check.js`);
      ac.initializeAppCheck(a, { provider: new ac.ReCaptchaEnterpriseProvider(APP_CHECK_KEY), isTokenAutoRefreshEnabled: false });
    } catch {}
    return { fs, db: fs.getFirestore(a) };
  })().catch(e => { ready = null; throw e; });
  return ready;
}
export function device() {
  const u = navigator.userAgent;
  const os = /Android/.test(u) ? 'Android' : /iPhone|iPad|iPod/.test(u) ? 'iPhone/iPad' : /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'Mac' : /CrOS/.test(u) ? 'Chromebook' : /Linux/.test(u) ? 'Linux' : 'Other';
  const br = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Firefox\//.test(u) ? 'Firefox' : /CriOS|Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'Other';
  const app = window.__TAURI__ || /Tauri|wv\)/.test(u) ? ' app' : matchMedia('(display-mode: standalone)').matches ? ' home screen' : '';
  return `${os} · ${br}${app} · ${innerWidth}px`.slice(0, 60);
}
export async function sendFeedback(kind, text, err = '') {
  const { fs, db } = await connect();
  const ver = document.querySelector('meta[name="version"]')?.content || '?';
  await fs.addDoc(fs.collection(db, 'feedback'), {
    app: 'kairos', kind, text: String(text).slice(0, 1000), err: String(err).slice(0, 1500),
    ver: ver.slice(0, 20), dev: device(), at: fs.serverTimestamp(),
  });
}
