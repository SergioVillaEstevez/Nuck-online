/**
 * Árbitro de las partidas contra la IA.
 * El móvil solo cuenta qué ha elegido el jugador. Los dados, la moneda y los turnos
 * de la IA salen de aquí, con el mismo motor que usa el juego.
 */
import { randomInt } from 'node:crypto';
import {
  applyNuckMove, chooseNumber, applySkull, foeBestFace, foeKeepIndex, foeNuckPick, foePowerMove, foeSmashCol, isPip, isRules, kitOf, newNuck, openColumns, placeNuck,
} from '../../src/game/nuck.ts';
import { rankFor } from '../../src/game/ranks.ts';

export const KINDS = ['npc', 'rank', 'cup', 'event'];
/** Una partida normal dura mucho más. Por debajo de esto no la ha jugado una persona. */
export const MIN_MATCH_MS = 6000;
const RUSH_MS = 4000;

export class Foul extends Error {}

function chance() {
  return randomInt(1, 0xffffffff);
}

function shuffled(fx) {
  const faces = fx ? [1, 2, 3, 4, 5, 6, 'star', 'skull'] : [1, 2, 3, 4, 5, 6];
  for (let i = faces.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i + 1);
    [faces[i], faces[j]] = [faces[j], faces[i]];
  }
  return faces;
}

/** Cada cara sale una vez antes de repetirse, igual que en el juego. */
function draw(match, side, fx) {
  if (!match.bags[side].length) match.bags[side] = shuffled(fx);
  return match.bags[side].pop();
}

export function openMatch(id, code, kind, rules, seed, trophies, now = Date.now()) {
  const band = rankFor(trophies);
  const ranked = kind === 'rank';
  return {
    id,
    code,
    kind,
    level: ranked ? band.cpu : 'hard',
    legend: ranked && band.legend,
    table: newNuck(seed >>> 0, { rules: ranked || !isRules(rules) ? 'classic' : rules }),
    bags: { you: [], foe: [] },
    revision: 0,
    startedAt: now,
    dealtAt: now,
  };
}

/** Avanza todo lo que no depende del jugador ni del azar. */
function settle(match) {
  for (let guard = 0; guard < 60; guard += 1) {
    const table = match.table;
    if (table.over) return;
    if (table.die === 'skull') {
      match.table = applySkull(table);
      continue;
    }
    if (table.turn === 'you') return;
    if (kitOf(table).aim === 'foe') {
      const next = applyNuckMove(table, 'foe', { kind: 'smash', col: foeSmashCol(table) });
      match.table = next === table ? { ...table, kit: { ...kitOf(table), aim: null } } : next;
      continue;
    }
    if (table.offer) {
      match.table = applyNuckMove(table, 'foe', { kind: 'keep', index: foeKeepIndex(table, match.level) });
      continue;
    }
    if (table.die === 'star') {
      match.table = chooseNumber(table, foeBestFace(table, match.level));
      continue;
    }
    if (isPip(table.die)) {
      match.table = placeNuck(table, foeNuckPick(table, match.level, match.legend));
      continue;
    }
    const power = foePowerMove(table);
    if (!power || power.kind === 'coin') return;
    match.table = applyNuckMove(table, 'foe', power);
  }
  throw new Foul('La partida se ha atascado.');
}

const COL = (value) => Number.isInteger(value) && value >= 0 && value <= 2;

function playerMove(match, move, now) {
  const table = match.table;
  if (table.over || table.turn !== 'you' || !move) throw new Foul('Esa jugada no vale.');
  let next = table;
  if (move.kind === 'keep' && (move.index === 0 || move.index === 1)) next = applyNuckMove(table, 'you', { kind: 'keep', index: move.index });
  else if (move.kind === 'choose' && Number.isInteger(move.face)) next = applyNuckMove(table, 'you', { kind: 'choose', face: move.face });
  else if (move.kind === 'place' && COL(move.col) && openColumns(table.you, table.rules).includes(move.col)) next = applyNuckMove(table, 'you', { kind: 'place', col: move.col });
  else if ((move.kind === 'ward' || move.kind === 'smash') && COL(move.col)) next = applyNuckMove(table, 'you', { kind: move.kind, col: move.col });
  else if (move.kind === 'veil') next = applyNuckMove(table, 'you', { kind: 'veil' });
  else if (move.kind === 'rush' && match.kind === 'event' && (table.offer || table.die !== null) && now - match.dealtAt >= RUSH_MS) {
    const col = openColumns(table.you, table.rules)[0];
    next = placeNuck({ ...table, die: 1, offer: null, rolling: false }, col);
  }
  if (next === table) throw new Foul('Esa jugada no vale.');
  match.table = next;
}

/** Aplica lo que el jugador hizo desde la última consulta y resuelve lo que pide ahora. */
export function step(match, moves, want, now = Date.now()) {
  if (!Array.isArray(moves) || moves.length > 12) throw new Foul('Jugada inválida.');
  settle(match);
  for (const move of moves) {
    playerMove(match, move, now);
    settle(match);
  }
  const table = match.table;
  if (want?.kind === 'end') {
    if (!table.over) throw new Foul('La partida no ha terminado.');
  } else {
    if (table.over || table.die !== null || table.offer || kitOf(table).aim) throw new Foul('Ahora no toca tirar.');
    const power = table.turn === 'foe' ? foePowerMove(table) : null;
    const dice = { ...table, rng: chance() };
    if (want?.kind === 'coin') {
      if (table.turn === 'foe' && power?.kind !== 'coin') throw new Foul('Esa jugada no vale.');
      const call = table.turn === 'foe' ? power.call : want.call;
      match.table = applyNuckMove(dice, table.turn, { kind: 'coin', call });
      if (match.table === dice) throw new Foul('Esa jugada no vale.');
    } else if (want?.kind === 'roll') {
      if (power?.kind === 'coin') throw new Foul('Esa jugada no vale.');
      const face = draw(match, table.turn, table.rules === 'fx');
      const mate = table.rules === 'hand' ? draw(match, table.turn, false) : undefined;
      match.table = applyNuckMove(dice, table.turn, { kind: 'roll', face, mate });
      match.dealtAt = now;
    } else throw new Foul('Petición inválida.');
  }
  match.revision += 1;
  return match;
}
