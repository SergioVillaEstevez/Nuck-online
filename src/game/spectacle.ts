/** Los efectos grandes: cada mundo reacciona a un triple, cada dado deja su rastro y cada modo tiene el suyo. */

import { add, addProp, addRing, midX, midY, pick, rnd, wake, type Shape, type Spot } from './fx';

const INK = '#1a120e';
type Ctx = CanvasRenderingContext2D;

const ease = (t: number): number => 1 - (1 - t) ** 3;

function poly(ctx: Ctx, points: number[][], fill: string, line = INK, wide = 3): void {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x!, y!);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = wide;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = line;
  ctx.stroke();
}

function spray(shape: Shape, x: number, y: number, count: number, colors: string[], wait: number, force: number, opts: { up?: number; pull?: number; size?: [number, number]; life?: [number, number] } = {}): void {
  const [low, high] = opts.size ?? [4, 9];
  const [short, long] = opts.life ?? [480, 960];
  for (let i = 0; i < count; i++) {
    const a = rnd(0, Math.PI * 2);
    const v = rnd(0.35, 1) * force;
    add({ shape, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (opts.up ?? 0), pull: opts.pull ?? 300, drag: 1.3, wait, life: rnd(short, long), size: rnd(low, high), color: pick(colors) });
  }
}

/** Fogonazo que tiñe el tablero un instante. */
function wash(board: Spot, color: string, wait: number, life = 700, top = 0.55): void {
  addProp(wait, life, (ctx, t) => {
    ctx.globalAlpha = top * (t < 0.15 ? t / 0.15 : (1 - t) / 0.85);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(board.x, board.y, board.w, board.h, 22);
    ctx.fill();
  });
}

function boom(x: number, y: number, size: number, colors: string[], wait: number): void {
  addRing({ x, y, wait, life: 620, from: 8, to: size * 1.5, wide: 16, color: colors[0]! });
  addRing({ x, y, wait: wait + 80, life: 560, from: 6, to: size, wide: 8, color: '#fff' });
  spray('spark', x, y, 30, colors, wait, size * 6, { pull: 0, size: [3, 7], life: [260, 620] });
  spray('smoke', x, y, 12, ['#3a2230', '#5a3a40', '#241420'], wait, size * 1.6, { up: 60, pull: -40, size: [12, 28] });
}

/* ---------- los mundos ---------- */

type World = (board: Spot, column: Spot, wait: number) => void;

/** Lo que tarda en llegar el golpe gordo de un mundo desde que arranca. */
export const WORLD_HIT = 420;

const lava: World = (board, column, wait) => {
  const x = midX(column);
  const foot = column.y + column.h;
  wash(board, '#ff3b0a', wait, 1500, 0.4);
  addProp(wait, 1400, (ctx, t) => {
    const high = column.h * 1.15 * Math.min(1, t * 6) * (t > 0.7 ? (1 - t) / 0.3 : 1);
    const wave = Math.sin(t * 60) * 5;
    for (const [w, color] of [[0.9, '#ff3b0a'], [0.6, '#ff9a1f'], [0.3, '#fff0a0']] as const) {
      const half = (column.w * w) / 2;
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - half, foot);
      ctx.quadraticCurveTo(x - half * 0.7 + wave, foot - high * 0.5, x + wave, foot - high * (0.7 + w * 0.35));
      ctx.quadraticCurveTo(x + half * 0.7 - wave, foot - high * 0.5, x + half, foot);
      ctx.fill();
    }
  });
  for (let i = 0; i < 26; i++) add({ shape: 'dot', x, y: foot - column.h * 0.7, vx: rnd(-330, 330), vy: rnd(-640, -280), pull: 1150, drag: 0.3, wait: wait + rnd(60, 760), life: rnd(700, 1200), size: rnd(5, 12), color: pick(['#ff5a1f', '#ff9a1f', '#ffd23a']) });
  for (let i = 0; i < 14; i++) add({ shape: 'smoke', x: x + rnd(-20, 20), y: column.y, vx: rnd(-60, 60), vy: rnd(-120, -40), wait: wait + rnd(100, 800), life: rnd(700, 1200), size: rnd(14, 30), color: '#3a2024' });
};

