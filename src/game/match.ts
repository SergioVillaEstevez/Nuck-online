import { loadPlayer } from './player';
import type { CoinCall, CpuLevel, NuckMove, NuckRules, NuckTable } from './nuck';

export type MatchKind = 'npc' | 'rank' | 'cup' | 'event';
type Want = { kind: 'roll' } | { kind: 'coin'; call: CoinCall } | { kind: 'end' };
type Move = NuckMove | { kind: 'rush' };

const API = '/api/nuck-match';
const TRIES = 2;
const WAIT_MS = 5000;

/** Las partidas van en fila: cerrar una siempre llega antes que abrir la siguiente. */
let tail: Promise<unknown> = Promise.resolve();

function inLine<T>(work: () => Promise<T>): Promise<T> {
  const next = tail.then(work, work);
  tail = next.catch(() => undefined);
  return next;
}

async function post(body: Record<string, unknown>): Promise<Record<string, unknown>> {
  const { code, token } = loadPlayer();
  let last: unknown = null;
  for (let attempt = 0; attempt < TRIES; attempt += 1) {
    let response: Response;
    try {
      response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, code, token }),
        signal: AbortSignal.timeout(WAIT_MS),
      });
    } catch (error) {
      last = error;
      continue;
    }
    const data = await response.json().catch(() => ({})) as Record<string, unknown>;
    if (response.ok) return data;
    last = new Error(typeof data.error === 'string' ? data.error : 'No se pudo comprobar la partida.');
    if (response.status < 500) break;
  }
  throw last;
}

/**
 * Partida contra la IA que lleva el servidor. Aquí solo se apuntan las decisiones
 * del jugador: los dados y el resultado los da él. Sin conexión se puede jugar, pero no cuenta.
 */
export class RefereedMatch {
  /** Dificultad con la que juega el árbitro. Tiene que ser la misma que se ve en la mesa. */
  skill: { level: CpuLevel; legend: boolean } | null = null;
  private id = '';
  private revision = 0;
  private moves: Move[] = [];
  private broken = false;

  constructor(kind: MatchKind, rules: NuckRules, seed: number) {
    void inLine(() => post({ action: 'open', kind, rules, seed })).then((data) => {
      this.id = String(data.id || '');
      this.skill = { level: data.level as CpuLevel, legend: !!data.legend };
    }).catch(() => {
      this.broken = true;
    });
  }

  get counts(): boolean {
    return !this.broken;
  }

  log(move: Move): void {
    this.moves.push(move);
  }

  private step(want: Want): Promise<Record<string, unknown>> {
    const moves = this.moves;
    this.moves = [];
    return inLine(async () => {
      if (this.broken || !this.id) throw new Error('Sin árbitro.');
      try {
        const data = await post({ action: 'step', id: this.id, revision: this.revision, moves, want });
        this.revision = Number(data.revision);
        return data;
      } catch (error) {
        this.broken = true;
        throw error;
      }
    });
  }

  /** Mesa con la tirada ya hecha, o null si hay que seguir sin conexión. */
  async deal(want: Want): Promise<NuckTable | null> {
    try {
      return (await this.step(want)).table as NuckTable;
    } catch {
      return null;
    }
  }

  /** Ficha con el resultado ya apuntado, o null si no ha contado. */
  async finish(): Promise<Record<string, unknown> | null> {
    try {
      return (await this.step({ kind: 'end' })).card as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  async drop(): Promise<Record<string, unknown> | null> {
    try {
      return (await inLine(() => post({ action: 'drop', id: this.id }))).card as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}
