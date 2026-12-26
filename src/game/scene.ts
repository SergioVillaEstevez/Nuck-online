/** Arte de la portada: el rótulo hecho de dados, la mesa y los iconos. Todo en SVG, sin imágenes sueltas. */

import { dollSvg } from './avatars';

const INK = '#1a120e';

type Spot = [number, number];

const FACES: Record<number, Spot[]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

function rect(x: number, y: number, w: number, h: number, fill: string): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
}

/** El rival de la IA, con la misma rejilla de 16×20 que los muñecos. */
export function robotSvg(): string {
  const body = [
    rect(4, 19, 8, 1, '#00000044'),
    rect(7, 0, 2, 1, '#ff4d8d'), rect(7, 1, 1, 2, '#8fa0b8'), rect(8, 1, 1, 2, '#64748c'),
    rect(3, 3, 10, 7, '#c9d6e6'), rect(3, 9, 10, 1, '#8fa0b8'), rect(2, 5, 1, 3, '#64748c'), rect(13, 5, 1, 3, '#64748c'),
    rect(4, 4, 8, 4, '#24183a'), rect(5, 5, 2, 2, '#5df2ff'), rect(9, 5, 2, 2, '#5df2ff'),
    rect(6, 8, 4, 1, '#64748c'),
    rect(4, 10, 8, 6, '#e0486e'), rect(4, 15, 8, 1, '#a82a4c'), rect(3, 11, 1, 3, '#e0486e'), rect(12, 11, 1, 3, '#e0486e'),
    rect(2, 14, 2, 1, '#c9d6e6'), rect(12, 14, 2, 1, '#c9d6e6'),
    rect(6, 11, 4, 3, '#24183a'), rect(7, 12, 2, 1, '#ffd23a'),
    rect(5, 16, 2, 3, '#64748c'), rect(9, 16, 2, 3, '#64748c'), rect(4, 18, 3, 1, INK), rect(9, 18, 3, 1, INK),
  ].join('');
  return `<svg class="doll" viewBox="0 0 16 20" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;
}

function seat(svg: string, x: number, y: number, w: number): string {
  return svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.25}" `);
}

/** Dado con canto: la cara va arriba y el grosor asoma por debajo. */
function die(cx: number, cy: number, size: number, turn: number, face: number, tone: 'bone' | 'gold'): string {
  const r = size / 2;
  const deep = size * 0.13;
  const dots = FACES[face]!
    .map(([x, y]) => `<circle cx="${x * size * 0.25}" cy="${y * size * 0.25}" r="${size * 0.085}" fill="#3a1f14"/>`)
    .join('');
  return `<g transform="translate(${cx} ${cy}) rotate(${turn})">
    <rect x="${-r}" y="${-r + deep}" width="${size}" height="${size}" rx="${size * 0.22}" fill="${tone === 'gold' ? '#a8650c' : '#a98660'}" stroke="${INK}" stroke-width="3"/>
    <rect x="${-r}" y="${-r}" width="${size}" height="${size}" rx="${size * 0.22}" fill="url(#hm-${tone})" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="${-r * 0.42}" cy="${-r * 0.7}" rx="${r * 0.32}" ry="${r * 0.11}" fill="#fff" opacity=".8" transform="rotate(-8)"/>
    ${dots}
  </g>`;
}

function letter(char: string, x: number, y: number, turn: number, index: number): string {
  return `<g transform="translate(${x} ${y}) rotate(${turn})"><g class="hm-letter" style="--i:${index}">
    <rect x="-39" y="-29" width="78" height="78" rx="17" fill="#8d6a46" stroke="${INK}" stroke-width="4"/>
    <rect x="-39" y="-39" width="78" height="78" rx="17" fill="url(#hm-bone)" stroke="${INK}" stroke-width="4"/>
    <rect x="-33" y="-34" width="66" height="8" rx="4" fill="#fff" opacity=".75"/>
    <text x="0" y="23" text-anchor="middle" font-family="Bungee, sans-serif" font-size="62" fill="#e0355f" stroke="${INK}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${char}</text>
  </g></g>`;
}