const pirata: World = (board, column, wait) => {
  const left = midX(column) > board.x + board.w / 2;
  const mx = left ? board.x + 6 : board.x + board.w - 6;
  const my = board.y + board.h - 34;
  const tx = midX(column);
  const ty = midY(column);
  const way = left ? 1 : -1;
  addProp(wait, 1250, (ctx, t) => {
    const slide = t < 0.12 ? 1 - t / 0.12 : t > 0.85 ? (t - 0.85) / 0.15 : 0;
    const kick = t > 0.16 && t < 0.4 ? Math.sin(((t - 0.16) / 0.24) * Math.PI) * 16 : 0;
    ctx.save();
    ctx.translate(mx - way * (slide * 90 + kick), my);
    ctx.scale(way, 1);
    ctx.rotate(-0.28);
    poly(ctx, [[-14, -15], [44, -11], [44, 11], [-14, 15], [-22, 0]], '#3c4254', INK, 4);
    poly(ctx, [[38, -15], [50, -15], [50, 15], [38, 15]], '#ffc928', INK, 4);
    ctx.rotate(0.28);
    ctx.beginPath();
    ctx.arc(0, 19, 14, 0, 6.3);
    ctx.fillStyle = '#a5642a';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
  });
  const fire = wait + 200;
  spray('smoke', mx + way * 44, my - 12, 14, ['#e9dccb', '#b7a896'], fire, 150, { pull: -30, size: [10, 22] });
  spray('spark', mx + way * 44, my - 12, 14, ['#ffd23a', '#ff7a2a'], fire, 420, { pull: 0, size: [3, 6], life: [200, 400] });
  addProp(fire, WORLD_HIT - 200, (ctx, t) => {
    const x = mx + way * 44 + (tx - mx - way * 44) * t;
    const y = my - 12 + (ty - my + 12) * t - Math.sin(t * Math.PI) * 50;
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, 6.3);
    ctx.fillStyle = '#20222c';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffb36b';
    ctx.stroke();
    add({ shape: 'smoke', x, y, life: 340, size: 7, color: '#d9cbb8' });
  });
  boom(tx, ty, column.w, ['#ffb01f', '#ff5a1f', '#fff0a0'], wait + WORLD_HIT);
  spray('coin', tx, ty, 16, ['#ffc928'], wait + WORLD_HIT, 380, { up: 260, pull: 1100, size: [6, 9], life: [800, 1200] });
};

const hielo: World = (board, column, wait) => {
  wash(board, '#bfefff', wait, 1500, 0.35);
  const spikes = Array.from({ length: 7 }, (_, i) => ({ x: column.x + (column.w * (i + 0.5)) / 7, h: rnd(0.25, 0.6), lean: rnd(-6, 6) }));
  addProp(wait, 1350, (ctx, t) => {
    const grow = ease(Math.min(1, t * 4));
    ctx.globalAlpha = t > 0.82 ? (1 - t) / 0.18 : 1;
    const { x, y, w, h } = column;
    ctx.fillStyle = '#bfefff80';
    ctx.beginPath();
    ctx.roundRect(x, y + h * (1 - grow), w, h * grow, 14);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    for (const s of spikes) {
      const wide = w / 11;
      poly(ctx, [[s.x - wide, y + h], [s.x + s.lean, y + h - h * s.h * grow], [s.x + wide, y + h]], '#e8fbff', '#58b8e8', 2);
      poly(ctx, [[s.x - wide, y], [s.x - s.lean, y + h * s.h * 0.6 * grow], [s.x + wide, y]], '#d2f4ff', '#58b8e8', 2);
    }
  });
  for (let i = 0; i < 40; i++) add({ shape: 'flake', x: board.x + rnd(0, board.w), y: board.y - 10, vx: rnd(-50, 50), vy: rnd(90, 260), drag: 0.1, wait: wait + rnd(0, 700), life: rnd(700, 1300), size: rnd(5, 11), color: pick(['#fff', '#c9f2ff']) });
  spray('shard', midX(column), midY(column), 34, ['#e8fbff', '#9fe0ff', '#fff'], wait + 1130, 460, { up: 120, pull: 900, size: [6, 15] });
  addRing({ x: midX(column), y: midY(column), wait: wait + 1130, life: 460, from: 10, to: column.w * 1.4, wide: 9, color: '#c9f2ff' });
};

