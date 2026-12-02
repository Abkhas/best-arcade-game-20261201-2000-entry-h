// audio.js — synthesized WebAudio only. No audio files, no copied music:
// a bell for a delivery, a horn for the boss, a thud for a crash.
let ctx = null;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

export const sfx = {
  deliver() { tone(660, 0.12); tone(880, 0.18, 'sine', 0.12, 0.09); },
  pickup() { tone(520, 0.08, 'triangle', 0.1); },
  coffee() { tone(440, 0.1, 'square', 0.06); tone(660, 0.12, 'square', 0.06, 0.08); },
  honk() { tone(220, 0.28, 'sawtooth', 0.1); tone(277, 0.28, 'sawtooth', 0.08, 0.02); },
  crash() { tone(110, 0.3, 'sawtooth', 0.16); tone(70, 0.4, 'square', 0.12, 0.05); },
  click() { tone(700, 0.05, 'triangle', 0.08); },
};
