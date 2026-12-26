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

const STAR = 'M0-11 3.2-3.6 11-3 5 2.2 7 10 0 5.8-7 10-5 2.2-11-3-3.2-3.6z';

/** Dado con un signo en la cara: estrella, calavera o interrogante. */
function signDie(cx: number, cy: number, size: number, turn: number, sign: 'star' | 'skull' | 'ask'): string {
  const r = size / 2;
  const tone = { star: ['#6fe08f', '#1f8f4c'], skull: ['#5b4475', '#241533'], ask: ['#a98bff', '#5230cf'] }[sign];
  const mark = sign === 'star'
    ? `<path d="${STAR}" transform="scale(${size / 34})" fill="#fffdf8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
    : sign === 'skull'
      ? `<g transform="scale(${size / 34})"><path d="M0-10a9 9 0 0 1 9 9c0 3-1 5-3.5 6v4h-11v-4C-8 4-9 2-9-1a9 9 0 0 1 9-9z" fill="#fff6e8" stroke="${INK}" stroke-width="2"/><circle cx="-3.6" cy="-1" r="2.5" fill="${INK}"/><circle cx="3.6" cy="-1" r="2.5" fill="${INK}"/><path d="M-2 5v3M2 5v3" stroke="${INK}" stroke-width="1.5"/></g>`
      : `<text y="${size * 0.27}" text-anchor="middle" font-family="Bungee, sans-serif" font-size="${size * 0.74}" fill="#fffdf8" stroke="${INK}" stroke-width="${size * 0.1}" paint-order="stroke" stroke-linejoin="round">?</text>`;
  return `<g transform="translate(${cx} ${cy}) rotate(${turn})" stroke-linejoin="round">
    <rect x="${-r}" y="${-r + size * 0.13}" width="${size}" height="${size}" rx="${size * 0.22}" fill="${tone[1]}" stroke="${INK}" stroke-width="3"/>
    <rect x="${-r}" y="${-r}" width="${size}" height="${size}" rx="${size * 0.22}" fill="${tone[0]}" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="${-r * 0.42}" cy="${-r * 0.7}" rx="${r * 0.32}" ry="${r * 0.11}" fill="#fff" opacity=".6"/>
    ${mark}
  </g>`;
}

/** Tablero de tres por tres tumbado sobre la mesa. */
function mat(x: number, y: number, fill: string, dark: string, faces: number[]): string {
  const cells = faces.map((face, index) => {
    const cx = -26 + (index % 3) * 26;
    const cy = -26 + Math.floor(index / 3) * 26;
    return face ? die(cx, cy, 20, 0, face, 'bone') : `<rect x="${cx - 10}" y="${cy - 10}" width="20" height="20" rx="5" fill="${dark}"/>`;
  }).join('');
  return `<g transform="translate(${x} ${y}) scale(1 .52)"><rect x="-45" y="-39" width="90" height="90" rx="13" fill="${dark}" stroke="${INK}" stroke-width="4"/><rect x="-45" y="-45" width="90" height="90" rx="13" fill="${fill}" stroke="${INK}" stroke-width="4"/>${cells}</g>`;
}

/** Local: la máquina te espera al otro lado, bajo la lámpara. */
export function localSvg(avatar: string): string {
  return `<svg class="hm-scene pg-scene" viewBox="0 0 400 232" aria-hidden="true">
    ${DEFS}
    <defs>
      <clipPath id="lo-clip"><rect width="400" height="232" rx="22"/></clipPath>
      <linearGradient id="lo-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3f8f"/><stop offset="1" stop-color="#0c1740"/></linearGradient>
      <linearGradient id="lo-lamp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".6"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></linearGradient>
    </defs>
    <g clip-path="url(#lo-clip)">
      <rect width="400" height="232" fill="url(#lo-wall)"/>
      <path d="M0 30h400M0 62h400M0 94h400M0 126h400M50 0v30M150 0v30M250 0v30M350 0v30M0 30v32M100 30v32M300 30v32M50 62v32M350 62v32M0 94v32M100 94v32M300 94v32" stroke="#000" stroke-opacity=".16" stroke-width="3"/>
      <g stroke="${INK}" stroke-width="3">
        <path d="M18 34h72v104H18z" fill="#ff4d8d"/><path d="M26 58h56v38H26z" fill="#1a1030"/><path d="M18 34h72v16H18z" fill="#ffd23a"/><path d="M14 104h80v14H14z" fill="#c22c67"/>
        <path d="M310 34h72v104h-72z" fill="#2ebd6a"/><path d="M318 58h56v38h-56z" fill="#1a1030"/><path d="M310 34h72v16h-72z" fill="#ffd23a"/><path d="M306 104h80v14h-80z" fill="#178a48"/>
      </g>
      ${rect(38, 66, 8, 8, '#ffd23a')}${rect(54, 78, 8, 8, '#7ecbff')}${rect(66, 66, 8, 8, '#ff4d8d')}${rect(330, 78, 8, 8, '#ff4d8d')}${rect(342, 66, 8, 8, '#7ff0a4')}${rect(356, 78, 8, 8, '#ffd23a')}
      <circle cx="40" cy="111" r="4" fill="#fffdf8"/><circle cx="62" cy="111" r="4" fill="#ffd23a"/><circle cx="332" cy="111" r="4" fill="#fffdf8"/><circle cx="354" cy="111" r="4" fill="#ffd23a"/>
      <path d="M170 26h60l96 180H74z" fill="url(#lo-lamp)"/>
      <path d="M200-4v14" stroke="${INK}" stroke-width="5"/><path d="M182 10h36l18 20h-72z" fill="#ffd23a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <g class="hm-foe">${seat(robotSvg(), 151, 32, 98)}</g>
      <path d="M-8 156q208-34 416 0v90H-8z" fill="url(#hm-wood)" stroke="${INK}" stroke-width="4"/>
      <path d="M8 164q192-30 384 0v80H8z" fill="url(#hm-felt)" stroke="#ffd23a" stroke-width="3"/>
      ${mat(104, 188, '#ff5d6c', '#8e1424', [0, 4, 0, 2, 4, 0, 6, 1, 5])}
      ${mat(296, 188, '#4d8cff', '#163a9a', [0, 0, 6, 3, 0, 6, 3, 5, 6])}
      <g class="hm-dice">${die(200, 184, 38, -10, 6, 'gold')}</g>
      ${chip(156, 212, '#7b5cff', 2)}${chip(243, 214, '#ff4d8d', 3)}
      <g class="hm-you">${seat(dollSvg(avatar), 332, 128, 74)}</g>
    </g>
  </svg>`;
}

/** Online: tú y tu rival, cada uno en su isla, con el mundo en medio. */
export function onlineSvg(avatar: string, rival = 'lula'): string {
  const island = (x: number, top: string): string => `<g transform="translate(${x} 158)"><path d="M-56 8q10 34 34 38q10 22 22 24q14-4 24-26q24-6 32-36z" fill="#6b4022" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><ellipse cy="8" rx="58" ry="15" fill="${top}" stroke="${INK}" stroke-width="4"/><path d="M-30 6h12M10 12h16" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/></g>`;
  const stars = [[24, 34], [62, 18], [96, 58], [138, 24], [262, 20], [304, 52], [340, 22], [378, 46], [150, 208], [246, 214], [26, 210], [372, 206]];
  return `<svg class="hm-scene pg-scene" viewBox="0 0 400 232" aria-hidden="true">
    ${DEFS}
    <defs>
      <clipPath id="on-clip"><rect width="400" height="232" rx="22"/></clipPath>
      <clipPath id="on-globe"><circle cx="200" cy="118" r="54"/></clipPath>
      <linearGradient id="on-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#23125c"/><stop offset="1" stop-color="#6a2f9c"/></linearGradient>
    </defs>
    <g clip-path="url(#on-clip)">
      <rect width="400" height="232" fill="url(#on-sky)"/>
      <g class="hm-spark" fill="#ffe9a0">${stars.map(([x, y], i) => `<path d="M${x} ${y! - 5}l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.500z" transform="translate(0 ${i % 2})"/>`).join('')}</g>
      <circle cx="200" cy="118" r="92" fill="url(#hm-glow)"/>
      <circle cx="200" cy="118" r="54" fill="#39a7ff"/>
      <g clip-path="url(#on-globe)">
        <path d="M150 86h26v-12h22v14h-10v16h-16v12h-22zM214 70h30v14h12v26h-20v-10h-14V86h-8zM168 132h26v12h10v24h-16v-12h-12v-10h-8zM222 128h24v18h-12v12h-12z" fill="#6fe08f"/>
        <path d="M254 60c10 60-20 112-74 118h90V60z" fill="#0f2a7a" opacity=".35"/>
        <path d="M146 118h108M200 64v108" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><ellipse cx="200" cy="118" rx="28" ry="54" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>
      </g>
      <circle cx="200" cy="118" r="54" fill="none" stroke="${INK}" stroke-width="4"/>
      <path class="on-link" d="M88 84Q200-34 312 84" fill="none" stroke="#ffd23a" stroke-width="5" stroke-linecap="round" stroke-dasharray="3 13"/>
      ${island(72, '#4d8cff')}${island(328, '#ff5d6c')}
      <g class="hm-you">${seat(dollSvg(avatar), 28, 60, 88)}</g>
      <g class="hm-foe">${seat(dollSvg(rival), 284, 60, 88)}</g>
      <g class="hm-dice">${die(200, 30, 36, 12, 5, 'gold')}</g>
    </g>
  </svg>`;
}

/** Cola: el radar da vueltas y tú estás en el centro. */
export function radarSvg(avatar: string): string {
  const blip = (x: number, y: number, i: number): string => `<g class="ra-blip" style="--i:${i}" transform="translate(${x} ${y})"><path d="M-10-14h20v18h-20zM-13 6h26v17h-26z" fill="#2ebd6a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`;
  return `<svg class="hm-scene pg-scene ra" viewBox="0 0 400 300" aria-hidden="true">
    <defs><linearGradient id="ra-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7ff0a4" stop-opacity="0"/><stop offset="1" stop-color="#7ff0a4" stop-opacity=".75"/></linearGradient></defs>
    <circle cx="200" cy="150" r="144" fill="#0c3a2c" stroke="${INK}" stroke-width="5"/>
    <circle cx="200" cy="150" r="137" fill="none" stroke="#ffd23a" stroke-width="4"/>
    <g fill="none" stroke="#7ff0a4" stroke-opacity=".35" stroke-width="2"><circle cx="200" cy="150" r="100"/><circle cx="200" cy="150" r="62"/><path d="M66 150h268M200 16v268"/></g>
    <path class="ra-sweep" d="M200 150V18A132 132 0 0 0 86 84z" fill="url(#ra-beam)"/>
    ${blip(116, 96, 0)}${blip(292, 112, 1)}${blip(270, 226, 2)}${blip(128, 220, 3)}
    <circle cx="200" cy="154" r="44" fill="#1d1128" stroke="#ffd23a" stroke-width="4"/>
    ${seat(dollSvg(avatar), 170, 114, 60)}
  </svg>`;
}

