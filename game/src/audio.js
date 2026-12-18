// Tiny WebAudio voice for the table: card snap, chain chime, damage thud and
// the win flourish. No files, no network; created on the first user gesture.
let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + when;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playSnap() { tone(880, 0.07, 'triangle', 0.12); }
export function playChain() { tone(1174, 0.12, 'sine', 0.16); tone(1568, 0.16, 'sine', 0.14, 0.07); }
export function playThud() { tone(120, 0.22, 'sine', 0.3); }
export function playMoon() { tone(523, 0.3, 'sine', 0.14); tone(784, 0.34, 'sine', 0.12, 0.1); }
export function playWin() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.18, i * 0.13)); }
export function playLose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.16, i * 0.15)); }
