export const CLASSIC_ENTRY = 20;
export const RANDOM_ENTRY = 25;
export const RAISE = 10;
export const CPU_CAP = 100;
export const AD_COINS = 20;
export const AD_SECONDS = 6;
const OWNED_BONUS = 15;

export type EventKind = 'classic' | 'random';

export interface Stake {
  kind: EventKind;
  entry: number;
  pot: number;
  youIn: number;
  cpuBank: number;
  raises: number;
  folded: boolean;
}

export interface Drop {
  kind: 'board' | 'die' | 'emote';
  id: string;
  name: string;
}

export interface PrizePurse {
  coins: number;
  boards: string[];
  dice: string[];
  ownedEmotes: string[];
}

const PRIZES: Drop[] = [
  { kind: 'board', id: 'roma', name: 'Roma' },
  { kind: 'board', id: 'medieval', name: 'Medieval' },
  { kind: 'board', id: 'belle', name: 'Belle Époque' },
  { kind: 'board', id: 'diner', name: 'Años 50' },
  { kind: 'die', id: 'arcilla', name: 'Arcilla' },
  { kind: 'die', id: 'roble', name: 'Roble' },
  { kind: 'die', id: 'marfil', name: 'Marfil' },
  { kind: 'die', id: 'bakelita', name: 'Bakelita' },
  { kind: 'emote', id: 'triston', name: 'Tristón' },
  { kind: 'emote', id: 'corsario', name: 'Pirata' },
  { kind: 'emote', id: 'ogro', name: 'Ogro' },
  { kind: 'emote', id: 'noel', name: 'Papá Noel' },
];

export function entryFor(kind: EventKind): number {
  return kind === 'classic' ? CLASSIC_ENTRY : RANDOM_ENTRY;
}

export function openStake(kind: EventKind): Stake {
  const entry = entryFor(kind);
  return {
    kind,
    entry,
    pot: entry * 2,
    youIn: entry,
    cpuBank: CPU_CAP - entry,
    raises: 0,
    folded: false,
  };
}

export function cpuStake(stake: Stake): number {
  return stake.pot - stake.youIn;
}

export function canRaise(stake: Stake): boolean {
  return !stake.folded && cpuStake(stake) + RAISE <= CPU_CAP;
}

export function callRaise(stake: Stake): { stake: Stake; folded: boolean; note: string } {
  const youIn = stake.youIn + RAISE;
  const raises = stake.raises + 1;
  if (stake.cpuBank < RAISE) {
    return {
      stake: { ...stake, youIn, raises, pot: stake.pot + RAISE, folded: true },
      folded: true,
      note: 'La mesa no puede igualar y se retira. El bote es tuyo.',
    };
  }
  const pot = stake.pot + RAISE * 2;
  return {
    stake: { ...stake, youIn, raises, pot, cpuBank: stake.cpuBank - RAISE },
    folded: false,
    note: `La mesa iguala ${RAISE}. Bote ${pot}.`,
  };
}

function owns(purse: PrizePurse, drop: Drop): boolean {
  if (drop.kind === 'board') return purse.boards.includes(drop.id);
  if (drop.kind === 'die') return purse.dice.includes(drop.id);
  return purse.ownedEmotes.includes(drop.id);
}

export function pickDrop(purse: PrizePurse, roll: number): Drop | null {
  const options = PRIZES.filter((drop) => !owns(purse, drop));
  if (!options.length) return null;
  const index = Math.min(options.length - 1, Math.floor(roll * options.length));
  return options[index] ?? null;
}

export function grantDrop(purse: PrizePurse, roll = Math.random()): { purse: PrizePurse; note: string } {
  const pick = pickDrop(purse, roll);
  if (!pick) {
    return {
      purse: { ...purse, coins: purse.coins + OWNED_BONUS },
      note: `Ya tenías los premios del evento. +${OWNED_BONUS} monedas extra.`,
    };
  }
  const next: PrizePurse = pick.kind === 'board'
    ? { ...purse, boards: [...purse.boards, pick.id] }
    : pick.kind === 'die'
      ? { ...purse, dice: [...purse.dice, pick.id] }
      : { ...purse, ownedEmotes: [...purse.ownedEmotes, pick.id] };
  const where = pick.kind === 'board' ? 'tablero' : pick.kind === 'die' ? 'dados' : 'emoji';
  return { purse: next, note: `Premio: ${pick.name}, ${where} nuevo.` };
}
