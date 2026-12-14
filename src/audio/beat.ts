// The Entertainer, Scott Joplin, 1902. Public-domain melody, first strain.
// Played here on a synthesized piano. No film recording.

const BPM = 92;
const STEP = 60 / BPM / 4;
const BARS = 64;

const D4 = 293.66;
const DS4 = 311.13;
const E4 = 329.63;
const FS5 = 739.99;
const G5 = 783.99;
const A5 = 880;
const B5 = 987.77;
const C5 = 523.25;
const C6 = 1046.5;
const D6 = 1174.66;
const DS6 = 1244.51;
const E6 = 1318.51;

type Hit = { f: number; n: number; g: number };

// Eight bars of 2/4. Each step is a sixteenth. n is how many sixteenths the note lasts.
const TUNE: Record<number, Hit> = {
  0: { f: E4, n: 1, g: 0.4 },
  1: { f: C5, n: 1, g: 0.42 },
  2: { f: E4, n: 1, g: 0.4 },
  3: { f: C5, n: 1, g: 0.42 },
  4: { f: E4, n: 1, g: 0.4 },
  5: { f: C5, n: 1, g: 0.42 },
  8: { f: C5, n: 4, g: 0.46 },
  12: { f: C6, n: 1, g: 0.4 },
  13: { f: D6, n: 1, g: 0.4 },
  14: { f: DS6, n: 2, g: 0.42 },
  16: { f: E6, n: 1, g: 0.38 },
  17: { f: C6, n: 1, g: 0.38 },
  18: { f: D6, n: 1, g: 0.38 },
  19: { f: E6, n: 2, g: 0.4 },
  21: { f: B5, n: 1, g: 0.38 },
  22: { f: D6, n: 1, g: 0.38 },
  24: { f: C6, n: 6, g: 0.44 },
  30: { f: D4, n: 1, g: 0.36 },
  31: { f: DS4, n: 1, g: 0.36 },
  32: { f: E4, n: 1, g: 0.4 },
  33: { f: C5, n: 1, g: 0.42 },
  34: { f: E4, n: 1, g: 0.4 },
  35: { f: C5, n: 1, g: 0.42 },
  36: { f: E4, n: 1, g: 0.4 },
  37: { f: C5, n: 1, g: 0.42 },
  40: { f: C5, n: 4, g: 0.46 },
  44: { f: A5, n: 2, g: 0.42 },
  46: { f: G5, n: 2, g: 0.42 },
  48: { f: FS5, n: 1, g: 0.4 },
  49: { f: A5, n: 1, g: 0.4 },
  50: { f: C6, n: 1, g: 0.4 },
  51: { f: E6, n: 2, g: 0.4 },
  53: { f: D6, n: 1, g: 0.38 },
  54: { f: C6, n: 1, g: 0.38 },
  55: { f: A5, n: 1, g: 0.38 },
  56: { f: D6, n: 6, g: 0.44 },
  62: { f: D4, n: 1, g: 0.36 },
  63: { f: DS4, n: 1, g: 0.36 },
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let timer = 0;
let nextTime = 0;
let step = 0;
let playing = false;
let muted = localStorage.getItem('nuck-sound') === '0';

export function soundOn(): boolean {
  return !muted;
}

function ensure(): AudioContext {
  if (ctx) return ctx;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -8;
  comp.knee.value = 6;
  comp.ratio.value = 4;
  comp.attack.value = 0.003;
  comp.release.value = 0.15;
  master.connect(comp).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return ctx;
}

function applyGain(): void {
  if (!ctx || !master) return;
  master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.03);
}

export function pokeAudio(): void {
  const audio = ensure();
  void audio.resume();
  const buffer = audio.createBuffer(1, 1, audio.sampleRate);
  const src = audio.createBufferSource();
  src.buffer = buffer;
  src.connect(audio.destination);
  src.start();
}

export function toggleSound(): boolean {
  muted = !muted;
  localStorage.setItem('nuck-sound', muted ? '0' : '1');
  applyGain();
  return !muted;
}

function burst(time: number, duration: number, freq: number, q: number, gain: number, type: BiquadFilterType): void {
  if (!ctx || !master || !noise) return;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  source.buffer = noise;
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  amp.gain.setValueAtTime(gain, time);
  amp.gain.exponentialRampToValueAtTime(0.001, time + duration);
  source.connect(filter).connect(amp).connect(master);
  source.start(time);
  source.stop(time + duration + 0.02);
}

function piano(time: number, freq: number, gain: number, hold: number): void {
  if (!ctx || !master) return;
  const partials = [
    { ratio: 1, level: 1, decay: hold },
    { ratio: 2, level: 0.32, decay: hold * 0.55 },
    { ratio: 3, level: 0.16, decay: Math.min(0.12, hold * 0.35) },
    { ratio: 4, level: 0.06, decay: 0.05 },
  ];
  for (const partial of partials) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const tone = freq * partial.ratio;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(tone * 1.012, time);
    osc.frequency.exponentialRampToValueAtTime(tone, time + 0.03);
    amp.gain.setValueAtTime(gain * partial.level, time);
    amp.gain.exponentialRampToValueAtTime(0.001, time + partial.decay);
    osc.connect(amp).connect(master);
    osc.start(time);
    osc.stop(time + partial.decay + 0.02);
  }
  burst(time, 0.012, 2400, 0.8, gain * 0.22, 'highpass');
}