const espacio: World = (board, column, wait) => {
  const tx = midX(column);
  const ty = midY(column);
  const from = tx > board.x + board.w / 2 ? -1 : 1;
  addProp(wait, WORLD_HIT, (ctx, t) => {
    const u = t * t;
    const x = tx + from * 260 * (1 - u);
    const y = ty - 400 * (1 - u);
    const tail = ctx.createLinearGradient(x, y, x + from * 110, y - 170);
    tail.addColorStop(0, '#ffd23a');
    tail.addColorStop(0.4, '#ff5a9e');
    tail.addColorStop(1, 'transparent');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(x - 18, y - from * 12);
    ctx.lineTo(x + from * 110, y - 170);
    ctx.lineTo(x + 18, y + from * 12);
    ctx.fill();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 9);
    poly(ctx, [[-20, -8], [-6, -21], [14, -17], [22, 2], [11, 20], [-11, 18]], '#8a6a9c', INK, 4);
    ctx.fillStyle = '#5a4070';
    for (const [cx, cy, r] of [[-5, -4, 5], [8, 7, 4]] as const) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, 6.3);
      ctx.fill();
    }
    ctx.restore();
    add({ shape: 'star', x: x + rnd(-9, 9), y: y + rnd(-9, 9), vy: -40, life: 380, size: rnd(4, 9), color: pick(['#ffd23a', '#ff8ad1', '#fff']) });
  });
  wash(board, '#8f5bff', wait + WORLD_HIT, 800);
  boom(tx, ty, column.w * 1.2, ['#c79bff', '#ff8ad1', '#ffd23a'], wait + WORLD_HIT);
  spray('star', tx, ty, 26, ['#fff', '#ffd23a', '#8fe3ff', '#c79bff'], wait + WORLD_HIT, 420, { pull: 0, size: [4, 11], life: [600, 1200] });
};

const embrujado: World = (board, column, wait) => {
  wash(board, '#2a0f4a', wait, 1500, 0.6);
  for (let n = 0; n < 4; n++) {
    const x = n === 0 ? midX(column) : board.x + board.w * rnd(0.1, 0.9);
    const size = n === 0 ? 34 : rnd(17, 25);
    const sway = rnd(0, 6);
    addProp(wait + n * 130, 1250, (ctx, t) => {
      const y = board.y + board.h * (1.02 - ease(t) * 0.95);
      ctx.save();
      ctx.globalAlpha = t < 0.12 ? t / 0.12 : t > 0.7 ? (1 - t) / 0.3 : 0.95;
      ctx.translate(x + Math.sin(t * 9 + sway) * 14, y);
      ctx.beginPath();
      ctx.arc(0, 0, size, Math.PI, 0);
      ctx.lineTo(size, size * 1.2);
      for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(size - (i + 0.25) * size * 0.5, size * (i % 2 ? 1.5 : 0.85), size - (i + 1) * size * 0.5, size * 1.2);
      ctx.closePath();
      ctx.fillStyle = '#f3ecff';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = INK;
      for (const [ex, ey, w, h] of [[-0.36, 0, 0.14, 0.24], [0.36, 0, 0.14, 0.24], [0, 0.55, 0.2, 0.12 + 0.2 * Math.abs(Math.sin(t * 12))]] as const) {
        ctx.beginPath();
        ctx.ellipse(size * ex, size * ey, size * w, size * h, 0, 0, 6.3);
        ctx.fill();
      }
      ctx.restore();
    });
  }
  for (let i = 0; i < 16; i++) add({ shape: 'bat', x: midX(column), y: midY(column), vx: rnd(-330, 330), vy: rnd(-260, 40), drag: 0.4, wait: wait + rnd(150, 600), life: rnd(700, 1200), size: rnd(8, 15), color: '#1d0c30' });
  spray('dot', midX(column), midY(column), 18, ['#ff9a1f', '#7ff0a4'], wait + 200, 240, { up: 80, pull: -60, size: [3, 7] });
};

