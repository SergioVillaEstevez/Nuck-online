import {
  applyNuckMove, isRules, newNuck, rulesFromSeed, type EffectFace, type NuckFace, type NuckMove, type NuckRules, type NuckSetup, type NuckSide, type NuckTable,
} from './nuck';
import { ownedSkin } from './shop';
import { clipTaunt } from './emotes';

export type RoomStatus = 'lobby' | 'playing' | 'ended';
export type RoomKind = 'classic' | 'duo' | 'cup' | 'wild' | 'rank';

const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LEN = 5;
const API = '/api/nuck-room';
const POLL_MS = 900;
const SEAT_KEY = 'nuck-seat';

export function savedSeat(): { code: string; token: string; role: 'host' | 'guest' } | null {
  try {
    const raw = localStorage.getItem(SEAT_KEY);
    if (!raw) return null;
    const seat = JSON.parse(raw) as { code?: string; token?: string; role?: string };
    if (!seat.code || !seat.token || (seat.role !== 'host' && seat.role !== 'guest')) return null;
    return { code: seat.code, token: seat.token, role: seat.role };
  } catch {
    return null;
  }
}

export function forgetSeat(): void {
  try {
    localStorage.removeItem(SEAT_KEY);
  } catch {
    /* el navegador puede negar el almacén */
  }
}

function rememberSeat(code: string, token: string, role: 'host' | 'guest'): void {
  try {
    localStorage.setItem(SEAT_KEY, JSON.stringify({ code, token, role }));
  } catch {
    /* seguir sin poder reabrir la sala */
  }
}

export function normalizeRoomCode(raw: string): string | null {
  const clean = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (clean.length !== CODE_LEN) return null;
  for (const ch of clean) if (!CODE_ABC.includes(ch)) return null;
  return clean;
}

export function inviteUrl(code: string, origin = location.origin): string {
  return `${origin}/?nuck=${encodeURIComponent(code)}`;
}