function chip(x: number, y: number, fill: string, high: number): string {
  return Array.from({ length: high }, (_, index) => {
    const top = y - index * 6;
    return `<g stroke="${INK}" stroke-width="2"><path d="M${x - 15} ${top}v5a15 6 0 0 0 30 0v-5" fill="${fill}"/><ellipse cx="${x}" cy="${top}" rx="15" ry="6" fill="${fill}"/></g><ellipse cx="${x}" cy="${top}" rx="8" ry="3" fill="#fff6e8"/>`;
  }).join('');
}

const DEFS = `<defs>
      <linearGradient id="hm-bone" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fffefb"/><stop offset=".55" stop-color="#fbeed8"/><stop offset="1" stop-color="#e8cfa8"/></linearGradient>
      <linearGradient id="hm-gold" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff3bd"/><stop offset=".5" stop-color="#ffd23a"/><stop offset="1" stop-color="#eda21a"/></linearGradient>
      <linearGradient id="hm-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5673a"/><stop offset="1" stop-color="#5a2f1a"/></linearGradient>
      <radialGradient id="hm-felt" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#3cb17a"/><stop offset="1" stop-color="#12573a"/></radialGradient>
      <radialGradient id="hm-glow"><stop offset="0" stop-color="#ffcf5a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>
    </defs>`;

/** Mesa redonda centrada en (200, 232). */
const TABLE = `<path d="M12 232v18c0 28 84 46 188 46s188-18 188-46v-18z" fill="#3b1d10" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="200" cy="232" rx="188" ry="46" fill="url(#hm-wood)" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="200" cy="230" rx="170" ry="37" fill="url(#hm-felt)" stroke="#ffd23a" stroke-width="3"/>
    <ellipse cx="200" cy="230" rx="152" ry="30" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-dasharray="7 6"/>`;

/** La mesa vista de frente: tú a la izquierda, la IA a la derecha y una pareja de cuatros en medio. */
export function sceneSvg(avatar: string): string {
  return `<svg class="hm-scene" viewBox="0 0 400 300" aria-hidden="true">
    ${DEFS}
    <ellipse cx="200" cy="165" rx="200" ry="135" fill="url(#hm-glow)"/>
    <g class="hm-spark" fill="#ffd23a">
      <path d="M22 118l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/>
      <path d="M377 128l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ff7fae"/>
      <path d="M140 124l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#7ecbff"/>
      <path d="M264 120l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/>
    </g>
    <g class="hm-you">${seat(dollSvg(avatar), 40, 116, 92)}</g>
    <g class="hm-foe">${seat(robotSvg(), 268, 116, 92)}</g>
    ${TABLE}
    ${chip(76, 238, '#7b5cff', 3)}
    ${chip(108, 248, '#ffd23a', 2)}
    ${chip(326, 238, '#ff4d8d', 3)}
    <ellipse cx="200" cy="240" rx="66" ry="12" fill="#07301f" opacity=".55"/>
    <g class="hm-dice">
      ${die(168, 206, 56, -9, 4, 'gold')}
      ${die(233, 210, 56, 8, 4, 'gold')}
    </g>
    ${die(286, 246, 25, 16, 1, 'bone')}
    <g class="hm-double" transform="translate(201 158)">
      <path d="M0-27 7-17 19-21 18-8 30-2 19 6 21 19 8 17 0 28-8 17-21 19-19 6-30-2-18-8-19-21-7-17z" fill="#ff4d8d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <text y="8" text-anchor="middle" font-family="Bungee, sans-serif" font-size="21" fill="#fff" stroke="${INK}" stroke-width="4" paint-order="stroke" stroke-linejoin="round">×2</text>
    </g>
    ${letter('N', 66, 56, -7, 0)}${letter('U', 155, 48, 4, 1)}${letter('C', 245, 50, -4, 2)}${letter('K', 334, 56, 8, 3)}
  </svg>`;
}