const cristal: World = (board, column, wait) => {
  const tones = [['#ff8ad1', '#c22f8a'], ['#8fe3ff', '#2a86c9'], ['#c79bff', '#6a35c9'], ['#9ff5c4', '#1f9a68']];
  const foot = board.y + board.h;
  Array.from({ length: 9 }, (_, i) => i).forEach((i) => {
    const x = board.x + (board.w * (i + 0.5)) / 9;
    const near = 1 - Math.min(1, Math.abs(x - midX(column)) / board.w);
    const high = board.h * (0.2 + near * 0.55);
    const [light, dark] = tones[i % 4]!;
    addProp(wait + Math.round((1 - near) * 260), 1250, (ctx, t) => {
      const up = t < 0.2 ? ease(t / 0.2) * 1.08 : t > 0.78 ? (1 - t) / 0.22 : 1;
      const h = high * up;
      const w = 13;
      ctx.globalAlpha = 0.92;
      poly(ctx, [[x - w, foot], [x - w, foot - h + 16], [x, foot - h], [x, foot]], light!, INK, 3);
      poly(ctx, [[x + w, foot], [x + w, foot - h + 16], [x, foot - h], [x, foot]], dark!, INK, 3);
    });
  });
  wash(board, '#ffd6f4', wait, 900, 0.4);
  spray('gem', midX(column), midY(column), 30, ['#ff8ad1', '#8fe3ff', '#c79bff', '#9ff5c4', '#fff'], wait + 250, 420, { up: 150, pull: 700, size: [6, 13], life: [700, 1200] });
};

const selva: World = (board, column, wait) => {
  for (const side of [-1, 1]) {
    addProp(wait, 1350, (ctx, t) => {
      const drop = t < 0.3 ? ease(t / 0.3) : t > 0.8 ? (1 - t) / 0.2 : 1;
      const x = midX(column) + side * column.w * 0.55;
      ctx.lineCap = 'round';
      for (const [wide, color] of [[11, INK], [6, '#4fae3a']] as const) {
        ctx.lineWidth = wide;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, board.y - 20);
        for (let i = 1; i <= 8; i++) ctx.lineTo(x + Math.sin(i * 1.3 + t * 7) * 7, board.y - 20 + ((board.h * i) / 8) * drop);
        ctx.stroke();
      }
    });
  }
  for (let i = 0; i < 70; i++) {
    const left = i % 2 === 0;
    add({ shape: 'petal', x: left ? board.x - 10 : board.x + board.w + 10, y: board.y + rnd(0, board.h), vx: (left ? 1 : -1) * rnd(180, 480), vy: rnd(-160, 60), pull: 120, drag: 0.6, wait: wait + rnd(0, 700), life: rnd(700, 1300), size: rnd(7, 14), color: pick(['#6ee56a', '#2f9a3a', '#b8f26a', '#ff8a2a']) });
  }
};

/** Los mundos de tienda: mismo esquema, cada uno con sus piezas y sus colores. */
function weather(shape: Shape, colors: string[], way: 'rain' | 'rise' | 'burst' | 'wind', size: [number, number] = [6, 12]): World {
  return (board, column, wait) => {
    wash(board, colors[0]!, wait, 700, 0.3);
    for (let i = 0; i < 54; i++) {
      const at = wait + rnd(0, 620);
      const base = { shape, wait: at, life: rnd(650, 1250), size: rnd(size[0], size[1]), color: pick(colors) };
      if (way === 'rain') add({ ...base, x: board.x + rnd(0, board.w), y: board.y - 12, vx: rnd(-40, 40), vy: rnd(120, 320), drag: 0.1 });
      else if (way === 'rise') add({ ...base, x: board.x + rnd(0, board.w), y: board.y + board.h, vx: rnd(-40, 40), vy: rnd(-330, -130), drag: 0.3 });
      else if (way === 'wind') add({ ...base, x: board.x - 14, y: board.y + rnd(0, board.h), vx: rnd(330, 640), vy: rnd(-60, 60), drag: 0.2 });
      else add({ ...base, x: midX(column), y: midY(column), vx: rnd(-340, 340), vy: rnd(-520, -120), pull: 720, drag: 0.7 });
    }
  };
}

