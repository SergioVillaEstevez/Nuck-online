/** Tableros. El de serie es una recreativa de neón; cada tablero de la tienda es un sitio. */

const INK = '#1a120e';
const GOLD = '#ffd23a';

interface World {
  /** Pared que se repite: ancho, alto y dibujo. */
  tile: [number, number, string];
  /** Remate de arriba, de 26 de alto. */
  top: [number, string];
  /** Si el remate cuelga por dentro en vez de asomar por fuera. */
  hangs?: boolean;
  /** Adorno de las esquinas, de 30 por 60. */
  side: string;
  /** Si el adorno da luz y parpadea. */
  lit?: boolean;
  column: [string, string];
  trim: string;
  edge: string;
}

const box = (x: number, y: number, w: number, h: number, fill: string, r = 0): string => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const ink = (body: string, width = 2.5): string => `<g stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
const line = (d: string, stroke: string, width: number, extra = ''): string => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const FLAME = '<path d="M15 2c7 8 10 12 8 18-1 5-15 5-16 0-1-5 3-6 3-11 2 1 3 3 3 5 2-4 3-7 2-12z" fill="#ff7a2a"/>';
const EMBER = '<path d="M15 13c3 4 4 9 0 10-5-1-3-6 0-10z" fill="#ffe27a"/>';
const TORCH = `${ink(`<path d="M11 30h8l-2 28h-4z" fill="#8a4f28"/>${box(8, 26, 14, 7, GOLD)}${FLAME}`)}${EMBER}`;

/** Sillares: dos hiladas a matajunta. */
const blocks = (tones: string[], joint: string): string => `${box(0, 0, 88, 44, joint)}<g stroke="${joint}" stroke-width="3">${box(0, 0, 44, 22, tones[0]!, 4)}${box(44, 0, 44, 22, tones[1]!, 4)}${box(-22, 22, 44, 22, tones[2]!, 4)}${box(22, 22, 44, 22, tones[3]!, 4)}${box(66, 22, 44, 22, tones[2]!, 4)}</g>${line('M7 6h18M51 6h12M29 28h16', '#fff', 3, 'stroke-opacity=".35"')}`;
const pillar = (light: string, dark: string): string => ink(`${box(6, 14, 18, 38, light)}${box(3, 50, 24, 8, light, 2)}${box(3, 8, 24, 7, light, 3)}${box(1, 3, 28, 6, light, 2)}`) + line('M11 18v29M15 18v29M19 18v29', dark, 2);

const WORLDS: Record<string, World> = {
  roma: {
    tile: [88, 44, blocks(['#f0dfc2', '#e4cda8', '#dcc199', '#f5e8d0'], '#a57f52')],
    top: [44, `${ink(box(-4, 3, 52, 26, '#b5532f'), 3)}${line('M3 21V9h22v8h-9M44 21H31V9h13', GOLD, 3)}`],
    side: pillar('#fff6e4', '#c9ab80'),
    column: ['#b9532f', '#6e2814'], trim: GOLD, edge: '#6b4524',
  },
  medieval: {
    tile: [88, 44, blocks(['#7c8aa8', '#6d7a98', '#6a7794', '#8593b1'], '#2b3348')],
    top: [44, `${ink('<path d="M4 32V5a3 3 0 0 1 3-3h22a3 3 0 0 1 3 3v27z" fill="#8593b1"/>', 3)}${line('M9 8h12', '#fff', 3, 'stroke-opacity=".4"')}`],
    side: TORCH, lit: true,
    column: ['#2c5fd0', '#17357e'], trim: GOLD, edge: '#232a3c',
  },
  belle: {
    tile: [56, 64, `${box(0, 0, 56, 64, '#8a1f42')}<g fill="#a83259"><path d="M28 6c8 10 10 14 0 24-10-10-8-14 0-24zM14 20c6 0 11 4 12 12-9 0-13-4-12-12zM42 20c-6 0-11 4-12 12 9 0 13-4 12-12zM0 38c8 10 10 14 0 24zM56 38c-8 10-10 14 0 24z"/></g><path d="M25 32h6l2 8h-10z" fill="${GOLD}" fill-opacity=".55"/>`],
    top: [60, `${ink('<path d="M-4-4h68v13c-6 12-22 12-34 5-12 7-28 7-34-5z" fill="#d62f5c"/>', 3)}${line('M-2 12c8 9 22 8 32 2 10 6 24 7 32-2', GOLD, 4)}${line('M12-2v10M48-2v10M30-2v12', '#8f1737', 3)}`], hangs: true,
    side: `${ink(`<path d="M13 30h4v28h-4z" fill="#3d2a30"/><path d="M8 57h14" fill="none"/><path d="M8 10h14l-3 18h-8z" fill="#ffe9a0"/><path d="M6 10 15 2l9 8z" fill="#3d2a30"/>`)}<circle cx="15" cy="19" r="3.5" fill="#ffb01f"/>`, lit: true,
    column: ['#5e1230', '#300716'], trim: '#ffcf5a', edge: '#40091c',
  },
  diner: {
    tile: [40, 40, `${box(0, 0, 40, 40, '#fff6e8')}${box(0, 0, 20, 20, '#26c0b4')}${box(20, 20, 20, 20, '#26c0b4')}`],
    top: [40, ink('<path d="M0-4h20v20a10 9 0 0 1-20 0z" fill="#ff4d5e"/><path d="M20-4h20v20a10 9 0 0 1-20 0z" fill="#fffdf8"/>', 3)], hangs: true,
    side: `${ink(`<path d="M18 12 23 1h4" fill="none"/><path d="M6 22h18l-4 26H10z" fill="#ff9dbd"/><path d="M12 48h6v5h4v5H8v-5h4z" fill="#d7ecff"/><path d="M5 22c-1-7 5-6 6-10 5-3 9 1 8 4 5 0 6 3 6 6z" fill="#fffdf8"/><circle cx="13" cy="9" r="4" fill="#ff3b4e"/>`)}${line('M11 27l2 15', '#fff', 2.5, 'stroke-opacity=".7"')}`,
    column: ['#d8304a', '#7e1226'], trim: '#fffdf8', edge: '#0d5f5a',
  },
  egipto: {
    tile: [96, 60, `${box(0, 0, 96, 60, '#e2b75a')}${line('M0 0h96M0 30h96M32 0v30M80 0v30M8 30v30M56 30v30', '#a3752a', 3)}<g fill="none" stroke="#8a5a1a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M42 15c6-7 14-7 20 0-6 6-14 6-20 0M52 19l-3 7M58 18l6 5"/><circle cx="52" cy="15" r="2.5"/><path d="M16 14v11M11 17h10M16 14c-5-6 5-10 0 0M22 50c2-8 8-8 12-6l8-2-8 6-4 8M30 52v5M74 38v14l-5 4M74 44h8l4 6M74 38h6"/></g>`],
    top: [36, `${ink(box(-4, 2, 44, 28, GOLD), 3)}${ink(`${box(4, 2, 10, 26, '#1f4bb0')}${box(22, 2, 10, 26, '#e2483a')}`)}${line('M0 7h36', '#fff6c8', 2)}`],
    side: `${ink('<path d="M9 54 12 12l3-9 3 9 3 42z" fill="#e8c45a"/><path d="M12 12h6l-3-9z" fill="#fff3bd"/><path d="M5 53h20v5H5z" fill="#b98a34"/>')}${line('M15 20v5M13 30h4M15 35v6M13 46h4', '#8a5a1a', 2)}`,
    column: ['#2456c4', '#0f2764'], trim: GOLD, edge: '#7a5214',
  },
  edo: {
    tile: [48, 24, `${box(0, 0, 48, 24, '#a8182a')}<g fill="#a8182a" stroke="#e2574a" stroke-width="2">${[[0, 12], [48, 12], [24, 24], [0, 36], [48, 36]].map(([x, y]) => [20, 13, 6].map((r) => `<circle cx="${x}" cy="${y! + 10}" r="${r}"/>`).join('')).join('')}</g>`],
    top: [28, `${ink('<path d="M-2 30V8h32v22z" fill="#2b3a55"/><path d="M4 30V10a10 8 0 0 1 20 0v20z" fill="#41557a"/>', 3)}${line('M10 11c1-3 4-4 7-4', '#fff', 2.5, 'stroke-opacity=".45"')}`],
    side: `${ink(`<path d="M15 1v8" fill="none"/>${box(9, 8, 12, 5, INK)}<ellipse cx="15" cy="28" rx="13" ry="16" fill="#ff5a3c"/>${box(9, 42, 12, 5, INK)}<path d="M15 47v11" fill="none" stroke="${GOLD}"/>`)}${line('M4 21q11 4 22 0M3 29q12 4 24 0M5 37q10 4 20 0', '#ffd98a', 2)}`, lit: true,
    column: ['#33151a', '#150708'], trim: '#ffb02e', edge: '#4c0a14',
  },
  barroco: {
    tile: [64, 72, `${box(0, 0, 64, 72, '#4a2288')}<g fill="none" stroke="#7a4cc4" stroke-width="3" stroke-linecap="round"><path d="M32 6v56M32 20c-14-10-24 2-16 10 6 5 12-2 6-6M32 20c14-10 24 2 16 10-6 5-12-2-6-6M32 48c-10-8-18 2-11 8M32 48c10-8 18 2 11 8"/></g><circle cx="32" cy="34" r="4" fill="${GOLD}" fill-opacity=".6"/>`],
    top: [64, `${ink(`${box(-4, 17, 72, 14, GOLD)}<path d="M32 2c5 3 6 9 4 15h-8c-2-6-1-12 4-15z" fill="#ffe27a"/><path d="M28 17c-3-9-13-9-14-2 0 4 5 5 6 2M36 17c3-9 13-9 14-2 0 4-5 5-6 2" fill="#ffc928"/>`)}${line('M0 21h64', '#fff3bd', 2)}`],
    side: `${ink(`<path d="M13 28h4v24h-4zM7 52h16v6H7z" fill="${GOLD}"/><path d="M5 26c0 12 20 12 20 0" fill="none"/>${box(3, 14, 5, 13, '#fff6e8')}${box(12.5, 14, 5, 15, '#fff6e8')}${box(22, 14, 5, 13, '#fff6e8')}`)}<path d="M5.5 13c-3-4 0-7 0-9 2 3 3 6 0 9zM15 13c-3-4 0-8 0-11 2 4 3 7 0 11zM24.5 13c-3-4 0-7 0-9 2 3 3 6 0 9z" fill="#ff9a2a"/>`, lit: true,
    column: ['#6a2fb0', '#2c1155'], trim: GOLD, edge: '#1f0c3d',
  },
  deco: {
    tile: [56, 28, `${box(0, 0, 56, 28, '#14141a')}<g fill="#14141a" stroke="#c9972e" stroke-width="2">${[[0, 14], [56, 14], [28, 28], [0, 42], [56, 42]].map(([x, y]) => `${[26, 18, 10].map((r) => `<circle cx="${x}" cy="${y! + 8}" r="${r}"/>`).join('')}<path d="M${x} ${y! + 8}V${y! - 18}M${x} ${y! + 8}l-14-22M${x} ${y! + 8}l14-22" stroke-width="1.5"/>`).join('')}</g>`],
    top: [60, `${ink(`<path d="M-2 30V20h12v-6h10V8h6V1h8v7h6v6h10v6h12v10z" fill="${GOLD}"/>`, 3)}${line('M30 6v20M24 13v13M36 13v13M17 19v7M43 19v7', '#8a5a0c', 2)}`],
    side: `${ink(`<path d="M4 58V34h5V22h4V10h4v12h4v12h5v24z" fill="#e0ad38"/><path d="M15 10V1" fill="none"/>`)}${line('M12 28v26M18 28v26M8 40v14M22 40v14', '#6b440a', 2)}`,
    column: ['#2a2a36', '#0e0e14'], trim: GOLD, edge: '#07070a',
  },
  futuro: {
    tile: [132, 96, `${box(0, 0, 132, 96, '#221058')}${box(0, 30, 30, 66, '#120a38')}${box(30, 8, 24, 88, '#1b0f4c')}${box(54, 44, 34, 52, '#120a38')}${box(88, 18, 26, 78, '#1b0f4c')}${box(114, 38, 18, 58, '#120a38')}<g fill="#39f3ff">${[[6, 38], [18, 38], [6, 62], [36, 16], [36, 40], [44, 64], [60, 52], [76, 68], [94, 26], [104, 50], [120, 46]].map(([x, y]) => box(x!, y!, 6, 8, '#39f3ff')).join('')}</g>${[[18, 50], [44, 28], [60, 80], [76, 52], [94, 38], [104, 74], [120, 70], [6, 80]].map(([x, y]) => box(x!, y!, 6, 8, '#ff4dc4')).join('')}`],
    top: [72, `${ink('<path d="M-2 30V16h12V8h12v8h8v14M30 30V4h10v26M40 30V13h16v17M56 30V9h8v7h10v14z" fill="#2c1a78"/>')}${line('M35 4V0M60 9V3', '#ff4dc4', 2.5)}${box(12, 13, 4, 5, '#39f3ff')}${box(33, 10, 4, 5, '#ffd23a')}${box(44, 18, 4, 5, '#39f3ff')}${box(50, 18, 4, 5, '#39f3ff')}${box(62, 20, 4, 5, '#ff4dc4')}`],
    side: `${ink('<path d="M15 2c8 8 10 20 8 34H7C5 22 7 10 15 2z" fill="#e6ecff"/><path d="M7 26 1 42l7-4zM23 26l6 16-7-4z" fill="#ff4dc4"/><circle cx="15" cy="19" r="4.5" fill="#39f3ff"/>')}<path d="M10 38h10l-5 20z" fill="#ff9a2a"/><path d="M12.5 38h5l-2.5 11z" fill="#ffe27a"/>`, lit: true,
    column: ['#1f3a96', '#0a1238'], trim: '#39f3ff', edge: '#0c0628',
  },
  confeti: {
    tile: [90, 90, `${box(0, 0, 90, 90, '#ff5c96')}${[[8, 10, GOLD, 20], [34, 24, '#7ecbff', -30], [64, 8, '#fffdf8', 40], [80, 36, '#6fe08f', 10], [18, 46, '#fffdf8', -15], [50, 52, GOLD, 60], [74, 66, '#7b4dff', -40], [10, 74, '#6fe08f', 35], [38, 78, '#7ecbff', 5]].map(([x, y, tone, turn]) => `<rect x="-3.5" y="-6" width="7" height="12" rx="1.5" fill="${tone}" transform="translate(${x} ${y}) rotate(${turn})"/>`).join('')}`],
    top: [80, `${line('M0 4q40 8 80 0', INK, 3)}${ink(`<path d="M3 4 21 7l-9 17z" fill="${GOLD}"/><path d="M22 7h17l-8 17z" fill="#7ecbff"/><path d="M41 7h17l-9 17z" fill="#6fe08f"/><path d="M59 7l18-3-9 20z" fill="#b99bff"/>`)}`], hangs: true,
    side: `${line('M15 34q-6 12 1 24', INK, 2.5)}${ink('<path d="M15 34l-4 5h8z" fill="#7b4dff"/><ellipse cx="15" cy="18" rx="12" ry="16" fill="#7b4dff"/>')}${line('M9 11q2-5 6-5', '#fff', 3, 'stroke-opacity=".7"')}`,
    column: ['#7b4dff', '#3f1ba6'], trim: GOLD, edge: '#8a1a4a',
  },
  lava: {
    tile: [120, 90, `${box(0, 0, 120, 90, '#3a1f2b')}<g fill="#4d2a37" stroke="#241019" stroke-width="3"><path d="M4 8l40-6 14 26-24 18L2 34zM66 6l46 4 6 30-34 8-22-18zM10 54l34-6 20 22-18 18H8zM76 56l38-6 4 32-40 6-10-16z"/></g>${line('M60 0l2 28-26 20 32 22-8 20M62 28l24 20 34-2M0 46l36 2', '#ff5a1a', 5)}${line('M60 0l2 28-26 20 32 22-8 20M62 28l24 20 34-2M0 46l36 2', GOLD, 2)}`],
    top: [80, `${ink('<path d="M-4-4h88v14c-6 10-12 2-16 0-6 26-16 20-20 4-6-6-10 8-16 4-6 14-16 8-18-4-6-4-10 6-18-2z" fill="#ff7a1a"/>', 3)}${line('M0 4h80', '#ffe27a', 4)}`], hangs: true,
    side: `${ink(`<path d="M1 58 10 30h10l9 28z" fill="#a8566a"/><path d="M10 30h10l2 7-3 3-2 9-4-7-2 4-3-9z" fill="#ff7a1a"/><path d="M15 27C8 22 13 18 10 12c5 1 6 4 6 6 2-4 1-8-1-12 7 4 11 15 3 21z" fill="#ff5a1a"/>`)}<path d="M15 26c-3-4 1-6 0-10 4 4 3 8 0 10z" fill="#ffe27a"/><circle cx="6" cy="20" r="2" fill="#ff9a2a"/><circle cx="25" cy="13" r="2.5" fill="#ff9a2a"/>`, lit: true,
    column: ['#5c1420', '#2a0810'], trim: '#ff8a3a', edge: '#1d0c14',
  },
  selva: {
    tile: [72, 60, `${box(0, 0, 72, 60, '#1d6b3a')}<g fill="#2b8a4a" stroke="#134a28" stroke-width="2"><path d="M4 30C6 10 20 4 34 4c0 16-12 26-30 26zM68 34C66 16 54 8 42 8c0 16 10 26 26 26zM36 62C20 58 16 44 18 34c14 2 20 14 18 28zM40 60c0-14 8-22 24-22-1 14-10 22-24 22z"/></g>${line('M8 27Q18 14 30 8M64 31Q56 18 46 12M34 57Q28 46 21 38M44 57Q50 46 60 41', '#7ed65a', 2)}`],
    top: [84, `${ink('<path d="M-4-4h92v10c-6 7-12 3-14 0-3 12-12 10-14 1-4 8-12 6-13-1-4 13-14 12-16 0-4 8-11 6-13 0-4 10-13 9-15-1-3 3-5 3-7 1z" fill="#4fb84a"/>', 3)}${line('M24 8v14M66 7v12', '#2b8a4a', 3)}<circle cx="24" cy="21" r="3.5" fill="#ff5c96"/><circle cx="66" cy="19" r="3.5" fill="${GOLD}"/>${line('M2 2h78', '#b6f07a', 3)}`], hangs: true,
    side: `${ink(`<path d="M15 2 27 10H3z" fill="#4fb84a"/>${box(5, 10, 20, 24, '#b9743a', 3)}${box(5, 34, 20, 24, '#d9944a', 3)}<path d="M8 27h14v4H8zM8 50h14v4H8z" fill="#fff6e8"/><path d="M12 22h6l-3 5zM12 45h6l-3 5z" fill="#ff5a3c"/>`, 2)}${box(8, 15, 5, 5, '#fff6e8')}${box(17, 15, 5, 5, '#fff6e8')}${box(8, 38, 5, 5, '#fff6e8')}${box(17, 38, 5, 5, '#fff6e8')}${box(10, 16, 2, 3, INK)}${box(18, 16, 2, 3, INK)}${box(10, 39, 2, 3, INK)}${box(18, 39, 2, 3, INK)}`,
    column: ['#7a4a24', '#3f220e'], trim: '#b6e04a', edge: '#0d3a1e',
  },
  hielo: {
    tile: [88, 44, `${blocks(['#c8ecff', '#b2dffa', '#a3d3f3', '#d8f3ff'], '#6fa9d6')}${line('M70 6l6 8M34 30l-5 8M52 36h8', '#fff', 2.5)}`],
    top: [80, `${ink('<path d="M-4-4h88v9H76l-5 19-6-17h-7l-5 12-5-13h-7l-6 19-6-18h-8l-5 11-5-12H-4z" fill="#eefaff"/>', 3)}${line('M2 1h74M71 8v7M35 8v7', '#8fd0f5', 2.5)}`], hangs: true,
    side: `${ink(`<circle cx="15" cy="46" r="12" fill="#fff"/><circle cx="15" cy="27" r="9" fill="#fff"/>${box(8, 6, 14, 12, '#2b2440', 2)}${box(4, 16, 22, 4, '#2b2440', 2)}<path d="M15 27l9 2-9 2z" fill="#ff8a1e"/>`)}<path d="M6 34q9 5 18 0v5q-9 5-18 0z" fill="#ff4d6d"/><circle cx="12" cy="25" r="1.5" fill="${INK}"/><circle cx="18" cy="25" r="1.5" fill="${INK}"/><circle cx="15" cy="47" r="1.8" fill="${INK}"/>`,
    column: ['#2d7fc4', '#123f78'], trim: '#ffffff', edge: '#3f78a8',
  },
  pirata: {
    tile: [96, 48, `${box(0, 0, 96, 48, '#9a5f34')}${box(0, 16, 96, 16, '#8a5229')}${line('M0 0h96M0 16h96M0 32h96M30 0v16M74 16v16M18 32v16M66 32v16', '#4f2b14', 3)}${line('M40 8h22M8 24h30M34 40h18', '#b87a48', 2)}<g fill="#3a1f0e"><circle cx="35" cy="8" r="2"/><circle cx="25" cy="8" r="2"/><circle cx="69" cy="24" r="2"/><circle cx="79" cy="24" r="2"/><circle cx="61" cy="40" r="2"/><circle cx="71" cy="40" r="2"/></g>`],
    top: [48, `${ink(`${box(-4, 19, 56, 12, '#6b3a1c')}<path d="M8 20c0-4 4-4 4-8h8c0 4 4 4 4 8zM32 20c0-4 4-4 4-8h8c0 4 4 4 4 8z" fill="#c98a4a"/>${box(-4, 5, 56, 7, '#c98a4a')}`)}${line('M0 8h48', '#ffd9a0', 2)}`],
    side: `${ink(`<path d="M5 3h3v55H5z" fill="#c98a4a"/><path d="M8 5h20l-4 9 4 10H8z" fill="#1d1a2c"/>`)}<g fill="#fff6e8"><path d="M16 8a5 5 0 0 1 3 9v3h-6v-3a5 5 0 0 1 3-9z"/></g><circle cx="14" cy="14" r="1.6" fill="${INK}"/><circle cx="18" cy="14" r="1.6" fill="${INK}"/>${ink(`${box(11, 42, 18, 16, '#8a4f28', 3)}<path d="M11 42c0-8 18-8 18 0z" fill="#b9743a"/>${box(18, 44, 5, 6, GOLD)}`, 2)}`,
    column: ['#1f5e86', '#0b2c46'], trim: GOLD, edge: '#3a1f0e',
  },
  embrujado: {
    tile: [110, 90, `${box(0, 0, 110, 90, '#2a1a4a')}<circle cx="84" cy="22" r="14" fill="#5b3f8a"/><g fill="#150b28"><path d="M14 22c6-2 8-6 10-2 1-2 3-2 4 0 2-4 4 0 10 2-3 1-4 4-5 6-2-2-4-1-7 3-3-4-5-5-7-3-1-2-2-5-5-6zM62 58c5-2 7-5 9-2 1-1 2-1 3 0 2-3 4 0 9 2-3 1-3 3-4 5-2-2-4-1-6 2-3-3-5-4-7-2-1-2-1-4-4-5z"/></g>${line('M8 90V66l-7-9M8 72l9-10M48 90V74l-6-7M48 80l7-7', '#4a3178', 4)}<circle cx="48" cy="12" r="1.5" fill="#c9b0ff"/><circle cx="100" cy="50" r="1.5" fill="#c9b0ff"/><circle cx="28" cy="50" r="1.5" fill="#c9b0ff"/>`],
    top: [24, `${ink(`${box(-4, 19, 32, 5, '#4a4660')}<path d="M9 30V12L12 3l3 9v18z" fill="#6d688a"/>`, 2.5)}`],
    side: `${ink('<path d="M13 40h4v18h-4z" fill="#6b3a1c"/><path d="M15 12c1-5 4-6 6-6" fill="none"/><path d="M15 13c14-6 17 27 0 27S1 7 15 13z" fill="#ff8a1e"/>')}<path d="M6 23l5-3 1 5zM24 23l-5-3-1 5zM6 29l4 2 2-2 3 2 3-2 2 2 4-2c-3 8-15 8-18 0z" fill="#ffe98a"/>`, lit: true,
    column: ['#3d2468', '#170b2e'], trim: '#ff9a3d', edge: '#0d0619',
  },
  cristal: {
    tile: [100, 80, `${box(0, 0, 100, 80, '#3a2a5c')}<g fill="#4a3872" stroke="#241840" stroke-width="3"><path d="M2 10l34-8 14 20-20 18L4 32zM58 4l38 6 2 28-26 6-16-18zM8 48l28-4 14 18-10 16H6zM62 54l32-4 4 26H58z"/></g><path d="M50 26l6 9-6 13-6-13z" fill="#39e0ff"/><path d="M50 26v22l-6-13z" fill="#a8f4ff"/><path d="M96 62l5 7-5 10-5-10z" fill="#ff5cc8"/><path d="M4 62l5 7-5 10-5-10z" fill="#ff5cc8"/>`],
    top: [80, `${ink('<path d="M-4-4h26l-6 20-9 6-7-12z" fill="#39c8ff"/><path d="M18-4h22l-4 26-8 3-7-14z" fill="#ff5cc8"/><path d="M38-4h22l-6 17-7 5-6-9z" fill="#9b7bff"/><path d="M56-4h28v12l-9 15-9-5z" fill="#6fe0a8"/>', 3)}${line('M7 0l1 15M28 0l1 17M48 0l-1 11M70 0l3 15', '#fff', 2.5, 'stroke-opacity=".7"')}`], hangs: true,
    side: `${ink('<path d="M3 58 1 38l5-7 6 8v19z" fill="#ff5cc8"/><path d="M29 58l-1-16-5-7-5 6v17z" fill="#6fe0a8"/><path d="M8 58V18l7-14 7 14v40z" fill="#39c8ff"/>')}${line('M12 20v32M5 40v12M24 43v10', '#fff', 2.5, 'stroke-opacity=".75"')}`, lit: true,
    column: ['#1c5f8c', '#0a2440'], trim: '#8ff2ff', edge: '#1a1030',
  },
  espacio: {
    tile: [130, 100, `${box(0, 0, 130, 100, '#10123a')}<ellipse cx="30" cy="80" rx="46" ry="20" fill="#2a1f6e"/><g fill="#fff"><circle cx="14" cy="18" r="1.5"/><circle cx="60" cy="10" r="2"/><circle cx="118" cy="14" r="1.5"/><circle cx="70" cy="58" r="1.5"/><circle cx="8" cy="54" r="1.5"/><circle cx="122" cy="84" r="2"/><circle cx="52" cy="92" r="1.5"/></g><circle cx="94" cy="36" r="13" fill="#ff9a3d"/><path d="M83 30q10 5 22 0M82 39q12 5 24 0" stroke="#c9541c" stroke-width="3" fill="none"/><ellipse cx="94" cy="36" rx="23" ry="5" fill="none" stroke="#ffe0a8" stroke-width="3" transform="rotate(-18 94 36)"/><circle cx="32" cy="38" r="9" fill="#39c8ff"/><path d="M25 35h7l3 5-5 4z" fill="#6fe08f"/><circle cx="96" cy="82" r="6" fill="#ff5c96"/>`],
    top: [70, `${ink('<path d="M-4 32V16q14-8 28-3t26-3 24 6v16z" fill="#c9cede"/>', 3)}<g fill="#949bb4"><ellipse cx="14" cy="19" rx="6" ry="2.5"/><ellipse cx="42" cy="18" rx="7" ry="2.8"/><ellipse cx="60" cy="22" rx="4" ry="2"/></g>`],
    side: `${ink(`${box(4, 26, 22, 19, '#8b93ad', 4)}${box(8, 27, 14, 20, '#f4f6ff', 4)}<path d="M8 45h6v12H7zM16 45h6l1 12h-7z" fill="#f4f6ff"/><circle cx="15" cy="15" r="13" fill="#f4f6ff"/><path d="M6 14c0-9 18-9 18 0s-18 9-18 0z" fill="#2a3f8a"/>`)}${line('M10 11q2-3 6-3', '#8fd8ff', 2.5)}${box(11, 33, 3, 3, '#ff4d6d')}${box(16, 33, 3, 3, GOLD)}`,
    column: ['#4a2fae', '#1b1050'], trim: '#ffb35c', edge: '#070820',
  },
  oceano: {
    tile: [60, 40, `${box(0, 0, 60, 40, '#1467b8')}${line('M0 12q15-12 30 0t30 0M0 32q15-12 30 0t30 0', '#2f8fe0', 4)}<g fill="none" stroke="#a9defc" stroke-width="2"><circle cx="16" cy="22" r="3"/><circle cx="44" cy="4" r="2"/></g>`],
    top: [40, `${ink('<path d="M-2 30V14C6 0 22-2 26 9c-6-3-9 2-6 6 6 6 16 4 22-3v18z" fill="#39b6ff"/>', 3)}${line('M5 12c4-6 10-7 14-6', '#fff', 3)}`],
    side: ink('<path d="M13 58V40L4 30V16M13 44l3-22V6M16 38l9-9V14" fill="none" stroke="#1a120e" stroke-width="9"/><path d="M13 58V40L4 30V16M13 44l3-22V6M16 38l9-9V14" fill="none" stroke="#ff7a8a" stroke-width="5"/>'),
    column: ['#0f4f94', '#08264f'], trim: '#8fe3ff', edge: '#072544',
  },
  noche: {
    tile: [90, 80, `${box(0, 0, 90, 80, '#2c1a66')}<g fill="#ffe9a0"><path d="M18 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM66 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><circle cx="50" cy="14" r="1.5"/><circle cx="80" cy="18" r="2"/><circle cx="30" cy="50" r="2"/><circle cx="10" cy="66" r="1.5"/><circle cx="48" cy="70" r="1.5"/></g>`],
    top: [64, ink('<path d="M-4 32V20c4-8 12-6 14-2 2-14 20-16 24-3 8-6 16-1 15 6 6-5 14-4 19 1v10z" fill="#8f7ad8"/>', 3)],
    side: ink(`<path d="M20 8a18 18 0 1 0 6 28A15 15 0 0 1 20 8z" fill="${GOLD}"/>`), lit: true,
    column: ['#4a2c9c', '#1b0f45'], trim: '#c7b3ff', edge: '#120a30',
  },
  oro: {
    tile: [88, 44, blocks(['#ffd23a', '#f2b82a', '#e8a820', '#ffdf6a'], '#9a6410')],
    top: [30, `${ink(`<ellipse cx="15" cy="24" rx="15" ry="8" fill="#eda21a"/><ellipse cx="15" cy="16" rx="13" ry="8" fill="${GOLD}"/>`, 3)}${line('M9 14q4-4 10-2', '#fff3bd', 2.5)}`],
    side: ink([50, 41, 32, 23, 14].map((y) => `<path d="M3 ${y}v6a12 4 0 0 0 24 0v-6" fill="#eda21a"/><ellipse cx="15" cy="${y}" rx="12" ry="4.5" fill="#ffe27a"/>`).join(''), 2),
    column: ['#8a5208', '#4a2a04'], trim: '#fff3bd', edge: '#6b440a',
  },
  chicle: {
    tile: [48, 48, `${box(0, 0, 48, 48, '#ff8ac4')}<circle cx="12" cy="12" r="6" fill="#ffc2e0"/><circle cx="36" cy="36" r="6" fill="#ffc2e0"/><circle cx="36" cy="12" r="3" fill="#fff"/><circle cx="12" cy="36" r="3" fill="#fff"/>`],
    top: [60, `${ink('<path d="M-4-4h68v14c-5 8-9 4-12 1-4 16-14 14-16 2-5-4-8 4-14 0-5 10-14 8-15-2-4 3-7 2-11-1z" fill="#fff6fb"/>', 3)}${line('M10 3l4 3M30 2l5 2M48 5l4-3', '#7ecbff', 3)}`], hangs: true,
    side: `${ink('<path d="M13 30h4v28h-4z" fill="#fff6e8"/><circle cx="15" cy="17" r="14" fill="#ff4d8d"/>')}${line('M15 17c0-6 9-4 8 2-2 8-17 7-17-3C7 7 16 5 21 8', '#fff', 3)}`,
    column: ['#d42a78', '#7a1244'], trim: '#ffe0f0', edge: '#8a1c54',
  },
  marmol: {
    tile: [120, 80, `${box(0, 0, 120, 80, '#eef1f6')}${line('M0 20l30 10 14 26 40 8 36 16M50 0l12 22 34 6 24-8M0 62l24 6 8 12', '#b9c3d4', 2.5)}${line('M30 30l24-8M84 64l10-22', '#d3dae6', 2)}`],
    top: [40, `${ink(box(-4, 4, 48, 26, '#dfe5ee'), 3)}${line('M2 22c4-12 14-12 18 0 4-12 14-12 18 0', '#8b98ae', 3)}${line('M0 9h40', '#fff', 3)}`],
    side: pillar('#fbfcff', '#aab5c8'),
    column: ['#2f7a5c', '#123c2c'], trim: GOLD, edge: '#6d7890',
  },
};

