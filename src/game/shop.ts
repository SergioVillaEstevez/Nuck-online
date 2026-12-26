import { PASS_DOLLS, PASS_PETS, STARTER_DOLLS, STARTER_PETS } from './avatars';
import { DEFAULT_POKES, EMOTES, emoteById, loadout, remapEmote } from './emotes';

export interface ShopItem {
  id: string;
  name: string;
  blurb: string;
  price: number;
  currency: 'coins' | 'gems' | 'pass';
  /** Nivel del pase en el que sale. Sin nivel, viene al comprarlo. */
  level?: number;
}

export const BOARDS: ShopItem[] = [
  { id: 'clasico', name: 'Clásico', blurb: 'Luces de recreativa', price: 0, currency: 'coins' },
  { id: 'roma', name: 'Roma', blurb: 'Un templo de mármol', price: 50, currency: 'coins' },
  { id: 'medieval', name: 'Medieval', blurb: 'Un castillo con antorchas', price: 60, currency: 'coins' },
  { id: 'belle', name: 'Belle Époque', blurb: 'Un teatro de terciopelo', price: 75, currency: 'coins' },
  { id: 'diner', name: 'Años 50', blurb: 'Una cafetería con batidos', price: 70, currency: 'coins' },
];

export const DICE: ShopItem[] = [
  { id: 'hueso', name: 'Hueso', blurb: 'Dados de siempre', price: 0, currency: 'coins' },
  { id: 'arcilla', name: 'Arcilla', blurb: 'Barro romano', price: 35, currency: 'coins' },
  { id: 'roble', name: 'Roble', blurb: 'Madera de taberna', price: 45, currency: 'coins' },
  { id: 'marfil', name: 'Marfil', blurb: 'Hueso pulido', price: 60, currency: 'coins' },
  { id: 'bakelita', name: 'Bakelita', blurb: 'Plástico de feria', price: 55, currency: 'coins' },
];

export const PREMIUM_BOARDS: ShopItem[] = [
  { id: 'egipto', name: 'Egipto', blurb: 'Un templo entre la arena', price: 4, currency: 'gems' },
  { id: 'edo', name: 'Edo', blurb: 'Un tejado con farolillos', price: 4, currency: 'gems' },
  { id: 'barroco', name: 'Barroco', blurb: 'Un palacio con velas', price: 5, currency: 'gems' },
  { id: 'deco', name: 'Art Déco', blurb: 'Un rascacielos negro y oro', price: 5, currency: 'gems' },
  { id: 'futuro', name: 'Futuro', blurb: 'Una ciudad de noche', price: 6, currency: 'gems' },
];

export const PREMIUM_DICE: ShopItem[] = [
  { id: 'escarabajo', name: 'Escarabajo', blurb: 'Oro y azul', price: 3, currency: 'gems' },
  { id: 'laca', name: 'Laca', blurb: 'Rojo y oro', price: 3, currency: 'gems' },
  { id: 'perla', name: 'Perla', blurb: 'Nácar de corte', price: 4, currency: 'gems' },
  { id: 'onix', name: 'Ónix', blurb: 'Negro y filo de oro', price: 4, currency: 'gems' },
  { id: 'plasma', name: 'Plasma', blurb: 'Luz de neón', price: 5, currency: 'gems' },
];

export const LEGACY_BOARDS: ShopItem[] = [
  { id: 'oro', name: 'Oro', blurb: 'Fieltro dorado', price: 0, currency: 'coins' },
  { id: 'oceano', name: 'Océano', blurb: 'Azul de fiesta', price: 0, currency: 'coins' },
  { id: 'noche', name: 'Noche', blurb: 'Morado de rueda', price: 0, currency: 'coins' },
  { id: 'chicle', name: 'Chicle', blurb: 'Rosa de sticker', price: 0, currency: 'coins' },
  { id: 'neon', name: 'Neón', blurb: 'Cian y magenta', price: 0, currency: 'gems' },
  { id: 'marmol', name: 'Mármol', blurb: 'Blanco de salón', price: 0, currency: 'gems' },
];