const laser: World = (board, column, wait) => {
  const tones = ['#38f3ff', '#ff3df0', '#fff35a'];
  for (let i = 0; i < 7; i++) {
    const y = board.y + (board.h * (i + 0.5)) / 7;
    addProp(wait + i * 70, 460, (ctx, t) => {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1 - t;
      const reach = board.w * Math.min(1, t * 5);
      const x = i % 2 ? board.x + board.w - reach : board.x;
      ctx.fillStyle = tones[i % 3]!;
      ctx.fillRect(x, y - 5 * (1 - t), reach, 10 * (1 - t));
      ctx.fillStyle = '#fff';
      ctx.fillRect(x, y - 1.5, reach, 3);
    });
  }
  spray('bolt', midX(column), midY(column), 20, tones, wait + 260, 420, { pull: 0, size: [7, 13] });
};

const arrows: World = (board, column, wait) => {
  for (let i = 0; i < 9; i++) {
    const tx = board.x + board.w * ((i + 0.5) / 9) + rnd(-8, 8);
    const ty = board.y + rnd(0.25, 0.85) * board.h;
    addProp(wait + i * 55, 900, (ctx, t) => {
      const fly = Math.min(1, t / 0.28);
      ctx.save();
      ctx.globalAlpha = t > 0.75 ? (1 - t) / 0.25 : 1;
      ctx.translate(tx - 130 * (1 - fly), ty - 260 * (1 - fly));
      ctx.rotate(1.1 + (fly === 1 ? Math.sin(t * 70) * 0.09 * (1 - t) : 0));
      poly(ctx, [[-44, -2], [-6, -2], [-6, 2], [-44, 2]], '#a5642a', INK, 2);
      poly(ctx, [[-8, -7], [6, 0], [-8, 7]], '#dfe6f2', INK, 2.5);
      poly(ctx, [[-50, -7], [-38, 0], [-50, 7]], '#ff4d5e', INK, 2);
      ctx.restore();
    });
  }
  spray('spark', midX(column), midY(column), 22, ['#ffd23a', '#fff'], wait + 260, 380, { pull: 0, size: [3, 6] });
};

const WORLDS: Record<string, World> = {
  lava, pirata, hielo, espacio, embrujado, cristal, selva,
  futuro: laser, neon: laser, medieval: arrows,
  roma: weather('petal', ['#c9e07a', '#7fa63a', '#ffd23a'], 'rain'),
  belle: weather('petal', ['#ff4d6d', '#c2183c', '#ff9ab0'], 'rain'),
  diner: weather('note', ['#ff4d8d', '#38d6d6', '#fff'], 'rise', [8, 14]),
  egipto: weather('dot', ['#f2c76a', '#d99a3a', '#fff0b8'], 'wind', [2, 6]),
  edo: weather('petal', ['#ffb0cf', '#ff7fb0', '#fff'], 'wind'),
  barroco: weather('note', ['#ffd23a', '#fff0b8', '#d08a12'], 'rise', [8, 14]),
  deco: weather('gem', ['#ffd23a', '#fff0b8', '#c98a12'], 'burst'),
  confeti: weather('paper', ['#ffd23a', '#ff4d8d', '#7ecbff', '#7ff0a4', '#b99bff'], 'burst'),
  oro: weather('coin', ['#ffc928'], 'burst', [6, 10]),
  oceano: weather('bubble', ['#bfefff', '#58c4ff'], 'rise', [6, 15]),
  noche: weather('star', ['#c79bff', '#fff', '#ffd23a'], 'burst'),
  chicle: weather('bubble', ['#ff8ad1', '#ffc4e8'], 'rise', [6, 15]),
};

