/** Efectos de la mesa. Van en un lienzo aparte, así sobreviven cuando la partida se repinta. */

export interface Spot { x: number; y: number; w: number; h: number; }

export type Shape = 'heart' | 'drop' | 'flame' | 'petal' | 'bolt' | 'gem' | 'bubble' | 'flake' | 'note' | 'bat' | 'shard' | 'dot' | 'spark' | 'star' | 'paper' | 'smoke' | 'coin' | 'hex';

interface Bit {
  shape: Shape; x: number; y: number; vx: number; vy: number;
  pull: number; drag: number; wait: number; age: number; life: number;
  size: number; turn: number; spin: number; color: string;
}
interface Ring { x: number; y: number; wait: number; age: number; life: number; from: number; to: number; wide: number; color: string; }
interface Comet { a: Spot; b: Spot; wait: number; age: number; life: number; bend: number; color: string; }
interface Word { text: string; x: number; y: number; wait: number; age: number; life: number; size: number; color: string; }
interface Pillar { spot: Spot; wait: number; age: number; life: number; color: string; }

/** Una pieza que se dibuja sola: un cañón, un meteorito, una corona. */
interface Prop { wait: number; age: number; life: number; draw: (ctx: CanvasRenderingContext2D, t: number) => void; }

const MAX_BITS = 560;
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
let canvas: HTMLCanvasElement | null = null;
let pen: CanvasRenderingContext2D | null = null;
let bits: Bit[] = [];
let rings: Ring[] = [];
let comets: Comet[] = [];
let words: Word[] = [];
let pillars: Pillar[] = [];
let props: Prop[] = [];
let frame = 0;
let last = 0;

export const rnd = (low: number, high: number): number => low + Math.random() * (high - low);
export const pick = (list: string[]): string => list[Math.floor(Math.random() * list.length)]!;
export const midX = (spot: Spot): number => spot.x + spot.w / 2;
export const midY = (spot: Spot): number => spot.y + spot.h / 2;

/** El lienzo, para acercar la cámara a la vez que la mesa. */
export function fxCanvas(): HTMLCanvasElement | null {
  return canvas;
}

export function addProp(wait: number, life: number, draw: Prop['draw']): void {
  props.push({ wait, age: 0, life, draw });
}

export function addRing(ring: Omit<Ring, 'age'>): void {
  rings.push({ ...ring, age: 0 });
}

export function wake(): boolean {
  if (calm.matches) return false;
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'fx-layer';
    canvas.setAttribute('aria-hidden', 'true');
    pen = canvas.getContext('2d');
    document.body.append(canvas);
  }
  if (!pen) return false;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const wide = Math.round(window.innerWidth * ratio);
  const high = Math.round(window.innerHeight * ratio);
  if (canvas.width !== wide || canvas.height !== high) {
    canvas.width = wide;
    canvas.height = high;
  }
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  return true;
}

export function add(bit: Partial<Bit> & Pick<Bit, 'shape' | 'x' | 'y' | 'color'>): void {
  if (bits.length >= MAX_BITS) return;
  bits.push({ vx: 0, vy: 0, pull: 0, drag: 1.4, wait: 0, age: 0, life: 700, size: 6, turn: rnd(0, 6.3), spin: rnd(-9, 9), ...bit });
}

function star(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const far = i % 2 ? r * 0.36 : r;
    ctx.lineTo(Math.cos((i * Math.PI) / 4) * far, Math.sin((i * Math.PI) / 4) * far);
  }
  ctx.closePath();
  ctx.fill();
}

