// Hourly: moves new bug reports and ideas from Firebase (write-only list `feedback`) onto the to-do list (GitHub Issues).
// A report that matches an open item is added to it as a comment instead of making a new item.
// Bugs match by their error message; anything without one matches by wording (shared words).
// Runs in GitHub Actions (.github/workflows/feedback.yml). Needs FIREBASE_SA (service account JSON) and GITHUB_TOKEN.
import admin from 'firebase-admin';

const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SA)) });
const db = admin.firestore();

async function gh(path, body, method = body ? 'POST' : 'GET') {
  const r = await fetch(`https://api.github.com${path}`, { method, headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  if (!r.ok && !(r.status === 422 && path.endsWith('/labels'))) throw new Error(`GitHub ${r.status} ${path}: ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}

// Text from players goes into a public issue: no @mentions, no #links, no HTML, no hidden markers.
const clean = s => String(s || '').replace(/\r/g, '').replace(/<!--|-->/g, '').replace(/@(?=\w)/g, '@​').replace(/#(?=\d)/g, '#​').replace(/[<>]/g, c => c === '<' ? '&lt;' : '&gt;').trim();
const STOP = new Set('the and for that this with when you your can could would should please add make there was were are have has had but not its it\'s just like really want some more get got does did into from they them then than also very kairos game games'.split(' '));
const words = s => new Set(String(s).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w)));
const sim = (a, b) => { if (!a.size || !b.size) return 0; let n = 0; for (const w of a) if (b.has(w)) n++; return n / (a.size + b.size - n); };
// An error's "signature": its first line without numbers, positions or cache keys, so the same bug matches across versions.
const sig = err => { const first = String(err || '').split('\n')[0].toLowerCase().replace(/https?:\/\/\S+/g, '').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim(); if (!first) return ''; let h = 0; for (const c of first) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };

// Game rooms older than a day: delete them with their messages and viewers. Finished games stay in games/ for /replay links.
const old = await db.collection('rooms').where('at', '<', admin.firestore.Timestamp.fromMillis(Date.now() - 86400e3)).limit(300).get();
for (const r of old.docs) await db.recursiveDelete(r.ref);
console.log(`Removed ${old.size} old game room(s).`);

const snap = await db.collection('feedback').where('app', '==', 'kairos').limit(100).get();
if (snap.empty) { console.log('Nothing new.'); process.exit(0); }

for (const [name, color, description] of [['from-app', '6e7681', 'Sent from inside Kairos'], ['bug', 'd73a4a', 'Something is broken'], ['idea', 'a2eeef', 'A suggestion to look at'], ['report', 'e99695', 'A player name someone reported']])
  await gh(`/repos/${repo}/labels`, { name, color, description });
const open = [];
for (let p = 1; p <= 10; p++) { const page = await gh(`/repos/${repo}/issues?state=open&labels=from-app&per_page=100&page=${p}`); open.push(...page); if (page.length < 100) break; }
const keyOf = is => { const m = (is.body || '').match(/<!-- key: ([^>]*?) -->/); return words(m ? m[1] : is.title); };

let made = 0, merged = 0;
const docs = snap.docs.sort((a, b) => (a.get('at')?.toMillis?.() || 0) - (b.get('at')?.toMillis?.() || 0));
for (const d of docs) {
  const f = d.data(), kind = ['bug', 'report'].includes(f.kind) ? f.kind : 'idea', text = clean(f.text).slice(0, 1000), err = clean(f.err).slice(0, 1500);
  const when = f.at?.toDate?.().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  const s = kind === 'bug' ? sig(f.err) : kind === 'report' ? 'acct-' + (text.match(/account ([A-Za-z0-9]+)/)?.[1] || '') : '', w = words(text);
  const same = open.filter(is => is.labels.some(l => l.name === kind));
  let hit = s && same.find(is => (is.body || '').includes(`<!-- sig: ${s} -->`));
  if (!hit && w.size >= 2) { let best = 0; for (const is of same) { const v = sim(w, keyOf(is)); if (v > best) { best = v; hit = v >= 0.45 ? is : hit; } } }
  const meta = `Kairos ${clean(f.ver)} · ${clean(f.dev)} · ${when}`;
  const quote = text ? text.split('\n').map(l => '> ' + l).join('\n') : '> (no description)';
  const errBlock = err ? `\n\n<details><summary>Error details</summary>\n\n\`\`\`\n${err.replace(/```/g, "'''")}\n\`\`\`\n</details>` : '';
  if (hit) {
    const n = (+((hit.body || '').match(/Reports: (\d+)/)?.[1]) || 1) + 1;
    await gh(`/repos/${repo}/issues/${hit.number}/comments`, { body: `**Another report** (${n} so far)\n\n${quote}\n\n${meta}${errBlock}` });
    hit.body = (hit.body || '').replace(/Reports: \d+/, `Reports: ${n}`);
    await gh(`/repos/${repo}/issues/${hit.number}`, { body: hit.body }, 'PATCH');
    merged++;
  } else {
    const first = (text || err.split('\n')[0] || 'Report').replace(/\s+/g, ' ');
    const title = `${{ bug: 'Bug', report: 'Name report', idea: 'Idea' }[kind]}: ${first.length > 70 ? first.slice(0, 67) + '…' : first}`;
    const body = `${quote}\n\n${meta}${errBlock}\n\nReports: 1\n\n<!-- key: ${[...w].join(' ')} -->${s ? `\n<!-- sig: ${s} -->` : ''}`;
    open.push(await gh(`/repos/${repo}/issues`, { title, body, labels: ['from-app', kind] }));
    made++;
  }
  await d.ref.delete();
}
console.log(`${made} new item(s), ${merged} added to existing ones.`);
