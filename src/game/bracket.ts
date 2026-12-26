import { CUP_ROUNDS } from './player';

const KEY = 'nuck-bracket';

const RIVALS = [
  'Kira', 'Otto', 'Nilo', 'Vera', 'Gota', 'Rex', 'Mila', 'Ciro',
  'Yago', 'Noa', 'Teo', 'Omar', 'Ivo', 'Zoe', 'Leo', 'Iris',
  'Neo', 'Uma', 'Rai', 'Boa', 'Lía', 'Daf', 'Ken', 'Sol',
  'Paz', 'Gus', 'Eva', 'Ron', 'Luz', 'Ash',
];

export interface BracketCard {
  seed: number;
  rivals: string[];
  cups: number;
  champ: boolean;
  fell: number | null;
}

export interface Pill {
  name: string;
  tone: 'you' | 'live' | 'rival' | 'won' | 'wait' | 'out';
}

export interface MatchView {
  pills: [Pill, Pill];
  live: boolean;
}

export interface BracketView {
  line: string;
  left: MatchView[][];
  right: MatchView[][];
  final: MatchView;
  /** Tu cruce de ahora, o el que perdiste. Vacío si ya eres campeón. */
  rival: string;
  roundName: string;
  champ: boolean;
  action: 'play' | 'reset';
  actionLabel: string;
}

function mix(seed: number, round: number, match: number): number {
  let x = (seed ^ Math.imul(round + 1, 374761393) ^ Math.imul(match + 1, 668265263)) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return (x ^ (x >>> 16)) >>> 0;
}

function fresh(cups: number): BracketCard {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]! || 1;
  const pool = [...RIVALS];
  const rivals: string[] = [];
  let state = seed;
  while (rivals.length < 15 && pool.length) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const index = state % pool.length;
    rivals.push(pool.splice(index, 1)[0]!);
  }
  return { seed, rivals, cups, champ: false, fell: null };
}

function read(): BracketCard | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<BracketCard>;
    if (!data || !Array.isArray(data.rivals) || data.rivals.length < 15) return null;
    return {
      seed: typeof data.seed === 'number' ? data.seed : 1,
      rivals: data.rivals.slice(0, 15).map((name) => String(name).slice(0, 12)),
      cups: typeof data.cups === 'number' ? data.cups : 0,
      champ: data.champ === true,
      fell: typeof data.fell === 'number' ? data.fell : null,
    };
  } catch {
    return null;
  }
}

function write(card: BracketCard): BracketCard {
  localStorage.setItem(KEY, JSON.stringify(card));
  return card;
}

export function ensureBracket(cups: number): BracketCard {
  const saved = read();
  if (!saved) return write(fresh(cups));
  if (saved.champ || saved.fell !== null) return saved;
  if (saved.cups !== cups) return write(fresh(cups));
  return saved;
}

export function markChamp(): void {
  const card = read();
  if (!card) return;
  write({ ...card, champ: true, fell: null });
}

export function markFell(round: number): void {
  const card = read();
  if (!card || card.champ) return;
  write({ ...card, fell: round, champ: false });
}

export function resetBracket(cups: number): BracketCard {
  return write(fresh(cups));
}

function namesOf(card: BracketCard, playerName: string): string[] {
  return [playerName.trim() || 'Tú', ...card.rivals];
}

function playedRound(card: BracketCard, cupRound: number): number {
  if (card.champ) return 4;
  if (card.fell !== null) return card.fell;
  return cupRound;
}

function matchDecided(card: BracketCard, round: number, match: number, cupRound: number): boolean {
  const played = playedRound(card, cupRound);
  if (card.champ) return true;
  if (round < played) return true;
  if (round === played && match !== 0) return true;
  if (card.fell !== null && round === card.fell && match === 0) return true;
  return false;
}

function playerWonMatch(card: BracketCard, round: number, cupRound: number): boolean {
  if (card.champ) return true;
  if (card.fell !== null) return round < card.fell;
  return round < cupRound;
}