export type WorldNoise = 'boom' | 'ice' | 'ghost' | 'bells' | 'wind' | 'laser';
const NOISE: Record<string, WorldNoise> = { lava: 'boom', pirata: 'boom', espacio: 'boom', hielo: 'ice', embrujado: 'ghost', cristal: 'bells', selva: 'wind', egipto: 'wind', edo: 'wind', medieval: 'wind', futuro: 'laser', neon: 'laser' };

export const hasWorld = (skin: string): boolean => skin in WORLDS;
export const worldNoise = (skin: string): WorldNoise => NOISE[skin] ?? 'bells';
/** Los que dan un golpe que sacude el tablero. */
export const worldHits = (skin: string): boolean => NOISE[skin] === 'boom';

export function fxWorld(skin: string, board: Spot, column: Spot, wait: number): void {
  if (wake()) WORLDS[skin]?.(board, column, wait);
}

/* ---------- los dados ---------- */

const DICE: Record<string, [Shape, string[]]> = {
  arcilla: ['shard', ['#c8693a', '#e39a68']],
  roble: ['petal', ['#a5642a', '#d99a4a']],
  marfil: ['dot', ['#fff', '#f3e2c6']],
  bakelita: ['spark', ['#ff7a2a', '#ffd23a']],
  escarabajo: ['gem', ['#2f7fe0', '#ffd23a']],
  laca: ['petal', ['#e0263a', '#ffd23a']],
  perla: ['bubble', ['#fff', '#ffd9ee']],
  onix: ['star', ['#ffd23a', '#5a4a78']],
  plasma: ['bolt', ['#38f3ff', '#ff3df0', '#fff']],
  caramelo: ['paper', ['#ff8ad1', '#fff']],
  limon: ['dot', ['#fff35a', '#c8e83a']],
  hielo: ['flake', ['#fff', '#9fe0ff']],
  fresa: ['dot', ['#ff4d5e', '#ffb0bd']],
  tinta: ['smoke', ['#1a120e', '#ffd23a']],
  galaxia: ['star', ['#c79bff', '#fff', '#8fe3ff']],
  esmeralda: ['gem', ['#3ad68a', '#c4ffe0']],
  rubi: ['gem', ['#ff3a5a', '#ffb0bd']],
  fiesta: ['paper', ['#ffd23a', '#ff4d8d', '#7ecbff']],
  campeon: ['coin', ['#ffc928']],
};

/** Rastro del dado en el aire y salpicadura al caer. */
export function fxDie(skin: string, from: Spot, to: Spot, land: number): void {
  const look = DICE[skin];
  if (!look || !wake()) return;
  const [shape, colors] = look;
  const dx = midX(to) - midX(from);
  const dy = midY(to) - midY(from);
  for (let i = 0; i < 16; i++) {
    const u = i / 16;
    add({ shape, x: midX(from) + dx * u + rnd(-10, 10), y: midY(from) + dy * u + rnd(-10, 10), vx: rnd(-40, 40), vy: rnd(-40, 40), wait: land * Math.sqrt(u), life: rnd(320, 620), size: rnd(4, 8), color: pick(colors) });
  }
  spray(shape, midX(to), midY(to), 14, colors, land, 260, { up: 60, pull: 420, size: [4, 9], life: [380, 720] });
}

/* ---------- los modos ---------- */

/** Columna de oro: llueven monedas. */
export function fxGoldRain(column: Spot, wait: number): void {
  if (!wake()) return;
  for (let i = 0; i < 22; i++) add({ shape: 'coin', x: column.x + rnd(0, column.w), y: column.y - rnd(20, 70), vx: rnd(-20, 20), vy: rnd(120, 260), pull: 700, drag: 0.1, wait: wait + rnd(0, 420), life: rnd(480, 760), size: rnd(6, 10), color: '#ffc928' });
}