const burst = (x: number, y: number, word: string): string => `<g transform="translate(${x} ${y})"><path d="M0-27 7-17 19-21 18-8 30-2 19 6 21 19 8 17 0 28-8 17-21 19-19 6-30-2-18-8-19-21-7-17z" transform="scale(.8)" fill="#ff4d8d" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><text y="6" text-anchor="middle" font-family="Bungee, sans-serif" font-size="16" fill="#fff" stroke="${INK}" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round">${word}</text></g>`;

const token = (x: number, y: number, r: number, fill: string, rim: string, mark: string): string => `<g transform="translate(${x} ${y})" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><circle cy="4" r="${r}" fill="${rim}" stroke-width="3.5"/><circle r="${r}" fill="${fill}" stroke-width="3.5"/><circle r="${r * 0.76}" fill="none" stroke="${rim}" stroke-width="2.5"/>${mark}</g>`;

const coins = (x: number, y: number, high: number): string => Array.from({ length: high }, (_, i) => `<g stroke="${INK}" stroke-width="2.5"><path d="M${x - 16} ${y - i * 7}v6a16 6 0 0 0 32 0v-6" fill="#eda21a"/><ellipse cx="${x}" cy="${y - i * 7}" rx="16" ry="6" fill="#ffe27a"/></g>`).join('');