function participants(names: string[], card: BracketCard, round: number, match: number, cupRound: number): [string | null, string | null] {
  if (round === 0) return [names[match * 2] || null, names[match * 2 + 1] || null];
  return [
    winnerName(names, card, round - 1, match * 2, cupRound),
    winnerName(names, card, round - 1, match * 2 + 1, cupRound),
  ];
}

function winnerName(names: string[], card: BracketCard, round: number, match: number, cupRound: number): string | null {
  if (!matchDecided(card, round, match, cupRound)) return null;
  const pair = participants(names, card, round, match, cupRound);
  if (!pair[0] || !pair[1]) return null;
  if (match === 0) {
    if (playerWonMatch(card, round, cupRound)) return pair[0];
    if (card.fell !== null && round === card.fell) return pair[1];
  }
  return pair[mix(card.seed, round, match) % 2]!;
}

function matchView(names: string[], card: BracketCard, round: number, match: number, cupRound: number): MatchView {
  const pair = participants(names, card, round, match, cupRound);
  const live = !card.champ && card.fell === null && round === cupRound && match === 0;
  const lostHere = card.fell === round && match === 0;
  const done = matchDecided(card, round, match, cupRound) && !live;
  const youStill = card.fell === null || round <= card.fell;
  const pill = (name: string | null, index: number): Pill => {
    const isYou = match === 0 && index === 0 && youStill && (card.champ || card.fell !== null || round <= cupRound);
    if (!name) return { name: '', tone: 'wait' };
    if (live) return { name, tone: isYou ? 'you' : 'live' };
    if (lostHere && isYou) return { name, tone: 'out' };
    if (lostHere && index === 1) return { name, tone: 'won' };
    if (done) return { name, tone: isYou ? 'you' : 'won' };
    return { name, tone: isYou ? 'you' : 'rival' };
  };
  return { pills: [pill(pair[0], 0), pill(pair[1], 1)], live };
}

function column(names: string[], card: BracketCard, round: number, matches: number[], cupRound: number): MatchView[] {
  return matches.map((match) => matchView(names, card, round, match, cupRound));
}

export function viewBracket(card: BracketCard, playerName: string, cupRound: number): BracketView {
  const names = namesOf(card, playerName);
  const at = Math.min(Math.max(cupRound, 0), CUP_ROUNDS.length - 1);
  const roundName = CUP_ROUNDS[card.fell !== null ? Math.min(card.fell, 3) : at]!.name;
  const where = roundName === 'Final' ? 'la final' : roundName;
  let line = `Estás en ${where}. Juegas tu cruce y el resto del cuadro se cierra.`;
  let action: 'play' | 'reset' = 'play';
  let actionLabel = `Jugar ${where.toLowerCase()}`;
  if (card.champ) {
    line = 'Campeón del cuadro. Tu nombre queda en la final.';
    action = 'reset';
    actionLabel = 'Nuevo torneo';
  } else if (card.fell !== null) {
    line = `Caíste en ${where}. El cuadro se queda así hasta que empieces otro.`;
    action = 'reset';
    actionLabel = 'Otro cuadro';
  }
  return {
    line,
    left: [
      column(names, card, 0, [0, 1, 2, 3], cupRound),
      column(names, card, 1, [0, 1], cupRound),
      column(names, card, 2, [0], cupRound),
    ],
    right: [
      column(names, card, 2, [1], cupRound),
      column(names, card, 1, [2, 3], cupRound),
      column(names, card, 0, [4, 5, 6, 7], cupRound),
    ],
    final: matchView(names, card, 3, 0, cupRound),
    rival: card.champ ? '' : participants(names, card, Math.min(card.fell ?? at, 3), 0, cupRound)[1] || '',
    roundName,
    champ: card.champ,
    action,
    actionLabel,
  };
}
