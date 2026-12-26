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
/** Racha más alta de la mesa: con 2 entra la percusión y con 3 corre más. */
let heat = 0;
let hushUntil = 0;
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
  if (performance.now() < hushUntil) return;
  if (heat >= 2) {
    if (index % 8 === 0) slide(time, 150, 46, 0.16, 0.42);
    if (index % 4 === 2) burst(time, 0.04, 7600, 0.8, 0.12, 'highpass');
  }
  if (heat >= 3) {
    if (index % 8 === 4) burst(time, 0.11, 1700, 0.7, 0.26, 'bandpass');
    if (index % 2 === 1) burst(time, 0.03, 8800, 0.8, 0.08, 'highpass');
  }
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
    nextTime += STEP * (heat >= 3 ? 0.86 : heat === 2 ? 0.93 : 1);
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

/** El dado cae en su sitio. */
export function fxDrop(delay = 0): void {
  if (muted) return;
  const audio = ensure();
  void audio.resume();
  const time = audio.currentTime + delay;
  burst(time, 0.07, 260, 1.2, 0.5, 'lowpass');
  burst(time, 0.03, 1900, 1.4, 0.2, 'bandpass');
}

/** Pareja o trío: dos o cuatro notas que suben. */
export function fxCount(count: number, delay = 0): void {
  if (muted) return;
  const audio = ensure();
  void audio.resume();
  const time = audio.currentTime + delay;
  [587.33, 880, 1174.66, 1760].slice(0, count >= 3 ? 4 : 2).forEach((freq, i) => bell(time + i * 0.07, freq, 0.24));
}

function sound(delay: number, play: (time: number) => void): void {
  if (muted) return;
  const audio = ensure();
  void audio.resume();
  play(audio.currentTime + delay);
}

/** Una nota que resbala de un tono a otro. */
function slide(time: number, from: number, to: number, length: number, gain: number, type: OscillatorType = 'sine'): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, time);
  osc.frequency.exponentialRampToValueAtTime(to, time + length);
  amp.gain.setValueAtTime(0.001, time);
  amp.gain.linearRampToValueAtTime(gain, time + length * 0.3);
  amp.gain.exponentialRampToValueAtTime(0.001, time + length);
  osc.connect(amp).connect(master);
  osc.start(time);
  osc.stop(time + length + 0.02);
}

/** El ojo: sube un zumbido, dos notas raras al mirar y un portazo al cerrarse. */
export function fxVeil(shut: number): void {
  sound(0, (time) => {
    slide(time, 90, 340, shut, 0.2, 'triangle');
    slide(time, 93, 352, shut, 0.16);
    bell(time + 0.3, 466.16, 0.16);
    bell(time + 0.58, 440, 0.16);
    burst(time + shut, 0.7, 520, 0.8, 0.5, 'lowpass');
    slide(time + shut, 220, 48, 0.5, 0.4);
  });
}

export function fxUnveil(): void {
  sound(0, (time) => {
    burst(time, 0.45, 1500, 0.7, 0.26, 'bandpass');
    [440, 659.25, 987.77].forEach((freq, i) => bell(time + 0.05 + i * 0.07, freq, 0.2));
  });
}

/** Metal contra metal. */
export function fxClang(delay = 0): void {
  sound(delay, (time) => {
    [1244, 1873, 2690].forEach((freq, i) => bell(time, freq, 0.24 - i * 0.05));
    burst(time, 0.06, 3200, 1, 0.4, 'highpass');
    slide(time, 260, 90, 0.18, 0.4);
  });
}

/** El escudo cae, golpea y echa el cerrojo. */
export function fxWard(slam: number): void {
  sound(0, (time) => slide(time, 900, 240, slam, 0.12, 'triangle'));
  fxClang(slam);
  sound(slam + 0.34, (time) => {
    burst(time, 0.03, 2600, 2, 0.35, 'bandpass');
    [659.25, 987.77, 1318.5].forEach((freq, i) => bell(time + 0.04 + i * 0.06, freq, 0.2));
  });
}

export function fxCoinToss(land: number): void {
  sound(0, (time) => {
    bell(time, 2093, 0.24);
    for (let i = 0; i < 11; i++) burst(time + 0.1 + ((land - 0.15) * i) / 11, 0.025, 3400, 3, 0.1 + (i % 2) * 0.05, 'bandpass');
    bell(time + land, 1568, 0.3);
    bell(time + land + 0.12, 1568, 0.14);
  });
}

export function fxCoinEnd(ok: boolean, delay: number): void {
  sound(delay + 0.12, (time) => {
    if (ok) [784, 988, 1175, 1568].forEach((freq, i) => bell(time + i * 0.07, freq, 0.24));
    else {
      slide(time, 330, 150, 0.45, 0.22, 'triangle');
      slide(time + 0.16, 247, 82, 0.5, 0.22, 'triangle');
    }
  });
}

export function setHeat(level: number): void {
  heat = level;
}

/** Último dado: la música se calla y solo queda el corazón. */
export function fxHeart(land: number): void {
  hushUntil = performance.now() + land * 1000 + 700;
  sound(0, (time) => {
    for (const at of [0, 0.2, 0.62, 0.82]) slide(time + at * land, 82, 40, 0.2, at % 0.62 ? 0.4 : 0.6);
    slide(time, 120, 520, land, 0.1, 'triangle');
    burst(time + land, 0.5, 180, 0.8, 0.7, 'lowpass');
    slide(time + land, 160, 36, 0.6, 0.6);
  });
}