export const LEGACY_DICE: ShopItem[] = [
  { id: 'caramelo', name: 'Caramelo', blurb: 'Rosa y blanco', price: 0, currency: 'coins' },
  { id: 'limon', name: 'Limón', blurb: 'Amarillo chillón', price: 0, currency: 'coins' },
  { id: 'hielo', name: 'Hielo', blurb: 'Azul claro', price: 0, currency: 'coins' },
  { id: 'fresa', name: 'Fresa', blurb: 'Rojo de feria', price: 0, currency: 'coins' },
  { id: 'tinta', name: 'Tinta', blurb: 'Negro y oro', price: 0, currency: 'coins' },
  { id: 'galaxia', name: 'Galaxia', blurb: 'Morado y estrellas', price: 0, currency: 'gems' },
  { id: 'esmeralda', name: 'Esmeralda', blurb: 'Verde joya', price: 0, currency: 'gems' },
  { id: 'rubi', name: 'Rubí', blurb: 'Rojo oscuro', price: 0, currency: 'gems' },
];

export const PASS_WORLDS: (ShopItem & { level: number })[] = [
  { id: 'lava', name: 'Lava', blurb: 'Un volcán en erupción', price: 0, currency: 'pass', level: 5 },
  { id: 'selva', name: 'Selva', blurb: 'Un tótem entre lianas', price: 0, currency: 'pass', level: 15 },
  { id: 'hielo', name: 'Hielo', blurb: 'Una cueva helada con muñecos de nieve', price: 0, currency: 'pass', level: 24 },
  { id: 'pirata', name: 'Pirata', blurb: 'La cubierta de un barco', price: 0, currency: 'pass', level: 34 },
  { id: 'embrujado', name: 'Embrujado', blurb: 'Un cementerio con calabazas', price: 0, currency: 'pass', level: 44 },
  { id: 'cristal', name: 'Cristal', blurb: 'Una mina de gemas gigantes', price: 0, currency: 'pass', level: 54 },
  { id: 'espacio', name: 'Espacio', blurb: 'Un paseo entre planetas', price: 0, currency: 'pass', level: 65 },
];

export const PASS_BOARDS: ShopItem[] = [
  { id: 'confeti', name: 'Confeti', blurb: 'Una fiesta con globos', price: 0, currency: 'pass' },
  ...PASS_WORLDS,
];

export const PASS_DICE: ShopItem[] = [
  { id: 'fiesta', name: 'Fiesta', blurb: 'Del pase Fiesta', price: 0, currency: 'pass' },
  { id: 'campeon', name: 'Campeón', blurb: 'Del pase Fiesta', price: 0, currency: 'pass' },
];

export const ALL_BOARDS: ShopItem[] = [...BOARDS, ...PREMIUM_BOARDS, ...PASS_BOARDS, ...LEGACY_BOARDS];
export const ALL_DICE: ShopItem[] = [...DICE, ...PREMIUM_DICE, ...PASS_DICE, ...LEGACY_DICE];

export const GEM_RATE = 40;
export const PASS_PRICE = 5;
export const WELCOME_GEMS = 2;

export interface PassTier {
  id: string;
  level: number;
  premium: boolean;
  label: string;
  coins?: number;
  gems?: number;
  doll?: string;
  board?: string;
}

export const PASS_MAX = 70;

/** Lo que se cobra por un mundo que ya tenías de antes. */
export const REPEAT_COINS = 60;

function passTiers(): PassTier[] {
  const dollAt = new Map<number, { id: string; name: string }>([
    ...PASS_DOLLS.map((doll) => [doll.level, doll] as const),
    ...PASS_PETS.map((pet) => [pet.level, pet] as const),
  ]);
  const tiers: PassTier[] = [];
  for (let level = 1; level <= PASS_MAX; level += 1) {
    const gem = level % 10 === 0;
    const coins = 15 + Math.floor((level - 1) / 10) * 5;
    tiers.push(gem
      ? { id: `free-${level}`, level, premium: false, gems: 1, label: '1 gema' }
      : { id: `free-${level}`, level, premium: false, coins, label: `${coins} monedas` });
    const doll = dollAt.get(level);
    const world = PASS_WORLDS.find((item) => item.level === level);
    if (world) {
      tiers.push({ id: `world-${level}`, level, premium: true, board: world.id, label: world.name });
    } else if (doll) {
      tiers.push({ id: `plus-${level}`, level, premium: true, doll: doll.id, label: doll.name });
    } else if (gem) {
      tiers.push({ id: `plus-${level}`, level, premium: true, gems: 1, label: '1 gema' });
    } else {
      const bonus = coins + 10;
      tiers.push({ id: `plus-${level}`, level, premium: true, coins: bonus, label: `${bonus} monedas` });
    }
  }
  return tiers;
}

