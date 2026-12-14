// Original xylophone loop for Nuck. Not based on an existing song.

const BPM = 128;
const STEP = 60 / BPM / 4;

const PHRASE = [
  783.99, 0, 0, 987.77,
  1174.66, 0, 987.77, 0,
  783.99, 0, 880, 0,
  987.77, 0, 783.99, 0,
  1174.66, 0, 987.77, 0,
  783.99, 0, 659.25, 0,
  587.33, 0, 659.25, 0,
  783.99, 0, 987.77, 0,
  1174.66, 0, 1318.51, 0,
  1174.66, 0, 987.77, 0,
  783.99, 0, 880, 0,
  987.77, 0, 1174.66, 0,
  987.77, 0, 880, 0,
  783.99, 0, 659.25, 0,
  587.33, 0, 783.99, 0,
  987.77, 0, 1174.66, 0,
];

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

function wood(time: number, gain: number): void {
  burst(time, 0.035, 980, 4, gain, 'bandpass');
}

function playStep(index: number, time: number): void {
  if (muted) return;
  const note = PHRASE[index];
  if (note) xylo(time, note, index % 4 === 0 ? 0.48 : 0.3);
  if (index % 8 === 0) wood(time, 0.16);
  else if (index % 4 === 0) wood(time, 0.07);
}

function schedule(): void {
  if (!playing || !ctx) return;
  if (ctx.state !== 'running') void ctx.resume();
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
  const horizon = ctx.currentTime + 0.25;
  while (nextTime < horizon) {
    playStep(step, nextTime);
    step = (step + 1) % PHRASE.length;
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
  xylo(time, cleared > 1 ? 1318.51 : 1174.66, 0.5);
  xylo(time + (cleared > 1 ? 0.09 : 0.07), cleared > 1 ? 1567.98 : 987.77, 0.34);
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
