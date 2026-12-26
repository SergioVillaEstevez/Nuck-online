import { ART, burstSvg, moodSvg, type DieMood } from './emote-art.ts';

export interface Emote {
  id: string;
  name: string;
  shout: string;
  svg: string;
  blurb?: string;
  shop?: 'coins' | 'gems';
  price?: number;
  flight?: Flight;
}

export type Flight = 'fireworks' | 'coins' | 'disco' | 'comet' | 'cup' | 'cannon' | 'wheel' | 'storm' | 'weep' | 'blaze' | 'smash' | 'lucky' | 'dizzy' | 'frost' | 'rage' | 'snooze';

export const DICE_FLIGHTS: readonly Flight[] = ['weep', 'blaze', 'smash', 'lucky', 'dizzy', 'frost', 'rage', 'snooze'];

export function isDieShow(flight?: Flight): boolean {
  return !!flight && DICE_FLIGHTS.includes(flight);
}

function icon(body: string): string {
  return `<svg class="emote" viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
}

const LIST: Omit<Emote, 'svg'>[] = [
  { id: 'jaja', name: 'Jajaja', shout: 'JAJA' },
  { id: 'fuego', name: 'Quemado', shout: 'FUEGO' },
  { id: 'lengua', name: 'Lengua', shout: 'BLEH' },
  { id: 'aplauso', name: 'Aplauso', shout: 'CLAP' },
  { id: 'lloron', name: 'Llorón', shout: 'LLORA' },
  { id: 'sueno', name: 'Siesta', shout: 'ZZZ' },
  { id: 'gafas', name: 'Gafas', shout: 'FRÍO' },
  { id: 'beso', name: 'Beso', shout: 'MUACK' },
  { id: 'bomba', name: 'Bomba', shout: 'BOOM' },
  { id: 'corona', name: 'Corona', shout: 'REY' },
  { id: 'tomate', name: 'Tomate', shout: 'TOMA' },
  { id: 'ojos', name: 'Ojos', shout: '¿EH?' },
  { id: 'rabia', name: 'Rabia', shout: 'GRRR' },
  { id: 'guino', name: 'Guiño', shout: 'GUIÑO' },
  { id: 'calaca', name: 'Calaca', shout: 'JEJE' },
  { id: 'estrella', name: 'Estrella', shout: 'TOP' },
  { id: 'rayo', name: 'Rayo', shout: 'ZAS' },
  { id: 'hielo', name: 'Hielo', shout: 'BRR' },
  { id: 'caca', name: 'Caca', shout: 'PUAG' },
  { id: 'arriba', name: 'Arriba', shout: 'BIEN' },
  { id: 'abajo', name: 'Abajo', shout: 'MAL' },
  { id: 'pensar', name: 'Pensar', shout: 'HMM' },
  { id: 'grito', name: 'Grito', shout: 'AHH' },
  { id: 'buu', name: 'Buu', shout: 'BUU' },
  { id: 'ninja', name: 'Ninja', shout: 'SHH' },
  { id: 'pirata', name: 'Pirata', shout: 'ARR' },
  { id: 'diablo', name: 'Diablo', shout: 'MALO' },
  { id: 'fiesta', name: 'Fiesta', shout: 'YEAH' },
  { id: 'palma', name: 'Palma', shout: 'UFF' },
  { id: 'chile', name: 'Chile', shout: 'UF' },
  { id: 'triston', name: 'Tristón', shout: 'BUÁ', blurb: 'Un dado muy triste', shop: 'coins', price: 40 },
  { id: 'corsario', name: 'Pirata', shout: 'ARRR', blurb: 'Parche, pañuelo y sonrisa', shop: 'coins', price: 50 },
  { id: 'ogro', name: 'Ogro', shout: 'UA', blurb: 'Verde, orejudo y sonriente', shop: 'coins', price: 55 },
  { id: 'noel', name: 'Papá Noel', shout: 'JO JO', blurb: 'Gorro, barba y mejillas', shop: 'coins', price: 45 },
  { id: 'fuegos', name: 'Fuegos', shout: 'PIUM', blurb: 'Estallan sobre el rival', shop: 'gems', price: 4, flight: 'fireworks' },
  { id: 'cofre', name: 'Cofre', shout: 'ORO', blurb: 'Se abre y llueve oro', shop: 'gems', price: 4, flight: 'coins' },
  { id: 'bola', name: 'Disco', shout: 'LUZ', blurb: 'La bola y los focos', shop: 'gems', price: 5, flight: 'disco' },
  { id: 'cometa', name: 'Cometa', shout: 'ZUM', blurb: 'Cruza la mesa y golpea', shop: 'gems', price: 5, flight: 'comet' },
  { id: 'cubilete', name: 'Cubilete', shout: 'SUERTE', blurb: 'Agita y suelta los dados', shop: 'gems', price: 5, flight: 'cup' },
  { id: 'canon', name: 'Cañón', shout: 'PAM', blurb: 'Dispara confeti', shop: 'gems', price: 4, flight: 'cannon' },
  { id: 'ruleta', name: 'Ruleta', shout: 'GIRA', blurb: 'Gira y cae en oro', shop: 'gems', price: 5, flight: 'wheel' },
  { id: 'trueno', name: 'Trueno', shout: 'CRAC', blurb: 'Cae un relámpago', shop: 'gems', price: 4, flight: 'storm' },
  { id: 'lloro', name: 'Lloro', shout: 'SNIF', blurb: 'Un dado que se echa a llorar', shop: 'gems', price: 5, flight: 'weep' },
  { id: 'llamas', name: 'Llamas', shout: 'BRASA', blurb: 'Te mira con ojos de fuego', shop: 'gems', price: 5, flight: 'blaze' },
  { id: 'grieta', name: 'Grieta', shout: 'ZAS', blurb: 'Se estrella y se parte', shop: 'gems', price: 5, flight: 'smash' },
  { id: 'suerte', name: 'Suerte', shout: 'SEIS', blurb: 'Rueda y cae de cara', shop: 'gems', price: 5, flight: 'lucky' },
  { id: 'mareo', name: 'Mareo', shout: 'UFO', blurb: 'Se marea al rodar', shop: 'gems', price: 5, flight: 'dizzy' },
  { id: 'escarcha', name: 'Escarcha', shout: 'FRÍO', blurb: 'Se congela al caer', shop: 'gems', price: 5, flight: 'frost' },
  { id: 'furia', name: 'Furia', shout: 'GRR', blurb: 'Echa humo', shop: 'gems', price: 5, flight: 'rage' },
  { id: 'siesta', name: 'Siesta', shout: 'ZZZ', blurb: 'Se duerme en la mesa', shop: 'gems', price: 5, flight: 'snooze' },
];

export const EMOTES: Emote[] = LIST.map((emote) => ({ ...emote, svg: icon(ART[emote.id]!.body) }));

const REPLACED_FLIGHTS: Record<string, string> = {
  volcan: 'fuegos',
  corazon: 'fuegos',
  fantasma: 'cofre',
  panuelos: 'cofre',
  disco: 'bola',
  besitos: 'bola',
  cohete: 'cometa',
  rosas: 'cometa',
  payaso: 'triston',
  rico: 'corsario',
  mago: 'ogro',
  pirana: 'noel',
};

export function remapEmote(value: unknown): string {
  const raw = String(value ?? '').toLowerCase().replace(/[^a-z]/g, '');
  return REPLACED_FLIGHTS[raw] || raw;
}

const SPARK = ['#ff4d8d', '#ffe14a', '#7ecbff', '#ff5a1f', '#c084fc', '#fff', '#2ebd6a'];

function piece(kind: Flight, index: number): string {
  const fill = SPARK[index % SPARK.length];
  if (kind === 'coins') {
    return `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="${index % 2 ? '#7ecbff' : '#ffd23a'}" stroke="#1a120e" stroke-width="2"/><path d="M16 8v16M10 16h12" stroke="#1a120e" stroke-width="2"/></svg>`;
  }
  if (kind === 'comet') {
    return `<svg viewBox="0 0 32 32"><circle cx="10" cy="16" r="6" fill="#ffd23a" stroke="#1a120e" stroke-width="2"/><path d="M14 16c8 1 14 4 16 6-6 0-12-2-16-6z" fill="#ff5a1f"/></svg>`;
  }
  if (kind === 'cup') {
    return `<svg viewBox="0 0 32 32"><rect x="6" y="6" width="20" height="20" rx="3" fill="#fffdf8" stroke="#1a120e" stroke-width="2"/><circle cx="12" cy="12" r="1.6" fill="#1a120e"/><circle cx="20" cy="20" r="1.6" fill="#1a120e"/></svg>`;
  }
  if (kind === 'cannon') {
    return `<svg viewBox="0 0 32 32"><rect x="6" y="8" width="8" height="14" rx="1" fill="${fill}" stroke="#1a120e" stroke-width="1.6" transform="rotate(${index * 18} 16 16)"/></svg>`;
  }
  if (kind === 'storm') {
    return `<svg viewBox="0 0 32 32"><path d="M20 2L8 18h8L12 30l14-18h-8z" fill="#ffe14a" stroke="#1a120e" stroke-width="1.6"/></svg>`;
  }
  return `<svg viewBox="0 0 32 32"><path d="M16 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z" fill="${fill}" stroke="#1a120e" stroke-width="1.4"/></svg>`;
}

export function flightBits(kind: Flight, count: number): string {
  return Array.from({ length: count }, (_, index) => `<i style="--i:${index}">${piece(kind, index)}</i>`).join('');
}

function fireworkBit(index: number): string {
  const fill = SPARK[index % SPARK.length];
  return `<i style="--i:${index}"><svg viewBox="0 0 64 64">
    <g class="fw-rocket"><path d="M30 38c0-18 2-26 2-26s2 8 2 26l-2 7z" fill="${fill}" stroke="#1a120e" stroke-width="2"/><path d="M28 46c2 8 6 8 8 0-2 4-6 4-8 0z" fill="#ff5a1f"/></g>
    <g class="fw-burst" stroke="${fill}" stroke-width="3" stroke-linecap="round"><path d="M32 6v12M32 46v12M6 32h12M46 32h12M12 12l9 9M43 43l9 9M52 12l-9 9M21 43l-9 9"/><circle cx="32" cy="32" r="4" fill="${fill}" stroke="#1a120e" stroke-width="1.4"/></g>
  </svg></i>`;
}

function chestHtml(): string {
  return `<span class="show-piece">${icon(ART.cofre!.body)}</span>`;
}

function discoBall(): string {
  return icon(ART.bola!.body);
}

function cometBody(): string {
  return `<svg viewBox="0 0 120 48"><path d="M108 24C70 20 36 28 4 40c22-6 48-14 70-14 8 10 20 12 34-2z" fill="#ff5a1f"/><path d="M104 24C64 18 34 26 8 36c20-4 44-10 62-8 8 8 18 8 34-4z" fill="#ffe14a"/><circle cx="104" cy="22" r="12" fill="#ffd23a" stroke="#1a120e" stroke-width="3"/><circle cx="100" cy="18" r="4" fill="#fff"/></svg>`;
}

function pipFace(count: number): string {
  const spots: Record<number, string[]> = {
    2: ['tl', 'br'],
    3: ['tl', 'mid', 'br'],
    4: ['tl', 'tr', 'bl', 'br'],
    5: ['tl', 'tr', 'mid', 'bl', 'br'],
    6: ['tl', 'tr', 'ml', 'mr', 'bl', 'br'],
  };
  return (spots[count] || []).map((spot) => `<span class="pip ${spot}"></span>`).join('');
}

export function dieCubeHtml(kind: Flight): string {
  return `<span class="die-scene"><span class="die-spin"><span class="die-cube">
    <span class="df a">${moodSvg(kind as DieMood)}</span>
    <span class="df b">${pipFace(2)}</span>
    <span class="df c">${pipFace(3)}</span>
    <span class="df d">${pipFace(4)}</span>
    <span class="df e">${pipFace(5)}</span>
    <span class="df f">${pipFace(6)}</span>
  </span></span></span>`;
}

function dieExtra(kind: Flight): string {
  if (kind === 'weep') return Array.from({ length: 5 }, (_, index) => `<i class="tear" style="--i:${index}"></i>`).join('');
  if (kind === 'blaze') {
    return Array.from({ length: 7 }, (_, index) => `<i class="spark" style="--i:${index}"><svg viewBox="0 0 32 32"><path d="M16 2c3 8 1 10 6 16 3 4 4 7 4 10a10 10 0 0 1-20 0c0-3 1-6 4-10 5-6 3-8 6-16z" fill="${index % 2 ? '#ffe14a' : '#ff5a1f'}" stroke="#1a120e" stroke-width="2"/></svg></i>`).join('');
  }
  if (kind === 'smash') {
    const shards = Array.from({ length: 6 }, (_, index) => `<i class="shard" style="--i:${index}"></i>`).join('');
    return `<span class="die-hit"></span>${shards}`;
  }
  if (kind === 'dizzy') return Array.from({ length: 4 }, (_, index) => `<i class="swirl" style="--i:${index}"></i>`).join('');
  if (kind === 'frost') return Array.from({ length: 7 }, (_, index) => `<i class="flake" style="--i:${index}"></i>`).join('');
  if (kind === 'rage') return Array.from({ length: 5 }, (_, index) => `<i class="puff" style="--i:${index}"></i>`).join('');
  if (kind === 'snooze') return Array.from({ length: 3 }, (_, index) => `<i class="zee" style="--i:${index}">Z</i>`).join('');
  return Array.from({ length: 6 }, (_, index) => `<i class="spark" style="--i:${index}"><svg viewBox="0 0 32 32"><path d="M16 2l2.2 8.2L26 12l-7.8 1.8L16 22l-2.2-8.2L6 12l7.8-1.8z" fill="#ffe14a" stroke="#1a120e" stroke-width="1.6"/></svg></i>`).join('');
}

export function flightHtml(kind: Flight, from: 'you' | 'foe', age: number, shout = ''): string {
  const label = shout ? `<b>${shout}</b>` : '';
  const open = `<div class="taunt-flight ${kind} from-${from}" style="--pop:${Math.max(0, age)}" aria-hidden="true">`;
  if (isDieShow(kind)) return `${open}${dieCubeHtml(kind)}${dieExtra(kind)}${label}</div>`;
  if (kind === 'fireworks') return `${open}${Array.from({ length: 7 }, (_, index) => fireworkBit(index)).join('')}${label}</div>`;
  if (kind === 'coins') return `${open}${chestHtml()}${flightBits('coins', 10)}${label}</div>`;
  if (kind === 'disco') return `${open}<span class="beams"></span><span class="ball">${discoBall()}</span>${flightBits('disco', 8)}${label}</div>`;
  if (kind === 'comet') return `${open}<span class="comet-body">${cometBody()}</span><span class="shock"></span>${flightBits('comet', 8)}${label}</div>`;
  if (kind === 'cup') return `${open}<span class="cup">${cupHtml()}</span>${flightBits('cup', 6)}${label}</div>`;
  if (kind === 'cannon') return `${open}<span class="cannon">${cannonHtml()}</span>${flightBits('cannon', 14)}${label}</div>`;
  if (kind === 'wheel') return `${open}<span class="wheel">${wheelHtml()}</span>${flightBits('coins', 8)}${label}</div>`;
  return `${open}<span class="flash"></span>${flightBits('storm', 5)}${label}</div>`;
}

function cupHtml(): string {
  return icon(ART.cubilete!.body);
}

function cannonHtml(): string {
  return icon(ART.canon!.body);
}

function wheelHtml(): string {
  return icon(ART.ruleta!.body);
}

export const DEFAULT_POKES = ['jaja', 'fuego', 'lengua', 'aplauso'];

export function clipTaunt(value: unknown): string {
  const id = String(value ?? '').toLowerCase().replace(/[^a-z]/g, '');
  return EMOTES.some((emote) => emote.id === id) ? id : '';
}

export function emoteById(id: string): Emote {
  return EMOTES.find((emote) => emote.id === id) || EMOTES[0];
}

export function emoteOwned(id: string, owned: readonly string[]): boolean {
  const emote = EMOTES.find((item) => item.id === id);
  if (!emote) return false;
  if (!emote.shop) return true;
  return owned.includes(id);
}

export function shopEmotes(kind: 'coins' | 'gems'): Emote[] {
  return EMOTES.filter((emote) => emote.shop === kind);
}

export function loadout(value: unknown, owned: readonly string[] = []): string[] {
  const picked: string[] = [];
  const list = Array.isArray(value) ? value : [];
  for (const item of list) {
    const id = clipTaunt(remapEmote(item));
    if (id && emoteOwned(id, owned) && !picked.includes(id)) picked.push(id);
  }
  const free = EMOTES.filter((emote) => !emote.shop).map((emote) => emote.id);
  for (const id of [...DEFAULT_POKES, ...free]) {
    if (picked.length >= 4) break;
    if (!picked.includes(id)) picked.push(id);
  }
  return picked.slice(0, 4);
}

/** El emoji en grande: estallido, dibujo y grito. */
export function popHtml(emote: Emote): string {
  const letters = [...emote.shout].map((letter, index) => `<span style="--i:${index}">${letter === ' ' ? '&nbsp;' : letter}</span>`).join('');
  return `${burstSvg(ART[emote.id]!.tint)}${emote.svg}<b aria-label="${emote.shout}">${letters}</b>`;
}

/** Los colores del emoji, para la ficha donde se enseña. */
export function tintOf(id: string): string {
  const [light, dark] = ART[id]!.tint;
  return `--lit:${light};--dim:${dark}`;
}
