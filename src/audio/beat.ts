// Original party drum loop for Nuck. Not based on an existing song.

const BPM = 126;
const STEPS = 32;
const STEP = 60 / BPM / 4;

const KICK = new Set([0, 8, 10, 16, 24, 26]);
const CLAP = new Set([4, 12, 20, 28]);
const BASS: Record<number, number> = {
  0: 73.42,
  8: 73.42,
  10: 110,
  16: 87.31,
  24: 87.31,
  26: 65.41,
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

function knock(time: number): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(240, time);
  osc.frequency.exponentialRampToValueAtTime(120, time + 0.04);
  amp.gain.setValueAtTime(0.28, time);
  amp.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
  osc.connect(amp).connect(master);
  osc.start(time);
  osc.stop(time + 0.06);
}

function kick(time: number): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(196, time);
  osc.frequency.exponentialRampToValueAtTime(62, time + 0.1);
  amp.gain.setValueAtTime(1, time);
  amp.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
  osc.connect(amp).connect(master);
  osc.start(time);
  osc.stop(time + 0.22);
  knock(time);
  burst(time, 0.025, 1800, 0.6, 0.7, 'highpass');
}

function bass(time: number, freq: number): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  filter.type = 'lowpass';
  filter.frequency.value = 240;
  amp.gain.setValueAtTime(0.4, time);
  amp.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
  osc.connect(filter).connect(amp).connect(master);
  osc.start(time);
  osc.stop(time + 0.18);
}

function playStep(index: number, time: number): void {
  if (muted) return;
  if (KICK.has(index)) kick(time);
  if (CLAP.has(index)) burst(time, 0.09, 1700, 0.7, 0.55, 'bandpass');
  if (index % 2 === 0) burst(time, 0.03, 7500, 0.4, index % 4 === 0 ? 0.08 : 0.16, 'highpass');
  const note = BASS[index];
  if (note) bass(time, note);
}

function schedule(): void {
  if (!playing || !ctx) return;
  if (ctx.state !== 'running') void ctx.resume();
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
  const horizon = ctx.currentTime + 0.25;
  while (nextTime < horizon) {
    playStep(step, nextTime);
    step = (step + 1) % STEPS;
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
  kick(ctx.currentTime + 0.01);
}

export function accent(cleared: number): void {
  if (!cleared || muted || !ctx || !master || ctx.state !== 'running') return;
  const time = ctx.currentTime;
  kick(time);
  burst(time, 0.12, cleared > 1 ? 900 : 1400, 0.6, 0.4, 'bandpass');
  if (cleared > 1) burst(time + 0.07, 0.1, 2200, 0.5, 0.22, 'bandpass');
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