export function whatsAppUrl(code: string, origin = location.origin): string {
  const text = `¡Ven a jugar Nuck online!\nSala: ${code}\nAbre el enlace y pulsa Entrar:\n${inviteUrl(code, origin)}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

interface Snapshot {
  code: string;
  hostName: string;
  hostPartner?: string;
  guestName: string | null;
  guestPartner?: string;
  kind?: RoomKind;
  rules?: NuckRules;
  hostBoard?: string;
  hostDie?: string;
  guestBoard?: string;
  guestDie?: string;
  status: RoomStatus;
  revision: number;
  seed: number | null;
  table: NuckTable | null;
  notice?: string;
  pals?: boolean;
  rematchHost?: boolean;
  rematchGuest?: boolean;
  taunt?: RoomTaunt | null;
  token?: string;
  role?: 'host' | 'guest';
}

type Listener = () => void;

export interface RoomTaunt {
  side: NuckSide;
  id: string;
  at: number;
  avatar: string;
}

function clipAvatar(value: unknown): string {
  const id = String(value ?? '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 16);
  return id || 'pipo';
}

function readTaunt(value: Snapshot['taunt']): RoomTaunt | null {
  if (!value) return null;
  const id = clipTaunt(value.id);
  const at = Number(value.at);
  if (!id || !Number.isFinite(at)) return null;
  return { side: value.side === 'foe' ? 'foe' : 'you', id, at, avatar: clipAvatar(value.avatar) };
}

async function api<T>(init: RequestInit & { query?: Record<string, string> }): Promise<T> {
  const url = new URL(API, location.origin);
  if (init.query) {
    for (const [key, value] of Object.entries(init.query)) url.searchParams.set(key, value);
  }
  const response = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof data?.error === 'string' ? data.error : 'No se pudo hablar con la sala.');
  return data as T;
}

export class NuckRoom {
  readonly code: string;
  readonly role: 'host' | 'guest';
  readonly side: NuckSide;
  hostName = '';
  hostPartner = '';
  guestName: string | null = null;
  guestPartner = '';
  kind: RoomKind = 'classic';
  rules: NuckRules = 'classic';
  hostBoard = 'clasico';
  hostDie = 'hueso';
  guestBoard = 'clasico';
  guestDie = 'hueso';
  status: RoomStatus = 'lobby';
  notice = '';
  pals = false;
  rematchHost = false;
  rematchGuest = false;
  taunt: RoomTaunt | null = null;
  table: NuckTable | null = null;
  private token = '';
  private revision = 0;
  private rulesHold: NuckRules | '' = '';
  private closed = false;
  private syncTail: Promise<void> = Promise.resolve();
  private timer?: number;
  private listeners = new Set<Listener>();

  private constructor(role: 'host' | 'guest', code: string) {
    this.role = role;
    this.code = code;
    this.side = role === 'host' ? 'you' : 'foe';
  }

  get bothHere(): boolean {
    return !!this.hostName && this.guestName !== null && this.status === 'lobby';
  }

  get mineRematch(): boolean {
    return this.role === 'host' ? this.rematchHost : this.rematchGuest;
  }

  get theirsRematch(): boolean {
    return this.role === 'host' ? this.rematchGuest : this.rematchHost;
  }

  rematch(): Promise<void> {
    if (this.closed || !this.token || !this.pals) return Promise.resolve();
    const send = this.syncTail.then(() => api<Snapshot>({
      method: 'POST',
      body: JSON.stringify({ action: 'rematch', code: this.code, token: this.token }),
    })).then((data) => {
      this.apply(data);
    });
    this.syncTail = send.then(() => undefined, () => undefined);
    return send;
  }

  poke(id: string, avatar = ''): Promise<void> {
    const clean = clipTaunt(id);
    if (this.closed || !this.token || !clean || this.status !== 'playing') return Promise.resolve();
    const send = this.syncTail.then(() => api<Snapshot>({
      method: 'POST',
      body: JSON.stringify({ action: 'taunt', code: this.code, token: this.token, id: clean, avatar: clipAvatar(avatar) }),
    })).then((data) => {
      this.apply(data);
    });
    this.syncTail = send.then(() => undefined, () => undefined);
    return send;
  }

  static async host(name: string, extra: { kind?: RoomKind; partner?: string; board?: string; die?: string } = {}): Promise<NuckRoom> {
    const data = await api<Snapshot>({ method: 'POST', body: JSON.stringify({ action: 'create', name, kind: extra.kind, partner: extra.partner, board: extra.board, die: extra.die }) });
    if (!data.token || !data.code) throw new Error('No se pudo crear la sala.');
    const room = new NuckRoom('host', data.code);
    room.token = data.token;
    room.apply(data);
    room.notice = 'Sala lista. Comparte el código o mándalo por WhatsApp.';
    rememberSeat(room.code, room.token, room.role);
    room.loop();
    return room;
  }

  static async join(raw: string, name: string, extra: { partner?: string; board?: string; die?: string } = {}): Promise<NuckRoom> {
    const code = normalizeRoomCode(raw);
    if (!code) throw new Error('El código de sala debe tener 5 letras o números.');
    const data = await api<Snapshot>({ method: 'POST', body: JSON.stringify({ action: 'join', code, name, partner: extra.partner, board: extra.board, die: extra.die }) });
    if (!data.token) throw new Error('No se pudo entrar en la sala.');
    const room = new NuckRoom('guest', code);
    room.token = data.token;
    room.apply(data);
    room.notice = 'Dentro. Espera a que el anfitrión pulse Jugar.';
    rememberSeat(room.code, room.token, room.role);
    room.loop();
    return room;
  }

  static claim(code: string, token: string, role: 'host' | 'guest'): NuckRoom {
    const room = new NuckRoom(role, code);
    room.token = token;
    rememberSeat(room.code, room.token, room.role);
    room.loop();
    void room.poll();
    return room;
  }

  onChange(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }

  pickRules(next: NuckRules): void {
    if (this.role !== 'host' || this.kind !== 'classic' || this.status !== 'lobby' || this.closed) return;
    if (this.rules === next) return;
    this.rules = next;
    this.rulesHold = next;
    this.emit();
    void api<Snapshot>({
      method: 'POST',
      body: JSON.stringify({ action: 'rules', code: this.code, token: this.token, rules: next }),
    }).then((data) => {
      if (this.rulesHold === next) this.rulesHold = '';
      this.apply(data);
    }).catch(() => {
      if (this.closed || this.rulesHold !== next) return;
      this.rulesHold = '';
      void this.poll();
    });
  }

  start(setup: NuckSetup = {}): boolean {
    if (this.role !== 'host' || this.status !== 'lobby' || !this.bothHere || this.closed) return false;
    const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
    const rolled = this.kind === 'cup' || this.kind === 'wild';
    const rules = rolled ? rulesFromSeed(seed) : this.kind === 'rank' ? 'classic' : (setup.rules ?? this.rules);
    if (rolled || this.kind === 'rank') this.rules = rules;
    const table = newNuck(seed, { ...setup, rules });
    this.revision = 0;
    this.table = table;
    this.status = 'playing';
    this.notice = '';
    this.emit();
    void api<Snapshot>({
      method: 'POST',
      body: JSON.stringify({ action: 'start', code: this.code, token: this.token, seed, table, rules: this.rules, board: this.hostBoard, die: this.hostDie }),
    }).then((data) => this.apply(data)).catch((error) => {
      if (this.closed) return;
      this.status = 'lobby';
      this.table = null;
      this.revision = 0;
      this.notice = error instanceof Error ? error.message : 'No se pudo empezar.';
      this.emit();
    });
    return true;
  }

  act(move: NuckMove): boolean {
    if (!this.table || this.status !== 'playing' || this.closed) return false;
    const serverDeals = move.kind === 'roll';
    const next = serverDeals ? this.table : applyNuckMove(this.table, this.side, move);
    if (!serverDeals && next === this.table) return false;
    const revision = this.revision;
    if (!serverDeals) {
      this.table = next;
      this.revision = revision + 1;
      this.emit();
    }
    const wire = move.kind === 'roll'
      ? { kind: 'roll' }
      : move.kind === 'restart'
        ? { kind: 'restart' }
        : move;
    const send = this.syncTail.then(() => api<Snapshot>({
      method: 'POST',
      body: JSON.stringify({ action: 'move', code: this.code, token: this.token, revision, move: wire }),
    })).then((data) => {
      this.apply(data);
    }).catch(async () => {
      try {
        const fresh = await api<Snapshot>({ method: 'POST', body: JSON.stringify({ action: 'sync', code: this.code, token: this.token }) });
        this.apply(fresh);
      } catch (error) {
        this.notice = error instanceof Error ? error.message : 'No se pudo sincronizar.';
        this.emit();
      }
    });
    this.syncTail = send.then(() => undefined, () => undefined);
    return true;
  }

  shareLook(board: string, die: string): void {
    if (this.closed || !this.token) return;
    const safeBoard = ownedSkin('board', board);
    const safeDie = ownedSkin('die', die);
    if (this.role === 'host') {
      this.hostBoard = safeBoard;
      this.hostDie = safeDie;
    } else {
      this.guestBoard = safeBoard;
      this.guestDie = safeDie;
    }
    void api<Snapshot>({
      method: 'POST',
      body: JSON.stringify({ action: 'look', code: this.code, token: this.token, board: safeBoard, die: safeDie }),
    }).then((data) => this.apply(data)).catch(() => undefined);
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    if (this.timer) window.clearTimeout(this.timer);
    this.status = 'ended';
    if (this.token) {
      void api({ method: 'POST', body: JSON.stringify({ action: 'leave', code: this.code, token: this.token }) }).catch(() => undefined);
    }
    this.emit();
  }

  private loop(): void {
    if (this.closed) return;
    this.timer = window.setTimeout(() => {
      void this.poll().finally(() => this.loop());
    }, POLL_MS);
  }

  private async poll(): Promise<void> {
    if (this.closed || !this.token) return;
    try {
      const data = await api<Snapshot>({ method: 'POST', body: JSON.stringify({ action: 'sync', code: this.code, token: this.token }) });
      this.apply(data);
    } catch (error) {
      const line = error instanceof Error ? error.message : 'Se perdió la sala.';
      this.notice = line;
      if (line.includes('no existe') || line.includes('caducó')) {
        this.status = 'ended';
        this.table = null;
      }
      this.emit();
    }
  }

  private apply(data: Snapshot): void {
    if (this.closed) return;
    if (data.status === 'lobby' && this.status === 'playing') return;
    this.hostName = data.hostName || '';
    this.hostPartner = data.hostPartner || '';
    this.guestName = data.guestName;
    this.guestPartner = data.guestPartner || '';
    this.kind = data.kind === 'duo' || data.kind === 'cup' || data.kind === 'wild' || data.kind === 'rank' ? data.kind : 'classic';
    this.hostBoard = ownedSkin('board', data.hostBoard || 'clasico');
    this.hostDie = ownedSkin('die', data.hostDie || 'hueso');
    this.guestBoard = ownedSkin('board', data.guestBoard || 'clasico');
    this.guestDie = ownedSkin('die', data.guestDie || 'hueso');
    if (isRules(data.rules)) {
      if (!(this.role === 'host' && this.rulesHold && this.rulesHold !== data.rules)) this.rules = data.rules;
    }
    this.pals = !!data.pals;
    this.rematchHost = !!data.rematchHost;
    this.rematchGuest = !!data.rematchGuest;
    this.taunt = readTaunt(data.taunt);
    if (data.notice) this.notice = data.notice;
    if (data.status === 'ended') {
      this.status = 'ended';
      this.emit();
      return;
    }
    if (data.status === 'lobby') {
      this.status = 'lobby';
      this.emit();
      return;
    }
    if (data.status === 'playing') {
      const revision = typeof data.revision === 'number' ? data.revision : this.revision;
      const older = this.status === 'playing' && revision < this.revision;
      this.status = 'playing';
      if (!older) {
        this.revision = revision;
        if (data.table) {
          const raw = data.table;
          this.table = {
            series: null,
            duo: null,
            gold: 1,
            offer: null,
            ...raw,
            rules: isRules(raw.rules) ? raw.rules : 'classic',
          };
        } else if (typeof data.seed === 'number' && !this.table) this.table = newNuck(data.seed);
      }
    }
    this.emit();
  }
}

function randomBelow(span: number): number {
  const limit = 0x100000000 - (0x100000000 % span);
  let n = 0;
  do {
    n = crypto.getRandomValues(new Uint32Array(1))[0]!;
  } while (n >= limit);
  return n % span;
}

/** Cada cara sale una vez antes de repetirse. Así una partida no se llena de 2 y 4. */
export function drawFace(bag: EffectFace[], fx: boolean): { face: EffectFace; rest: EffectFace[] } {
  const source = bag.length > 0 ? bag.slice() : shuffledFaces(fx);
  const face = source.pop()!;
  return { face, rest: source };
}

function shuffledFaces(fx: boolean): EffectFace[] {
  const faces: EffectFace[] = fx ? [1, 2, 3, 4, 5, 6, 'star', 'skull'] : [1, 2, 3, 4, 5, 6];
  for (let i = faces.length - 1; i > 0; i -= 1) {
    const j = randomBelow(i + 1);
    const swap = faces[i]!;
    faces[i] = faces[j]!;
    faces[j] = swap;
  }
  return faces;
}

export function randomFace(): NuckFace {
  return (1 + randomBelow(6)) as NuckFace;
}

export function randomEffect(): EffectFace {
  const bag: EffectFace[] = [1, 2, 3, 4, 5, 6, 'star', 'skull'];
  return bag[crypto.getRandomValues(new Uint32Array(1))[0]! % bag.length]!;
}

export interface QueueHit {
  matched: boolean;
  code?: string;
  token?: string;
  role?: 'host' | 'guest';
}

export async function seekMatch(name: string, ticket: string, kind: RoomKind, partner = '', look: { board?: string; die?: string; trophies?: number } = {}): Promise<QueueHit> {
  return api<QueueHit>({
    method: 'POST',
    body: JSON.stringify({ action: 'queue', name, ticket, kind, partner, board: look.board, die: look.die, trophies: look.trophies || 0 }),
  });
}

export async function cancelSeek(ticket: string, kind: RoomKind): Promise<void> {
  await api({ method: 'POST', body: JSON.stringify({ action: 'queue-cancel', ticket, kind }) }).catch(() => undefined);
}

export function claimRoom(hit: QueueHit): NuckRoom {
  if (!hit.matched || !hit.code || !hit.token || !hit.role) throw new Error('Todavía no hay rival.');
  return NuckRoom.claim(hit.code, hit.token, hit.role);
}