/** Copa centrada en el origen, de 90 de alto. */
const CUP = `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M-24-36h-15c-2 22 6 32 22 34M24-36h15c2 22-6 32-22 34" fill="none" stroke-width="12"/><path d="M-24-36h-15c-2 22 6 32 22 34M24-36h15c2 22-6 32-22 34" fill="none" stroke="#ffd23a" stroke-width="5"/><path d="M-6 12H6v14H-6z" fill="#eda21a"/><path d="M-18 24h36v10h-36z" fill="#ffd23a"/><path d="M-26 33h52v12h-52z" fill="#7a4526"/><path d="M-27-44h54v22c0 24-10 36-27 36S-27 2-27-22z" fill="url(#hm-gold)"/></g><path d="M-18-37v15c0 12 3 18 8 23" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/><path d="M0-34 4-24 15-23 7-16 9-6 0-11-9-6-7-16-15-23-4-24z" fill="#ff7a3d" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;

const ARTS = {
  classic: () => `${die(38, 46, 40, -10, 4, 'gold')}${die(80, 52, 40, 9, 4, 'gold')}`,
  fx: () => `${signDie(38, 46, 40, -10, 'star')}${signDie(80, 52, 40, 9, 'skull')}`,
  wild: () => `${die(26, 58, 28, -14, 2, 'bone')}${die(94, 58, 28, 14, 5, 'bone')}${signDie(60, 42, 48, -4, 'ask')}`,
  pals: () => `${seat(dollSvg('menta'), 12, 6, 58)}${seat(dollSvg('fresa'), 50, 12, 58)}`,
  gold: () => `<g stroke="${INK}" stroke-width="3">${[8, 44, 80].map((x, i) => `<rect x="${x}" y="8" width="32" height="76" rx="8" fill="${i === 1 ? '#ffd23a' : '#4a2a0c'}"/>`).join('')}</g>${die(60, 24, 20, 0, 5, 'bone')}${die(60, 47, 20, 0, 5, 'bone')}${die(60, 70, 20, 0, 5, 'bone')}${die(24, 70, 20, 0, 2, 'bone')}${die(96, 70, 20, 0, 4, 'bone')}${burst(90, 24, '×2')}`,
  king: () => `${die(26, 64, 28, -12, 3, 'bone')}${die(94, 64, 28, 12, 2, 'bone')}${die(60, 58, 46, 0, 6, 'gold')}<path d="M38 34 33 7l15 11L60 1l12 17L87 7l-5 27z" fill="#ffe27a" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="60" cy="24" r="4.5" fill="#ff4d8d" stroke="${INK}" stroke-width="2"/>`,
  hand: () => `<g opacity=".55">${die(92, 34, 34, 10, 2, 'bone')}</g>${die(42, 30, 42, -8, 6, 'gold')}<path d="M44 88c-9-7-13-15-17-22-2-5 4-8 8-4l6 6V43c0-7 10-7 10 0v14c2-4 9-3 9 2 3-3 8-1 8 3 4-2 8 0 8 5 0 9-2 15-6 21z" fill="#ffd9b8" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
  bolt: () => `${die(26, 54, 34, -12, 5, 'bone')}${die(94, 54, 34, 12, 5, 'bone')}<path d="M70 0 36 50h20l-8 38 38-52H64z" fill="#ffd23a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M65 10 46 43" stroke="#fff6c8" stroke-width="4" stroke-linecap="round"/>`,
  coin: () => `${token(80, 52, 28, '#c9d6e6', '#8b9ab4', '<path d="M-9-9 9 9M9-9-9 9" stroke-width="7"/>')}${token(42, 38, 32, '#ffd23a', '#c98412', '<path d="M-14 9-16-9l9 6 7-11 7 11 9-6-2 18z" fill="#fff3bd" stroke-width="3"/>')}`,
  skills: () => `<path d="M42 4c12 7 22 8 32 8 0 34-8 56-32 70C18 68 10 46 10 12c10 0 20-1 32-8z" fill="#39a7ff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M42 14v56c14-10 21-24 22-48-8 0-14-3-22-8z" fill="#fff" fill-opacity=".28"/><path d="${STAR}" transform="translate(42 40) scale(1.5)" fill="#ffd23a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M54 52c14-5 18 2 28 2s14-7 30-2c0 18-6 26-16 26-8 0-9-6-14-6s-6 6-14 6c-9 0-14-8-14-26z" fill="#2a1548" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M63 61q8-3 12 4-9 4-12-4zM103 61q-8-3-12 4 9 4 12-4z" fill="#fffdf8"/>`,
  duo: () => `${seat(dollSvg('menta'), -4, 22, 44)}${seat(dollSvg('limon'), 20, 28, 44)}${seat(dollSvg('fresa'), 80, 22, 44)}${seat(dollSvg('chicle'), 56, 28, 44)}${burst(60, 18, 'VS')}`,
  net: () => `<circle cx="60" cy="40" r="35" fill="#39a7ff" stroke="${INK}" stroke-width="4"/><path d="M34 26h16v-8h12v12h-8v10H40zM68 38h18v10H76v12H66z" fill="#6fe08f"/><path d="M25 40h70M60 5v70" stroke="#fff" stroke-opacity=".4" stroke-width="2"/><ellipse cx="60" cy="40" rx="17" ry="35" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>${seat(dollSvg('menta'), -4, 34, 43)}${seat(dollSvg('fresa'), 81, 34, 43)}`,
  tree: () => `<g fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"><path d="M10 14h26v24h22M10 74h26V50M110 14H84v24H58M110 74H84V50"/></g><g fill="none" stroke="#ffd23a" stroke-width="4" stroke-linejoin="round"><path d="M10 14h26v24h22M10 74h26V50M110 14H84v24H58M110 74H84V50"/></g>${die(14, 14, 20, 0, 3, 'bone')}${die(14, 72, 20, 0, 2, 'bone')}${die(106, 14, 20, 0, 4, 'bone')}${die(106, 72, 20, 0, 1, 'bone')}<g transform="translate(60 44) scale(.62)">${CUP}</g>`,
  pot: () => `${coins(26, 76, 4)}${coins(94, 76, 4)}${coins(42, 82, 2)}${coins(78, 82, 2)}${coins(60, 80, 8)}<g class="hm-spark" fill="#fff3bd"><path d="${STAR}" transform="translate(24 26) scale(.7)"/><path d="${STAR}" transform="translate(98 22) scale(.8)"/></g>`,
  gift: () => `${signDie(34, 34, 38, -12, 'ask')}<g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M50 48h56v34H50z" fill="#ff4d8d"/><path d="M45 36h66v14H45z" fill="#ff7fae"/><path d="M71 36h14v46H71z" fill="#ffd23a"/><path d="M78 36c-20 2-24-18-12-18 8 0 12 10 12 18zM78 36c20 2 24-18 12-18-8 0-12 10-12 18z" fill="#ffd23a"/></g>`,
  tv: () => `<path d="M44 18 32 2M72 18 84 2" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M22 78l-5 9M92 78l5 9"/><rect x="8" y="16" width="98" height="62" rx="12" fill="#a5673a"/><rect x="17" y="25" width="62" height="44" rx="7" fill="#7ecbff"/><path d="M40 35v24l20-12z" fill="#fffdf8"/></g><circle cx="93" cy="36" r="5" fill="#ffd23a" stroke="${INK}" stroke-width="2.5"/><circle cx="93" cy="54" r="5" fill="#ff4d8d" stroke="${INK}" stroke-width="2.5"/>${token(100, 72, 15, '#ffd23a', '#c98412', '')}`,
  seek: () => `${die(50, 44, 44, -8, 5, 'gold')}<path d="M88 66l18 18" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M88 66l18 18" stroke="#a5673a" stroke-width="7" stroke-linecap="round"/><circle cx="74" cy="52" r="21" fill="#c4f1ff" fill-opacity=".45" stroke="${INK}" stroke-width="10"/><circle cx="74" cy="52" r="21" fill="none" stroke="#ffd23a" stroke-width="5"/>`,
};

