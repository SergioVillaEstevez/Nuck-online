import { dollId } from './avatars';

export interface FriendCard {
  code: string;
  name: string;
  avatar: string;
  played: number;
  won: number;
  lost: number;
  draws: number;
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
  friends: FriendCard[];
  inbox: Invite[];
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
    played: num(card.played),
    won: num(card.won),
    lost: num(card.lost),
    draws: num(card.draws),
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
  const next: Player = {
    ...player,
    played: player.played + 1,
    won: player.won + (outcome === 'win' ? 1 : 0),
    lost: player.lost + (outcome === 'loss' ? 1 : 0),
    draws: player.draws + (outcome === 'draw' ? 1 : 0),
  };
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

function adopt(local: Player, data: Record<string, unknown>): Player {
  const friends = Array.isArray(data.friends) ? data.friends : local.friends;
  const inbox = Array.isArray(data.inbox) ? data.inbox : local.inbox;
  const next = sanitize({
    code: typeof data.code === 'string' ? data.code : local.code,
    token: typeof data.token === 'string' ? data.token : local.token,
    name: typeof data.name === 'string' ? data.name : local.name,
    avatar: typeof data.avatar === 'string' && data.avatar ? data.avatar : local.avatar,
    played: Math.max(local.played, num(data.played)),
    won: Math.max(local.won, num(data.won)),
    lost: Math.max(local.lost, num(data.lost)),
    draws: Math.max(local.draws, num(data.draws)),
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
    played: player.played,
    won: player.won,
    lost: player.lost,
    draws: player.draws,
    ...extra,
  };
}

export async function helloPlayer(player: Player): Promise<Player> {
  try {
    return adopt(player, await post(payload(player, 'hello')));
  } catch {
    return player;
  }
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
