// Original ocarina line for Nuck. Not based on an existing song.

const BPM = 108;
const STEP = 60 / BPM / 4;
const BARS = 64;

type Breath = { freq: number; hold: number; gain: number };

// Four bars in G: a short question, a lift, a long high note, and a fall home.
const OCARINA: Record<number, Breath> = {
  0: { freq: 587.33, hold: 0.38, gain: 0.42 },
  4: { freq: 739.99, hold: 0.22, gain: 0.46 },
  6: { freq: 783.99, hold: 0.72, gain: 0.52 },
  18: { freq: 880, hold: 0.28, gain: 0.46 },
  22: { freq: 987.77, hold: 0.55, gain: 0.54 },
  28: { freq: 783.99, hold: 0.42, gain: 0.46 },
  32: { freq: 587.33, hold: 0.22, gain: 0.42 },
  36: { freq: 987.77, hold: 0.9, gain: 0.58 },
  46: { freq: 880, hold: 0.28, gain: 0.46 },
  50: { freq: 783.99, hold: 0.36, gain: 0.48 },
  54: { freq: 659.25, hold: 0.32, gain: 0.44 },
  58: { freq: 587.33, hold: 1.05, gain: 0.52 },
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

function ocarina(time: number, freq: number, gain: number, hold = 0.92): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const depth = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  const swell = Math.min(0.16, Math.max(0.03, hold * 0.18));
  osc.type = 'sine';
  osc.frequency.value = freq;
  lfo.frequency.value = hold > 0.5 ? 4.4 : 5.2;
  depth.gain.setValueAtTime(freq * 0.002, time);
  if (hold > 0.45) depth.gain.exponentialRampToValueAtTime(freq * 0.011, time + Math.min(0.4, hold * 0.45));
  lfo.connect(depth).connect(osc.frequency);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(900, time);
  filter.frequency.exponentialRampToValueAtTime(hold > 0.5 ? 1900 : 1500, time + swell);
  amp.gain.setValueAtTime(0.001, time);
  amp.gain.exponentialRampToValueAtTime(gain, time + swell);
  amp.gain.exponentialRampToValueAtTime(0.001, time + hold);
  osc.connect(filter).connect(amp).connect(master);
  osc.start(time);
  lfo.start(time);
  osc.stop(time + hold + 0.05);
  lfo.stop(time + hold + 0.05);
  if (hold > 0.6) {
    const body = ctx.createOscillator();
    const bodyAmp = ctx.createGain();
    body.type = 'sine';
    body.frequency.value = freq / 2;
    bodyAmp.gain.setValueAtTime(0.001, time);
    bodyAmp.gain.exponentialRampToValueAtTime(gain * 0.16, time + swell);
    bodyAmp.gain.exponentialRampToValueAtTime(0.001, time + hold);
    body.connect(bodyAmp).connect(master);
    body.start(time);
    body.stop(time + hold + 0.05);
  }
  burst(time, 0.06, 1400, 0.7, gain * 0.05, 'bandpass');
}

function playStep(index: number, time: number): void {
  if (muted) return;
  const breath = OCARINA[index];
  if (breath) ocarina(time, breath.freq, breath.gain, breath.hold);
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
  ocarina(time, cleared > 1 ? 880 : 783.99, 0.36, 0.34);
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