/** Relámpago: un rayo parte la columna. */
export function fxLightning(column: Spot, wait: number): void {
  if (!wake()) return;
  const x = midX(column);
  const foot = column.y + column.h * 0.8;
  const path = Array.from({ length: 9 }, (_, i) => [x + (i === 8 ? 0 : rnd(-24, 24)), (foot * i) / 8]);
  addProp(wait, 420, (ctx, t) => {
    ctx.globalAlpha = t < 0.2 || (t > 0.3 && t < 0.5) ? 1 : Math.max(0, 1 - t);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const [wide, color] of [[22, '#58c4ff66'], [10, '#ffe14a'], [4, '#fff']] as const) {
      ctx.lineWidth = wide * (1 - t * 0.5);
      ctx.strokeStyle = color;
      ctx.beginPath();
      for (const [px, py] of path) ctx.lineTo(px!, py!);
      ctx.stroke();
    }
  });
  addProp(wait, 240, (ctx, t) => {
    ctx.globalAlpha = 0.4 * (1 - t);
    ctx.fillStyle = '#e8f6ff';
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  });
  spray('bolt', x, foot, 16, ['#ffe14a', '#fff', '#8fe3ff'], wait, 380, { pull: 0, size: [6, 12], life: [300, 620] });
  addRing({ x, y: foot, wait, life: 420, from: 8, to: column.w, wide: 9, color: '#ffe14a' });
}

/** Rey de columna: la corona vuela a quien manda ahora. Sin dueño anterior, baja del cielo. */
export function fxCrown(from: Spot | null, to: Spot, wait: number): void {
  if (!wake()) return;
  const ax = from ? midX(from) : midX(to);
  const ay = from ? from.y + 10 : -40;
  const bx = midX(to);
  const by = to.y + 6;
  addProp(wait, 900, (ctx, t) => {
    const u = Math.min(1, t / 0.72);
    const go = u * u * (3 - 2 * u);
    const x = ax + (bx - ax) * go + Math.sin(go * Math.PI) * (from ? 70 : 0) * (bx > window.innerWidth / 2 ? -1 : 1);
    const y = ay + (by - ay) * go;
    ctx.save();
    ctx.globalAlpha = t > 0.86 ? (1 - t) / 0.14 : 1;
    ctx.translate(x, y);
    ctx.rotate((1 - go) * 6.28);
    const s = 1 + Math.sin(u * Math.PI) * 0.7;
    ctx.scale(s, s);
    poly(ctx, [[-20, 13], [-23, -10], [-11, -1], [0, -17], [11, -1], [23, -10], [20, 13]], '#ffd23a', INK, 4);
    ctx.fillStyle = '#ff4d8d';
    ctx.beginPath();
    ctx.arc(0, 5, 3.5, 0, 6.3);
    ctx.fill();
    ctx.restore();
    if (u < 1) add({ shape: 'star', x, y, vx: rnd(-30, 30), vy: rnd(-30, 30), life: 420, size: rnd(3, 8), color: '#fff0a0' });
  });
  spray('star', bx, by, 16, ['#ffd23a', '#fff'], wait + 650, 260, { pull: 0, size: [4, 9] });
}

/** Mano: el dado que no eliges se esfuma. */
export function fxPoof(spot: Spot): void {
  if (!wake()) return;
  spray('smoke', midX(spot), midY(spot), 14, ['#e9dff5', '#b9a6cf'], 0, 130, { pull: -60, size: [9, 20], life: [380, 700] });
  spray('star', midX(spot), midY(spot), 6, ['#fff'], 0, 170, { pull: 0, size: [4, 7] });
}

/** Efectos: sale la estrella. */
export function fxStarUp(spot: Spot): void {
  if (!wake()) return;
  spray('star', midX(spot), midY(spot), 34, ['#ffd23a', '#fff6d0', '#ff8ad1'], 0, 420, { up: 60, pull: 120, size: [5, 13], life: [600, 1100] });
  addRing({ x: midX(spot), y: midY(spot), wait: 0, life: 600, from: 10, to: 120, wide: 11, color: '#ffd23a' });
}

