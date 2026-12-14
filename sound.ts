let ctx: AudioContext | null = null;
let enabled = true;

export function setSound(on: boolean) {
  enabled = on;
}

function tone(freq: number, at: number, length: number, type: OscillatorType = 'sine', volume = 0.15) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t = ctx.currentTime + at;
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length);
}

export type Sfx = 'tap' | 'point' | 'tick' | 'whistle' | 'wrong' | 'cheer';

export function play(name: Sfx) {
  if (!enabled) return;
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    if (name === 'tap') tone(420, 0, 0.06);
    if (name === 'tick') tone(900, 0, 0.07, 'square', 0.06);
    if (name === 'point') [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.18, 'triangle'));
    if (name === 'wrong') tone(150, 0, 0.35, 'sawtooth', 0.1);
    if (name === 'whistle') [0, 0.22].forEach((d, i) => {
      tone(2300, d, i ? 0.55 : 0.16, 'square', 0.07);
      tone(2420, d, i ? 0.55 : 0.16, 'square', 0.07);
    });
    if (name === 'cheer') [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle'));
  } catch {
    /* المتصفح مانع الصوت */
  }
}