/** Presentación del estudio: las letras caen como dados sobre la mesa. */
export function introSvg(): string {
  const word = [...'NEIVER'];
  return `<svg class="intro-scene" viewBox="0 0 400 330" role="img" aria-label="Neiver Games">
    ${DEFS}
    <g class="intro-rays" fill="#ffcf5a">${Array.from({ length: 12 }, (_, i) => `<path d="M200 150 105-900h190z" transform="rotate(${i * 30} 200 150)"/>`).join('')}</g>
    <ellipse cx="200" cy="165" rx="200" ry="135" fill="url(#hm-glow)"/>
    <g class="intro-table">${TABLE}${chip(70, 238, '#7b5cff', 3)}${chip(332, 238, '#ff4d8d', 3)}</g>
    <g class="intro-roll left">${die(166, 222, 54, -9, 6, 'gold')}</g>
    <g class="intro-roll right">${die(234, 226, 54, 8, 6, 'gold')}</g>
    ${word.map((char, i) => `<g class="intro-letter" style="--i:${i}"><g transform="translate(${38 + i * 64.8} ${i % 2 ? 84 : 92}) rotate(${[-6, 4, -3, 5, -4, 6][i]}) scale(.72)">
      <rect x="-39" y="-31" width="78" height="78" rx="17" fill="#c69a68" stroke="${INK}" stroke-width="4"/>
      <rect x="-39" y="-39" width="78" height="78" rx="17" fill="url(#hm-bone)" stroke="${INK}" stroke-width="4"/>
      <text y="23" text-anchor="middle" font-family="Bungee, sans-serif" font-size="60" fill="#e0355f" stroke="${INK}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${char}</text>
    </g></g>`).join('')}
    <g class="intro-games">
      <path d="M92 132h216l-14 20 14 20H92l14-20z" fill="#7b3fe4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <text x="205" y="163" text-anchor="middle" font-family="Bungee, sans-serif" font-size="29" letter-spacing="10" fill="#ffd23a" stroke="${INK}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">GAMES</text>
    </g>
    <g class="intro-stars" fill="#ffd23a"><path d="M24 24l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/><path d="M370 14l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#ff7fae"/><path d="M52 160l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#7ecbff"/><path d="M350 150l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>
  </svg>`;
}

function bulbs(): string {
  const tones = ['#ffd23a', '#ff7fae', '#7ecbff', '#6fe08f'];
  return `<path d="M0 10q50 34 100 0q50 34 100 0q50 34 100 0q50 34 100 0" fill="none" stroke="#6b4a86" stroke-width="3"/>${[25, 50, 75, 125, 150, 175, 225, 250, 275, 325, 350, 375]
    .map((x, index) => {
      const at = (x % 100) / 100;
      const sag = 10 + 68 * at * (1 - at);
      return `<circle cx="${x}" cy="${sag + 7}" r="6" fill="${tones[index % 4]}" stroke="${INK}" stroke-width="2"/>`;
    }).join('')}`;
}

