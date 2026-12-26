import { dollId } from './avatars';

export interface FriendCard {
  code: string;
  name: string;
  avatar: string;
  title: string;
  played: number;
  won: number;
  lost: number;
  draws: number;
  trophies: number;
}

export interface Invite {
  id: string;
  from: string;
  name: string;
  avatar: string;
  room: string;
  at: number;
}

export interface Player {
  code: string;
  token: string;
  name: string;
  avatar: string;
  played: number;
  won: number;
  lost: number;
  draws: number;
  titles: string[];
  title: string;
  cupRound: number;
  cups: number;
  month: string;
  monthWins: number;
  trophies: number;
  friends: FriendCard[];
  inbox: Invite[];
}

export interface RankRow {
  code: string;
  name: string;
  avatar: string;
  title: string;
  wins: number;
  trophies: number;
}

export interface MonthReward {
  coins: number;
  gems: number;
  title: string;
  place: number;
  month: string;
}

export const TITLES = [
  { id: 'campeon', name: 'Campeón' },
  { id: 'podio', name: 'Del podio' },
] as const;

export const CUP_ROUNDS = [
  { name: 'Octavos', prize: 12 },
  { name: 'Cuartos', prize: 20 },
  { name: 'Semis', prize: 30 },
  { name: 'Final', prize: 80 },
] as const;

export function titleName(id: string): string {
  return TITLES.find((item) => item.id === id)?.name || '';
}

function lastSundayUTC(year: number, monthIndex: number): Date {
  const last = new Date(Date.UTC(year, monthIndex + 1, 0));
  last.setUTCDate(last.getUTCDate() - last.getUTCDay());
  last.setUTCHours(1, 0, 0, 0);
  return last;
}