function drawBit(ctx: CanvasRenderingContext2D, bit: Bit): void {
  const t = bit.age / bit.life;
  ctx.globalAlpha = bit.shape === 'smoke' ? 0.42 * (1 - t) : Math.min(1, (1 - t) * 2.4);
  ctx.fillStyle = bit.color;
  if (bit.shape === 'spark') {
    ctx.strokeStyle = bit.color;
    ctx.lineWidth = bit.size * (1 - t);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bit.x, bit.y);
    ctx.lineTo(bit.x - bit.vx * 0.045, bit.y - bit.vy * 0.045);
    ctx.stroke();
    return;
  }
  ctx.save();
  ctx.translate(bit.x, bit.y);
  const s = bit.size;
  if (bit.shape === 'smoke') {
    ctx.beginPath();
    ctx.arc(0, 0, s * (0.5 + t * 1.3), 0, 6.3);
    ctx.fill();
  } else if (bit.shape === 'dot') {
    ctx.beginPath();
    ctx.arc(0, 0, s * (1 - t * 0.6), 0, 6.3);
    ctx.fill();
  } else if (bit.shape === 'star') {
    ctx.rotate(bit.turn * 0.3);
    star(ctx, s * (1 - t * 0.5));
  } else if (bit.shape === 'coin') {
    ctx.scale(Math.max(0.15, Math.abs(Math.cos(bit.turn))), 1);
    ctx.beginPath();
    ctx.arc(0, 0, s, 0, 6.3);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#8a5208';
    ctx.stroke();
  } else if (bit.shape === 'heart') {
    ctx.rotate(Math.sin(bit.turn) * 0.3);
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s * 1.5, 0, -s * 0.9, -s * 1.1, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 0.9, -s * 1.1, s * 1.5, 0, 0, s);
    ctx.fill();
  } else if (bit.shape === 'drop' || bit.shape === 'flame') {
    const wide = s * (bit.shape === 'flame' ? 0.8 * (1 - t * 0.7) : 0.7);
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.3);
    ctx.quadraticCurveTo(wide * 1.7, s * 0.6, 0, s * 0.8);
    ctx.quadraticCurveTo(-wide * 1.7, s * 0.6, 0, -s * 1.3);
    ctx.fill();
  } else if (bit.shape === 'petal') {
    ctx.rotate(bit.turn * 0.5);
    ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(bit.turn * 0.8)));
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.quadraticCurveTo(0, -s * 0.8, s, 0);
    ctx.quadraticCurveTo(0, s * 0.8, -s, 0);
    ctx.fill();
  } else if (bit.shape === 'bolt') {
    ctx.rotate(bit.turn * 0.2);
    ctx.beginPath();
    for (const [x, y] of [[0.2, -1], [-0.6, 0.15], [-0.05, 0.15], [-0.2, 1], [0.6, -0.2], [0.05, -0.2]] as const) ctx.lineTo(x * s, y * s);
    ctx.closePath();
    ctx.fill();
  } else if (bit.shape === 'gem') {
    ctx.rotate(bit.turn * 0.3);
    ctx.beginPath();
    for (const [x, y] of [[0, 1], [-0.8, -0.2], [-0.45, -0.8], [0.45, -0.8], [0.8, -0.2]] as const) ctx.lineTo(x * s, y * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff99';
    ctx.fillRect(-s * 0.3, -s * 0.6, s * 0.35, s * 0.3);
  } else if (bit.shape === 'bubble') {
    ctx.beginPath();
    ctx.arc(0, 0, s, 0, 6.3);
    ctx.lineWidth = 2;
    ctx.strokeStyle = bit.color;
    ctx.stroke();
    ctx.globalAlpha *= 0.3;
    ctx.fill();
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-s * 0.35, -s * 0.35, s * 0.2, 0, 6.3);
    ctx.fill();
  } else if (bit.shape === 'flake') {
    ctx.rotate(bit.turn * 0.3);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = bit.color;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const x = Math.cos((i * Math.PI) / 3) * s;
      const y = Math.sin((i * Math.PI) / 3) * s;
      ctx.moveTo(-x, -y);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (bit.shape === 'note') {
    ctx.rotate(Math.sin(bit.turn) * 0.4);
    ctx.beginPath();
    ctx.ellipse(-s * 0.3, s * 0.6, s * 0.45, s * 0.33, -0.4, 0, 6.3);
    ctx.fill();
    ctx.fillRect(0, -s, s * 0.18, s * 1.6);
    ctx.fillRect(0, -s, s * 0.7, s * 0.3);
  } else if (bit.shape === 'bat') {
    const flap = Math.sin(bit.age * 0.03) * s * 0.6;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.4);
    ctx.quadraticCurveTo(-s * 0.6, 0, -s * 1.4, -flap);
    ctx.lineTo(-s * 0.3, -s * 0.25);
    ctx.lineTo(0, -s * 0.05);
    ctx.lineTo(s * 0.3, -s * 0.25);
    ctx.lineTo(s * 1.4, -flap);
    ctx.quadraticCurveTo(s * 0.6, 0, 0, s * 0.4);
    ctx.fill();
  } else if (bit.shape === 'hex') {
    ctx.rotate(bit.turn * 0.4);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) ctx.lineTo(Math.cos((i * Math.PI) / 3) * s, Math.sin((i * Math.PI) / 3) * s);
    ctx.closePath();
    ctx.globalAlpha *= 0.55;
    ctx.fill();
    ctx.globalAlpha = Math.min(1, (1 - t) * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
  } else if (bit.shape === 'paper') {
    ctx.rotate(bit.turn * 0.5);
    ctx.scale(1, Math.cos(bit.turn));
    ctx.fillRect(-s / 2, -s * 0.8, s, s * 1.6);
  } else {
    ctx.rotate(bit.turn);
    ctx.beginPath();
    ctx.moveTo(-s * 0.6, -s * 0.5);
    ctx.lineTo(s * 0.55, -s * 0.6);
    ctx.lineTo(s * 0.35, s * 0.6);
    ctx.lineTo(-s * 0.4, s * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#1a120e88';
    ctx.stroke();
  }
  ctx.restore();
}