function curtain(): string {
  return `<path d="M0 0h104c4 62-22 128-66 172 6 26 6 52 0 72H0z" fill="#a3213f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M26 0c2 60-6 110-20 150M52 0c2 60-14 116-36 160M78 0c4 58-16 112-46 162M16 186v56M28 182v62" fill="none" stroke="#6e1230" stroke-width="5" stroke-linecap="round"/>
    <path d="M0 164c16 4 30 6 44 4l-4 14c-14 2-27 0-40-4z" fill="#ffd23a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
}

/** Perfil: tu muñeco en el podio, con el telón abierto y el escudo de tu rango al frente. */
export function profileSvg(avatar: string, crest: string): string {
  const badge = crest.replace('<svg ', '<svg x="174" y="203" width="52" height="52" ');
  return `<svg class="hm-scene pg-scene" viewBox="0 0 400 264" aria-hidden="true">
    ${DEFS}
    <defs>
      <linearGradient id="hm-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1bd" stop-opacity=".6"/><stop offset="1" stop-color="#fff1bd" stop-opacity=".06"/></linearGradient>
      <linearGradient id="hm-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1248"/><stop offset="1" stop-color="#5a2f8c"/></linearGradient>
      <clipPath id="hm-cut"><rect width="400" height="264" rx="22"/></clipPath>
    </defs>
    <g clip-path="url(#hm-cut)">
      <rect width="400" height="264" fill="url(#hm-back)"/>
      <path d="M0 218h400v46H0z" fill="#7a4526"/>
      <path d="M0 218h400M0 238h400M70 218l-24 46M140 218l-12 46M260 218l12 46M330 218l24 46" stroke="#4d2814" stroke-width="3"/>
      <path d="M168 0h64l74 208H94z" fill="url(#hm-beam)"/>
      <g class="hm-spark" fill="#ffd23a">
        <path d="M122 74l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/>
        <path d="M284 60l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ff7fae"/>
        <path d="M268 128l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#7ecbff"/>
        <path d="M136 138l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/>
      </g>
      ${curtain()}
      <g transform="translate(400 0) scale(-1 1)">${curtain()}</g>
      <path d="M0 0h400v26q-25 22-50 0-25 22-50 0-25 22-50 0-25 22-50 0-25 22-50 0-25 22-50 0-25 22-50 0-25 22-50 0z" fill="#c22c4f" stroke="${INK}" stroke-width="4"/>
      <path d="M0 5h400" stroke="#ffd23a" stroke-width="7"/>
    </g>
    <path d="M112 188v38c0 14 40 26 88 26s88-12 88-26v-38z" fill="url(#hm-wood)" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="200" cy="188" rx="88" ry="22" fill="url(#hm-felt)" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="200" cy="188" rx="78" ry="17" fill="none" stroke="#ffd23a" stroke-width="3"/>
    <ellipse cx="200" cy="190" rx="38" ry="7" fill="#07301f" opacity=".6"/>
    <g class="hm-you">${seat(dollSvg(avatar), 146, 57, 108)}</g>
    ${badge}
    ${die(72, 226, 40, -12, 5, 'gold')}
  </svg>`;
}

/** Amigos: tú en el centro y hasta cuatro amigos sentados. Las sillas libres esperan con un +. */
export function friendsSvg(avatar: string, friends: string[]): string {
  const spots = [122, 278, 50, 350];
  const seats = spots.map((x, index) => {
    const friend = friends[index];
    const low = index > 1 ? 14 : 0;
    if (friend) return `<g class="${index % 2 ? 'hm-foe' : 'hm-you'}">${seat(dollSvg(friend), x - 36, 58 + low, 72)}</g>`;
    return `<g transform="translate(${x} ${62 + low})">
      <path d="M-13 14h26v24h-26zM-17 40h34v36h-34z" fill="#4a3163" stroke="#8a69ab" stroke-width="2.5" stroke-dasharray="5 4"/>
      <path d="M-7 26H7M0 19v14" stroke="#ffd23a" stroke-width="4" stroke-linecap="round"/>
    </g>`;
  });
  return `<svg class="hm-scene pg-scene" viewBox="0 0 400 244" aria-hidden="true">
    ${DEFS}
    ${bulbs()}
    <ellipse cx="200" cy="112" rx="200" ry="96" fill="url(#hm-glow)"/>
    ${seats[2]}${seats[3]}${seats[0]}${seats[1]}
    <g class="hm-you">${seat(dollSvg(avatar), 154, 36, 92)}</g>
    <g transform="translate(0 -54)">
      ${TABLE}
      ${chip(92, 238, '#7b5cff', 3)}${chip(308, 238, '#ff4d8d', 3)}${chip(278, 249, '#ffd23a', 2)}
      ${die(172, 230, 34, -10, 6, 'gold')}${die(214, 236, 34, 9, 2, 'bone')}
    </g>
  </svg>`;
}

export type Stall = 'coins' | 'premium' | 'pass';

/** El mapache tendero. Cambia de gorro según el puesto. */
function keeper(stall: Stall): string {
  const fur = '#9aa6bd';
  const hat = {
    coins: [rect(4, 3, 8, 2, '#2ebd6a'), rect(3, 5, 10, 1, '#178a48')],
    premium: [rect(5, 0, 6, 4, '#24183a'), rect(5, 3, 6, 1, '#ffd23a'), rect(3, 4, 10, 1, '#24183a')],
    pass: [rect(7, 0, 2, 1, '#ffd23a'), rect(7, 1, 2, 1, '#ff4d8d'), rect(6, 2, 4, 1, '#7ecbff'), rect(6, 3, 4, 1, '#ff4d8d'), rect(5, 4, 6, 1, '#7ecbff')],
  }[stall];
  const apron = { coins: '#ff4d8d', premium: '#7b4dff', pass: '#ff9a3d' }[stall];
  const body = [
    rect(2, 3, 3, 3, fur), rect(11, 3, 3, 3, fur), rect(3, 4, 1, 2, '#ff9dbd'), rect(12, 4, 1, 2, '#ff9dbd'),
    rect(3, 5, 10, 7, fur), rect(2, 7, 12, 4, fur), rect(4, 6, 3, 1, '#eef3fb'), rect(9, 6, 3, 1, '#eef3fb'),
    rect(3, 7, 4, 3, '#2a2038'), rect(9, 7, 4, 3, '#2a2038'), rect(4, 7, 2, 2, '#fffdf8'), rect(10, 7, 2, 2, '#fffdf8'), rect(5, 8, 1, 1, INK), rect(10, 8, 1, 1, INK),
    rect(5, 10, 6, 2, '#fff6e8'), rect(6, 9, 4, 1, '#fff6e8'), rect(7, 9, 2, 1, INK), rect(6, 11, 4, 1, '#c22c4f'),
    rect(4, 12, 8, 8, fur), rect(5, 13, 6, 7, apron), rect(5, 12, 1, 1, apron), rect(10, 12, 1, 1, apron), rect(7, 15, 2, 2, '#ffd23a'),
    rect(2, 13, 2, 3, fur), rect(12, 13, 2, 3, fur), rect(1, 16, 2, 1, '#2a2038'), rect(13, 16, 2, 1, '#2a2038'),
    ...hat,
  ].join('');
  return `<svg class="doll" viewBox="0 0 16 20" shape-rendering="crispEdges">${body}</svg>`;
}

/** Tablero en miniatura para las baldas. */
function tray(x: number, y: number, a: string, b: string): string {
  return `<g transform="translate(${x} ${y})" stroke="${INK}" stroke-width="2.5"><rect width="46" height="34" rx="7" fill="${a}"/><g fill="${b}" stroke-width="1.5">${[6, 18, 30].map((left) => `<rect x="${left}" y="6" width="10" height="22" rx="3"/>`).join('')}</g></g>`;
}

function jewel(x: number, y: number, k: number, fill: string, light: string): string {
  return `<g transform="translate(${x} ${y}) scale(${k})" stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path fill="${fill}" d="M6 2h12l6 8-12 13L0 10z"/><path fill="${light}" d="M6 2h12l-2 8H8zM8 10h8l-4 13z"/></g>`;
}

const STALLS: Record<Stall, { wall: string; low: string; stripes: string[]; shelf: string; counter: string }> = {
  coins: {
    wall: '#5b3385',
    low: '#2c1647',
    stripes: ['#ff4d8d', '#fff6e8'],
    shelf: `${tray(22, 72, '#d9b98c', '#8c6239')}${die(98, 90, 30, -6, 3, 'bone')}${tray(256, 72, '#c43a58', '#6b1830')}${tray(312, 72, '#7ddec8', '#ff8a6a')}${die(42, 138, 28, 5, 5, 'gold')}${die(80, 138, 28, -5, 2, 'bone')}${die(376, 136, 28, 7, 6, 'gold')}${die(338, 136, 28, -4, 4, 'bone')}`,
    counter: `${chip(82, 184, '#ffd23a', 4)}${chip(114, 188, '#ffd23a', 2)}${die(296, 176, 38, 8, 5, 'gold')}${die(334, 182, 26, -8, 2, 'bone')}`,
  },
  premium: {
    wall: '#3b2a9c',
    low: '#170f45',
    stripes: ['#5a35d6', '#ffd23a'],
    shelf: `${tray(22, 72, '#e8c45a', '#1a3a8a')}${jewel(86, 80, 1, '#ff4d8d', '#ffb3cf')}${tray(256, 72, '#e23b4a', '#4a0c14')}${tray(312, 72, '#3a1878', '#39f3ff')}${jewel(32, 128, 0.95, '#39c8ff', '#c4f1ff')}${jewel(72, 128, 0.95, '#6fe08f', '#d5ffe0')}${jewel(328, 126, 0.95, '#ffd23a', '#fff3bd')}${jewel(364, 126, 0.95, '#a98bff', '#e4d9ff')}`,
    counter: `${jewel(64, 156, 1.35, '#a98bff', '#e4d9ff')}${jewel(102, 168, 0.95, '#39c8ff', '#c4f1ff')}${die(300, 176, 38, 8, 6, 'gold')}${jewel(324, 164, 1.1, '#ff4d8d', '#ffb3cf')}`,
  },
  pass: {
    wall: '#a02a78',
    low: '#3a1050',
    stripes: ['#ff4d8d', '#ffd23a', '#7ecbff', '#6fe08f'],
    shelf: `${seat(dollSvg('pio'), 26, 58, 40)}${seat(dollSvg('zorro'), 80, 58, 40)}${seat(dollSvg('panda'), 278, 58, 40)}${seat(dollSvg('dragon'), 334, 58, 40)}${die(28, 138, 28, 5, 5, 'gold')}${die(374, 138, 28, -5, 4, 'bone')}`,
    counter: `${seat(dollSvg('trono'), 62, 126, 50)}${chip(122, 188, '#7b5cff', 3)}${seat(dollSvg('unicornio'), 290, 126, 50)}${chip(274, 188, '#ff4d8d', 3)}`,
  },
};

/** El puesto de la tienda. Cada pestaña tiene el suyo. */
export function shopSvg(stall: Stall): string {
  const look = STALLS[stall];
  const awning = Array.from({ length: 10 }, (_, i) => `<path d="M${i * 40} -6h40v42a20 16 0 0 1-40 0z" fill="${look.stripes[i % look.stripes.length]}" stroke="${INK}" stroke-width="3.5"/>`).join('');
  const plank = (x: number, y: number): string => `<rect x="${x}" y="${y}" width="${132}" height="9" rx="3" fill="#a5673a" stroke="${INK}" stroke-width="3"/>`;
  return `<svg class="hm-scene pg-scene" viewBox="0 0 400 250" aria-hidden="true">
    ${DEFS}
    <defs>
      <clipPath id="sh-clip"><rect width="400" height="250" rx="22"/></clipPath>
      <linearGradient id="sh-wall-${stall}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${look.wall}"/><stop offset="1" stop-color="${look.low}"/></linearGradient>
    </defs>
    <g clip-path="url(#sh-clip)">
      <rect width="400" height="250" fill="url(#sh-wall-${stall})"/>
      <path d="M0 60h400M0 100h400M0 140h400" stroke="#000" stroke-opacity=".12" stroke-width="3"/>
      <ellipse cx="200" cy="110" rx="130" ry="96" fill="url(#hm-glow)"/>
      ${plank(4, 106)}${plank(4, 153)}${plank(264, 106)}${plank(264, 153)}
      ${look.shelf}
      <g class="hm-you">${seat(keeper(stall), 144, 52, 112)}</g>
      <path d="M-6 190h412v70H-6z" fill="#7a4526" stroke="${INK}" stroke-width="4"/>
      <path d="M66 196v60M334 196v60" stroke="#4a2814" stroke-width="4"/>
      <rect x="-6" y="178" width="412" height="20" rx="5" fill="url(#hm-wood)" stroke="${INK}" stroke-width="4"/>
      <path d="M4 183h392" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>
      ${look.counter}
      <path d="M0 54h400" stroke="#000" stroke-opacity=".25" stroke-width="12"/>
      ${awning}
    </g>
  </svg>`;
}

export function gemMark(): string {
  return `<svg class="gem-ico" viewBox="-1 0 26 25" aria-hidden="true"><g stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path fill="#9b7bff" d="M6 2h12l6 8-12 13L0 10z"/><path fill="#e4d9ff" d="M6 2h12l-2 8H8zM8 10h8l-4 13z"/></g></svg>`;
}

const ICONS = {
  home: '<rect x="5" y="5" width="22" height="22" rx="6" fill="#ffd23a"/><g fill="#1a120e" stroke="none"><circle cx="11.5" cy="11.5" r="2.2"/><circle cx="20.5" cy="11.5" r="2.2"/><circle cx="16" cy="16" r="2.2"/><circle cx="11.5" cy="20.5" r="2.2"/><circle cx="20.5" cy="20.5" r="2.2"/></g>',
  cup: '<path fill="#ffd23a" d="M10 5h12v7a6 6 0 0 1-12 0z"/><path fill="none" d="M10 7H5c0 5 2 7 5.5 7M22 7h5c0 5-2 7-5.5 7"/><path fill="#ff9a3d" d="M14 18h4v4h-4zM9 22h14v5H9z"/>',
  star: '<rect x="5" y="5" width="22" height="22" rx="6" fill="#6fe08f"/><path fill="#fffdf8" d="M16 9l2.2 4.7 5.1.6-3.8 3.5 1 5.1L16 20.4l-4.5 2.5 1-5.1-3.8-3.5 5.1-.6z"/>',
  coins: '<path fill="#eda21a" d="M4 19v5c0 2 4 3.5 9 3.5s9-1.5 9-3.5v-5z"/><ellipse cx="13" cy="19" rx="9" ry="3.8" fill="#ffd23a"/><circle cx="21" cy="10" r="6.5" fill="#ffe27a"/><path fill="none" d="M21 7v6"/>',
  shop: '<path fill="#fff6e8" d="M6 14h20v13H6z"/><path fill="#ff4d8d" d="M5 5h22l2 8a3.6 3.6 0 0 1-6.5 1.5 4 4 0 0 1-6.5 0 4 4 0 0 1-6.5 0A3.6 3.6 0 0 1 3 13z"/><path fill="#7ecbff" d="M13 19h6v8h-6z"/>',
  pals: '<circle cx="22" cy="11" r="4.5" fill="#7ecbff"/><path fill="#7ecbff" d="M15 26c0-6 3-9 7-9s7 3 7 9z"/><circle cx="12" cy="10" r="5.5" fill="#ffd23a"/><path fill="#ffd23a" d="M3 27c0-7 4-10 9-10s9 3 9 10z"/>',
  ranks: '<path fill="#ffd23a" d="M12 7h8v20h-8z"/><path fill="#c9d6e6" d="M4 14h8v13H4z"/><path fill="#ff9a3d" d="M20 18h8v9h-8z"/>',
  me: '<rect x="4" y="6" width="24" height="20" rx="4" fill="#fff6e8"/><circle cx="12" cy="13.5" r="3" fill="#ff4d8d"/><path fill="#ff4d8d" d="M7 22c0-3 2-4.5 5-4.5s5 1.5 5 4.5z"/><path fill="none" d="M20 13h4M20 18h4"/>',
};

export function homeIcon(id: keyof typeof ICONS): string {
  return `<svg class="hm-ico" viewBox="0 0 32 32" aria-hidden="true"><g stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${ICONS[id]}</g></svg>`;
}
