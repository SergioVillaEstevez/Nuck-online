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
let starting = false;
let epoch = 0;
let muted = localStorage.getItem('nuck-sound') === '0';

export function soundOn(): boolean {
  return !muted;
}

function ensure(): AudioContext {
  if (ctx) return ctx;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.32;
  master.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return ctx;
}

function applyGain(): void {
  if (!ctx || !master) return;
  master.gain.setTargetAtTime(muted ? 0 : 0.32, ctx.currentTime, 0.03);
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

function kick(time: number): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(148, time);
  osc.frequency.exponentialRampToValueAtTime(46, time + 0.1);
  amp.gain.setValueAtTime(0.85, time);
  amp.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
  osc.connect(amp).connect(master);
  osc.start(time);
  osc.stop(time + 0.2);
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
  amp.gain.setValueAtTime(0.22, time);
  amp.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
  osc.connect(filter).connect(amp).connect(master);
  osc.start(time);
  osc.stop(time + 0.18);
}

function playStep(index: number, time: number): void {
  if (muted) return;
  if (KICK.has(index)) kick(time);
  if (CLAP.has(index)) burst(time, 0.09, 1700, 0.7, 0.28, 'bandpass');
  if (index % 2 === 0) burst(time, 0.03, 7500, 0.4, index % 4 === 0 ? 0.05 : 0.09, 'highpass');
  const note = BASS[index];
  if (note) bass(time, note);
}

function schedule(): void {
  if (!playing || !ctx) return;
  if (ctx.state !== 'running') {
    timer = window.setTimeout(schedule, 200);
    return;
  }
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
  const horizon = ctx.currentTime + 0.25;
  while (nextTime < horizon) {
    playStep(step, nextTime);
    step = (step + 1) % STEPS;
    nextTime += STEP;
  }
  timer = window.setTimeout(schedule, 60);
}

export async function startBeat(): Promise<void> {
  if (muted || playing || starting) return;
  starting = true;
  const token = epoch;
  const audio = ensure();
  if (audio.state === 'suspended') {
    try {
      await audio.resume();
    } catch {
      starting = false;
      return;
    }
  }
  starting = false;
  if (token !== epoch || muted || playing || audio.state !== 'running') return;
  playing = true;
  nextTime = audio.currentTime + 0.06;
  step = 0;
  schedule();
}

export function stopBeat(): void {
  epoch += 1;
  playing = false;
  starting = false;
  if (timer) window.clearTimeout(timer);
  timer = 0;
}

export function syncBeat(live: boolean): void {
  if (!live || muted) {
    stopBeat();
    return;
  }
  if (playing) return;
  void startBeat();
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