/** Avanza el reloj de cada pieza y devuelve solo las vivas. */
function advance<T extends { wait: number; age: number; life: number }>(list: T[], ms: number, draw: (item: T) => void): T[] {
  return list.filter((item) => {
    if (item.wait > 0) {
      item.wait -= ms;
      return true;
    }
    item.age += ms;
    if (item.age >= item.life) return false;
    draw(item);
    return true;
  });
}

function tick(now: number): void {
  const ctx = pen;
  if (!ctx || !canvas) return;
  const ms = Math.min(48, now - last);
  last = now;
  const dt = ms / 1000;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  ctx.globalCompositeOperation = 'lighter';
  pillars = advance(pillars, ms, (item) => {
    const t = item.age / item.life;
    const { x, y, w, h } = item.spot;
    const grow = Math.min(1, t * 5);
    const light = ctx.createLinearGradient(0, y + h, 0, y - 40);
    light.addColorStop(0, item.color);
    light.addColorStop(1, 'transparent');
    ctx.globalAlpha = 0.75 * (1 - t);
    ctx.fillStyle = light;
    const wide = w * (1 - t * 0.5);
    ctx.fillRect(x + (w - wide) / 2, y + h - (h + 40) * grow, wide, (h + 40) * grow);
  });
  ctx.globalCompositeOperation = 'source-over';

  rings = advance(rings, ms, (ring) => {
    const t = ring.age / ring.life;
    const out = 1 - (1 - t) ** 3;
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.wide * (1 - t) + 0.5;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.from + (ring.to - ring.from) * out, 0, 6.3);
    ctx.stroke();
  });

  comets = advance(comets, ms, (comet) => {
    const t = (comet.age / comet.life) ** 1.4;
    const x = midX(comet.a) + (midX(comet.b) - midX(comet.a)) * t + Math.sin(t * Math.PI) * comet.bend;
    const y = midY(comet.a) + (midY(comet.b) - midY(comet.a)) * t;
    for (let i = 0; i < 3; i++) {
      add({ shape: i ? 'dot' : 'star', x: x + rnd(-5, 5), y: y + rnd(-5, 5), vx: rnd(-40, 40), vy: rnd(-40, 40), life: rnd(160, 320), size: rnd(3, 7), color: i === 1 ? '#fff6d0' : comet.color });
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = comet.color;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, 6.3);
    ctx.fill();
  });

  props = advance(props, ms, (item) => {
    ctx.save();
    ctx.globalAlpha = 1;
    item.draw(ctx, item.age / item.life);
    ctx.restore();
  });

  bits = advance(bits, ms, (bit) => {
    const slow = Math.exp(-bit.drag * dt);
    bit.vx *= slow;
    bit.vy = bit.vy * slow + bit.pull * dt;
    bit.x += bit.vx * dt;
    bit.y += bit.vy * dt;
    bit.turn += bit.spin * dt;
    drawBit(ctx, bit);
  });

  words = advance(words, ms, (word) => {
    const t = word.age / word.life;
    const pop = t < 0.16 ? 0.4 + (t / 0.16) * 0.85 : t < 0.26 ? 1.25 - ((t - 0.16) / 0.1) * 0.25 : 1;
    ctx.save();
    ctx.globalAlpha = t > 0.7 ? (1 - t) / 0.3 : 1;
    ctx.translate(word.x, word.y - 30 * t);
    ctx.scale(pop, pop);
    ctx.font = `400 ${word.size}px Bungee, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(5, word.size * 0.26);
    ctx.strokeStyle = '#1a120e';
    ctx.strokeText(word.text, 0, 0);
    ctx.fillStyle = word.color;
    ctx.fillText(word.text, 0, 0);
    ctx.restore();
  });

  ctx.globalAlpha = 1;
  if (bits.length + rings.length + comets.length + words.length + pillars.length + props.length) frame = requestAnimationFrame(tick);
  else {
    frame = 0;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

/** Al salir de la mesa no puede quedar nada volando. */
export function clearFx(): void {
  bits = [];
  rings = [];
  comets = [];
  words = [];
  pillars = [];
  props = [];
}

/** El dado golpea la mesa: aro y polvo. */
export function fxThump(spot: Spot, color: string, wait = 0): void {
  if (!wake()) return;
  const x = midX(spot);
  const y = midY(spot);
  rings.push({ x, y, wait, age: 0, life: 380, from: spot.w * 0.35, to: spot.w * 1.05, wide: 6, color });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    add({ shape: i % 3 ? 'smoke' : 'spark', x: x + Math.cos(a) * spot.w * 0.4, y: y + Math.sin(a) * spot.h * 0.4, vx: Math.cos(a) * rnd(60, 170), vy: Math.sin(a) * rnd(50, 130), wait, drag: 4, life: rnd(260, 460), size: i % 3 ? rnd(5, 9) : 3.5, color: i % 3 ? '#fff1d6' : color });
  }
}

export function fxWord(spot: Spot, text: string, color: string, size: number, wait = 0): void {
  if (!wake()) return;
  const half = text.length * size * 0.36 + 8;
  const x = Math.min(window.innerWidth - half, Math.max(half, midX(spot)));
  words.push({ text, x, y: midY(spot), wait, age: 0, life: 1050, size, color });
}

/** Un rayo sale de tu dado y busca el del rival. */
export function fxComet(from: Spot, to: Spot, color: string, wait: number, life: number): void {
  if (!wake()) return;
  comets.push({ a: from, b: to, wait, age: 0, life, bend: rnd(-46, 46), color });
}

/** El dado revienta en trozos de su mismo color. */
export function fxShatter(spot: Spot, tones: string[], color: string, wait = 0): void {
  if (!wake()) return;
  const x = midX(spot);
  const y = midY(spot);
  rings.push({ x, y, wait, age: 0, life: 460, from: 6, to: spot.w * 1.5, wide: 11, color });
  rings.push({ x, y, wait: wait + 70, age: 0, life: 420, from: 4, to: spot.w * 1.05, wide: 5, color: '#fffdf8' });
  for (let i = 0; i < 26; i++) {
    const a = rnd(0, Math.PI * 2);
    const v = rnd(110, 430);
    add({ shape: 'shard', x: x + Math.cos(a) * spot.w * 0.2, y: y + Math.sin(a) * spot.h * 0.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130, pull: 900, drag: 0.7, wait, life: rnd(560, 980), size: rnd(spot.w * 0.09, spot.w * 0.25), color: pick(tones) });
  }
  for (let i = 0; i < 18; i++) {
    const a = rnd(0, Math.PI * 2);
    const v = rnd(260, 640);
    add({ shape: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 3.4, wait, life: rnd(260, 520), size: rnd(3, 6), color: i % 2 ? color : '#fff6d0' });
  }
  for (let i = 0; i < 7; i++) {
    add({ shape: 'smoke', x: x + rnd(-14, 14), y: y + rnd(-14, 14), vx: rnd(-40, 40), vy: rnd(-70, -10), wait, life: rnd(520, 860), size: rnd(12, 22), color: '#3a2450' });
  }
}

/** Dos o tres iguales: la columna se enciende. */
export function fxCombo(column: Spot, count: number, wait = 0): void {
  if (!wake()) return;
  const big = count >= 3;
  pillars.push({ spot: column, wait, age: 0, life: big ? 1000 : 620, color: big ? '#ff8a2a' : '#ffd23a' });
  for (let i = 0; i < (big ? 54 : 22); i++) {
    add({ shape: i % 3 ? 'star' : 'dot', x: column.x + rnd(0, column.w), y: column.y + rnd(column.h * 0.3, column.h), vx: rnd(-50, 50), vy: rnd(-330, -90), drag: 1, wait: wait + rnd(0, big ? 420 : 180), life: rnd(460, 950), size: rnd(4, big ? 11 : 8), color: pick(big ? ['#ffd23a', '#ff7a2a', '#fff6d0', '#ff4d4d'] : ['#ffd23a', '#fff6d0']) });
  }
  if (big) {
    for (let i = 0; i < 12; i++) {
      add({ shape: 'coin', x: midX(column), y: midY(column), vx: rnd(-240, 240), vy: rnd(-520, -260), pull: 1200, drag: 0.4, wait, life: rnd(800, 1150), size: rnd(6, 9), color: '#ffc928' });
    }
  }
}

/** Humo morado de la calavera. */
export function fxCurse(spot: Spot): void {
  if (!wake()) return;
  for (let i = 0; i < 26; i++) {
    const a = rnd(0, Math.PI * 2);
    add({ shape: i % 4 ? 'smoke' : 'star', x: midX(spot) + Math.cos(a) * spot.w * 0.4, y: midY(spot) + Math.sin(a) * spot.h * 0.4, vx: Math.cos(a) * 50, vy: rnd(-130, -30), wait: rnd(0, 420), life: rnd(620, 1150), size: i % 4 ? rnd(9, 20) : rnd(5, 9), color: pick(['#8a4dff', '#5a1fb0', '#c79bff']) });
  }
}

/** Fuegos artificiales y papelillos. */
export function fxParty(): void {
  if (!wake()) return;
  const wide = window.innerWidth;
  const high = window.innerHeight;
  const tones = ['#ffd23a', '#ff4d8d', '#7ecbff', '#7ff0a4', '#b99bff', '#fffdf8'];
  for (let shot = 0; shot < 5; shot++) {
    const x = wide / 2 + rnd(-1, 1) * Math.min(200, wide * 0.4);
    const y = high * rnd(0.12, 0.42);
    const tone = tones[shot]!;
    const wait = 150 + shot * 330;
    rings.push({ x, y, wait, age: 0, life: 500, from: 4, to: 90, wide: 6, color: tone });
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      const v = rnd(150, 360);
      add({ shape: i % 2 ? 'spark' : 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, pull: 190, drag: 1.9, wait, life: rnd(680, 1150), size: i % 2 ? 4 : 6, color: i % 5 ? tone : '#fffdf8' });
    }
  }
  for (let i = 0; i < 150; i++) {
    const left = i % 2 === 0;
    const edge = Math.max(0, wide / 2 - 260);
    add({ shape: 'paper', x: left ? edge : wide - edge, y: high * 0.78, vx: (left ? 1 : -1) * rnd(60, 480), vy: rnd(-980, -430), pull: 520, drag: 1.1, wait: rnd(0, 700), life: rnd(2100, 3400), size: rnd(6, 11), color: pick(tones) });
  }
}

/** Niebla que sale disparada: al taparse el tablero y al descubrirse. */
export function fxFog(spot: Spot, wait = 0): void {
  if (!wake()) return;
  for (let i = 0; i < 46; i++) {
    const a = rnd(0, Math.PI * 2);
    const v = rnd(60, 260);
    add({ shape: i % 5 ? 'smoke' : 'star', x: midX(spot) + Math.cos(a) * spot.w * rnd(0, 0.4), y: midY(spot) + Math.sin(a) * spot.h * rnd(0, 0.4), vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, drag: 2.2, wait: wait + rnd(0, 120), life: rnd(560, 1100), size: i % 5 ? rnd(14, 34) : rnd(5, 10), color: pick(['#8a4dff', '#5a1fb0', '#3b1670', '#c79bff', '#ff8ad1']) });
  }
}

/** El ojo chupa la luz de alrededor y, al cerrarse, revienta en niebla. */
export function fxEye(spot: Spot, shut: number): void {
  if (!wake()) return;
  const x = midX(spot);
  const y = midY(spot);
  for (let i = 0; i < 64; i++) {
    const a = rnd(0, Math.PI * 2);
    const far = rnd(0.5, 0.85) * spot.w;
    const life = rnd(420, 700);
    const v = (far / life) * 1000;
    add({ shape: i % 3 ? 'spark' : 'star', x: x + Math.cos(a) * far, y: y + Math.sin(a) * far * 0.7, vx: -Math.cos(a) * v, vy: -Math.sin(a) * v * 0.7, drag: 0, wait: rnd(0, shut - 520), life, size: i % 3 ? rnd(2.5, 4.5) : rnd(4, 8), color: pick(['#c79bff', '#ffe98a', '#ff8ad1', '#8a4dff']) });
  }
  rings.push({ x, y, wait: 120, age: 0, life: 620, from: 30, to: spot.w * 0.6, wide: 7, color: '#c79bff' });
  rings.push({ x, y, wait: shut, age: 0, life: 560, from: 10, to: spot.w * 0.75, wide: 14, color: '#ffe98a' });
  fxFog(spot, shut);
}

/** El escudo se clava: onda, chispas y hexágonos que suben por la columna. */
export function fxShield(column: Spot, wait: number): void {
  if (!wake()) return;
  const x = midX(column);
  const y = midY(column);
  pillars.push({ spot: column, wait, age: 0, life: 900, color: '#3aa8ff' });
  rings.push({ x, y, wait, age: 0, life: 520, from: 12, to: column.w * 1.5, wide: 13, color: '#8fe3ff' });
  rings.push({ x, y, wait: wait + 90, age: 0, life: 520, from: 8, to: column.w * 1.05, wide: 6, color: '#fff' });
  for (let i = 0; i < 34; i++) {
    const a = rnd(0, Math.PI * 2);
    const v = rnd(200, 520);
    add({ shape: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 3, wait, life: rnd(280, 560), size: rnd(3, 5.5), color: i % 3 ? '#8fe3ff' : '#ffe98a' });
  }
  for (let i = 0; i < 24; i++) {
    add({ shape: 'hex', x: column.x + rnd(0, column.w), y: column.y + column.h * rnd(0.5, 1), vx: rnd(-20, 20), vy: rnd(-260, -90), drag: 0.8, wait: wait + rnd(0, 420), life: rnd(500, 900), size: rnd(4, 11), color: pick(['#58c4ff', '#1f7fd6', '#c9f2ff']) });
  }
}

/** El golpe rebota en el escudo. `away` es 1 si vuelve hacia abajo y -1 si vuelve hacia arriba. */
export function fxBlock(wall: Spot, away: 1 | -1, wait: number): void {
  if (!wake()) return;
  const x = midX(wall);
  const y = midY(wall);
  for (let i = 0; i < 3; i++) rings.push({ x, y, wait: wait + i * 90, age: 0, life: 520, from: 8, to: wall.w * (0.9 + i * 0.35), wide: 10 - i * 2, color: i % 2 ? '#fff' : '#58c4ff' });
  for (let i = 0; i < 40; i++) {
    const a = rnd(-1.25, 1.25);
    const v = rnd(220, 620);
    add({ shape: i % 3 ? 'spark' : 'hex', x: x + rnd(-10, 10), y, vx: Math.sin(a) * v, vy: Math.cos(a) * v * away, pull: 420, drag: 1.6, wait, life: rnd(360, 780), size: i % 3 ? rnd(3, 6) : rnd(5, 11), color: pick(['#8fe3ff', '#fff6d0', '#58c4ff', '#ffd23a']) });
  }
}

/** La moneda toca: monedas y oro si es bueno para ti, chispas rojas si no. */
export function fxCoinLand(spot: Spot, good: boolean, wait: number): void {
  if (!wake()) return;
  const x = midX(spot);
  const y = midY(spot);
  const tone = good ? '#ffd23a' : '#ff4d5e';
  rings.push({ x, y, wait, age: 0, life: 560, from: 20, to: Math.max(110, spot.w * 1.3), wide: 13, color: tone });
  for (let i = 0; i < 30; i++) {
    const a = rnd(0, Math.PI * 2);
    const v = rnd(180, 520);
    add({ shape: good && i % 3 === 0 ? 'coin' : i % 2 ? 'spark' : 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (good ? 160 : 0), pull: good ? 800 : 200, drag: 1.2, wait, life: rnd(480, 950), size: rnd(4, 8), color: good && i % 3 === 0 ? '#ffc928' : i % 4 ? tone : '#fff6d0' });
  }
}
