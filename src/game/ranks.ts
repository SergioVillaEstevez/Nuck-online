import type { CpuLevel } from './nuck';

export interface RankBand {
  id: string;
  name: string;
  min: number;
  cpu: CpuLevel;
  /** Legendario aprieta más la misma búsqueda, sin trucar el dado. */
  legend: boolean;
  /** Plástico coloca sin reloj. Del siguiente rango en adelante, 10 s tras tirar. */
  clock: boolean;
  /** Nombre de la dificultad que ve el jugador. */
  blurb: string;
}

/**
 * 0–49 Plástico, luego de 50 en 50 hasta Plata (200) y de 100 en 100 hasta Legendario (700).
 * La misma tabla está en netlify/functions/nuck-room.mjs (RANK_MIN).
 */
export const RANKS: RankBand[] = [
  { id: 'plastico', name: 'Plástico', min: 0, cpu: 'soft', legend: false, clock: false, blurb: 'Muy fácil' },
  { id: 'madera', name: 'Madera', min: 50, cpu: 'easy', legend: false, clock: true, blurb: 'Fácil' },
  { id: 'hierro', name: 'Hierro', min: 100, cpu: 'easy', legend: false, clock: true, blurb: 'Fácil' },
  { id: 'bronce', name: 'Bronce', min: 150, cpu: 'hard', legend: false, clock: true, blurb: 'Difícil' },
  { id: 'plata', name: 'Plata', min: 200, cpu: 'hard', legend: false, clock: true, blurb: 'Difícil' },
  { id: 'oro', name: 'Oro', min: 300, cpu: 'hard', legend: false, clock: true, blurb: 'Difícil' },
  { id: 'perla', name: 'Perla', min: 400, cpu: 'brutal', legend: false, clock: true, blurb: 'Muy difícil' },
  { id: 'diamante', name: 'Diamante', min: 500, cpu: 'brutal', legend: false, clock: true, blurb: 'Muy difícil' },
  { id: 'esmeralda', name: 'Esmeralda', min: 600, cpu: 'brutal', legend: false, clock: true, blurb: 'Muy difícil' },
  { id: 'legendario', name: 'Legendario', min: 700, cpu: 'brutal', legend: true, clock: true, blurb: 'Muy difícil' },
];

export function rankFor(trophies: number): RankBand {
  const n = Number.isFinite(trophies) ? Math.max(0, Math.floor(trophies)) : 0;
  let band = RANKS[0]!;
  for (const item of RANKS) if (n >= item.min) band = item;
  return band;
}

export function rankIndex(trophies: number): number {
  return RANKS.findIndex((item) => item.id === rankFor(trophies).id);
}

export function nextRank(trophies: number): RankBand | null {
  return RANKS[rankIndex(trophies) + 1] ?? null;
}
