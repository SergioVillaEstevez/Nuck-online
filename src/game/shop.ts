export interface ShopItem {
  id: string;
  name: string;
  blurb: string;
  price: number;
}

export const BOARDS: ShopItem[] = [
  { id: 'clasico', name: 'Clásico', blurb: 'Fieltro verde', price: 0 },
  { id: 'oro', name: 'Oro', blurb: 'Fieltro dorado', price: 50 },
  { id: 'oceano', name: 'Océano', blurb: 'Azul de fiesta', price: 60 },
  { id: 'noche', name: 'Noche', blurb: 'Morado de rueda', price: 80 },
  { id: 'chicle', name: 'Chicle', blurb: 'Rosa de sticker', price: 70 },
];

export const DICE: ShopItem[] = [
  { id: 'hueso', name: 'Hueso', blurb: 'Dados de siempre', price: 0 },
  { id: 'caramelo', name: 'Caramelo', blurb: 'Rosa y blanco', price: 30 },
  { id: 'limon', name: 'Limón', blurb: 'Amarillo chillón', price: 40 },
  { id: 'hielo', name: 'Hielo', blurb: 'Azul claro', price: 55 },
  { id: 'fresa', name: 'Fresa', blurb: 'Rojo de feria', price: 65 },
  { id: 'tinta', name: 'Tinta', blurb: 'Negro y oro', price: 90 },
];

export interface Locker {
  coins: number;
  boards: string[];
  dice: string[];
  board: string;
  die: string;
}

const KEY = 'nuck-locker';
const WELCOME = 40;

export function freshLocker(): Locker {
  return {
    coins: WELCOME,
    boards: ['clasico'],
    dice: ['hueso'],
    board: 'clasico',
    die: 'hueso',
  };
}

function known(list: ShopItem[], id: unknown): id is string {
  return typeof id === 'string' && list.some((item) => item.id === id);
}

export function loadLocker(): Locker {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshLocker();
    const data = JSON.parse(raw) as Partial<Locker>;
    const boards = Array.isArray(data.boards) ? data.boards.filter((id) => known(BOARDS, id)) : ['clasico'];
    if (!boards.includes('clasico')) boards.unshift('clasico');
    const dice = Array.isArray(data.dice) ? data.dice.filter((id) => known(DICE, id)) : ['hueso'];
    if (!dice.includes('hueso')) dice.unshift('hueso');
    const coins = typeof data.coins === 'number' && Number.isFinite(data.coins) && data.coins >= 0
      ? Math.floor(data.coins)
      : WELCOME;
    return {
      coins,
      boards,
      dice,
      board: known(BOARDS, data.board) && boards.includes(data.board) ? data.board : 'clasico',
      die: known(DICE, data.die) && dice.includes(data.die) ? data.die : 'hueso',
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

export function dieSkinClass(id: string): string {
  return id && id !== 'hueso' ? `skin-die-${id}` : '';
}

export function boardSkinClass(id: string): string {
  return id && id !== 'clasico' ? `board-${id}` : '';
}

export function takeItem(locker: Locker, kind: 'board' | 'die', id: string): { locker: Locker; note: string } {
  const list = kind === 'board' ? BOARDS : DICE;
  const item = list.find((entry) => entry.id === id);
  if (!item) return { locker, note: 'Eso no está en la tienda.' };
  const owned = kind === 'board' ? locker.boards : locker.dice;
  const where = kind === 'board' ? 'tu tablero' : 'tus dados';
  if (owned.includes(id)) {
    const next = kind === 'board' ? { ...locker, board: id } : { ...locker, die: id };
    saveLocker(next);
    return { locker: next, note: `${item.name} puesto en ${where}.` };
  }
  if (locker.coins < item.price) {
    return { locker, note: `Te faltan ${item.price - locker.coins} monedas.` };
  }
  const next: Locker = {
    ...locker,
    coins: locker.coins - item.price,
    boards: kind === 'board' ? [...locker.boards, id] : locker.boards,
    dice: kind === 'die' ? [...locker.dice, id] : locker.dice,
    board: kind === 'board' ? id : locker.board,
    die: kind === 'die' ? id : locker.die,
  };
  saveLocker(next);
  return { locker: next, note: `${item.name} es tuyo. Ya está puesto.` };
}