/** Racha: brasas que suben por todo el tablero. */
export function fxBlaze(board: Spot, level: number, wait: number): void {
  if (!wake()) return;
  const tones = level >= 4 ? ['#8fe3ff', '#5a7bff', '#fff'] : level === 3 ? ['#ff3b3b', '#ff8a2a', '#ffd23a'] : ['#ff8a2a', '#ffd23a', '#fff0a0'];
  for (let i = 0; i < 24 + level * 12; i++) add({ shape: i % 4 ? 'dot' : 'star', x: board.x + rnd(0, board.w), y: board.y + board.h, vx: rnd(-40, 40), vy: rnd(-420, -140), drag: 0.6, wait: wait + rnd(0, 380), life: rnd(560, 1050), size: rnd(4, 10), color: pick(tones) });
}

/* ---------- los emojis ---------- */

type Throw = [Shape, string[], ('up' | 'fall' | 'burst')?];
const FIRE: Throw = ['flame', ['#ff5a1f', '#ffb01f', '#ffe14a'], 'up'];
const TEARS: Throw = ['drop', ['#58c4ff', '#bfefff'], 'fall'];
const SNOW: Throw = ['flake', ['#fff', '#9fe0ff'], 'fall'];
const FUME: Throw = ['smoke', ['#fff', '#d9c8e8'], 'up'];
const GOLD: Throw = ['coin', ['#ffc928']];
const STARS: Throw = ['star', ['#ffd23a', '#fff', '#ff8ad1']];
const PAPER: Throw = ['paper', ['#ffd23a', '#ff4d8d', '#7ecbff', '#7ff0a4']];
const BOLTS: Throw = ['bolt', ['#ffe14a', '#fff', '#8fe3ff']];
const THROWS: Record<string, Throw> = {
  jaja: TEARS, lloron: TEARS, triston: TEARS, lloro: TEARS, fuego: FIRE, llamas: FIRE, chile: FIRE, bomba: FIRE,
  beso: ['heart', ['#ff3b6b', '#ff8ab5', '#fff'], 'up'], lengua: ['drop', ['#ff8ab5', '#bfefff']],
  sueno: ['note', ['#c7b6ff', '#fff'], 'up'], siesta: ['bubble', ['#bfefff', '#fff'], 'up'],
  gafas: SNOW, hielo: SNOW, escarcha: SNOW, noel: SNOW, corona: ['gem', ['#ff3b6b', '#3fc4ff', '#ffd23a']],
  tomate: ['drop', ['#e0263a', '#ff6a4a']], rabia: FUME, furia: FUME, palma: FUME, caca: ['smoke', ['#9cc24a', '#7a9c2f'], 'up'],
  calaca: ['bat', ['#1d0c30']], buu: ['bat', ['#2a1244']], diablo: FIRE, rayo: BOLTS, trueno: BOLTS, grito: BOLTS,
  ninja: ['shard', ['#dfe6f2', '#8d97b8']], grieta: ['shard', ['#f6e6c8', '#c9a272']],
  pirata: GOLD, corsario: GOLD, cofre: GOLD, ruleta: GOLD, fiesta: PAPER, canon: PAPER, bola: PAPER, fuegos: PAPER,
  arriba: ['heart', ['#7ff0a4', '#fff'], 'up'], ogro: ['petal', ['#8fd94f', '#4f9c2f']], suerte: ['petal', ['#3fd46a', '#ffd23a']],
};

/** Lo que salta alrededor del emoji cuando aparece. */
export function fxTaunt(id: string, spot: Spot): void {
  if (!wake()) return;
  const [shape, colors, way = 'burst'] = THROWS[id] ?? STARS;
  const x = midX(spot);
  const y = midY(spot);
  addRing({ x, y, wait: 90, life: 420, from: 20, to: 120, wide: 12, color: '#fff' });
  spray(shape, x, y, 18, colors, 110, 460, { up: 60, pull: way === 'up' ? -120 : 420, size: [7, 14], life: [520, 1000] });
  for (let i = 0; i < 18 && way !== 'burst'; i++) {
    const rise = way === 'up';
    add({ shape, x: x + rnd(-90, 90), y: rise ? y + rnd(20, 70) : y - rnd(60, 110), vx: rnd(-24, 24), vy: rise ? rnd(-170, -70) : rnd(80, 190), drag: 0.2, wait: rnd(260, 1500), life: rnd(620, 1050), size: rnd(6, 12), color: pick(colors) });
  }
}