/** Mes de juego en Europe/Madrid, con el horario de verano europeo. */
export function monthKey(date = new Date()): string {
  const start = lastSundayUTC(date.getUTCFullYear(), 2);
  const end = lastSundayUTC(date.getUTCFullYear(), 9);
  const hours = date >= start && date < end ? 2 : 1;
  const shifted = new Date(date.getTime() + hours * 60 * 60 * 1000);
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}`;
}

function clipTitles(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const id of value) {
    const clean = String(id || '').toLowerCase().replace(/[^a-z]/g, '');
    if (TITLES.some((item) => item.id === clean) && !out.includes(clean)) out.push(clean);
  }
  return out.slice(0, 8);
}

function clipTitle(value: unknown, titles: string[]): string {
  const clean = String(value || '').toLowerCase().replace(/[^a-z]/g, '');
  return titles.includes(clean) ? clean : '';
}

export type Outcome = 'win' | 'loss' | 'draw';

const KEY = 'nuck-player';
const API = '/api/nuck-player';
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeChunk(length: number): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => ABC[byte % ABC.length]).join('');
}

function num(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
}

function clipName(value: unknown): string {
  const clean = String(value || '').trim().slice(0, 24);
  return clean || 'Jugador';
}

function asFriend(value: unknown): FriendCard | null {
  if (!value || typeof value !== 'object') return null;
  const card = value as Partial<FriendCard>;
  const code = String(card.code || '').trim().toUpperCase();
  if (!code) return null;
  return {
    code,
    name: clipName(card.name),
    avatar: dollId(String(card.avatar || '')),
    title: clipTitle(card.title, clipTitles([card.title])),
    played: num(card.played),
    won: num(card.won),
    lost: num(card.lost),
    draws: num(card.draws),
    trophies: num(card.trophies),
  };
}

function asInvite(value: unknown): Invite | null {
  if (!value || typeof value !== 'object') return null;
  const card = value as Partial<Invite>;
  const from = String(card.from || '').trim().toUpperCase();
  const room = String(card.room || '').trim().toUpperCase();
  const id = String(card.id || '').trim();
  if (!from || !room || !id) return null;
  return {
    id: id.slice(0, 24),
    from,
    name: clipName(card.name),
    avatar: dollId(String(card.avatar || '')),
    room,
    at: num(card.at),
  };
}

function sanitize(data: Partial<Player>): Player {
  const friends = Array.isArray(data.friends)
    ? data.friends.map(asFriend).filter((card): card is FriendCard => card !== null).slice(0, 40)
    : [];
  const inbox = Array.isArray(data.inbox)
    ? data.inbox.map(asInvite).filter((card): card is Invite => card !== null).slice(0, 12)
    : [];
  return {
    code: String(data.code || '').trim().toUpperCase(),
    token: String(data.token || ''),
    name: clipName(data.name),
    avatar: dollId(String(data.avatar || '')),
    played: num(data.played),
    won: num(data.won),
    lost: num(data.lost),
    draws: num(data.draws),
    titles: clipTitles(data.titles),
    title: clipTitle(data.title, clipTitles(data.titles)),
    cupRound: Math.min(CUP_ROUNDS.length - 1, num(data.cupRound)),
    cups: num(data.cups),
    month: /^\d{4}-\d{2}$/.test(String(data.month || '')) ? String(data.month) : monthKey(),
    monthWins: num(data.monthWins),
    trophies: num(data.trophies),
    friends,
    inbox,
  };
}

export function loadPlayer(): Player {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw) as Partial<Player>;
      if (data && typeof data.code === 'string' && data.code && typeof data.token === 'string' && data.token) {
        return sanitize(data);
      }
    }
  } catch {
    /* a fresh card */
  }
  const player = sanitize({
    code: makeChunk(6),
    token: makeChunk(16) + makeChunk(16),
    name: localStorage.getItem('nuck-name') || 'Jugador',
  });
  savePlayer(player);
  return player;
}

export function savePlayer(player: Player): void {
  localStorage.setItem(KEY, JSON.stringify(player));
  localStorage.setItem('nuck-name', player.name);
}

export function rememberMatch(player: Player, outcome: Outcome): Player {
  const month = monthKey();
  const same = player.month === month;
  const next: Player = {
    ...player,
    played: player.played + 1,
    won: player.won + (outcome === 'win' ? 1 : 0),
    lost: player.lost + (outcome === 'loss' ? 1 : 0),
    draws: player.draws + (outcome === 'draw' ? 1 : 0),
    month,
    monthWins: (same ? player.monthWins : 0) + (outcome === 'win' ? 1 : 0),
  };
  savePlayer(next);
  return next;
}

/** Victoria +3, derrota −1, empate 0. Nunca baja de 0. */
export function applyTrophies(player: Player, outcome: Outcome): Player {
  const delta = outcome === 'win' ? 3 : outcome === 'loss' ? -1 : 0;
  const next: Player = { ...player, trophies: Math.max(0, player.trophies + delta) };
  savePlayer(next);
  return next;
}

export function earnTitle(player: Player, id: string): Player {
  if (!TITLES.some((item) => item.id === id)) return player;
  const titles = player.titles.includes(id) ? player.titles : [...player.titles, id];
  const next: Player = { ...player, titles, title: player.title || id };
  savePlayer(next);
  return next;
}

export function equipTitle(player: Player, id: string): Player {
  const title = id && player.titles.includes(id) ? id : '';
  const next: Player = { ...player, title };
  savePlayer(next);
  return next;
}

async function post(body: unknown): Promise<Record<string, unknown>> {
  const response = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({})) as Record<string, unknown>;
  if (!response.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'No se pudo hablar con el perfil.');
  }
  return data;
}

/** El marcador lo lleva el servidor: lo que diga sustituye a lo que hubiera en el móvil. */
function scores(local: Player, data: Record<string, unknown>): Partial<Player> {
  const pick = (key: 'played' | 'won' | 'lost' | 'draws' | 'cups' | 'cupRound' | 'monthWins' | 'trophies'): number =>
    (typeof data[key] === 'number' ? num(data[key]) : local[key]);
  return {
    played: pick('played'),
    won: pick('won'),
    lost: pick('lost'),
    draws: pick('draws'),
    titles: Array.isArray(data.titles) ? clipTitles(data.titles) : local.titles,
    title: typeof data.title === 'string' ? data.title : local.title,
    cupRound: pick('cupRound'),
    cups: pick('cups'),
    month: typeof data.month === 'string' ? data.month : local.month,
    monthWins: pick('monthWins'),
    trophies: pick('trophies'),
  };
}

/** Aplica el resultado que acaba de apuntar el servidor sin tocar nombre, amigos ni avisos. */
export function adoptCard(local: Player, card: Record<string, unknown>): Player {
  const next = sanitize({ ...local, ...scores(local, card) });
  savePlayer(next);
  return next;
}

function adopt(local: Player, data: Record<string, unknown>): Player {
  const friends = Array.isArray(data.friends) ? data.friends : local.friends;
  const inbox = Array.isArray(data.inbox) ? data.inbox : local.inbox;
  const next = sanitize({
    code: typeof data.code === 'string' ? data.code : local.code,
    token: typeof data.token === 'string' ? data.token : local.token,
    name: typeof data.name === 'string' ? data.name : local.name,
    avatar: typeof data.avatar === 'string' && data.avatar ? data.avatar : local.avatar,
    ...scores(local, data),
    friends,
    inbox,
  });
  savePlayer(next);
  return next;
}

function payload(player: Player, action: string, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    action,
    code: player.code,
    token: player.token,
    name: player.name,
    avatar: player.avatar,
    title: player.title,
    ...extra,
  };
}

let parked: MonthReward | null = null;

export function pullReward(): MonthReward | null {
  const reward = parked;
  parked = null;
  return reward;
}

function asReward(value: unknown): MonthReward | null {
  if (!value || typeof value !== 'object') return null;
  const card = value as Partial<MonthReward>;
  const month = String(card.month || '');
  if (!/^\d{4}-\d{2}$/.test(month) || !card.place) return null;
  return {
    coins: num(card.coins),
    gems: num(card.gems),
    title: String(card.title || ''),
    place: num(card.place),
    month,
  };
}

function asRank(value: unknown): RankRow | null {
  if (!value || typeof value !== 'object') return null;
  const card = value as Partial<RankRow>;
  const code = String(card.code || '').trim().toUpperCase();
  if (!code) return null;
  return {
    code,
    name: clipName(card.name),
    avatar: dollId(String(card.avatar || '')),
    title: clipTitle(card.title, clipTitles([card.title])),
    wins: num(card.wins),
    trophies: num(card.trophies),
  };
}

export type Gate = { cards: number; visits: number };

function asGate(data: Record<string, unknown>): Gate {
  return { cards: num(data.cards), visits: num(data.visits) };
}

export async function countVisit(player: Player): Promise<Gate> {
  return asGate(await post(payload(player, 'visit')));
}

export async function loadGate(player: Player): Promise<Gate> {
  return asGate(await post(payload(player, 'metrics')));
}

export async function helloPlayer(player: Player): Promise<Player> {
  try {
    const data = await post(payload(player, 'hello'));
    parked = asReward(data.reward);
    return adopt(player, data);
  } catch {
    return player;
  }
}

export async function loadRanks(player: Player): Promise<{ life: RankRow[]; month: RankRow[]; trophies: RankRow[] }> {
  const data = await post(payload(player, 'ranks'));
  const life = Array.isArray(data.life) ? data.life.map(asRank).filter((row): row is RankRow => row !== null) : [];
  const month = Array.isArray(data.month) ? data.month.map(asRank).filter((row): row is RankRow => row !== null) : [];
  const trophies = Array.isArray(data.trophies) ? data.trophies.map(asRank).filter((row): row is RankRow => row !== null) : [];
  return { life, month, trophies };
}

export async function addFriend(player: Player, friendCode: string): Promise<{ player: Player; note: string }> {
  const data = await post(payload(player, 'add', { friend: friendCode }));
  const note = typeof data.note === 'string' ? data.note : 'Amigo agregado.';
  return { player: adopt(player, data), note };
}

export async function dropFriend(player: Player, friendCode: string): Promise<{ player: Player; note: string }> {
  const data = await post(payload(player, 'remove', { friend: friendCode }));
  const note = typeof data.note === 'string' ? data.note : 'Amigo quitado.';
  return { player: adopt(player, data), note };
}

export async function sendInvite(player: Player, friendCode: string, room: string): Promise<{ player: Player; note: string }> {
  const data = await post(payload(player, 'invite', { friend: friendCode, room }));
  const note = typeof data.note === 'string' ? data.note : 'Invitación enviada.';
  return { player: adopt(player, data), note };
}

export async function dropInvite(player: Player, id: string): Promise<Player> {
  try {
    return adopt(player, await post(payload(player, 'drop-invite', { invite: id })));
  } catch {
    return player;
  }
}
