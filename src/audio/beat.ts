// Original trio for Nuck: ocarina, xylophone and guitar. Not based on an existing song.

const BPM = 116;
const STEP = 60 / BPM / 4;
const BARS = 64;

const OCARINA: Record<number, number> = {
  0: 587.33,
  16: 659.25,
  32: 783.99,
  48: 587.33,
};

const XYLO: Record<number, number> = {
  8: 987.77,
  24: 783.99,
  40: 1174.66,
  56: 659.25,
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

function xylo(time: number, freq: number, gain: number): void {
  if (!ctx || !master) return;
  const body = Math.min(0.46, Math.max(0.18, 320 / freq));
  const partials = [
    { ratio: 1, level: 1, decay: body },
    { ratio: 3, level: 0.42, decay: body * 0.4 },
    { ratio: 6.2, level: 0.12, decay: 0.05 },
  ];
  for (const partial of partials) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const tone = freq * partial.ratio;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(tone * 1.02, time);
    osc.frequency.exponentialRampToValueAtTime(tone, time + 0.028);
    const peak = gain * partial.level;
    amp.gain.setValueAtTime(peak, time);
    amp.gain.exponentialRampToValueAtTime(0.001, time + partial.decay);
    osc.connect(amp).connect(master);
    osc.start(time);
    osc.stop(time + partial.decay + 0.02);
  }
  burst(time, 0.01, 3400, 1.2, gain * 0.35, 'highpass');
}

function ocarina(time: number, freq: number, gain: number, hold = 1.55): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const depth = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  lfo.frequency.value = 4.6;
  depth.gain.value = freq * 0.006;
  lfo.connect(depth).connect(osc.frequency);
  filter.type = 'lowpass';
  filter.frequency.value = 1600;
  amp.gain.setValueAtTime(0.001, time);
  amp.gain.exponentialRampToValueAtTime(gain, time + 0.09);
  amp.gain.exponentialRampToValueAtTime(0.001, time + hold);
  osc.connect(filter).connect(amp).connect(master);
  osc.start(time);
  lfo.start(time);
  osc.stop(time + hold + 0.05);
  lfo.stop(time + hold + 0.05);
  burst(time, 0.08, 1200, 0.6, gain * 0.07, 'bandpass');
}

const STRUMS: Record<number, number[]> = {
  0: [392, 493.88, 587.33],
  16: [329.63, 392, 493.88],
  32: [523.25, 659.25, 783.99],
  48: [392, 493.88, 587.33],
};

function guitar(time: number, freq: number, gain: number): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq * 1.012, time);
  osc.frequency.exponentialRampToValueAtTime(freq, time + 0.045);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2400, time);
  filter.frequency.exponentialRampToValueAtTime(640, time + 0.22);
  amp.gain.setValueAtTime(gain, time);
  amp.gain.exponentialRampToValueAtTime(0.001, time + 0.62);
  osc.connect(filter).connect(amp).connect(master);
  osc.start(time);
  osc.stop(time + 0.64);
  const harm = ctx.createOscillator();
  const hamp = ctx.createGain();
  harm.type = 'sine';
  harm.frequency.value = freq * 2;
  hamp.gain.setValueAtTime(gain * 0.28, time);
  hamp.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
  harm.connect(hamp).connect(master);
  harm.start(time);
  harm.stop(time + 0.16);
  burst(time, 0.012, 2100, 0.7, gain * 0.4, 'highpass');
}

function playStep(index: number, time: number): void {
  if (muted) return;
  const breath = OCARINA[index];
  if (breath) ocarina(time, breath, 0.32);
  const bar = XYLO[index];
  if (bar) xylo(time, bar, 0.36);
  const chord = STRUMS[index];
  if (chord) chord.forEach((freq, string) => guitar(time + string * 0.02, freq, 0.13));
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

export function accent(cleared: number): void {
  if (!cleared || muted || !ctx || !master || ctx.state !== 'running') return;
  const time = ctx.currentTime;
  xylo(time, cleared > 1 ? 1174.66 : 987.77, 0.4);
  ocarina(time, cleared > 1 ? 880 : 659.25, 0.22, 0.28);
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