/** Dibujo de cada forma de jugar. */
export function modeArt(id: keyof typeof ARTS): string {
  return `<svg class="pl-art" viewBox="0 0 120 88" aria-hidden="true">${DEFS}${ARTS[id]()}</svg>`;
}

export type Stall = 'coins' | 'premium' | 'pass';

/** El mapache tendero. Cambia de gorro según el puesto. */
function keeper(stall: Stall | 'house'): string {
  const fur = '#9aa6bd';
  const hat = {
    coins: [rect(4, 3, 8, 2, '#2ebd6a'), rect(3, 5, 10, 1, '#178a48')],
    premium: [rect(5, 0, 6, 4, '#24183a'), rect(5, 3, 6, 1, '#ffd23a'), rect(3, 4, 10, 1, '#24183a')],
    pass: [rect(7, 0, 2, 1, '#ffd23a'), rect(7, 1, 2, 1, '#ff4d8d'), rect(6, 2, 4, 1, '#7ecbff'), rect(6, 3, 4, 1, '#ff4d8d'), rect(5, 4, 6, 1, '#7ecbff')],
    house: [rect(3, 3, 10, 2, '#1f9a56'), rect(2, 5, 12, 1, '#7ff0a4')],
  }[stall];
  const apron = { house: '#24183a', coins: '#ff4d8d', premium: '#7b4dff', pass: '#ff9a3d' }[stall];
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
    shelf: `${seat(dollSvg('pio'), 26, 58, 40)}${seat(dollSvg('zorro'), 80, 58, 40)}${seat(dollSvg('panda'), 278, 58, 40)}${seat(dollSvg('dragon'), 334, 58, 40)}${tray(10, 117, '#4d2a37', '#ff7a1a')}${tray(344, 117, '#d8f3ff', '#2d7fc4')}`,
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

/** El estadio: una escalera con las rondas y tu muñeco en la que te toca. */
export function cupSvg(avatar: string, at: number, rounds: readonly { name: string; prize: number }[]): string {
  const stairs = rounds.map((round, i) => {
    const x = 8 + i * 77;
    const y = 182 - i * 25;
    const [top, low, ink] = i < at ? ['#6fe08f', '#1f8f4c', '#06210f'] : i === at ? ['#ffe27a', '#eda21a', INK] : ['#7a56a8', '#4a2f72', '#fffdf8'];
    return `<g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M${x} ${y + 8}h77v190h-77z" fill="${low}"/><path d="M${x} ${y}h77v12h-77z" fill="${top}"/></g>
      <text x="${x + 38.5}" y="${y + 31}" text-anchor="middle" font-family="Bungee, sans-serif" font-size="13" fill="${ink}">${round.name}</text>
      <text x="${x + 38.5}" y="${y + 48}" text-anchor="middle" font-family="Bungee, sans-serif" font-size="14" fill="${ink}">${i < at ? '✓' : `+${round.prize}`}</text>`;
  }).join('');
  const spot = Math.min(at, rounds.length - 1);
  const crowd = Array.from({ length: 34 }, (_, i) => {
    const row = i % 2;
    return `<circle cx="${i * 12.5}" cy="${76 + row * 15}" r="9.5" fill="${['#5a2a6e', '#6e3480', '#4a2160', '#7e3a78'][(i * 7) % 4]}"/>`;
  }).join('');
  return `<svg class="hm-scene pg-scene" viewBox="0 0 400 250" aria-hidden="true">
    ${DEFS}
    <defs>
      <clipPath id="cu-clip"><rect width="400" height="250" rx="22"/></clipPath>
      <linearGradient id="cu-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1160"/><stop offset="1" stop-color="#a02a5e"/></linearGradient>
      <linearGradient id="cu-ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bd" stop-opacity=".55"/><stop offset="1" stop-color="#fff3bd" stop-opacity="0"/></linearGradient>
    </defs>
    <g clip-path="url(#cu-clip)">
      <rect width="400" height="250" fill="url(#cu-sky)"/>
      ${crowd}
      <path d="M0 104h400v150H0z" fill="#3a1650"/><path d="M0 104h400" stroke="${INK}" stroke-width="4"/>
      <path d="M40-4 ${spot * 77 - 6} 230h110L66-4zM340-4 312 150h80L372-4z" fill="url(#cu-ray)"/>
      <g stroke="${INK}" stroke-width="3"><path d="M34-4h40v14H34zM332-4h44v14h-44z" fill="#8fa0b8"/></g>
      <path d="M90-2q50 26 110 6t110-4" fill="none" stroke="${INK}" stroke-width="3"/>
      <g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round">${[[104, 5, '#ff4d8d'], [136, 11, '#ffd23a'], [168, 11, '#7ecbff'], [200, 4, '#6fe08f'], [232, -2, '#ff4d8d'], [264, -3, '#ffd23a']].map(([x, y, tone]) => `<path d="M${x} ${y}h18l-9 19z" fill="${tone}"/>`).join('')}</g>
      <g stroke="${INK}" stroke-width="3.5"><path d="M316 98h84v160h-84z" fill="#7a4526"/><path d="M310 86h96v15h-96z" fill="#c98a4a"/></g>
      ${stairs}
      <circle cx="355" cy="48" r="52" fill="url(#hm-glow)"/>
      <g class="hm-dice"><g transform="translate(355 46) scale(.88)">${CUP}</g></g>
      <path d="${STAR}" transform="translate(358 142) scale(1.9)" fill="#ffd23a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <g class="hm-you">${seat(dollSvg(avatar), 8 + spot * 77 + 10, 182 - spot * 25 - 69, 57)}</g>
    </g>
  </svg>`;
}

const WHEEL: [string, string][] = [
  ['#ffb01f', '<text y="8" text-anchor="middle" font-family="Bungee, sans-serif" font-size="22" fill="#fff" stroke-width="5" paint-order="stroke">×2</text>'],
  ['#8a5cf5', '<path d="M-14 10-17-9l9 6 8-11 8 11 9-6-3 19z" fill="#ffe27a"/>'],
  ['#2f8af5', '<rect x="-15" y="-9" width="17" height="17" rx="4" fill="#fffdf8"/><rect x="1" y="-6" width="17" height="17" rx="4" fill="#ffd23a"/>'],
  ['#ff7a2a', '<path d="M5-17-12 4h9l-4 14L12-5H3z" fill="#fff3bd"/>'],
  ['#12a39a', '<circle r="14" fill="#ffd23a"/><circle r="8" fill="none"/>'],
  ['#2ebd6a', '<path d="M0-16c6 4 10 4 14 4 0 15-4 24-14 30-10-6-14-15-14-30 4 0 8 0 14-4z" fill="#8fd8ff"/>'],
  ['#ff4d8d', '<circle cx="-8" cy="-7" r="6" fill="#ffd9b8"/><path d="M-18 12c0-14 20-14 20 0z" fill="#6fe08f"/><circle cx="9" cy="-7" r="6" fill="#ffd9b8"/><path d="M-1 12c0-14 20-14 20 0z" fill="#ffe27a"/>'],
  ['#3a56d8', '<circle r="14" fill="#8fd8ff"/><path d="M-14 0h28M0-14v28" fill="none"/>'],
];

/** La ruleta: un gajo por cada modo. */
export function wheelSvg(avatar: string): string {
  const slices = WHEEL.map(([tone, mark], i) => `<g transform="rotate(${i * 45})"><path d="M0 0-36.7-88.7A96 96 0 0 1 36.7-88.7z" fill="${tone}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><g transform="translate(0 -64)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round">${mark}</g></g>`).join('');
  const lamps = Array.from({ length: 16 }, (_, i) => `<circle cx="${Math.round(Math.sin((i * Math.PI) / 8) * 103)}" cy="${Math.round(-Math.cos((i * Math.PI) / 8) * 103)}" r="4" fill="${i % 2 ? '#fffdf8' : '#ffd23a'}"/>`).join('');
  return `<svg class="hm-scene pg-scene" viewBox="0 0 400 250" aria-hidden="true">
    ${DEFS}
    <defs>
      <clipPath id="wh-clip"><rect width="400" height="250" rx="22"/></clipPath>
      <radialGradient id="wh-wall" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#1fa08a"/><stop offset="1" stop-color="#0b3a4c"/></radialGradient>
    </defs>
    <g clip-path="url(#wh-clip)">
      <rect width="400" height="250" fill="url(#wh-wall)"/>
      <g fill="#fff" fill-opacity=".07">${Array.from({ length: 12 }, (_, i) => `<path d="M200 124 140-240h120z" transform="rotate(${i * 30} 200 124)"/>`).join('')}</g>
      <path d="M-6 206q206-26 412 0v60H-6z" fill="url(#hm-wood)" stroke="${INK}" stroke-width="4"/>
      <path d="M168 200h64l22 48H146z" fill="#8a4f28" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <g transform="translate(200 124)">
        <circle r="112" fill="#c22c4f" stroke="${INK}" stroke-width="4"/>${lamps}
        <g class="mo-wheel">${slices}</g>
        <circle r="19" fill="url(#hm-gold)" stroke="${INK}" stroke-width="4"/><path d="${STAR}" fill="#fffdf8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      </g>
      <path d="M184 4h32l-16 34z" fill="#fffdf8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <g class="hm-you">${seat(dollSvg(avatar), 2, 122, 84)}</g>
      <g class="hm-foe">${seat(robotSvg(), 314, 122, 84)}</g>
    </g>
  </svg>`;
}

/** La mesa de apuestas, con el mapache de crupier y el bote en medio. */
export function betSvg(): string {
  const curtain = (x: number, way: number): string => `<path d="M${x}-6h${88 * way}q${-10 * way} 90 ${-62 * way} 122q${14 * way} 40 ${-26 * way} 74z" fill="#c22c4f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${x + 24 * way} 0q${2 * way} 70 ${-8 * way} 116M${x + 50 * way} 0q${2 * way} 60 ${-22 * way} 100" fill="none" stroke="#8e1433" stroke-width="5" stroke-linecap="round"/><path d="M${x - 2 * way} 114h${36 * way}" stroke="#ffd23a" stroke-width="9"/>`;
  return `<svg class="hm-scene pg-scene" viewBox="0 0 400 264" aria-hidden="true">
    ${DEFS}
    <defs>
      <clipPath id="be-clip"><rect width="400" height="264" rx="22"/></clipPath>
      <linearGradient id="be-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0f3c"/><stop offset="1" stop-color="#7a1f4e"/></linearGradient>
    </defs>
    <g clip-path="url(#be-clip)">
      <rect width="400" height="264" fill="url(#be-wall)"/>
      <ellipse cx="200" cy="100" rx="150" ry="110" fill="url(#hm-glow)"/>
      ${curtain(0, 1)}${curtain(400, -1)}
      <g stroke="${INK}" stroke-width="4"><rect x="122" y="8" width="156" height="42" rx="12" fill="#1d1128"/></g>
      <rect x="129" y="15" width="142" height="28" rx="7" fill="none" stroke="#ffd23a" stroke-width="2.5" stroke-dasharray="1 7" stroke-linecap="round"/>
      <text x="200" y="37" text-anchor="middle" font-family="Bungee, sans-serif" font-size="21" fill="#ffd23a">APUESTAS</text>
      <g class="hm-foe">${seat(keeper('house'), 154, 52, 92)}</g>
      <path d="M-10 176q210-44 420 0v100H-10z" fill="url(#hm-wood)" stroke="${INK}" stroke-width="4"/>
      <path d="M8 188q192-40 384 0v90H8z" fill="url(#hm-felt)" stroke="#ffd23a" stroke-width="3"/>
      ${chip(92, 184, '#7b5cff', 5)}${chip(62, 194, '#ff4d8d', 3)}${chip(308, 184, '#ff4d8d', 5)}${chip(338, 194, '#2f8af5', 3)}
      ${die(126, 200, 30, -12, 6, 'gold')}${die(274, 200, 30, 12, 6, 'gold')}
      ${coins(166, 198, 3)}${coins(234, 198, 3)}${coins(200, 196, 5)}${coins(182, 208, 3)}${coins(218, 208, 3)}
      <g class="hm-spark" fill="#fff3bd"><path d="${STAR}" transform="translate(152 158) scale(.7)"/><path d="${STAR}" transform="translate(250 152) scale(.8)"/></g>
    </g>
  </svg>`;
}

export function cupMark(): string {
  return `<svg class="cu-mark" viewBox="-46 -50 92 100" aria-hidden="true">${DEFS}${CUP}</svg>`;
}

/** El podio, entre nubes. Los sitios sin nadie se quedan con una interrogación. */
export function podiumSvg(dolls: readonly (string | undefined)[]): string {
  const spots = ([[3, 332, 168, 66, '#ffb27a', '#b5602a'], [2, 68, 150, 66, '#eef3fb', '#8b9ab4'], [1, 200, 128, 82, '#ffe27a', '#eda21a']] as const).map(([place, x, y, size, light, dark]) => {
    const who = dolls[place - 1];
    return `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M${x - 62} ${y + 8}h124v120h-124z" fill="${dark}"/><path d="M${x - 66} ${y}h132v15h-132z" fill="${light}"/></g>
      <text x="${x}" y="${y + 52}" text-anchor="middle" font-family="Bungee, sans-serif" font-size="34" fill="${light}" stroke="${INK}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${place}</text>
      ${who
        ? `<g class="${place === 1 ? 'hm-you' : 'hm-foe'}">${seat(dollSvg(who), x - size / 2, y - size * 1.2, size)}</g>`
        : `<text x="${x}" y="${y - 14}" text-anchor="middle" font-family="Bungee, sans-serif" font-size="46" fill="#fff" fill-opacity=".75" stroke="${INK}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">?</text>`}`;
  }).join('');
  const cloud = (x: number, y: number, k: number): string => `<path transform="translate(${x} ${y}) scale(${k})" d="M-60 24c-14 0-14-20 2-20 0-18 26-22 32-8 8-18 38-14 38 4 14-8 32 2 28 14 12 0 12 10 2 10z"/>`;
  return `<svg class="hm-scene pg-scene" viewBox="0 0 400 232" aria-hidden="true">
    ${DEFS}
    <defs>
      <clipPath id="po-clip"><path d="M0 22A22 22 0 0 1 22 0h356a22 22 0 0 1 22 22v210H0z"/></clipPath>
      <linearGradient id="po-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3fb8"/><stop offset=".55" stop-color="#a24ac0"/><stop offset="1" stop-color="#ff9a5a"/></linearGradient>
    </defs>
    <g clip-path="url(#po-clip)">
      <rect width="400" height="232" fill="url(#po-sky)"/>
      <g class="rk-rays" fill="#ffe9a0" fill-opacity=".2">${Array.from({ length: 12 }, (_, i) => `<path d="M200 84 164-260h72z" transform="rotate(${i * 30} 200 84)"/>`).join('')}</g>
      <circle cx="200" cy="84" r="80" fill="url(#hm-glow)"/>
      <g fill="#fff" fill-opacity=".9">${cloud(64, 34, 0.55)}${cloud(346, 26, 0.6)}</g>
      <g class="hm-spark" fill="#fff3bd"><path d="${STAR}" transform="translate(128 40)"/><path d="${STAR}" transform="translate(276 52) scale(.8)"/><path d="${STAR}" transform="translate(24 88) scale(.7)"/><path d="${STAR}" transform="translate(382 92) scale(.7)"/></g>
      <g fill="#ffe3d2">${cloud(10, 190, 1.2)}${cloud(134, 196, 1)}${cloud(266, 196, 1)}${cloud(398, 190, 1.2)}</g>
      ${spots}
      ${dolls[0] ? `<path d="M180 30l-4-19 12 8 12-14 12 14 12-8-4 19z" fill="#ffd23a" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="200" cy="22" r="3" fill="#ff4d8d"/>` : ''}
    </g>
  </svg>`;
}