function playStep(index: number, time: number): void {
  if (muted) return;
  const note = TUNE[index];
  if (note) {
    const hold = Math.max(0.16, note.n * STEP * 1.7);
    piano(time, note.f, note.g, hold);
    if (note.f < 360) piano(time, note.f * 2, note.g * 0.45, hold);
  }
  if (index % 8 === 0) piano(time, 261.63, 0.16, 0.22);
  if (index % 8 === 4) {
    piano(time, 329.63, 0.08, 0.16);
    piano(time, 392, 0.08, 0.16);
  }
}

function schedule(): void {
  if (!playing || !ctx) return;
  if (ctx.state !== 'running') void ctx.resume();
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
  const horizon = ctx.currentTime + 0.25;
  while (nextTime < horizon) {
    playStep(step, nextTime);
    step = (step + 1) % BARS;
    nextTime += STEP;
  }
  timer = window.setTimeout(schedule, 60);
}

export function stopBeat(): void {
  playing = false;
  if (timer) window.clearTimeout(timer);
  timer = 0;
}

export function syncBeat(live: boolean): void {
  if (!live || muted) {
    stopBeat();
    return;
  }
  if (ctx?.state === 'suspended') void ctx.resume();
  if (playing) return;
  pokeAudio();
  if (!ctx) return;
  playing = true;
  nextTime = ctx.currentTime + 0.02;
  step = 0;
  schedule();
}

function bell(time: number, freq: number, gain: number): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const over = ctx.createOscillator();
  const amp = ctx.createGain();
  const overAmp = ctx.createGain();
  osc.type = 'sine';
  over.type = 'sine';
  osc.frequency.value = freq;
  over.frequency.value = freq * 2.01;
  amp.gain.setValueAtTime(gain, time);
  amp.gain.exponentialRampToValueAtTime(0.001, time + 0.32);
  overAmp.gain.setValueAtTime(gain * 0.28, time);
  overAmp.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
  osc.connect(amp).connect(master);
  over.connect(overAmp).connect(master);
  osc.start(time);
  over.start(time);
  osc.stop(time + 0.36);
  over.stop(time + 0.18);
}

function snap(time: number, gain: number): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1500, time);
  osc.frequency.exponentialRampToValueAtTime(180, time + 0.09);
  amp.gain.setValueAtTime(gain, time);
  amp.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
  osc.connect(amp).connect(master);
  osc.start(time);
  osc.stop(time + 0.13);
  burst(time, 0.045, 2400, 0.8, gain * 0.85, 'highpass');
  burst(time, 0.08, 520, 2.4, gain * 0.4, 'bandpass');
}

export function fxFull(delay = 0): void {
  if (muted) return;
  const audio = ensure();
  void audio.resume();
  const time = audio.currentTime + delay;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    bell(time + i * 0.06, freq, i === 3 ? 0.36 : 0.26);
  });
}

export function fxBreak(count: number, delay = 0): void {
  if (!count || muted) return;
  const audio = ensure();
  void audio.resume();
  const time = audio.currentTime + delay;
  const hits = Math.min(count, 3);
  for (let i = 0; i < hits; i++) snap(time + i * 0.07, 0.42 + i * 0.08);
}

function knock(time: number, gain: number, body: number): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(body * 1.35, time);
  osc.frequency.exponentialRampToValueAtTime(Math.max(90, body * 0.42), time + 0.045);
  amp.gain.setValueAtTime(gain, time);
  amp.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
  osc.connect(amp).connect(master);
  osc.start(time);
  osc.stop(time + 0.08);
  burst(time, 0.018, 900 + body, 1.4, gain * 0.85, 'bandpass');
  burst(time, 0.03, 320, 1.8, gain * 0.28, 'lowpass');
}

// Two dice leaving the hand. Times match the intro throw: the second die
// starts 0.16s later and both hit the table near the end of the spin.
const DICE_THROW: Array<[number, number, number]> = [
  [0, 0.2, 280],
  [0.06, 0.16, 360],
  [0.13, 0.18, 210],
  [0.22, 0.15, 420],
  [0.33, 0.17, 250],
  [0.46, 0.16, 340],
  [0.6, 0.18, 230],
  [0.16, 0.17, 310],
  [0.27, 0.15, 190],
  [0.4, 0.16, 390],
  [0.55, 0.15, 270],
  [0.72, 0.16, 330],
  [0.93, 0.5, 150],
  [1.06, 0.2, 220],
  [1.15, 0.46, 165],
  [1.32, 0.16, 240],
];

export function fxDiceThrow(stagger = 0.16): void {
  if (muted) return;
  const audio = ensure();
  const started = performance.now();
  let played = false;
  const play = () => {
    if (played || muted || !ctx || audio.state !== 'running') return;
    if (performance.now() - started > 1700) return;
    played = true;
    const now = ctx.currentTime + 0.012;
    if (stagger <= 0) {
      knock(now, 0.42, 170);
      knock(now + 0.07, 0.3, 230);
      return;
    }
    for (const [at, gain, body] of DICE_THROW) knock(now + at, gain, body);
  };
  void audio.resume().then(play);
  if (audio.state === 'running') return;
  const unlock = () => {
    void audio.resume().then(play);
  };
  window.addEventListener('pointerdown', unlock, { once: true });
}

document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) {
    void ctx.suspend();
    return;
  }
  if (playing && !muted) {
    nextTime = 0;
    void ctx.resume();
  }
});