/** Recuento final: las notas suben hasta el golpe. */
export function fxTally(length: number): void {
  hushUntil = performance.now() + length * 1000 + 200;
  sound(0, (time) => {
    for (let i = 0; i < 16; i++) bell(time + length * 0.86 * (i / 16) ** 0.8, 330 * 2 ** (i / 12), 0.1 + i * 0.006);
    burst(time + length, 0.3, 260, 0.8, 0.5, 'lowpass');
  });
}

export function fxStreak(level: number, delay = 0): void {
  sound(delay, (time) => {
    const up = 2 ** (Math.min(level, 6) / 12);
    [392, 523.25, 659.25, 783.99].forEach((freq, i) => bell(time + i * 0.05, freq * up, 0.22));
    burst(time, 0.5, 900, 0.6, 0.24, 'bandpass');
  });
}

export function fxZap(delay = 0): void {
  sound(delay, (time) => {
    burst(time, 0.09, 4200, 0.7, 0.4, 'highpass');
    slide(time, 1900, 90, 0.2, 0.22, 'sawtooth');
    burst(time + 0.05, 0.45, 220, 0.8, 0.45, 'lowpass');
  });
}

export function fxWorldSound(kind: 'boom' | 'ice' | 'ghost' | 'bells' | 'wind' | 'laser', delay = 0): void {
  sound(delay, (time) => {
    if (kind === 'boom') {
      burst(time, 0.42, 900, 0.8, 0.2, 'bandpass');
      burst(time + 0.42, 0.9, 210, 0.7, 0.9, 'lowpass');
      slide(time + 0.42, 130, 32, 0.8, 0.6);
    } else if (kind === 'ice') {
      [2093, 2637, 3136, 2349, 3520].forEach((freq, i) => bell(time + i * 0.09, freq, 0.13));
      burst(time + 1.13, 0.2, 5200, 0.8, 0.4, 'highpass');
    } else if (kind === 'ghost') {
      slide(time, 260, 620, 0.55, 0.16);
      slide(time + 0.5, 610, 230, 0.7, 0.16);
      slide(time + 0.12, 310, 700, 0.6, 0.08, 'triangle');
    } else if (kind === 'wind') {
      burst(time, 0.9, 1100, 0.7, 0.3, 'bandpass');
      [659.25, 783.99, 987.77].forEach((freq, i) => bell(time + 0.1 + i * 0.09, freq, 0.13));
    } else if (kind === 'laser') {
      for (let i = 0; i < 6; i++) slide(time + i * 0.07, 1700 - i * 130, 240, 0.12, 0.13, 'sawtooth');
    } else [1046.5, 1318.5, 1568, 2093, 2637].forEach((freq, i) => bell(time + i * 0.07, freq, 0.16));
  });
}

export type PokeNoise = 'giggle' | 'sob' | 'fire' | 'boom' | 'kiss' | 'chime' | 'growl' | 'ghost' | 'zap' | 'pop';
export function fxPoke(kind: PokeNoise): void {
  sound(0, (time) => {
    slide(time, 260, 760, 0.11, 0.2);
    const t = time + 0.12;
    if (kind === 'giggle') [620, 700, 590, 680, 560].forEach((freq, i) => slide(t + i * 0.1, freq, freq * 0.72, 0.08, 0.17, 'triangle'));
    else if (kind === 'sob') [660, 560, 470].forEach((freq, i) => slide(t + i * 0.2, freq, freq * 0.6, 0.19, 0.15));
    else if (kind === 'fire') burst(t, 0.6, 850, 0.6, 0.32, 'bandpass');
    else if (kind === 'boom') {
      burst(t, 0.6, 240, 0.7, 0.6, 'lowpass');
      slide(t, 150, 38, 0.5, 0.42);
    } else if (kind === 'kiss') {
      slide(t, 480, 1500, 0.09, 0.24);
      burst(t + 0.09, 0.05, 2600, 1, 0.24, 'bandpass');
    } else if (kind === 'growl') [0, 0.13, 0.26].forEach((lag) => slide(t + lag, 130, 78, 0.12, 0.13, 'sawtooth'));
    else if (kind === 'ghost') slide(t, 320, 640, 0.6, 0.15);
    else if (kind === 'zap') {
      burst(t, 0.09, 4200, 0.7, 0.3, 'highpass');
      slide(t, 1700, 110, 0.2, 0.14, 'sawtooth');
    } else if (kind === 'chime') [784, 988, 1318].forEach((freq, i) => bell(t + i * 0.07, freq, 0.17));
    else bell(t, 880, 0.18);
  });
}

export function playCasinoDice(): void {
  if (muted) return;
  const el = document.querySelector<HTMLAudioElement>('#dice-throw');
  if (!el) return;
  const started = performance.now();
  let going = false;
  const attempt = () => {
    if (going || muted || performance.now() - started > 1600) return;
    void el.play().then(() => {
      going = true;
    }).catch(() => {});
  };
  try { el.currentTime = 0; } catch { /* the file is still loading */ }
  attempt();
  const timer = window.setInterval(() => {
    if (going || performance.now() - started > 1600) {
      window.clearInterval(timer);
      return;
    }
    attempt();
  }, 90);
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