export const TIERS: PassTier[] = passTiers();

export interface Locker {
  coins: number;
  gems: number;
  boards: string[];
  dice: string[];
  board: string;
  die: string;
  pass: boolean;
  passClaimed: string[];
  seasonGames: number;
  dolls: string[];
  emotes: string[];
  ownedEmotes: string[];
}

const KEY = 'nuck-locker';
const WELCOME = 40;

export function freshLocker(): Locker {
  return {
    coins: WELCOME,
    gems: WELCOME_GEMS,
    boards: ['clasico'],
    dice: ['hueso'],
    board: 'clasico',
    die: 'hueso',
    pass: false,
    passClaimed: [],
    seasonGames: 0,
    dolls: [],
    emotes: [...DEFAULT_POKES],
    ownedEmotes: [],
  };
}

function known(list: ShopItem[], id: unknown): id is string {
  return typeof id === 'string' && list.some((item) => item.id === id);
}

function count(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
}

export function loadLocker(): Locker {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshLocker();
    const data = JSON.parse(raw) as Partial<Locker>;
    const boards = Array.isArray(data.boards) ? data.boards.filter((id) => known(ALL_BOARDS, id)) : ['clasico'];
    if (!boards.includes('clasico')) boards.unshift('clasico');
    const dice = Array.isArray(data.dice) ? data.dice.filter((id) => known(ALL_DICE, id)) : ['hueso'];
    if (!dice.includes('hueso')) dice.unshift('hueso');
    const claimed = Array.isArray(data.passClaimed)
      ? data.passClaimed.filter((id) => TIERS.some((tier) => tier.id === id))
      : [];
    const unlocks = new Set([...PASS_DOLLS, ...PASS_PETS].map((entry) => entry.id));
    // Si un muñeco cambia de nivel, quien ya recogió ese nivel se lo queda igual.
    const reached = [...PASS_DOLLS, ...PASS_PETS].filter((entry) => claimed.includes(`plus-${entry.level}`)).map((entry) => entry.id);
    const dolls = [...new Set([...(Array.isArray(data.dolls) ? data.dolls.filter((id) => unlocks.has(id)) : []), ...reached])];
    const shopIds = new Set(EMOTES.filter((emote) => emote.shop).map((emote) => emote.id));
    const ownedEmotes = Array.isArray(data.ownedEmotes)
      ? [...new Set(data.ownedEmotes.map((id) => remapEmote(id)).filter((id) => shopIds.has(id)))]
      : [];
    return {
      coins: count(data.coins, WELCOME),
      gems: count(data.gems, WELCOME_GEMS),
      boards,
      dice,
      board: known(ALL_BOARDS, data.board) && boards.includes(data.board) ? data.board : 'clasico',
      die: known(ALL_DICE, data.die) && dice.includes(data.die) ? data.die : 'hueso',
      pass: data.pass === true,
      passClaimed: claimed,
      seasonGames: count(data.seasonGames, 0),
      dolls,
      ownedEmotes,
      emotes: loadout(data.emotes, ownedEmotes),
    };
  } catch {
    return freshLocker();
  }
}

export function saveLocker(locker: Locker): void {
  localStorage.setItem(KEY, JSON.stringify(locker));
}

export function payout(youWin: boolean, draw: boolean): number {
  if (draw) return 12;
  return youWin ? 24 : 8;
}

export function grantCoins(locker: Locker, amount: number): Locker {
  const next = { ...locker, coins: locker.coins + amount };
  saveLocker(next);
  return next;
}

export function spendCoins(locker: Locker, amount: number): Locker | null {
  if (amount < 1 || locker.coins < amount) return null;
  const next = { ...locker, coins: locker.coins - amount };
  saveLocker(next);
  return next;
}

