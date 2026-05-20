/**
 * Simple Web Audio API sound effects — no external library needed.
 * Call these from the Room component for game feedback sounds.
 */

let audioCtx = null;

const getCtx = () => {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
};

const playTone = (freq, type, duration, volume = 0.3, delay = 0) => {
  try {
    const ctx = getCtx();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    oscillator.start(ctx.currentTime + delay);
    oscillator.stop(ctx.currentTime + delay + duration);
  } catch (e) { /* silence on unsupported browsers */ }
};

export const playCorrect = () => {
  playTone(523, 'sine', 0.15, 0.3);      // C5
  playTone(659, 'sine', 0.15, 0.3, 0.15); // E5
  playTone(784, 'sine', 0.25, 0.3, 0.3);  // G5
};

export const playWrong = () => {
  playTone(300, 'sawtooth', 0.12, 0.2);
  playTone(220, 'sawtooth', 0.2, 0.2, 0.12);
};

export const playTick = () => {
  playTone(880, 'square', 0.06, 0.08);
};

export const playStreak = () => {
  playTone(784, 'sine', 0.1, 0.35);
  playTone(988, 'sine', 0.1, 0.35, 0.1);
  playTone(1175, 'sine', 0.2, 0.35, 0.2);
};
