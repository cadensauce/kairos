// Move sounds made on the fly with Web Audio (no sound files). Themes: classic, wood, soft.
let ctx = null, nbuf = null, on = true, vol = .8, theme = 'classic';
const TH = {
  classic: { nf: 2200, nv: .55, tf: 190, tt: 'triangle' },
  wood: { nf: 950, nv: .8, tf: 125, tt: 'triangle' },
  soft: { nf: 3200, nv: .12, tf: 520, tt: 'sine' },
};
function ac() {
  if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function env(g, t, a, d, v) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v * vol), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function tone(f, { type = 'sine', t = 0, a = .005, d = .12, v = .1, to } = {}) {
  const c = ac(); if (!c) return;
  const now = c.currentTime + t, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, now);
  if (to) o.frequency.exponentialRampToValueAtTime(to, now + a + d);
  env(g, now, a, d, v); o.connect(g).connect(c.destination); o.start(now); o.stop(now + a + d + .02);
}
function noise({ t = 0, d = .05, v = .3, f = 1800, q = 1 } = {}) {
  const c = ac(); if (!c) return;
  if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate * .3, c.sampleRate); const ch = nbuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
  const now = c.currentTime + t, s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
  s.buffer = nbuf; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
  env(g, now, .002, d, v); s.connect(bp).connect(g).connect(c.destination); s.start(now); s.stop(now + d + .05);
}
const K = {
  move: () => { const p = TH[theme]; noise({ d: .045, v: p.nv, f: p.nf, q: .8 }); tone(p.tf, { type: p.tt, d: .06, v: .09, to: p.tf * .65 }); },
  move2: () => { const p = TH[theme]; noise({ d: .045, v: p.nv * .9, f: p.nf * .75, q: .8 }); tone(p.tf * .8, { type: p.tt, d: .06, v: .09, to: p.tf * .5 }); },
  capture: () => { const p = TH[theme]; noise({ d: .09, v: p.nv * 1.35, f: p.nf * .5, q: .7 }); tone(p.tf * .58, { type: p.tt, d: .11, v: .17, to: p.tf * .36 }); noise({ t: .03, d: .05, v: p.nv * .5, f: p.nf * 1.2 }); },
  castle: () => { K.move(); setTimeout(K.move2, 110); },
  check: () => { tone(660, { d: .09, v: .08, type: 'triangle' }); tone(880, { t: .08, d: .14, v: .08, type: 'triangle' }); },
  promote: () => { tone(523, { d: .08, v: .07 }); tone(784, { t: .07, d: .15, v: .07 }); },
  start: () => { tone(392, { d: .12, v: .06, type: 'triangle' }); tone(523, { t: .1, d: .22, v: .06, type: 'triangle' }); },
  end: () => { [523, 659, 784].forEach((f, i) => tone(f, { t: i * .08, d: .5, v: .05, type: 'triangle' })); },
  good: () => { tone(660, { d: .08, v: .07 }); tone(990, { t: .08, d: .18, v: .07 }); },
  bad: () => tone(220, { d: .18, v: .05, type: 'sawtooth', to: 160 }),
  warn: () => { tone(440, { d: .1, v: .07, type: 'triangle' }); tone(370, { t: .11, d: .16, v: .07, type: 'triangle' }); },
  pop: () => tone(880, { d: .05, v: .04 }),
};
export const sound = {
  get on() { return on; },
  config(t, v, enabled) { theme = TH[t] ? t : 'classic'; vol = v; on = enabled; },
  play(k) { if (!on || !vol) return; try { K[k]?.(); } catch {} },
};
