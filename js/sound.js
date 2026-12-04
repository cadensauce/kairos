// Move sounds made on the fly with Web Audio (no sound files, nothing to license).
// A piece landing = a short filtered noise "tap" + a few damped body resonances, through a small room reverb.
let ctx = null, nbuf = null, bus = null, wet = null, on = true, vol = .8, theme = 'wood';
// tap: noise filter freq + level; modes: body resonances [freq, level, decay s]; room: reverb amount; wave: tone shape for chimes
const TH = {
  wood:    { tap: 1400, tv: .55, lp: 3800, modes: [[165, .5, .07], [410, .32, .05], [980, .14, .03]], room: .18, wave: 'triangle' },
  classic: { tap: 2400, tv: .5,  lp: 6000, modes: [[230, .4, .06], [620, .3, .045], [1500, .14, .03]], room: .14, wave: 'triangle' },
  soft:    { tap: 900,  tv: .25, lp: 1600, modes: [[140, .35, .08], [330, .18, .05]], room: .1, wave: 'sine' },
  marble:  { tap: 3200, tv: .45, lp: 9000, modes: [[520, .3, .14], [1340, .22, .11], [2870, .12, .08]], room: .3, wave: 'sine' },
  glass:   { tap: 5000, tv: .18, lp: 12000, modes: [[1180, .22, .35], [2950, .14, .25], [4400, .07, .18]], room: .35, wave: 'sine' },
  retro:   { tap: 0,    tv: 0,   lp: 5000, modes: [[330, .22, .05, 'square'], [165, .14, .05, 'square']], room: 0, wave: 'square' },
};
export const SOUND_THEMES = [['wood', 'Wood'], ['classic', 'Classic'], ['soft', 'Soft'], ['marble', 'Marble'], ['glass', 'Glass'], ['retro', 'Retro']];

function ac() {
  if (!ctx) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    ctx = new A();
    // Master bus: gentle compressor so loud moments never clip, plus a short generated room reverb.
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .002; comp.release.value = .12;
    bus = ctx.createGain(); bus.connect(comp).connect(ctx.destination);
    const rv = ctx.createConvolver(), len = Math.floor(ctx.sampleRate * .45), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    rv.buffer = ir; wet = ctx.createGain(); wet.gain.value = 0; wet.connect(rv).connect(comp);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
const out = g => { g.connect(bus); g.connect(wet); };
function env(g, t, a, d, v) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v * vol), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function tone(f, { type = 'sine', t = 0, a = .004, d = .12, v = .1, to } = {}) {
  const c = ac(); if (!c) return;
  const now = c.currentTime + t, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, now);
  if (to) o.frequency.exponentialRampToValueAtTime(to, now + a + d);
  env(g, now, a, d, v); o.connect(g); out(g); o.start(now); o.stop(now + a + d + .03);
}
function noise({ t = 0, d = .04, v = .3, f = 1800, q = .9, lp = 8000 } = {}) {
  const c = ac(); if (!c || !v) return;
  if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate * .3, c.sampleRate); const ch = nbuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
  const now = c.currentTime + t, s = c.createBufferSource(), bp = c.createBiquadFilter(), lo = c.createBiquadFilter(), g = c.createGain();
  s.buffer = nbuf; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; lo.type = 'lowpass'; lo.frequency.value = lp;
  env(g, now, .0015, d, v); s.connect(bp).connect(lo).connect(g); out(g); s.start(now, Math.random() * .2); s.stop(now + d + .05);
}
// One piece landing. k scales pitch (lower = heavier), w scales weight (louder, longer).
function tap(k = 1, w = 1, t = 0) {
  const p = TH[theme], c = ac(); if (!c) return;
  wet.gain.setValueAtTime(p.room, c.currentTime);
  const jit = 1 + (Math.random() - .5) * .06; // tiny variation so repeated moves don't sound robotic
  noise({ t, d: .03 * w, v: p.tv * w, f: p.tap * k * jit, lp: p.lp });
  for (const [f, lv, dc, ty] of p.modes) tone(f * k * jit, { type: ty || 'sine', t, a: .002, d: dc * w, v: lv * .32 * w, to: f * k * jit * .97 });
}
const chime = (fs, gap = .08, d = .3, v = .06) => fs.forEach((f, i) => tone(f, { type: TH[theme].wave, t: i * gap, d, v }));
const K = {
  move: () => tap(1, 1),
  move2: () => tap(.88, .95),
  capture: () => { tap(.82, 1.35); tap(1.15, .7, .035); },
  castle: () => { tap(1, 1); tap(.9, .95, .12); },
  check: () => { tap(1, 1); chime([784, 1047], .07, .18, .05); },
  promote: () => { tap(1, 1); chime([523, 659, 784, 1047], .06, .22, .045); },
  start: () => chime([392, 523], .1, .3, .05),
  end: () => chime([523, 659, 784], .09, .6, .045),
  good: () => chime([660, 990], .08, .2, .055),
  bad: () => tone(196, { d: .22, v: .05, type: 'triangle', to: 150 }),
  warn: () => chime([440, 370], .11, .18, .055),
  pop: () => tone(900, { d: .05, v: .035, type: TH[theme].wave === 'square' ? 'square' : 'sine' }),
};
export const sound = {
  get on() { return on; },
  config(t, v, enabled) { theme = TH[t] ? t : 'wood'; vol = v; on = enabled; },
  play(k) { if (!on || !vol) return; try { K[k]?.(); } catch {} },
};
