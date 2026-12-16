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

export type Flight = 'hearts' | 'cloths' | 'kisses' | 'roses';

function icon(body: string, motion = ''): string {
  const cls = motion ? `emote motion-${motion}` : 'emote';
  return `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
}

export const EMOTES: Emote[] = [
  {
    id: 'jaja',
    name: 'Jajaja',
    shout: 'JAJA',
    svg: icon(`
      <circle cx="32" cy="34" r="22" fill="#ffe14a" stroke="#1a120e" stroke-width="3"/>
      <path d="M17 30c2.4-6 8-6 10 0" fill="none" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
      <path d="M37 30c2.4-6 8-6 10 0" fill="none" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
      <path d="M20 39c2 11 22 11 24 0v-1H20z" fill="#1a120e"/>
      <path d="M24 42c2.2 5 13.6 5 16 0" fill="#ff5a7a"/>
      <ellipse cx="49" cy="44" rx="3" ry="5" fill="#7ecbff" stroke="#1a120e" stroke-width="1.6"/>
    `),
  },
  {
    id: 'fuego',
    name: 'Quemado',
    shout: 'FUEGO',
    svg: icon(`
      <path d="M32 3c3.2 7.2.6 9.4 5.4 15-5.2-2.4-2.6 4.2-5.4 4.2s-.2-6.6-5.4-4.2C31.4 12.4 28.8 10.2 32 3z" fill="#ff5a1f" stroke="#1a120e" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="32" cy="38" r="19" fill="#ffb703" stroke="#1a120e" stroke-width="3"/>
      <path d="M22 36c1.4-3 4.2-3 5.4 0" fill="none" stroke="#1a120e" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M36 36c1.4-3 4.2-3 5.4 0" fill="none" stroke="#1a120e" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M24 46c2.4 4 6 5 8 2" fill="none" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    id: 'lengua',
    name: 'Lengua',
    shout: 'BLEH',
    svg: icon(`
      <circle cx="32" cy="30" r="21" fill="#ffe14a" stroke="#1a120e" stroke-width="3"/>
      <circle cx="23" cy="27" r="2.6" fill="#1a120e"/>
      <circle cx="41" cy="27" r="2.6" fill="#1a120e"/>
      <path d="M20 36h24v5c0 1.4-3 3-12 3s-12-1.6-12-3z" fill="#1a120e"/>
      <ellipse cx="32" cy="48" rx="7" ry="10" fill="#ff4d8d" stroke="#1a120e" stroke-width="2.6"/>
      <path d="M32 40v16" stroke="#d42568" stroke-width="2" stroke-linecap="round"/>
    `),
  },
  {
    id: 'aplauso',
    name: 'Aplauso',
    shout: 'CLAP',
    svg: icon(`
      <path d="M30 18v8M34 14v10M26 22l-4-6" fill="none" stroke="#ffe14a" stroke-width="3" stroke-linecap="round"/>
      <path d="M8 38c1-9 10-14 16-6l3 5V26c0-5 7-7 10-2l2 7 5-7c2-4 8-3 8 2v14c0 11-10 18-24 18S7 50 8 38z" fill="#ffd0a8" stroke="#1a120e" stroke-width="3" stroke-linejoin="round"/>
      <path d="M18 34v8M24 31v12M31 30v12" fill="none" stroke="#1a120e" stroke-width="2" stroke-linecap="round"/>
    `),
  },
  {
    id: 'lloron',
    name: 'Llorón',
    shout: 'LLORA',
    svg: icon(`
      <circle cx="32" cy="32" r="22" fill="#d7f0ff" stroke="#1a120e" stroke-width="3"/>
      <path d="M17 27c3-5 9-5 11 0" fill="none" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
      <path d="M36 27c3-5 9-5 11 0" fill="none" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
      <path d="M22 44c3 5 17 5 20 0" fill="none" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
      <path d="M20 31c1 14 5 18 5 18" fill="none" stroke="#2f9bff" stroke-width="4" stroke-linecap="round"/>
      <path d="M44 31c-1 14-5 18-5 18" fill="none" stroke="#2f9bff" stroke-width="4" stroke-linecap="round"/>
    `),
  },
  {
    id: 'sueno',
    name: 'Siesta',
    shout: 'ZZZ',
    svg: icon(`
      <circle cx="28" cy="38" r="20" fill="#ffe14a" stroke="#1a120e" stroke-width="3"/>
      <path d="M16 36h10M32 36h10" fill="none" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
      <path d="M20 46c3 3 10 3 14 0" fill="none" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
      <path d="M46 28h10l-8 8h10" fill="none" stroke="#7ecbff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M50 12h8l-6 6h8" fill="none" stroke="#7ecbff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    `),
  },
  {
    id: 'gafas',
    name: 'Gafas',
    shout: 'FRÍO',
    svg: icon(`
      <circle cx="32" cy="36" r="22" fill="#ffe14a" stroke="#1a120e" stroke-width="3"/>
      <rect x="13" y="30" width="16" height="11" rx="3" fill="#1a120e"/>
      <rect x="35" y="30" width="16" height="11" rx="3" fill="#1a120e"/>
      <path d="M29 35h6M12 34H8M52 34h4" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
      <path d="M24 50c2.6 3 13.4 3 16 0" fill="none" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    id: 'beso',
    name: 'Beso',
    shout: 'MUACK',
    svg: icon(`
      <circle cx="26" cy="38" r="18" fill="#ffd0e6" stroke="#1a120e" stroke-width="3"/>
      <path d="M18 34c1.2-3 4-3 5 0" fill="none" stroke="#1a120e" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="30" cy="44" rx="5" ry="3.4" fill="#ff4d8d" stroke="#1a120e" stroke-width="2"/>
      <path d="M48 14c-2.6 0-4.4 1.8-5.2 3.6C42 15.8 40.2 14 37.6 14 34.6 14 33 16.4 33 19.2 33 24 43 30 43 30s10-6 10-10.8c0-2.8-1.6-5.2-5-5.2z" fill="#ff2d95" stroke="#1a120e" stroke-width="2"/>
    `),
  },
  {
    id: 'bomba',
    name: 'Bomba',
    shout: 'BOOM',
    svg: icon(`
      <path d="M8 16l7 4M56 16l-7 4M6 36h8M50 36h8M12 54l6-5M52 54l-6-5" stroke="#ff5a1f" stroke-width="3" stroke-linecap="round"/>
      <circle cx="32" cy="34" r="18" fill="#ffe14a" stroke="#1a120e" stroke-width="3"/>
      <circle cx="24" cy="31" r="5" fill="#fff" stroke="#1a120e" stroke-width="2"/>
      <circle cx="40" cy="31" r="5" fill="#fff" stroke="#1a120e" stroke-width="2"/>
      <circle cx="25" cy="32" r="2" fill="#1a120e"/>
      <circle cx="41" cy="32" r="2" fill="#1a120e"/>
      <ellipse cx="32" cy="44" rx="7" ry="4" fill="#1a120e"/>
    `),
  },
  {
    id: 'corona',
    name: 'Corona',
    shout: 'REY',
    svg: icon(`
      <path d="M12 30l7-14 6 9 7-14 7 14 6-9 7 14v4H12z" fill="#ffe14a" stroke="#1a120e" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="20" cy="16" r="2" fill="#ff4d8d"/>
      <circle cx="32" cy="11" r="2" fill="#7ecbff"/>
      <circle cx="44" cy="16" r="2" fill="#ff4d8d"/>
      <circle cx="32" cy="44" r="14" fill="#ffb703" stroke="#1a120e" stroke-width="3"/>
      <circle cx="27" cy="42" r="1.8" fill="#1a120e"/>
      <circle cx="37" cy="42" r="1.8" fill="#1a120e"/>
      <path d="M26 50h12" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    id: 'tomate',
    name: 'Tomate',
    shout: 'TOMA',
    svg: icon(`
      <circle cx="46" cy="50" r="5" fill="#e23b3b" stroke="#1a120e" stroke-width="2"/>
      <circle cx="14" cy="48" r="3.5" fill="#e23b3b" stroke="#1a120e" stroke-width="2"/>
      <circle cx="32" cy="36" r="20" fill="#ef3d3d" stroke="#1a120e" stroke-width="3"/>
      <path d="M32 14c-1 6 2 8 0 12M24 16c3 5 7 6 4 12M40 16c-3 5-7 6-4 12" fill="none" stroke="#2ebd6a" stroke-width="3" stroke-linecap="round"/>
      <path d="M22 34l5 2M42 34l-5 2" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
      <path d="M24 46c2.6 4 13 4 16 0" fill="none" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    id: 'ojos',
    name: 'Ojos',
    shout: '¿EH?',
    svg: icon(`
      <circle cx="32" cy="34" r="22" fill="#ffe14a" stroke="#1a120e" stroke-width="3"/>
      <ellipse cx="22" cy="32" rx="7" ry="6" fill="#fff" stroke="#1a120e" stroke-width="2.2"/>
      <ellipse cx="42" cy="32" rx="7" ry="6" fill="#fff" stroke="#1a120e" stroke-width="2.2"/>
      <circle cx="22" cy="29" r="2.3" fill="#1a120e"/>
      <circle cx="42" cy="29" r="2.3" fill="#1a120e"/>
      <path d="M24 48h16" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    id: 'payaso',
    name: 'Payaso',
    shout: 'CIRCO',
    blurb: 'Menudo show',
    shop: 'coins',
    price: 40,
    svg: icon(`
      <path d="M18 22c3-8 8-8 11-1M46 22c-3-8-8-8-11-1" fill="#2ebd6a" stroke="#1a120e" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="32" cy="36" r="20" fill="#ffe14a" stroke="#1a120e" stroke-width="3"/>
      <circle cx="23" cy="34" r="2.4" fill="#1a120e"/>
      <circle cx="41" cy="34" r="2.4" fill="#1a120e"/>
      <circle cx="32" cy="40" r="4.2" fill="#ff4d8d" stroke="#1a120e" stroke-width="2"/>
      <path d="M20 46c4 6 20 6 24 0" fill="#1a120e"/>
      <path d="M24 46c2 3 14 3 16 0" fill="#fff"/>
    `),
  },
  {
    id: 'rico',
    name: 'Rico',
    shout: 'RICO',
    blurb: 'Me sobra',
    shop: 'coins',
    price: 50,
    svg: icon(`
      <circle cx="32" cy="34" r="22" fill="#ffe9a8" stroke="#1a120e" stroke-width="3"/>
      <circle cx="22" cy="32" r="6" fill="#ffd23a" stroke="#1a120e" stroke-width="2.2"/>
      <circle cx="42" cy="32" r="6" fill="#ffd23a" stroke="#1a120e" stroke-width="2.2"/>
      <path d="M22 29v6M42 29v6" stroke="#1a120e" stroke-width="2" stroke-linecap="round"/>
      <path d="M22 46c3 5 17 5 20 0" fill="none" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    id: 'mago',
    name: 'Mago',
    shout: 'PUF',
    blurb: 'Desaparece',
    shop: 'coins',
    price: 55,
    svg: icon(`
      <path d="M32 4l13 18H19z" fill="#5b2dff" stroke="#1a120e" stroke-width="3" stroke-linejoin="round"/>
      <path d="M14 22h36v6H14z" fill="#5b2dff" stroke="#1a120e" stroke-width="3"/>
      <circle cx="32" cy="44" r="15" fill="#ffe14a" stroke="#1a120e" stroke-width="3"/>
      <circle cx="26" cy="42" r="2" fill="#1a120e"/>
      <circle cx="38" cy="42" r="2" fill="#1a120e"/>
      <path d="M26 50h12" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
      <path d="M48 12l2 3 3 .4-2.4 2 .8 3.2L48 19l-3.4 1.6.8-3.2L43 15.4 46 15z" fill="#ffe14a" stroke="#1a120e" stroke-width="1"/>
    `),
  },
  {
    id: 'pirana',
    name: 'Piraña',
    shout: 'ÑAC',
    blurb: 'A morder',
    shop: 'coins',
    price: 45,
    svg: icon(`
      <circle cx="32" cy="30" r="20" fill="#3ecf6e" stroke="#1a120e" stroke-width="3"/>
      <path d="M18 26l7 3M46 26l-7 3" fill="none" stroke="#1a120e" stroke-width="3" stroke-linecap="round"/>
      <circle cx="24" cy="30" r="2.2" fill="#1a120e"/>
      <circle cx="40" cy="30" r="2.2" fill="#1a120e"/>
      <path d="M16 38h32l-4 16H20z" fill="#fffdf8" stroke="#1a120e" stroke-width="3" stroke-linejoin="round"/>
      <path d="M20 44l4 7 4-7 4 7 4-7 4 7 4-7" fill="none" stroke="#1a120e" stroke-width="2.2" stroke-linejoin="round"/>
    `),
  },
  {
    id: 'corazon',
    name: 'Corazón',
    shout: 'AMOR',
    blurb: 'Lluvia de corazones',
    shop: 'gems',
    price: 3,
    flight: 'hearts',
    svg: icon(`
      <path d="M32 54C14 40 8 30 8 22a12 12 0 0 1 22-6 12 12 0 0 1 22 6c0 8-6 18-20 32z" fill="#ff2d95" stroke="#1a120e" stroke-width="3" stroke-linejoin="round"/>
    `),
  },
  {
    id: 'panuelos',
    name: 'Pañuelos',
    shout: 'OLÉ',
    blurb: 'Pañuelos al aire',
    shop: 'gems',
    price: 3,
    flight: 'cloths',
    svg: icon(`
      <path d="M4 26c5 7 9-5 14 0s9-5 14 0v18c-5-5-9 4-14 0s-9 4-14 0z" fill="#fffdf8" stroke="#1a120e" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 16c5 7 9-5 14 0s9-5 14 0v18c-5-5-9 4-14 0s-9 4-14 0z" fill="#ff8ab5" stroke="#1a120e" stroke-width="3" stroke-linejoin="round"/>
    `),
  },
  {
    id: 'besitos',
    name: 'Besitos',
    shout: 'MUA',
    blurb: 'Besos volando',
    shop: 'gems',
    price: 4,
    flight: 'kisses',
    svg: icon(`
      <path d="M14 34c3-12 14-12 14 0 0-12 11-12 14 0-3 12-14 16-14 16s-11-4-14-16z" fill="#ff4d8d" stroke="#1a120e" stroke-width="3" stroke-linejoin="round"/>
      <path d="M46 14c-2 0-3.4 1.4-4 2.8-.6-1.4-2-2.8-4-2.8-2.4 0-4 1.8-4 4 0 3.6 8 8 8 8s8-4.4 8-8c0-2.2-1.6-4-4-4z" fill="#ff2d95" stroke="#1a120e" stroke-width="1.6"/>
    `),
  },
  {
    id: 'rosas',
    name: 'Rosas',
    shout: 'ROSAS',
    blurb: 'Un ramo volando',
    shop: 'gems',
    price: 4,
    flight: 'roses',
    svg: icon(`
      <path d="M32 58V34" stroke="#2ebd6a" stroke-width="4" stroke-linecap="round"/>
      <path d="M32 44c-8 2-12-4-8-8" fill="none" stroke="#2ebd6a" stroke-width="3" stroke-linecap="round"/>
      <circle cx="32" cy="24" r="12" fill="#e23b3b" stroke="#1a120e" stroke-width="3"/>
      <circle cx="32" cy="24" r="5" fill="#ff8aa0" stroke="#1a120e" stroke-width="2"/>
    `),
  },
];

const REPLACED_FLIGHTS: Record<string, string> = {
  volcan: 'corazon',
  fantasma: 'panuelos',
  disco: 'besitos',
  cohete: 'rosas',
};

export function remapEmote(value: unknown): string {
  const raw = String(value ?? '').toLowerCase().replace(/[^a-z]/g, '');
  return REPLACED_FLIGHTS[raw] || raw;
}

function piece(kind: Flight, index: number): string {
  if (kind === 'hearts') {
    const fill = ['#ff2d95', '#ff5a7a', '#ffd23a', '#ff4d8d'][index % 4];
    return `<svg viewBox="0 0 32 32"><path d="M16 28C6 20 3 15 3 11a6.5 6.5 0 0 1 12-3 6.5 6.5 0 0 1 12 3c0 4-3 9-11 17z" fill="${fill}" stroke="#1a120e" stroke-width="2" stroke-linejoin="round"/></svg>`;
  }
  if (kind === 'cloths') {
    const fill = ['#fffdf8', '#ff8ab5', '#7ecbff', '#ffe14a'][index % 4];
    return `<svg viewBox="0 0 36 32"><path d="M4 8c5 6 9-4 14 0s9-4 14 0v16c-5-4-9 3-14 0s-9 3-14 0z" fill="${fill}" stroke="#1a120e" stroke-width="2" stroke-linejoin="round"/></svg>`;
  }
  if (kind === 'kisses') {
    const fill = index % 2 ? '#ff2d95' : '#ff8ab5';
    return `<svg viewBox="0 0 32 32"><path d="M6 16c2-8 10-8 10 0 0-8 8-8 10 0-2 8-10 10-10 10S8 24 6 16z" fill="${fill}" stroke="#1a120e" stroke-width="2" stroke-linejoin="round"/></svg>`;
  }
  const fill = ['#e23b3b', '#ff4d6a', '#c81e3a', '#ff8aa0'][index % 4];
  return `<svg viewBox="0 0 32 32"><path d="M16 30V16" stroke="#2ebd6a" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="12" r="7" fill="${fill}" stroke="#1a120e" stroke-width="2"/><circle cx="16" cy="12" r="2.4" fill="#fff"/></svg>`;
}

export function flightBits(kind: Flight, count: number): string {
  return Array.from({ length: count }, (_, index) => `<i style="--i:${index}">${piece(kind, index)}</i>`).join('');
}

export function flightHtml(kind: Flight, from: 'you' | 'foe', age: number, shout = ''): string {
  const label = shout ? `<b>${shout}</b>` : '';
  return `<div class="taunt-flight ${kind} from-${from}" style="--pop:${Math.max(0, age)}" aria-hidden="true">${flightBits(kind, 8)}${label}</div>`;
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
