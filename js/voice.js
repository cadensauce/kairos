// Bot voices: bots, your Rival and the coach talk out loud with a natural-sounding AI voice.
// Kokoro-82M (Apache-2.0 weights) runs on this device through kokoro-js (Apache-2.0), so nothing you say or hear
// is sent anywhere. The model (about 90 MB) downloads once, the first time voices are turned on, then works offline.
// No voice imitates a real person.

const LIB = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js';
const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';

// The best-sounding voices, with plain labels for the Rival picker.
export const VOICES = [
  ['af_heart', 'Heart (US, warm)'], ['af_bella', 'Bella (US, bright)'], ['af_nicole', 'Nicole (US, soft)'],
  ['bf_emma', 'Emma (UK)'], ['am_michael', 'Michael (US)'], ['am_fenrir', 'Fenrir (US, deep)'],
  ['am_puck', 'Puck (US, playful)'], ['bm_george', 'George (UK)'],
];
// Each bot keeps the same voice every game (picked from its name).
export function voiceFor(name) {
  let h = 5; for (const ch of String(name || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return VOICES[h % VOICES.length][0];
}

let tts = null, loading = null, ctx = null, queue = Promise.resolve(), gen = 0;
export const voiceReady = () => !!tts;
export function loadVoice(onProgress) {
  if (tts) return Promise.resolve(tts);
  if (loading) return loading;
  loading = (async () => {
    const { KokoroTTS } = await import(LIB);
    const seen = {};
    tts = await KokoroTTS.from_pretrained(MODEL, {
      ...(navigator.gpu ? { dtype: 'fp32', device: 'webgpu' } : { dtype: 'q8', device: 'wasm' }),   // full quality where the device can run it
      progress_callback: p => { if (p.status === 'progress' && p.total) { seen[p.file] = [p.loaded, p.total]; const v = Object.values(seen); onProgress?.(v.reduce((a, x) => a + x[0], 0) / v.reduce((a, x) => a + x[1], 0)); } },
    });
    return tts;
  })().catch(e => { loading = null; throw e; });
  return loading;
}

// Stop whatever is talking (a new line, leaving the game, muting).
export function hush() { gen++; try { ctx?.close(); } catch {} ctx = null; queue = Promise.resolve(); }

// Say a line. Long text is split into sentences: the next one is made while the current one plays.
// mood: { speed, detune } from the bot's personality and the moment (see moodOf in main.js).
export function talk(text, voice = 'af_heart', mood = {}) {
  if (!tts) return;
  const t = String(text || '').replace(/\s+/g, ' ').trim(); if (!t) return;
  hush(); const my = gen;
  const parts = (t.match(/[^.!?]+[.!?]*["”]?/g) || [t]).map(s => s.trim()).filter(Boolean).slice(0, 6);
  const speed = mood.speed || 1, detune = mood.detune || 0;
  let next = tts.generate(parts[0], { voice, speed });
  queue = (async () => {
    for (let i = 0; i < parts.length; i++) {
      const a = await next.catch(() => null); if (my !== gen) return;
      if (i + 1 < parts.length) next = tts.generate(parts[i + 1], { voice, speed });
      if (a) await play(a, my, detune);
      if (my !== gen) return;
    }
  })();
}
function play(a, my, detune = 0) {
  return new Promise(res => {
    if (my !== gen) return res();
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    const b = ctx.createBuffer(1, a.audio.length, a.sampling_rate); b.copyToChannel(a.audio, 0);
    const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.onended = res; s.start();
  });
}
