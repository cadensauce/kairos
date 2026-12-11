// Chess engine on the device, in a Web Worker.
// Main: Stockfish 17.1 lite (GPL-3.0, WebAssembly, served from /engine). Backup: Stockfish 10 pure-JS build.
const SF17 = 'engine/stockfish-17.1-lite-single-03e3232.js';
const SF10 = new URL('../engine/stockfish-10.asm.js', import.meta.url).href;   // backup for browsers without WebAssembly
export const FULL = { MultiPV: 1, UCI_LimitStrength: 'false', 'Skill Level': 20 };

class Engine {
  constructor() { this.q = Promise.resolve(); this.waiters = new Set(); this.ready = null; this.name = ''; this.useOld = false; }
  start() {
    if (!this.ready) {
      this.ready = (this.useOld ? this.boot(SF10, true) : this.boot(SF17, false).catch(() => { this.kill(); this.useOld = true; return this.boot(SF10, true); }));
      this.ready.catch(() => { this.ready = null; });
    }
    return this.ready;
  }
  boot(url, blob) {
    this.w = blob ? new Worker(URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(url)});`], { type: 'text/javascript' }))) : new Worker(url);
    this.name = blob ? 'Stockfish 10' : 'Stockfish 17.1';
    this.w.onmessage = e => String(e.data).split('\n').forEach(l => { for (const w of [...this.waiters]) w.f(l.trim()); });
    this.w.onerror = e => { e.preventDefault?.(); this.kill(); this.ready = null; };
    return Promise.race([
      this.wait(l => l.startsWith('uciok') || undefined, ['uci']),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 12000)),
    ]);
  }
  kill() { try { this.w?.terminate(); } catch {} for (const w of this.waiters) w.rej(new Error('engine')); this.waiters.clear(); }
  wait(pred, send = []) {
    return new Promise((res, rej) => {
      const w = { f: l => { const r = pred(l); if (r !== undefined) { this.waiters.delete(w); res(r); } }, rej };
      this.waiters.add(w);
      send.forEach(s => this.w.postMessage(s));
    });
  }
  // isStale(): skip the search if the answer is no longer needed when its turn in the queue comes.
  search(fen, go, opts = {}, isStale) {
    const run = async () => {
      if (isStale?.()) return null;
      await this.start();
      const lines = Object.entries(opts).map(([k, v]) => `setoption name ${k} value ${v}`);
      await this.wait(l => l.startsWith('readyok') || undefined, [...lines, 'isready']);
      const got = {};
      return this.wait(l => {
        if (l.startsWith('info') && l.includes(' pv ')) {
          const m = l.match(/score (cp|mate) (-?\d+)/);
          if (m) { const mp = +(l.match(/ multipv (\d+)/)?.[1] || 1); got[mp] = { type: m[1], v: +m[2], pv: l.split(' pv ')[1].trim().split(/\s+/) }; }
        }
        if (l.startsWith('bestmove')) return { best: l.split(/\s+/)[1], info: got[1] || null, second: got[2] || null, all: Object.values(got) };
      }, ['position fen ' + fen, 'go ' + go]);
    };
    const p = this.q.then(run); this.q = p.catch(() => {}); return p;
  }
}
export const engine = new Engine();
// The bots get their own engine, so a bot can answer while the coach is still checking your move.
export const botEngine = new Engine();

const toCp = s => s.type === 'cp' ? s.v : s.v > 0 ? 10000 - s.v * 10 : -10000 - s.v * 10;
// Full-strength evaluation from White's point of view. cp is mate-aware for maths; mate = moves to mate (+ White).
// pv = the engine's best line (uci). second = score of the 2nd best move when multipv = 2.
export async function evaluate(fen, go = 'depth 13 movetime 800', isStale, multipv = 1) {
  const r = await engine.search(fen, go, { ...FULL, MultiPV: multipv }, isStale);
  if (!r) return null;
  const sign = fen.split(' ')[1] === 'w' ? 1 : -1, s = r.info || { type: 'cp', v: 0, pv: [] };
  return {
    cp: toCp(s) * sign, mate: s.type === 'mate' ? s.v * sign : null,
    best: r.best && r.best !== '(none)' ? r.best : null, pv: (s.pv || []).slice(0, 8),
    second: r.second ? { cp: toCp(r.second) * sign } : null,
    lines: multipv > 1 ? (r.all || []).filter(x => x?.pv?.length).map(x => ({ cp: toCp(x) * sign, mate: x.type === 'mate' ? x.v * sign : null, pv: x.pv.slice(0, 8) })) : null,
  };
}