export function grantGems(locker: Locker, amount: number): Locker {
  const next = { ...locker, gems: locker.gems + amount };
  saveLocker(next);
  return next;
}

export function ownedSkin(kind: 'board' | 'die', id: string): string {
  const list = kind === 'board' ? ALL_BOARDS : ALL_DICE;
  const fallback = kind === 'board' ? 'clasico' : 'hueso';
  return list.some((item) => item.id === id) ? id : fallback;
}

export function advancePass(locker: Locker): Locker {
  const next = { ...locker, seasonGames: locker.seasonGames + 1 };
  saveLocker(next);
  return next;
}

export function dieSkinClass(id: string): string {
  return id && id !== 'hueso' ? `skin-die-${id}` : '';
}

export function boardSkinClass(id: string): string {
  return id && id !== 'clasico' ? `board-${id}` : '';
}

function catalog(kind: 'board' | 'die'): ShopItem[] {
  return kind === 'board' ? ALL_BOARDS : ALL_DICE;
}

function wearEmote(current: unknown, owned: readonly string[], id: string): string[] {
  const next = loadout(current, owned);
  if (next.includes(id)) return next;
  let index = next.length - 1;
  for (let i = next.length - 1; i >= 0; i -= 1) {
    if (!owned.includes(next[i] || '')) {
      index = i;
      break;
    }
  }
  next[index] = id;
  return next;
}

export function buyEmote(locker: Locker, id: string): { locker: Locker; note: string } {
  const emote = emoteById(id);
  if (!emote.shop || !emote.price || emote.id !== id) return { locker, note: 'Ese emoji no está en la tienda.' };
  if (locker.ownedEmotes.includes(id)) {
    const emotes = wearEmote(locker.emotes, locker.ownedEmotes, id);
    if (emotes.every((item, index) => item === locker.emotes[index])) {
      return { locker, note: `${emote.name} ya está en Para picar.` };
    }
    const next = { ...locker, emotes };
    saveLocker(next);
    return { locker: next, note: `${emote.name} puesto en Para picar.` };
  }
  const purse = emote.shop === 'gems' ? locker.gems : locker.coins;
  if (purse < emote.price) {
    const missing = emote.price - purse;
    const word = emote.shop === 'gems' ? (missing === 1 ? 'gema' : 'gemas') : 'monedas';
    return { locker, note: `Te faltan ${missing} ${word}.` };
  }
  const ownedEmotes = [...locker.ownedEmotes, id];
  const next: Locker = {
    ...locker,
    coins: emote.shop === 'coins' ? locker.coins - emote.price : locker.coins,
    gems: emote.shop === 'gems' ? locker.gems - emote.price : locker.gems,
    ownedEmotes,
    emotes: wearEmote(locker.emotes, ownedEmotes, id),
  };
  saveLocker(next);
  return { locker: next, note: `${emote.name} es tuyo. Ya está en Para picar.` };
}

export function buy(locker: Locker, kind: 'board' | 'die', id: string): { locker: Locker; note: string } {
  const item = catalog(kind).find((entry) => entry.id === id);
  if (!item) return { locker, note: 'Eso no está en la tienda.' };
  const owned = kind === 'board' ? locker.boards : locker.dice;
  const where = kind === 'board' ? 'tu tablero' : 'tus dados';
  if (owned.includes(id)) {
    const next = kind === 'board' ? { ...locker, board: id } : { ...locker, die: id };
    saveLocker(next);
    return { locker: next, note: `${item.name} puesto en ${where}.` };
  }
  if (item.currency === 'pass') {
    return { locker, note: 'Ese cosmético sale en el pase de batalla.' };
  }
  const purse = item.currency === 'gems' ? locker.gems : locker.coins;
  const unit = item.currency === 'gems' ? 'gemas' : 'monedas';
  if (purse < item.price) {
    return { locker, note: `Te faltan ${item.price - purse} ${unit}.` };
  }
  const next: Locker = {
    ...locker,
    coins: item.currency === 'coins' ? locker.coins - item.price : locker.coins,
    gems: item.currency === 'gems' ? locker.gems - item.price : locker.gems,
    boards: kind === 'board' ? [...locker.boards, id] : locker.boards,
    dice: kind === 'die' ? [...locker.dice, id] : locker.dice,
    board: kind === 'board' ? id : locker.board,
    die: kind === 'die' ? id : locker.die,
  };
  saveLocker(next);
  return { locker: next, note: `${item.name} es tuyo. Ya está puesto.` };
}

