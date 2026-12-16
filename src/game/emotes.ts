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

function icon(body: string, motion = ''): string {
  const cls = motion ? `emote motion-${motion}` : 'emote';
  return `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
}

const ink = '#1a120e';

export const EMOTES: Emote[] = [
  {
    id: 'jaja',
    name: 'Jajaja',
    shout: 'JAJA',
    svg: icon(`
      <path d="M18 20c2-10 8-12 14-4 6-8 12-6 14 4l4 6H14z" fill="#ff4d8d" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="18" cy="18" r="3" fill="#ffe14a" stroke="${ink}" stroke-width="2"/>
      <circle cx="46" cy="18" r="3" fill="#ffe14a" stroke="${ink}" stroke-width="2"/>
      <circle cx="32" cy="38" r="20" fill="#ffe14a" stroke="${ink}" stroke-width="3"/>
      <path d="M18 36c2-6 7-6 9 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <path d="M37 36c2-6 7-6 9 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <path d="M20 44c2 10 22 10 24 0H20z" fill="${ink}"/>
      <path d="M24 46c2 4 14 4 16 0" fill="#ff5a7a"/>
    `),
  },
  {
    id: 'fuego',
    name: 'Quemado',
    shout: 'FUEGO',
    svg: icon(`
      <path d="M32 2c5 12 1 16 9 24 7 8 11 14 11 22a20 20 0 0 1-40 0c0-8 4-14 11-22 8-8 4-12 9-24z" fill="#ff5a1f" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M32 24c3 7 1 10 5 15 3 4 5 7 5 12a10 10 0 0 1-20 0c0-5 2-8 5-12 4-5 2-8 5-15z" fill="#ffe14a" stroke="${ink}" stroke-width="2.2"/>
      <circle cx="27" cy="42" r="2.2" fill="${ink}"/>
      <circle cx="37" cy="42" r="2.2" fill="${ink}"/>
      <path d="M27 50c2 3 8 3 10 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
    `),
  },
  {
    id: 'lengua',
    name: 'Lengua',
    shout: 'BLEH',
    svg: icon(`
      <circle cx="32" cy="28" r="20" fill="#ffe14a" stroke="${ink}" stroke-width="3"/>
      <circle cx="24" cy="26" r="2.6" fill="${ink}"/>
      <circle cx="40" cy="26" r="2.6" fill="${ink}"/>
      <path d="M20 34h24v4c0 2-4 3-12 3s-12-1-12-3z" fill="${ink}"/>
      <path d="M26 40h12c2 0 4 8 4 14 0 4-3 6-6 6s-6-2-6-6c0-6 2-14-4-14z" fill="#ff4d8d" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M32 42v16" stroke="#d42568" stroke-width="2" stroke-linecap="round"/>
    `),
  },
  {
    id: 'aplauso',
    name: 'Aplauso',
    shout: 'CLAP',
    svg: icon(`
      <path d="M8 34c2-12 14-16 18-4l2 6V22c0-6 8-8 11-2l3 8 6-8c3-5 10-3 10 3v16c0 14-12 22-28 20S6 50 8 34z" fill="#ffd0a8" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M18 32v10M26 30v14M34 30v12" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M14 16l6 6M50 14l-6 6M32 8v8" stroke="#ffe14a" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    id: 'lloron',
    name: 'Llorón',
    shout: 'LLORA',
    svg: icon(`
      <path d="M12 32a12 12 0 0 1 10-16 14 14 0 0 1 24-2 10 10 0 0 1 10 18z" fill="#d7f0ff" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 26c2-4 6-4 7 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M36 26c2-4 6-4 7 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M26 34c2 3 10 3 12 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M20 40c1 10 2 16 2 16M32 42c1 12 2 16 2 16M44 40c1 10 2 16 2 16" fill="none" stroke="#2f9bff" stroke-width="4" stroke-linecap="round"/>
    `),
  },
  {
    id: 'sueno',
    name: 'Siesta',
    shout: 'ZZZ',
    svg: icon(`
      <path d="M42 6A24 24 0 1 0 42 54 18 18 0 1 1 42 6z" fill="#ffe9a8" stroke="${ink}" stroke-width="3"/>
      <path d="M18 32h10" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <path d="M18 42c3 3 8 3 10 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M46 16h12l-10 8h12" fill="none" stroke="#7ecbff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    `),
  },
  {
    id: 'gafas',
    name: 'Gafas',
    shout: 'FRÍO',
    svg: icon(`
      <circle cx="32" cy="36" r="22" fill="#ffe14a" stroke="${ink}" stroke-width="3"/>
      <rect x="10" y="28" width="18" height="14" rx="4" fill="${ink}"/>
      <rect x="36" y="28" width="18" height="14" rx="4" fill="${ink}"/>
      <path d="M28 34h8M10 34H6M54 34h4" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <path d="M22 50c3 4 17 4 20 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    id: 'beso',
    name: 'Beso',
    shout: 'MUACK',
    svg: icon(`
      <path d="M32 58C10 40 6 24 14 16c6-6 14-2 18 6 4-8 12-12 18-6 8 8 4 24-18 42z" fill="#ff4d8d" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M24 30c2-4 6-4 8 0M40 26c2-3 5-3 6 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="32" cy="40" rx="7" ry="5" fill="#ff2d95" stroke="${ink}" stroke-width="2"/>
      <path d="M50 10c-2 0-3.2 1.4-3.8 2.6-.6-1.2-2-2.6-3.8-2.6-2.2 0-3.6 1.6-3.6 3.6 0 3.2 7.4 7.4 7.4 7.4s7.4-4.2 7.4-7.4c0-2-1.4-3.6-3.6-3.6z" fill="#ff2d95" stroke="${ink}" stroke-width="1.6"/>
    `),
  },
  {
    id: 'bomba',
    name: 'Bomba',
    shout: 'BOOM',
    svg: icon(`
      <rect x="30" y="6" width="6" height="10" rx="2" fill="#8a5a12" stroke="${ink}" stroke-width="2"/>
      <circle cx="42" cy="8" r="4" fill="#ff5a1f" stroke="${ink}" stroke-width="2"/>
      <circle cx="32" cy="38" r="20" fill="#2a241c" stroke="${ink}" stroke-width="3"/>
      <circle cx="24" cy="34" r="4.2" fill="#fff"/>
      <circle cx="40" cy="34" r="4.2" fill="#fff"/>
      <circle cx="25" cy="35" r="2" fill="${ink}"/>
      <circle cx="41" cy="35" r="2" fill="${ink}"/>
      <path d="M23 46c3 4 15 4 18 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
    `),
  },
  {
    id: 'corona',
    name: 'Corona',
    shout: 'REY',
    svg: icon(`
      <path d="M6 30l9-18 8 12 9-18 9 18 8-12 9 18v6H6z" fill="#ffe14a" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="15" cy="14" r="2.4" fill="#ff4d8d"/>
      <circle cx="32" cy="8" r="2.4" fill="#7ecbff"/>
      <circle cx="49" cy="14" r="2.4" fill="#ff4d8d"/>
      <path d="M6 36h52v8H6z" fill="#ffb703" stroke="${ink}" stroke-width="3"/>
      <circle cx="32" cy="54" r="8" fill="#ffd0a8" stroke="${ink}" stroke-width="2.4"/>
      <circle cx="29" cy="53" r="1.3" fill="${ink}"/>
      <circle cx="35" cy="53" r="1.3" fill="${ink}"/>
      <path d="M29 58h6" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>
    `),
  },
  {
    id: 'tomate',
    name: 'Tomate',
    shout: 'TOMA',
    svg: icon(`
      <circle cx="32" cy="36" r="20" fill="#ef3d3d" stroke="${ink}" stroke-width="3"/>
      <path d="M32 12c-2 7 2 9 0 14M20 16c5 5 10 6 7 14M44 16c-5 5-10 6-7 14" fill="none" stroke="#2ebd6a" stroke-width="3" stroke-linecap="round"/>
      <path d="M18 32l8 4M46 32l-8 4" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="25" cy="38" r="2.2" fill="${ink}"/>
      <circle cx="39" cy="38" r="2.2" fill="${ink}"/>
      <path d="M24 48h16" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="52" cy="50" r="5" fill="#ef3d3d" stroke="${ink}" stroke-width="2"/>
      <circle cx="10" cy="48" r="3.5" fill="#ef3d3d" stroke="${ink}" stroke-width="2"/>
    `),
  },
  {
    id: 'ojos',
    name: 'Ojos',
    shout: '¿EH?',
    svg: icon(`
      <ellipse cx="18" cy="32" rx="15" ry="18" fill="#fff" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="46" cy="32" rx="15" ry="18" fill="#fff" stroke="${ink}" stroke-width="3"/>
      <circle cx="20" cy="34" r="6" fill="${ink}"/>
      <circle cx="44" cy="34" r="6" fill="${ink}"/>
      <circle cx="22" cy="31" r="2" fill="#fff"/>
      <circle cx="46" cy="31" r="2" fill="#fff"/>
    `),
  },
  {
    id: 'rabia',
    name: 'Rabia',
    shout: 'GRRR',
    svg: icon(`
      <circle cx="32" cy="36" r="22" fill="#ff3b30" stroke="${ink}" stroke-width="3"/>
      <path d="M14 28l12 5M50 28L38 33" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="24" cy="36" r="2.6" fill="${ink}"/>
      <circle cx="40" cy="36" r="2.6" fill="${ink}"/>
      <path d="M20 48h7l-2 5h-4zM33 48h7l-2 5h-4zM27 48h6l-1 5h-4z" fill="#fff" stroke="${ink}" stroke-width="1.4"/>
      <path d="M16 12c3-8 5-6 4 2M44 12c3-8 5-6 4 2" fill="none" stroke="#ffd23a" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    id: 'guino',
    name: 'Guiño',
    shout: 'GUIÑO',
    svg: icon(`
      <circle cx="32" cy="34" r="22" fill="#ffe14a" stroke="${ink}" stroke-width="3"/>
      <path d="M14 32c4-7 10-7 12 0" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="44" cy="32" r="3" fill="${ink}"/>
      <path d="M20 46c4 6 20 4 26-2" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <path d="M46 44c4 2 8 0 10-3" fill="none" stroke="#ff4d8d" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    id: 'calaca',
    name: 'Calaca',
    shout: 'JEJE',
    svg: icon(`
      <circle cx="32" cy="28" r="18" fill="#fff6e8" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="24" cy="28" rx="5" ry="6.5" fill="${ink}"/>
      <ellipse cx="40" cy="28" rx="5" ry="6.5" fill="${ink}"/>
      <path d="M28 38h8l-2 4h-4z" fill="${ink}"/>
      <path d="M16 46h32v8c0 5-7 8-16 8s-16-3-16-8z" fill="#fff6e8" stroke="${ink}" stroke-width="3"/>
      <path d="M20 50h4M28 50h4M36 50h4M24 56h4M32 56h4" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
    `),
  },
  {
    id: 'estrella',
    name: 'Estrella',
    shout: 'TOP',
    svg: icon(`
      <path d="M32 4l7.2 16.2L56 22l-13 11.2L46.4 50 32 41.2 17.6 50 21 33.2 8 22l16.8-1.8z" fill="#ffe14a" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="26" cy="28" r="2.2" fill="${ink}"/>
      <circle cx="38" cy="28" r="2.2" fill="${ink}"/>
      <path d="M26 36c2 3 10 3 12 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
    `),
  },
  {
    id: 'rayo',
    name: 'Rayo',
    shout: 'ZAS',
    svg: icon(`
      <path d="M38 2L12 36h16L22 62l30-38H34z" fill="#ffe14a" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="30" cy="34" r="2" fill="${ink}"/>
      <circle cx="40" cy="32" r="2" fill="${ink}"/>
      <path d="M30 42c2 2 8 2 10 0" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
    `),
  },
  {
    id: 'hielo',
    name: 'Hielo',
    shout: 'BRR',
    svg: icon(`
      <rect x="12" y="14" width="40" height="40" rx="8" fill="#bfe9ff" stroke="${ink}" stroke-width="3"/>
      <path d="M12 28h40M12 40h40M26 14v40M40 14v40" stroke="#fff" stroke-width="2.2"/>
      <path d="M22 32c2-4 6-4 7 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M35 32c2-4 6-4 7 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M26 46c2 2 10 1 14-2" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
    `),
  },
  {
    id: 'caca',
    name: 'Caca',
    shout: 'PUAG',
    svg: icon(`
      <ellipse cx="32" cy="54" rx="18" ry="6" fill="#8a5a12" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="32" cy="44" rx="14" ry="9" fill="#c4842a" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="32" cy="32" rx="11" ry="8" fill="#c4842a" stroke="${ink}" stroke-width="3"/>
      <circle cx="32" cy="20" r="8" fill="#c4842a" stroke="${ink}" stroke-width="3"/>
      <circle cx="29" cy="19" r="1.5" fill="${ink}"/>
      <circle cx="35" cy="19" r="1.5" fill="${ink}"/>
      <path d="M29 23c1.4 1.6 4.6 1.6 6 0" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>
    `),
  },
  {
    id: 'arriba',
    name: 'Arriba',
    shout: 'BIEN',
    svg: icon(`
      <circle cx="32" cy="34" r="24" fill="#2ebd6a" stroke="${ink}" stroke-width="3"/>
      <path d="M30 48V30c0-5 8-7 10-2l2 8h6c4 0 5 4 4 8l-3 10c-1 3-4 4-7 4H30z" fill="#ffd0a8" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M30 36h-8c-3 0-4 2-4 5v6c0 3 1 5 4 5h8" fill="#ffd0a8" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
    `),
  },
  {
    id: 'abajo',
    name: 'Abajo',
    shout: 'MAL',
    svg: icon(`
      <circle cx="32" cy="34" r="24" fill="#ff4d6a" stroke="${ink}" stroke-width="3"/>
      <path d="M20 16h18c3 0 5 2 5 5v8H20z" fill="#ffd0a8" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M24 29h10v14c0 6-10 8-12 2l-4-8c-2-4 0-8 6-8z" fill="#ffd0a8" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
    `),
  },
  {
    id: 'pensar',
    name: 'Pensar',
    shout: 'HMM',
    svg: icon(`
      <circle cx="28" cy="30" r="18" fill="#ffe14a" stroke="${ink}" stroke-width="3"/>
      <circle cx="22" cy="26" r="2.2" fill="${ink}"/>
      <circle cx="32" cy="24" r="2.2" fill="${ink}"/>
      <path d="M20 36c2 2 8 2 10 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M34 40c8 2 12 10 8 16" fill="#ffd0a8" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="48" cy="16" r="4" fill="none" stroke="${ink}" stroke-width="2.4"/>
      <circle cx="56" cy="8" r="2.4" fill="none" stroke="${ink}" stroke-width="2"/>
    `),
  },
  {
    id: 'grito',
    name: 'Grito',
    shout: 'AHH',
    svg: icon(`
      <ellipse cx="32" cy="34" rx="18" ry="26" fill="#f3d2b3" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="24" cy="28" rx="4" ry="7" fill="${ink}"/>
      <ellipse cx="40" cy="28" rx="4" ry="7" fill="${ink}"/>
      <ellipse cx="32" cy="46" rx="7" ry="10" fill="${ink}"/>
      <ellipse cx="32" cy="48" rx="3" ry="4" fill="#ff5a7a"/>
    `),
  },
  {
    id: 'buu',
    name: 'Buu',
    shout: 'BUU',
    svg: icon(`
      <path d="M10 36C10 18 18 8 32 8s22 10 22 28v18l-7-7-7 7-7-7-7 7-7-7-9 7z" fill="#fffdf8" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="24" cy="32" r="3.2" fill="${ink}"/>
      <circle cx="40" cy="32" r="3.2" fill="${ink}"/>
      <ellipse cx="32" cy="44" rx="5" ry="7" fill="${ink}"/>
    `),
  },
  {
    id: 'ninja',
    name: 'Ninja',
    shout: 'SHH',
    svg: icon(`
      <circle cx="32" cy="36" r="22" fill="#2c261f" stroke="${ink}" stroke-width="3"/>
      <path d="M8 30h48v14H8z" fill="${ink}"/>
      <path d="M22 37h6M36 37h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <path d="M16 16h32l-6 10H22z" fill="#e23b3b" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="32" cy="20" r="2" fill="#ffe14a"/>
    `),
  },
  {
    id: 'pirata',
    name: 'Pirata',
    shout: 'ARR',
    svg: icon(`
      <circle cx="32" cy="38" r="20" fill="#ffd0a8" stroke="${ink}" stroke-width="3"/>
      <path d="M10 30c8-16 36-16 44 0v8H10z" fill="#e23b3b" stroke="${ink}" stroke-width="3"/>
      <path d="M18 36h16l-3 10H21z" fill="${ink}"/>
      <circle cx="44" cy="40" r="2.4" fill="${ink}"/>
      <path d="M22 52c3 3 17 3 20 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="48" cy="54" r="3.2" fill="#ffe14a" stroke="${ink}" stroke-width="1.6"/>
    `),
  },
  {
    id: 'diablo',
    name: 'Diablo',
    shout: 'MALO',
    svg: icon(`
      <circle cx="32" cy="38" r="20" fill="#e23b3b" stroke="${ink}" stroke-width="3"/>
      <path d="M14 24l8 12 4-10M50 24l-8 12-4-10" fill="${ink}"/>
      <circle cx="24" cy="38" r="2.6" fill="#ffe14a"/>
      <circle cx="40" cy="38" r="2.6" fill="#ffe14a"/>
      <path d="M22 48c3 5 17 5 20 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <path d="M28 50c1.2 5 6.8 5 8 0" fill="${ink}"/>
    `),
  },
  {
    id: 'fiesta',
    name: 'Fiesta',
    shout: 'YEAH',
    svg: icon(`
      <path d="M12 54l14-36 18 7L28 58z" fill="#ff4d8d" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M18 46l12-5M20 38l12-5" stroke="#ffe14a" stroke-width="3" stroke-linecap="round"/>
      <circle cx="44" cy="16" r="4" fill="#ffe14a" stroke="${ink}" stroke-width="2"/>
      <circle cx="54" cy="24" r="3" fill="#7ecbff" stroke="${ink}" stroke-width="2"/>
      <circle cx="50" cy="8" r="2.6" fill="#2ebd6a" stroke="${ink}" stroke-width="2"/>
      <path d="M34 20l8-8M40 28l10-4" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
    `),
  },
  {
    id: 'palma',
    name: 'Palma',
    shout: 'UFF',
    svg: icon(`
      <circle cx="30" cy="36" r="20" fill="#ffe14a" stroke="${ink}" stroke-width="3"/>
      <path d="M18 24c2 10 8 16 16 16 2 8 12 12 18 6 2 8-4 16-14 16-14 0-24-10-20-38z" fill="#ffd0a8" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 22v12M30 18v14M38 22v12" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
    `),
  },
  {
    id: 'chile',
    name: 'Chile',
    shout: 'UF',
    svg: icon(`
      <path d="M36 10c10 2 12 10 8 16 12 4 14 20 4 30-8 10-20 10-26 2-8-12-4-28 4-36 2-8 6-14 10-12z" fill="#e23b3b" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M36 10c2-8 10-8 10 0" fill="none" stroke="#2ebd6a" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="30" cy="34" r="2.2" fill="${ink}"/>
      <path d="M36 32c3 2 3 5 0 6" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="22" cy="28" rx="2.2" ry="3.4" fill="#7ecbff" stroke="${ink}" stroke-width="1.4"/>
    `),
  },
  {
    id: 'payaso',
    name: 'Payaso',
    shout: 'WOO',
    blurb: 'El alma de la fiesta',
    shop: 'coins',
    price: 40,
    svg: icon(`
      <rect x="4" y="10" width="6" height="6" fill="#ffe14a" stroke="${ink}" stroke-width="1.4" transform="rotate(18 7 13)"/>
      <circle cx="58" cy="16" r="3" fill="#7ecbff" stroke="${ink}" stroke-width="1.4"/>
      <path d="M22 20 32 4l10 16z" fill="#ff4d8d" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M24 14h16" stroke="#ffe14a" stroke-width="3"/>
      <circle cx="32" cy="5" r="3" fill="#ffe14a" stroke="${ink}" stroke-width="1.6"/>
      <path d="M14 30c2-8 6-8 8-2M50 30c-2-8-6-8-8-2" fill="#2ebd6a" stroke="${ink}" stroke-width="2"/>
      <circle cx="32" cy="40" r="18" fill="#fffdf8" stroke="${ink}" stroke-width="3"/>
      <circle cx="24" cy="38" r="3.4" fill="#5b2dff" stroke="${ink}" stroke-width="1.4"/>
      <circle cx="40" cy="38" r="3.4" fill="#2ebd6a" stroke="${ink}" stroke-width="1.4"/>
      <circle cx="32" cy="46" r="4.2" fill="#ff2d95" stroke="${ink}" stroke-width="1.8"/>
      <path d="M20 52c4 7 20 7 24 0" fill="${ink}"/>
      <path d="M24 52c2.4 3.4 13 3.4 16 0" fill="#fff"/>
      <ellipse cx="54" cy="46" rx="6" ry="8" fill="#7ecbff" stroke="${ink}" stroke-width="2"/>
      <path d="M54 54c0 4-2 6-2 8" fill="none" stroke="${ink}" stroke-width="1.6"/>
    `),
  },
  {
    id: 'rico',
    name: 'Rico',
    shout: 'RICO',
    blurb: 'Invito yo',
    shop: 'coins',
    price: 50,
    svg: icon(`
      <rect x="4" y="14" width="14" height="8" rx="1" fill="#2ebd6a" stroke="${ink}" stroke-width="1.5" transform="rotate(-24 11 18)"/>
      <rect x="48" y="8" width="12" height="7" rx="1" fill="#2ebd6a" stroke="${ink}" stroke-width="1.4" transform="rotate(16 54 12)"/>
      <path d="M16 22l4-8 5 6 4-8 4 8 5-6 4 8H16z" fill="#ffd23a" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="32" cy="40" r="18" fill="#ffe14a" stroke="${ink}" stroke-width="3"/>
      <rect x="14" y="34" width="14" height="8" rx="2" fill="${ink}"/>
      <rect x="36" y="34" width="14" height="8" rx="2" fill="${ink}"/>
      <path d="M28 38h8" stroke="${ink}" stroke-width="2.6"/>
      <path d="M22 48c3 4 17 4 20 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M22 52c4 5 16 5 20 0" fill="none" stroke="#ffd23a" stroke-width="3.2"/>
      <circle cx="32" cy="57" r="3" fill="#ffd23a" stroke="${ink}" stroke-width="1.5"/>
    `),
  },
  {
    id: 'mago',
    name: 'Mago',
    shout: 'PUF',
    blurb: 'Sombrero de confeti',
    shop: 'coins',
    price: 55,
    svg: icon(`
      <circle cx="16" cy="8" r="3" fill="#ff4d8d" stroke="${ink}" stroke-width="1.4"/>
      <rect x="44" y="4" width="5" height="5" fill="#ffe14a" stroke="${ink}" stroke-width="1.3" transform="rotate(20 46 6)"/>
      <circle cx="36" cy="2" r="2.2" fill="#7ecbff" stroke="${ink}" stroke-width="1.2"/>
      <path d="M32 4 46 22H18z" fill="#5b2dff" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M8 22h48v8H8z" fill="#ff4d8d" stroke="${ink}" stroke-width="3"/>
      <circle cx="32" cy="46" r="15" fill="#ffe14a" stroke="${ink}" stroke-width="3"/>
      <path d="M20 42c2-4 6-4 8 0M36 42c2-4 6-4 8 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M22 52c3 5 17 5 20 0H22z" fill="${ink}"/>
      <path d="M26 52c2 2.6 10 2.6 12 0" fill="#ff5a7a"/>
      <path d="M50 8l2 4 4 .4-3 2.4.8 3.6L50 16.6 46.2 18.4l.8-3.6L44 12.4l4-.4z" fill="#ffe14a" stroke="${ink}" stroke-width="1"/>
    `),
  },
  {
    id: 'pirana',
    name: 'Piraña',
    shout: 'ÑAC',
    blurb: 'Con gorro de fiesta',
    shop: 'coins',
    price: 45,
    svg: icon(`
      <path d="M24 16 32 2l8 14z" fill="#ff4d8d" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M26 10h12" stroke="#ffe14a" stroke-width="2.4"/>
      <circle cx="32" cy="3" r="2.6" fill="#ffe14a" stroke="${ink}" stroke-width="1.3"/>
      <circle cx="32" cy="26" r="15" fill="#3ecf6e" stroke="${ink}" stroke-width="3"/>
      <circle cx="24" cy="24" r="2.4" fill="${ink}"/>
      <path d="M38 22c3-4 8-2 8 2" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M22 32l10 3 10-3-10 3-10 3 10-3z" fill="#ff2d95" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M12 38h40l-5 18H17z" fill="#fffdf8" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M18 46l5 8 5-8 5 8 5-8 5 8 5-8" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
      <circle cx="28" cy="50" r="1.7" fill="#ff4d8d"/>
      <circle cx="38" cy="52" r="1.7" fill="#ffe14a"/>
    `),
  },
  {
    id: 'fuegos',
    name: 'Fuegos',
    shout: 'PIUM',
    blurb: 'Estallan sobre el rival',
    shop: 'gems',
    price: 4,
    flight: 'fireworks',
    svg: icon(`
      <circle cx="32" cy="34" r="26" fill="#1b1440" stroke="${ink}" stroke-width="3"/>
      <circle cx="14" cy="18" r="1.3" fill="#fff"/>
      <circle cx="48" cy="16" r="1.2" fill="#ffe14a"/>
      <circle cx="50" cy="46" r="1.3" fill="#7ecbff"/>
      <path d="M12 30l1.2 2.6 2.8.4-2.1 1.8.6 2.8-2.5-1.5-2.5 1.5.6-2.8-2.1-1.8 2.8-.4z" fill="#ff4d8d"/>
      <path d="M48 24l1.3 2.8 3 .4-2.3 2 .7 3-2.7-1.6-2.7 1.6.7-3-2.3-2 3-.4z" fill="#ffe14a"/>
      <path d="M30 58c0-16 2-26 2-26s2 10 2 26l-2 4z" fill="#ffd23a" stroke="${ink}" stroke-width="2"/>
      <path d="M32 32c-7 2-9 8-9 8 4 0 9-2 9-2s5 2 9 2c0 0-2-6-9-8z" fill="#ff4d8d" stroke="${ink}" stroke-width="2"/>
      <path class="flick" d="M29 58c1.6 6 4.4 6 6 0-1.6 3-4.4 3-6 0z" fill="#ff5a1f"/>
      <circle cx="32" cy="46" r="2.2" fill="#fff" stroke="${ink}" stroke-width="1.2"/>
    `),
  },
  {
    id: 'cofre',
    name: 'Cofre',
    shout: 'ORO',
    blurb: 'Se abre y llueve oro',
    shop: 'gems',
    price: 4,
    flight: 'coins',
    svg: icon(`
      <circle cx="10" cy="12" r="3" fill="#ffd23a" stroke="${ink}" stroke-width="1.4"/>
      <circle cx="54" cy="14" r="2.4" fill="#7ecbff" stroke="${ink}" stroke-width="1.3"/>
      <g class="lid">
        <path d="M10 30c0-12 10-18 22-18s22 6 22 18v6H10z" fill="#ffd23a" stroke="${ink}" stroke-width="3"/>
        <circle cx="32" cy="24" r="4" fill="#7ecbff" stroke="${ink}" stroke-width="2"/>
      </g>
      <path d="M8 36h48v16c0 4-4 6-8 6H16c-4 0-8-2-8-6z" fill="#c4842a" stroke="${ink}" stroke-width="3"/>
      <path d="M8 44h48" stroke="#ffe9a8" stroke-width="3"/>
      <circle cx="32" cy="50" r="4" fill="#ffd23a" stroke="${ink}" stroke-width="2"/>
      <path d="M32 47v6M29 50h6" stroke="${ink}" stroke-width="1.4"/>
    `),
  },
  {
    id: 'bola',
    name: 'Disco',
    shout: 'LUZ',
    blurb: 'La bola y los focos',
    shop: 'gems',
    price: 5,
    flight: 'disco',
    svg: icon(`
      <path d="M32 4l5 8H27z" fill="#ffd23a" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M24 12h16" stroke="${ink}" stroke-width="2"/>
      <circle cx="32" cy="36" r="20" fill="#241833" stroke="#ffd23a" stroke-width="3"/>
      <g class="facets">
        <rect x="22" y="24" width="7" height="6" fill="#ff4d8d"/>
        <rect x="30" y="24" width="7" height="6" fill="#7ecbff"/>
        <rect x="38" y="24" width="6" height="6" fill="#ffe14a"/>
        <rect x="18" y="32" width="7" height="6" fill="#fff"/>
        <rect x="26" y="32" width="7" height="6" fill="#ffd23a"/>
        <rect x="34" y="32" width="7" height="6" fill="#ff4d8d"/>
        <rect x="42" y="32" width="6" height="6" fill="#7ecbff"/>
        <rect x="22" y="40" width="7" height="6" fill="#7ecbff"/>
        <rect x="30" y="40" width="7" height="6" fill="#fff"/>
        <rect x="38" y="40" width="6" height="6" fill="#ff4d8d"/>
      </g>
    `),
  },
  {
    id: 'cometa',
    name: 'Cometa',
    shout: 'ZUM',
    blurb: 'Cruza la mesa y golpea',
    shop: 'gems',
    price: 5,
    flight: 'comet',
    svg: icon(`
      <circle cx="14" cy="14" r="1.4" fill="#fff"/>
      <circle cx="22" cy="28" r="1.2" fill="#ffe14a"/>
      <path d="M58 50C40 46 24 36 16 22c8 2 16 8 22 8 2 8 8 14 20 20z" fill="#ff5a1f" opacity="0.9"/>
      <path class="flick" d="M54 52C36 44 22 32 18 20c6 4 14 8 16 8 4 8 10 14 20 24z" fill="#ffe14a"/>
      <circle cx="16" cy="18" r="9" fill="#ffd23a" stroke="${ink}" stroke-width="3"/>
      <circle cx="13" cy="16" r="3" fill="#fff6e8"/>
      <path d="M8 8l2 4M24 6l-1 4M6 22l4 1" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
    `),
  },
  {
    id: 'cubilete',
    name: 'Cubilete',
    shout: 'SUERTE',
    blurb: 'Agita y suelta los dados',
    shop: 'gems',
    price: 5,
    flight: 'cup',
    svg: icon(`
      <circle cx="32" cy="34" r="26" fill="#1b1440" stroke="${ink}" stroke-width="3"/>
      <g class="shake">
        <path d="M18 24h28l-4 28H22z" fill="#5b2dff" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M16 22h32v6H16z" fill="#ffd23a" stroke="${ink}" stroke-width="2.4"/>
        <rect x="24" y="36" width="10" height="10" rx="2" fill="#fffdf8" stroke="${ink}" stroke-width="1.6"/>
        <circle cx="29" cy="41" r="1.2" fill="${ink}"/>
        <rect x="34" y="30" width="9" height="9" rx="2" fill="#ffe14a" stroke="${ink}" stroke-width="1.6" transform="rotate(12 38 34)"/>
      </g>
    `),
  },
  {
    id: 'canon',
    name: 'Cañón',
    shout: 'PAM',
    blurb: 'Dispara confeti',
    shop: 'gems',
    price: 4,
    flight: 'cannon',
    svg: icon(`
      <circle cx="32" cy="36" r="26" fill="#1b1440" stroke="${ink}" stroke-width="3"/>
      <rect x="8" y="14" width="5" height="5" fill="#ff4d8d" transform="rotate(20 10 16)"/>
      <rect x="16" y="8" width="4" height="4" fill="#ffe14a"/>
      <rect x="22" y="16" width="4" height="4" fill="#7ecbff" transform="rotate(-16 24 18)"/>
      <path d="M14 40h28c4 0 8-3 8-8v-2H14z" fill="#ffd23a" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="18" cy="36" r="7" fill="#c4842a" stroke="${ink}" stroke-width="2.4"/>
      <path d="M12 46h22v6H16z" fill="#5b2dff" stroke="${ink}" stroke-width="2"/>
      <circle cx="46" cy="22" r="2" fill="#fff"/>
    `),
  },
  {
    id: 'ruleta',
    name: 'Ruleta',
    shout: 'GIRA',
    blurb: 'Gira y cae en oro',
    shop: 'gems',
    price: 5,
    flight: 'wheel',
    svg: icon(`
      <path d="M32 6l4 8H28z" fill="#ff4d8d" stroke="${ink}" stroke-width="1.6"/>
      <g class="wheel-face">
        <path d="M32 14 L50 32 L32 32z" fill="#ffd23a"/>
        <path d="M50 32 L32 50 L32 32z" fill="#ff4d8d"/>
        <path d="M32 50 L14 32 L32 32z" fill="#7ecbff"/>
        <path d="M14 32 L32 14 L32 32z" fill="#5b2dff"/>
        <circle cx="32" cy="32" r="18" fill="none" stroke="${ink}" stroke-width="3"/>
      </g>
      <circle cx="32" cy="32" r="6" fill="#ffd23a" stroke="${ink}" stroke-width="2"/>
    `),
  },
  {
    id: 'trueno',
    name: 'Trueno',
    shout: 'CRAC',
    blurb: 'Cae un relámpago',
    shop: 'gems',
    price: 4,
    flight: 'storm',
    svg: icon(`
      <circle cx="32" cy="34" r="26" fill="#1b1440" stroke="${ink}" stroke-width="3"/>
      <path class="flick" d="M36 8L18 34h12L24 58l22-30H34z" fill="#ffe14a" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M46 18l-8 12h6l-4 10 10-14h-6z" fill="#7ecbff" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>
    `),
  },
  {
    id: 'lloro',
    name: 'Lloro',
    shout: 'SNIF',
    blurb: 'Un dado que se echa a llorar',
    shop: 'gems',
    price: 5,
    flight: 'weep',
    svg: icon(`
      <rect x="8" y="8" width="48" height="48" rx="12" fill="#fff6e8" stroke="${ink}" stroke-width="3"/>
      <path d="M16 22c4 4 8 4 10 0M38 22c2 4 6 4 10 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="22" cy="30" r="3.2" fill="${ink}"/>
      <circle cx="42" cy="30" r="3.2" fill="${ink}"/>
      <path d="M20 48c4-7 20-7 24 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <path class="flick" d="M46 34c2 6 1 10-2 14 4-1 6-6 4-10-1-3-2-5-2-4z" fill="#7ecbff" stroke="${ink}" stroke-width="1.4"/>
    `),
  },
  {
    id: 'llamas',
    name: 'Llamas',
    shout: 'BRASA',
    blurb: 'Te mira con ojos de fuego',
    shop: 'gems',
    price: 5,
    flight: 'blaze',
    svg: icon(`
      <rect x="8" y="10" width="48" height="48" rx="12" fill="#ff7a1a" stroke="${ink}" stroke-width="3"/>
      <path class="flick" d="M18 30c2-10 8-12 8-4 2-8 8-6 8 2 0 6-4 10-8 10s-8-4-8-8z" fill="#ffe14a" stroke="${ink}" stroke-width="1.6"/>
      <path class="flick" d="M34 30c2-10 8-12 8-4 2-8 8-6 8 2 0 6-4 10-8 10s-8-4-8-8z" fill="#ff5a1f" stroke="${ink}" stroke-width="1.6"/>
      <path d="M20 46c4 8 20 8 24 0H20z" fill="${ink}"/>
      <path d="M26 48c2 3 10 3 12 0" fill="#ff5a7a"/>
    `),
  },
  {
    id: 'grieta',
    name: 'Grieta',
    shout: 'ZAS',
    blurb: 'Se estrella y se parte',
    shop: 'gems',
    price: 5,
    flight: 'smash',
    svg: icon(`
      <rect x="8" y="8" width="48" height="48" rx="12" fill="#fff6e8" stroke="${ink}" stroke-width="3"/>
      <path d="M14 22c6-5 10-1 12 2M38 24c2-3 6-7 12-2" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M18 32h10M36 32h10" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M22 46h20" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M34 10l-6 16 8 2-4 24" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
    `),
  },
  {
    id: 'suerte',
    name: 'Suerte',
    shout: 'SEIS',
    blurb: 'Rueda y cae de cara',
    shop: 'gems',
    price: 5,
    flight: 'lucky',
    svg: icon(`
      <rect x="8" y="8" width="48" height="48" rx="12" fill="#ffd23a" stroke="${ink}" stroke-width="3"/>
      <circle cx="22" cy="28" r="3.4" fill="${ink}"/>
      <circle cx="42" cy="28" r="3.4" fill="${ink}"/>
      <circle cx="20.6" cy="26.6" r="1.1" fill="#fff"/>
      <circle cx="40.6" cy="26.6" r="1.1" fill="#fff"/>
      <path d="M20 40c3 8 21 8 24 0H20z" fill="${ink}"/>
      <path d="M26 44c2 3 10 3 12 0" fill="#ff5a7a"/>
      <path d="M32 8l1.2 3.2 3.4.3-2.6 2 .8 3.2L32 15.2 29.2 16.7l.8-3.2-2.6-2 3.4-.3z" fill="#fff" stroke="${ink}" stroke-width="1"/>
    `),
  },
  {
    id: 'mareo',
    name: 'Mareo',
    shout: 'UFO',
    blurb: 'Se marea al rodar',
    shop: 'gems',
    price: 5,
    flight: 'dizzy',
    svg: icon(`
      <rect x="8" y="8" width="48" height="48" rx="12" fill="#fff6e8" stroke="${ink}" stroke-width="3"/>
      <circle cx="22" cy="28" r="6" fill="none" stroke="#5b2dff" stroke-width="2.4"/>
      <circle cx="22" cy="28" r="2" fill="#5b2dff"/>
      <circle cx="42" cy="28" r="6" fill="none" stroke="#5b2dff" stroke-width="2.4"/>
      <circle cx="42" cy="28" r="2" fill="#5b2dff"/>
      <path d="M22 46c2-3 6 3 10-2 4 5 8 1 10-3" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
    `),
  },
  {
    id: 'escarcha',
    name: 'Escarcha',
    shout: 'FRÍO',
    blurb: 'Se congela al caer',
    shop: 'gems',
    price: 5,
    flight: 'frost',
    svg: icon(`
      <rect x="8" y="8" width="48" height="48" rx="12" fill="#d7f3ff" stroke="${ink}" stroke-width="3"/>
      <circle cx="22" cy="28" r="3.2" fill="#1a4a6e"/>
      <circle cx="42" cy="28" r="3.2" fill="#1a4a6e"/>
      <circle cx="32" cy="44" r="4" fill="none" stroke="#1a4a6e" stroke-width="2.6"/>
      <path d="M32 10v8M28 14h8M14 16l4 4M50 16l-4 4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    `),
  },
  {
    id: 'furia',
    name: 'Furia',
    shout: 'GRR',
    blurb: 'Echa humo',
    shop: 'gems',
    price: 5,
    flight: 'rage',
    svg: icon(`
      <rect x="8" y="8" width="48" height="48" rx="12" fill="#e23b3b" stroke="${ink}" stroke-width="3"/>
      <path d="M14 22c6-6 10 0 12 3M38 25c2-3 6-9 12-3" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="22" cy="32" r="3" fill="${ink}"/>
      <circle cx="42" cy="32" r="3" fill="${ink}"/>
      <path d="M20 44h24v6c0 4-6 6-12 6s-12-2-12-6z" fill="${ink}"/>
      <path d="M26 48h12" stroke="#fff" stroke-width="2"/>
      <circle cx="16" cy="12" r="4" fill="#d7d2cc" stroke="${ink}" stroke-width="1.4"/>
      <circle cx="48" cy="14" r="3" fill="#d7d2cc" stroke="${ink}" stroke-width="1.3"/>
    `),
  },
  {
    id: 'siesta',
    name: 'Siesta',
    shout: 'ZZZ',
    blurb: 'Se duerme en la mesa',
    shop: 'gems',
    price: 5,
    flight: 'snooze',
    svg: icon(`
      <rect x="8" y="8" width="48" height="48" rx="12" fill="#efe6ff" stroke="${ink}" stroke-width="3"/>
      <path d="M16 30h12M36 30h12" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="32" cy="46" r="4" fill="none" stroke="${ink}" stroke-width="2.6"/>
      <path d="M46 12h10l-10 8h10" fill="none" stroke="#5b2dff" stroke-width="2.2" stroke-linejoin="round"/>
    `),
  },
];

const REPLACED_FLIGHTS: Record<string, string> = {
  volcan: 'fuegos',
  corazon: 'fuegos',
  fantasma: 'cofre',
  panuelos: 'cofre',
  disco: 'bola',
  besitos: 'bola',
  cohete: 'cometa',
  rosas: 'cometa',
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
  return `<span class="show-piece"><svg viewBox="0 0 80 64">
    <g class="lid"><path d="M8 30c0-14 14-22 32-22s32 8 32 22v8H8z" fill="#ffd23a" stroke="#1a120e" stroke-width="3"/><circle cx="40" cy="26" r="5" fill="#7ecbff" stroke="#1a120e" stroke-width="2"/></g>
    <path d="M6 38h68v18c0 5-6 8-12 8H18c-6 0-12-3-12-8z" fill="#c4842a" stroke="#1a120e" stroke-width="3"/>
    <path d="M6 48h68" stroke="#ffe9a8" stroke-width="4"/>
    <circle cx="40" cy="52" r="5" fill="#ffd23a" stroke="#1a120e" stroke-width="2"/>
  </svg></span>`;
}

function discoBall(): string {
  return `<svg viewBox="0 0 64 64"><path d="M32 2l6 9H26z" fill="#ffd23a" stroke="#1a120e" stroke-width="2"/><circle cx="32" cy="36" r="22" fill="#241833" stroke="#ffd23a" stroke-width="3"/><g class="facets"><rect x="20" y="22" width="8" height="7" fill="#ff4d8d"/><rect x="29" y="22" width="8" height="7" fill="#7ecbff"/><rect x="38" y="22" width="8" height="7" fill="#ffe14a"/><rect x="16" y="31" width="8" height="7" fill="#fff"/><rect x="25" y="31" width="8" height="7" fill="#ffd23a"/><rect x="34" y="31" width="8" height="7" fill="#ff4d8d"/><rect x="43" y="31" width="7" height="7" fill="#7ecbff"/><rect x="20" y="40" width="8" height="7" fill="#7ecbff"/><rect x="29" y="40" width="8" height="7" fill="#fff"/><rect x="38" y="40" width="8" height="7" fill="#ff4d8d"/></g></svg>`;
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

function moodFace(kind: Flight): string {
  if (kind === 'weep') {
    return `<span class="mood weep"><span class="brow l"></span><span class="brow r"></span><span class="eye l"></span><span class="eye r"></span><span class="drop"></span><span class="mouth"></span></span>`;
  }
  if (kind === 'blaze') {
    return `<span class="mood blaze"><span class="flame l"></span><span class="flame r"></span><span class="mouth"></span></span>`;
  }
  if (kind === 'smash') {
    return `<span class="mood smash"><span class="brow l"></span><span class="brow r"></span><span class="eye l"></span><span class="eye r"></span><span class="crack"></span><span class="mouth"></span></span>`;
  }
  if (kind === 'dizzy') {
    return `<span class="mood dizzy"><span class="eye l"></span><span class="eye r"></span><span class="mouth"></span></span>`;
  }
  if (kind === 'frost') {
    return `<span class="mood frost"><span class="eye l"></span><span class="eye r"></span><span class="mouth"></span><span class="ice"></span></span>`;
  }
  if (kind === 'rage') {
    return `<span class="mood rage"><span class="brow l"></span><span class="brow r"></span><span class="eye l"></span><span class="eye r"></span><span class="mouth"></span></span>`;
  }
  if (kind === 'snooze') {
    return `<span class="mood snooze"><span class="eye l"></span><span class="eye r"></span><span class="mouth"></span></span>`;
  }
  return `<span class="mood lucky"><span class="eye l"></span><span class="eye r"></span><span class="mouth"></span></span>`;
}

export function dieCubeHtml(kind: Flight): string {
  return `<span class="die-scene"><span class="die-spin"><span class="die-cube">
    <span class="df a">${moodFace(kind)}</span>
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
  return `<svg viewBox="0 0 64 80"><path d="M10 16h44l-6 52H16z" fill="#5b2dff" stroke="#1a120e" stroke-width="3"/><path d="M6 12h52v8H6z" fill="#ffd23a" stroke="#1a120e" stroke-width="3"/><path d="M22 8h20v6H22z" fill="#c4842a" stroke="#1a120e" stroke-width="2"/></svg>`;
}

function cannonHtml(): string {
  return `<svg viewBox="0 0 80 48"><circle cx="16" cy="28" r="12" fill="#c4842a" stroke="#1a120e" stroke-width="3"/><path d="M20 16h44c6 0 10 4 10 8v4H20z" fill="#ffd23a" stroke="#1a120e" stroke-width="3"/><path d="M8 40h28v6H12z" fill="#5b2dff" stroke="#1a120e" stroke-width="2"/></svg>`;
}

function wheelHtml(): string {
  return `<svg viewBox="0 0 80 80"><path d="M40 4l5 10H35z" fill="#fff" stroke="#1a120e" stroke-width="2"/><g class="wheel-face"><path d="M40 12 L68 40 L40 40z" fill="#ffd23a"/><path d="M68 40 L40 68 L40 40z" fill="#ff4d8d"/><path d="M40 68 L12 40 L40 40z" fill="#7ecbff"/><path d="M12 40 L40 12 L40 40z" fill="#5b2dff"/><circle cx="40" cy="40" r="28" fill="none" stroke="#1a120e" stroke-width="4"/></g><circle cx="40" cy="40" r="8" fill="#ffd23a" stroke="#1a120e" stroke-width="2"/></svg>`;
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
