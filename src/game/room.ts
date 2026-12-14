import {
  applyNuckMove, newNuck, type NuckFace, type NuckMove, type NuckSide, type NuckTable,
} from './nuck';

export type RoomStatus = 'lobby' | 'playing' | 'ended';

const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LEN = 5;
const API = '/api/nuck-room';
const POLL_MS = 900;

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
  guestName: string | null;
  status: RoomStatus;
  revision: number;
  seed: number | null;
  table: NuckTable | null;
  notice?: string;
  token?: string;
  role?: 'host' | 'guest';
}

type Listener = () => void;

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
  guestName: string | null = null;
  status: RoomStatus = 'lobby';
  notice = '';
  table: NuckTable | null = null;
  private token = '';
  private revision = 0;
  private closed = false;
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

  static async host(name: string): Promise<NuckRoom> {
    const data = await api<Snapshot>({ method: 'POST', body: JSON.stringify({ action: 'create', name }) });
    if (!data.token || !data.code) throw new Error('No se pudo crear la sala.');
    const room = new NuckRoom('host', data.code);
    room.token = data.token;
    room.apply(data);
    room.notice = 'Sala lista. Comparte el código o mándalo por WhatsApp.';
    room.loop();
    return room;
  }

  static async join(raw: string, name: string): Promise<NuckRoom> {
    const code = normalizeRoomCode(raw);
    if (!code) throw new Error('El código de sala debe tener 5 letras o números.');
    const data = await api<Snapshot>({ method: 'POST', body: JSON.stringify({ action: 'join', code, name }) });
    if (!data.token) throw new Error('No se pudo entrar en la sala.');
    const room = new NuckRoom('guest', code);
    room.token = data.token;
    room.apply(data);
    room.notice = 'Dentro. Espera a que el anfitrión pulse Jugar.';
    room.loop();
    return room;
  }

  onChange(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }

  start(): boolean {
    if (this.role !== 'host' || this.status !== 'lobby' || !this.bothHere || this.closed) return false;
    const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
    const table = newNuck(seed);
    this.revision = 0;
    this.table = table;
    this.status = 'playing';
    this.notice = '';
    this.emit();
    void api<Snapshot>({
      method: 'POST',
      body: JSON.stringify({ action: 'start', code: this.code, token: this.token, seed, table }),
    }).then((data) => this.apply(data)).catch((error) => {
      this.notice = error instanceof Error ? error.message : 'No se pudo empezar.';
      this.emit();
    });
    return true;
  }

  act(move: NuckMove): boolean {
    if (!this.table || this.status !== 'playing' || this.closed) return false;
    const next = applyNuckMove(this.table, this.side, move);
    if (next === this.table) return false;
    const revision = this.revision;
    this.table = next;
    this.revision = revision + 1;
    this.emit();
    void api<Snapshot>({
      method: 'POST',
      body: JSON.stringify({ action: 'sync', code: this.code, token: this.token, revision, table: next }),
    }).then((data) => this.apply(data)).catch(async () => {
      try {
        const fresh = await api<Snapshot>({ method: 'GET', query: { code: this.code, token: this.token } });
        this.apply(fresh);
      } catch (error) {
        this.notice = error instanceof Error ? error.message : 'No se pudo sincronizar.';
        this.emit();
      }
    });
    return true;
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
      const data = await api<Snapshot>({ method: 'GET', query: { code: this.code, token: this.token } });
      this.apply(data);
    } catch (error) {
      this.notice = error instanceof Error ? error.message : 'Se perdió la sala.';
      if (this.status === 'playing') this.status = 'ended';
      this.emit();
    }
  }

  private apply(data: Snapshot): void {
    if (this.closed) return;
    this.hostName = data.hostName || '';
    this.guestName = data.guestName;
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
      this.status = 'playing';
      if (typeof data.revision === 'number') this.revision = data.revision;
      if (data.table) this.table = data.table;
      else if (typeof data.seed === 'number' && !this.table) this.table = newNuck(data.seed);
    }
    this.emit();
  }
}

export function randomFace(): NuckFace {
  return (1 + (crypto.getRandomValues(new Uint32Array(1))[0]! % 6)) as NuckFace;
}