export function buyGems(locker: Locker, count: number): { locker: Locker; note: string } {
  const gems = Math.floor(count);
  if (gems < 1 || gems > 20) return { locker, note: 'Esa compra no está.' };
  const cost = gems * GEM_RATE;
  if (locker.coins < cost) return { locker, note: `Te faltan ${cost - locker.coins} monedas.` };
  const next = { ...locker, coins: locker.coins - cost, gems: locker.gems + gems };
  saveLocker(next);
  return { locker: next, note: gems === 1 ? '1 gema en el bolsillo.' : `${gems} gemas en el bolsillo.` };
}

export function buyPass(locker: Locker): { locker: Locker; note: string } {
  if (locker.pass) return { locker, note: 'Ya tienes el pase Fiesta.' };
  if (locker.gems < PASS_PRICE) return { locker, note: `Te faltan ${PASS_PRICE - locker.gems} gemas.` };
  const boards = [...locker.boards];
  const dice = [...locker.dice];
  for (const item of PASS_BOARDS) if (!item.level && !boards.includes(item.id)) boards.push(item.id);
  for (const item of PASS_DICE) if (!dice.includes(item.id)) dice.push(item.id);
  const next: Locker = { ...locker, gems: locker.gems - PASS_PRICE, pass: true, boards, dice };
  saveLocker(next);
  return { locker: next, note: 'Pase desbloqueado. Confeti, Fiesta y Campeón ya son tuyos. Los mundos, muñecos y mascotas salen al subir de nivel.' };
}

export function passLevel(locker: Locker): number {
  return Math.min(PASS_MAX, locker.seasonGames);
}

export function dollOwned(locker: Locker, id: string): boolean {
  if (STARTER_DOLLS.some((doll) => doll.id === id) || STARTER_PETS.some((pet) => pet.id === id)) return true;
  return locker.dolls.includes(id);
}

export function claimTier(locker: Locker, id: string): { locker: Locker; note: string } {
  const tier = TIERS.find((entry) => entry.id === id);
  if (!tier) return { locker, note: 'Ese premio no está.' };
  if (locker.passClaimed.includes(id)) return { locker, note: 'Ese premio ya está recogido.' };
  if (locker.seasonGames < tier.level) return { locker, note: `Llegas en el nivel ${tier.level}.` };
  if (tier.premium && !locker.pass) return { locker, note: 'Ese premio es del pase.' };
  if (!tier.coins && !tier.gems && !tier.doll && !tier.board) return { locker, note: 'Ese premio no está.' };
  const dolls = tier.doll && !locker.dolls.includes(tier.doll) ? [...locker.dolls, tier.doll] : locker.dolls;
  const repeat = tier.board !== undefined && locker.boards.includes(tier.board);
  const next: Locker = {
    ...locker,
    boards: tier.board && !repeat ? [...locker.boards, tier.board] : locker.boards,
    coins: locker.coins + (repeat ? REPEAT_COINS : tier.coins ?? 0),
    gems: locker.gems + (tier.gems ?? 0),
    dolls,
    passClaimed: [...locker.passClaimed, id],
  };
  saveLocker(next);
  const note = tier.board
    ? repeat ? `Ya tenías ${tier.label}. Te llevas ${REPEAT_COINS} monedas.` : `${tier.label} es tuyo. Tócalo en Mundos del pase para ponerlo.`
    : tier.doll ? `Ya tienes a ${tier.label}. Puedes ponerlo en el perfil.` : `Premio recogido: ${tier.label}.`;
  return { locker: next, note };
}

export function passReady(locker: Locker): boolean {
  return TIERS.some((tier) => {
    if (locker.passClaimed.includes(tier.id)) return false;
    if (locker.seasonGames < tier.level) return false;
    if (!tier.coins && !tier.gems && !tier.doll && !tier.board) return false;
    if (tier.premium && !locker.pass) return false;
    return true;
  });
}
