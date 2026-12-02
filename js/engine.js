// Stockfish 10 (GPL-3.0), pure-JS build, running on the device in a Web Worker.
const SF_URL = 'https://cdn.jsdelivr.net/npm/stockfish@10.0.2/src/stockfish.asm.js';
export const FULL = { UCI_LimitStrength: 'false', 'Skill Level': 20 };

class Engine {
  constructor() { this.q = Promise.resolve(); this.waiters = new Set(); this.ready = null; }
  start() {
    if (!this.ready) {
      const blob = new Blob([`importScripts(${JSON.stringify(SF_URL)});`], { type: 'text/javascript' });
      this.w = new Worker(URL.createObjectURL(blob));
      this.w.onmessage = e => String(e.data).split('\n').forEach(l => { for (const w of [...this.waiters]) w.f(l.trim()); });
      this.w.onerror = () => {
        for (const w of this.waiters) w.rej(new Error('engine'));
        this.waiters.clear(); this.ready = null; try { this.w.terminate(); } catch {}
      };
      this.ready = this.wait(l => l.startsWith('uciok') || undefined, ['uci']);
      this.ready.catch(() => { this.ready = null; });
    }
    return this.ready;
  }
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
      let info = null;
      return this.wait(l => {
        if (l.startsWith('info') && l.includes(' score ') && !/ multipv [2-9]/.test(l)) {
          const m = l.match(/score (cp|mate) (-?\d+)/); if (m) info = { type: m[1], v: +m[2] };
        }
        if (l.startsWith('bestmove')) return { best: l.split(/\s+/)[1], info };
      }, ['position fen ' + fen, 'go ' + go]);
    };
    const p = this.q.then(run); this.q = p.catch(() => {}); return p;
  }
}
export const engine = new Engine();

// Full-strength evaluation, from White's point of view. cp is a mate-aware number for maths; mate is moves to mate (+ White).
export async function evaluate(fen, go = 'depth 12 movetime 800', isStale) {
  const r = await engine.search(fen, go, FULL, isStale);
  if (!r) return null;
  const sign = fen.split(' ')[1] === 'w' ? 1 : -1, s = r.info || { type: 'cp', v: 0 };
  const c0 = s.type === 'cp' ? s.v : s.v > 0 ? 10000 - s.v * 10 : -10000 - s.v * 10;
  return { cp: c0 * sign, mate: s.type === 'mate' ? s.v * sign : null, best: r.best && r.best !== '(none)' ? r.best : null };
}