const art = (width: number, height: number, body: string): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`)}")`;

const bulb = (tone: string): string => `radial-gradient(circle, #fff 0 1.5px, ${tone} 2px 3.5px, transparent 5px)`;

function worldRule(id: string, world: World): string {
  const [w, h, wall] = world.tile;
  return `.felt.board-${id}{--wall:${art(w, h, wall)};--wall-w:${w}px;--wall-h:${h}px;--top:${art(world.top[0], 26, world.top[1])};--top-w:${world.top[0]}px;--side:${art(30, 60, world.side)};--column:linear-gradient(180deg,${world.column[0]},${world.column[1]});--trim:${world.trim};--edge:${world.edge};${world.hangs ? '--rise:0px;' : ''}${world.lit ? '--flicker:bd-flicker;' : ''}}`;
}

/** Un tablero es de neón si no tiene mundo. */
const NEON = ':not([class*="board-"])';

const RULES = `
.felt{--rise:-23px;--flicker:none}
.felt${NEON},.felt.board-neon{--n:#39c8ff;--column:color-mix(in srgb,var(--n) 10%,transparent);--trim:color-mix(in srgb,var(--n) 60%,transparent);--edge:#07030f;--slot:#05030c}
.lane.foe .felt${NEON}{--n:#ff3d8b}
.felt.board-neon,.lane.foe .felt.board-neon{--n:#b6ff3d}

.lane .felt[class*="board-"],.felt.sh-mat[class*="board-"]{background:var(--wall) center top/var(--wall-w) var(--wall-h);border-color:${INK}}
.lane .felt[class*="board-"]{padding:32px 12px 12px;border-width:4px;border-radius:18px;box-shadow:inset 0 0 34px #0008,0 9px 0 var(--edge)}
.felt[class*="board-"]::before{inset:var(--rise) -4px auto;z-index:0;height:26px;border-radius:0;background:var(--top) center bottom/var(--top-w) 26px repeat-x;box-shadow:none}
.felt[class*="board-"]::after{content:"";position:absolute;z-index:0;left:9px;right:9px;bottom:8px;height:60px;background:var(--side) left bottom/30px 60px no-repeat,var(--side) right bottom/30px 60px no-repeat;pointer-events:none;animation:var(--flicker) 1.7s steps(1) infinite}
.lane.foe .felt[class*="board-"]::after{content:none}
.lane.live .felt[class*="board-"]{border-color:#ffd23a;box-shadow:inset 0 0 0 3px ${INK},inset 0 0 34px #0006,0 9px 0 var(--edge),0 0 28px #ffd23a99}

.lane .felt${NEON},.lane .felt.board-neon,.felt.sh-mat${NEON},.felt.sh-mat.board-neon{border:4px solid #0a0614;border-radius:22px;background:linear-gradient(180deg,#2a1748,#120a22);box-shadow:0 0 0 3px var(--n),0 0 10px color-mix(in srgb,var(--n) 60%,transparent),0 9px 0 var(--edge)}
.lane .felt${NEON},.lane .felt.board-neon{padding:30px 16px 14px}
.lane.live .felt${NEON},.lane.live .felt.board-neon{box-shadow:0 0 0 3px var(--n),0 0 30px var(--n),0 9px 0 var(--edge)}
.felt${NEON}::before,.felt.board-neon::before{inset:14px 9px;z-index:0;height:auto;border:2px solid var(--n);border-radius:14px;background:repeating-linear-gradient(0deg,#ffffff0a 0 1px,transparent 1px 4px),radial-gradient(ellipse at 50% 100%,color-mix(in srgb,var(--n) 34%,transparent),transparent 70%),#0a0716;box-shadow:inset 0 0 22px color-mix(in srgb,var(--n) 50%,transparent)}
.lane .felt${NEON}::after,.lane .felt.board-neon::after{content:"";position:absolute;z-index:0;inset:2px 6px;left:6px;right:6px;bottom:1px;height:auto;pointer-events:none;background:${bulb('var(--n)')} 0 0/24px 11px repeat-x,${bulb('#ffd23a')} 0 100%/24px 11px repeat-x;animation:none}
.lane.live .felt${NEON}::after,.lane.live .felt.board-neon::after{animation:bd-chase .9s steps(2) infinite}

.lane:not(.live):not(.shake) .felt{filter:brightness(.9) saturate(.95)}
.table .column,.table button.column{background:var(--column);box-shadow:inset 0 0 0 2px var(--trim)}
.felt[class*="board-"] .column{border-radius:12px}
.table .column.ore{box-shadow:inset 0 0 0 3px #ffd23a,inset 0 0 18px #ffd23a99}
.table button.column.open{background:linear-gradient(#ffffff2e,#ffffff2e),var(--column);box-shadow:inset 0 0 0 3px #ffe38a}
.table .column.warded,.table button.column.ward-pick{box-shadow:inset 0 0 0 3px #7ecbff,inset 0 0 16px #7ecbff99}
.table .column.smashable{box-shadow:inset 0 0 0 3px #ff5a6a,inset 0 0 16px #ff5a6a99}
.slot:not(.filled):not(.target):not(.veiled){background:var(--slot,#0006);box-shadow:inset 0 4px 4px #0009,0 1px 0 #ffffff33}
.felt${NEON} .slot:not(.filled):not(.target):not(.veiled),.felt.board-neon .slot:not(.filled):not(.target):not(.veiled){box-shadow:inset 0 0 0 2px var(--n),inset 0 0 12px color-mix(in srgb,var(--n) 60%,transparent)}
.table .colscores small:not(.hot):not(.ore):not(.crown){background:#0f0a1a}
.felt${NEON} .colscores small:not(.hot):not(.ore):not(.crown){color:var(--n);box-shadow:0 0 0 1.5px var(--n)}
.lane .poke-tray button{background:#0f0a1ad9}

.felt.sh-mat{padding:24px 8px 10px;overflow:hidden}
.sh-card .felt.sh-mat{box-shadow:none}
.felt.sh-mat[class*="board-"]{border:3px solid ${INK};background-size:calc(var(--wall-w)*.6) calc(var(--wall-h)*.6);box-shadow:inset 0 0 16px #0007}
.felt.sh-mat[class*="board-"]::before{inset:-1px -2px auto;height:17px;background-size:calc(var(--top-w)*.65) 17px}
.felt.sh-mat[class*="board-"]::after{left:5px;right:5px;bottom:4px;height:44px;background-size:22px 44px}
.felt.sh-mat${NEON}::before,.felt.sh-mat.board-neon::before{inset:5px;height:auto;border-radius:9px}
.felt.sh-mat${NEON},.felt.sh-mat.board-neon{padding-top:14px;border-width:3px;border-radius:14px;box-shadow:inset 0 0 0 2px var(--n)}
.sh-mat > span{width:28px;padding:3px;border-radius:7px;background:var(--column);box-shadow:inset 0 0 0 1.5px var(--trim)}
.sh-mat i:not(.on):not(.pips i){background:#0006}
.sh-sheet .felt.sh-mat{max-width:290px;padding:34px 16px 18px;gap:7px}
.sh-sheet .felt.sh-mat[class*="board-"]{background-size:var(--wall-w) var(--wall-h)}
.sh-sheet .felt.sh-mat[class*="board-"]::before{height:26px;background-size:var(--top-w) 26px}
.sh-sheet .felt.sh-mat${NEON}::before,.sh-sheet .felt.sh-mat.board-neon::before{inset:10px}
.sh-sheet .felt.sh-mat[class*="board-"]::after{bottom:8px;height:60px;background-size:30px 60px}
.sh-sheet .sh-mat > span{width:62px;padding:5px;border-radius:12px}

.sh-prize .felt.sh-mat{display:flex;justify-content:center;gap:2px;width:66px;height:50px;padding:14px 5px 5px;border-width:2px}
.sh-prize .felt.sh-mat[class*="board-"]{background-size:calc(var(--wall-w)*.45) calc(var(--wall-h)*.45)}
.sh-prize .felt.sh-mat[class*="board-"]::before{height:13px;background-size:calc(var(--top-w)*.5) 13px}
.sh-prize .felt.sh-mat[class*="board-"]::after{content:none}
.sh-prize .sh-mat > span{width:14px;padding:2px;border-radius:4px;gap:2px;align-content:start}
.sh-prize .sh-mat i:not(.on):not(.pips i){border-radius:3px;background:#0007}

.stage .well::before{border-color:#ff3d8b;background:radial-gradient(ellipse at 50% 30%,#4a2468,#160b26);box-shadow:0 5px 0 #07030f,0 0 18px #ff3d8b80}
.stage.mine .well::before{border-color:#39c8ff;box-shadow:0 5px 0 #07030f,0 0 18px #39c8ff80}

@keyframes bd-flicker{0%,100%{filter:brightness(1)}18%{filter:brightness(1.22)}34%{filter:brightness(.94)}52%{filter:brightness(1.28)}70%{filter:brightness(1.04)}86%{filter:brightness(1.18)}}
@keyframes bd-chase{to{background-position:24px 0,-24px 100%}}
@media (max-height:700px){.lane .felt[class*="board-"]{padding:26px 10px 9px}.lane .felt${NEON},.lane .felt.board-neon{padding:26px 14px 12px}.felt[class*="board-"]{--rise:-14px}}
@media (prefers-reduced-motion:reduce){.felt::after{animation:none!important}}
`;

export function paintBoards(): void {
  const sheet = document.createElement('style');
  sheet.textContent = RULES + Object.entries(WORLDS).map(([id, world]) => worldRule(id, world)).join('\n');
  document.head.append(sheet);
}
