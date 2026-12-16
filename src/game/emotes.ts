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
    id: 'corazon',
    name: 'Corazón',
    shout: 'AMOR',
    blurb: 'Corazones de fiesta',
    shop: 'gems',
    price: 3,
    flight: 'hearts',
    svg: icon(`
      <circle cx="8" cy="14" r="3" fill="#ffe14a" stroke="${ink}" stroke-width="1.3"/>
      <rect x="52" y="10" width="6" height="6" fill="#7ecbff" stroke="${ink}" stroke-width="1.3" transform="rotate(16 55 13)"/>
      <path d="M24 18l3-7 4 5 4-7 4 7 3-5 4 7H24z" fill="#ffe14a" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M32 58C12 44 6 32 8 22a13 13 0 0 1 24-4 13 13 0 0 1 24 4c2 10-4 22-24 36z" fill="#ff2d95" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 32c2-4 6-4 8 0M34 32c2-4 6-4 8 0" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M24 40c3 5 13 5 16 0H24z" fill="${ink}"/>
      <path d="M28 40c1.6 2.4 6.4 2.4 8 0" fill="#fff"/>
    `),
  },
  {
    id: 'panuelos',
    name: 'Pañuelos',
    shout: 'OLÉ',
    blurb: 'Banderines de fiesta',
    shop: 'gems',
    price: 3,
    flight: 'cloths',
    svg: icon(`
      <path d="M4 12h56" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M8 12l8 20 8-20z" fill="#ff4d8d" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M24 12l8 20 8-20z" fill="#ffe14a" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M40 12l8 20 8-20z" fill="#7ecbff" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="16" cy="22" r="2" fill="#fff"/>
      <path d="M32 18l2 3-2 3-2-3z" fill="#ff4d8d"/>
      <rect x="46" y="20" width="4" height="4" fill="#fff"/>
      <path d="M6 44c6 7 10-5 16 0s10-5 16 0 10-5 16 0v12c-6-5-10 4-16 0s-10 4-16 0-10 4-16 0z" fill="#fffdf8" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
    `),
  },
  {
    id: 'besitos',
    name: 'Besitos',
    shout: 'MUA',
    blurb: 'Besos con purpurina',
    shop: 'gems',
    price: 4,
    flight: 'kisses',
    svg: icon(`
      <path d="M50 8l1.8 3.6 4 .5-3 2.6 1 3.8L50 16.4 46.2 18.5l1-3.8-3-2.6 4-.5z" fill="#ffe14a" stroke="${ink}" stroke-width="1"/>
      <path d="M10 14l1.4 2.8 3 .4-2.2 2 .7 3L10 20.6 7.1 22.2l.7-3-2.2-2 3-.4z" fill="#7ecbff" stroke="${ink}" stroke-width="1"/>
      <circle cx="56" cy="28" r="3.2" fill="#ff2d95" stroke="${ink}" stroke-width="1.4"/>
      <path d="M10 40c4-16 16-16 18 0 2-16 14-16 18 0-4 16-18 20-18 20S14 56 10 40z" fill="#ff4d8d" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 36c2-3 5-3 6 0M36 34c2-3 5-2 6 1" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="8" cy="24" r="2.4" fill="#ffe14a" stroke="${ink}" stroke-width="1.2"/>
    `),
  },
  {
    id: 'rosas',
    name: 'Rosas',
    shout: 'ROSAS',
    blurb: 'Ramo de gala',
    shop: 'gems',
    price: 4,
    flight: 'roses',
    svg: icon(`
      <circle cx="8" cy="12" r="2.6" fill="#ffe14a" stroke="${ink}" stroke-width="1.2"/>
      <rect x="52" y="8" width="5" height="5" fill="#7ecbff" stroke="${ink}" stroke-width="1.2"/>
      <path d="M20 60V34M32 62V30M44 60V34" stroke="#2ebd6a" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="20" cy="28" r="9" fill="#ff4d6a" stroke="${ink}" stroke-width="2.2"/>
      <circle cx="20" cy="28" r="3.4" fill="#ffd0e0"/>
      <circle cx="44" cy="28" r="9" fill="#e23b3b" stroke="${ink}" stroke-width="2.2"/>
      <circle cx="44" cy="28" r="3.4" fill="#ffd0e0"/>
      <circle cx="32" cy="18" r="11" fill="#ff2d95" stroke="${ink}" stroke-width="2.4"/>
      <circle cx="32" cy="18" r="4" fill="#ffe14a"/>
      <path d="M16 40h32l-5 8H21z" fill="#ffe14a" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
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
