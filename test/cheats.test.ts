import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import {
  applyNuckMove, applySkull, chooseNumber, foeBestFace, foeKeepIndex, foeNuckPick, foePowerMove, foeSmashCol, isPip, kitOf, newNuck, openColumns, placeNuck, type NuckTable,
} from '../src/game/nuck.ts';
import { getStore } from './blobs.mjs';

mock.module('@netlify/blobs', { namedExports: { getStore } });
const { handler: playerApi } = await import('../netlify/functions/nuck-player.mjs');
const { handler: matchApi } = await import('../netlify/functions/nuck-match.mjs');
const { handler: roomApi } = await import('../netlify/functions/nuck-room.mjs');

type Any = any;
async function call(api: Any, body: Any): Promise<Any> {
  const answer = await api({ httpMethod: 'POST', body: JSON.stringify(body) });
  return { status: answer.statusCode, ...JSON.parse(answer.body) };
}
let serial = 0;
async function join(extra: Any = {}): Promise<Any> {
  serial += 1;
  const token = `clave-de-prueba-${String(serial).padStart(6, '0')}`;
  return call(playerApi, { action: 'hello', token, name: `P${serial}`, ...extra });
}
const players = getStore({ name: 'nuck-players' });
const matches = getStore({ name: 'nuck-matches' });
const me = (who: Any): Any => ({ code: who.code, token: who.token });

/** Lo mismo que hace el móvil: juega sus decisiones y reproduce las de la IA. */
async function play(who: Any, kind: string, rules: string): Promise<Any> {
  const open = await call(matchApi, { action: 'open', ...me(who), kind, rules });
  assert.equal(open.status, 200);
  let table: NuckTable = newNuck(1, { rules: rules as Any });
  let moves: Any[] = [];
  let revision = 0;
  const ask = async (wish: Any): Promise<Any> => {
    const answer = await call(matchApi, { action: 'step', ...me(who), id: open.id, revision, moves, want: wish });
    assert.equal(answer.status, 200, answer.error);
    revision = answer.revision;
    moves = [];
    return answer;
  };
  for (let guard = 0; guard < 400 && !table.over; guard += 1) {
    if (table.die === 'skull') { table = applySkull(table); continue; }
    const side = table.turn;
    const power = side === 'foe' ? foePowerMove(table) : null;
    if (kitOf(table).aim) {
      const targets = [0, 1, 2].filter((col) => applyNuckMove(table, side, { kind: 'smash', col }) !== table);
      const move = { kind: 'smash' as const, col: side === 'foe' ? foeSmashCol(table) : targets[0]! };
      if (side === 'you') moves.push(move);
      table = applyNuckMove(table, side, move);
    } else if (table.offer) {
      const index = side === 'foe' ? foeKeepIndex(table, open.level) : 0;
      if (side === 'you') moves.push({ kind: 'keep', index });
      table = applyNuckMove(table, side, { kind: 'keep', index });
    } else if (table.die === 'star') {
      const face = side === 'foe' ? foeBestFace(table, open.level) : 6;
      if (side === 'you') moves.push({ kind: 'choose', face });
      table = chooseNumber(table, face);
    } else if (isPip(table.die)) {
      const cols = openColumns(table[side], table.rules);
      const col = side === 'foe' ? foeNuckPick(table, open.level, open.legend) : cols[guard % cols.length]!;
      if (side === 'you') moves.push({ kind: 'place', col });
      table = placeNuck(table, col);
    } else if (power?.kind === 'coin' || (side === 'you' && kitOf(table).coinYou && guard > 12)) {
      table = (await ask({ kind: 'coin', call: power?.kind === 'coin' ? power.call : 'cara' })).table;
    } else if (power) table = applyNuckMove(table, 'foe', power);
    else table = (await ask({ kind: 'roll' })).table;
  }
  assert.ok(table.over);
  // El reloj del árbitro exige que la partida haya durado algo.
  const stored = await matches.get(open.id);
  await matches.setJSON(open.id, { ...stored, startedAt: Date.now() - 60000 });
  const end = await ask({ kind: 'end' });
  assert.deepEqual(end.table.you, table.you);
  assert.deepEqual(end.table.foe, table.foe);
  return { ...end, id: open.id, revision, won: table.youWin, draw: table.draw };
}

test('mandar trofeos, victorias o títulos no cambia nada', async () => {
  const fake = { played: 900, won: 900, trophies: 999, monthWins: 900, cups: 9, cupRound: 3, titles: ['campeon', 'podio'], title: 'campeon', month: '2026-12' };
  const born = await join(fake);
  const later = await call(playerApi, { action: 'hello', ...me(born), ...fake });
  for (const card of [born, later]) {
    assert.deepEqual([card.played, card.won, card.trophies, card.monthWins, card.cups, card.cupRound, card.titles, card.title], [0, 0, 0, 0, 0, 0, [], '']);
  }
  const ranks = await call(playerApi, { action: 'ranks', ...me(born) });
  assert.equal([...ranks.life, ...ranks.month, ...ranks.trophies].some((row: Any) => row.code === born.code), false);
});

test('los datos de un jugador de siempre se conservan y los trofeos imposibles caen a lo ganado', async () => {
  const card = { name: 'A', avatar: 'pipo', played: 40, won: 30, lost: 10, draws: 0, titles: [], title: '', cupRound: 1, cups: 0, monthWins: 0, month: '', friends: [], inbox: [] };
  await players.setJSON('AAAAAA', { ...card, code: 'AAAAAA', token: 'a'.repeat(32), trophies: 14 });
  await players.setJSON('BBBBBB', { ...card, code: 'BBBBBB', token: 'b'.repeat(32), won: 0, trophies: 999 });
  await players.setJSON('rank:trophies', [
    { code: 'BBBBBB', name: 'Trampa', wins: 0, trophies: 999 },
    { code: 'AAAAAA', name: 'A', wins: 30, trophies: 14 },
  ]);
  const good = await call(playerApi, { action: 'hello', code: 'AAAAAA', token: 'a'.repeat(32), name: 'A' });
  assert.deepEqual([good.won, good.trophies, good.cupRound], [30, 14, 1]);
  const ranks = await call(playerApi, { action: 'ranks', code: 'AAAAAA', token: 'a'.repeat(32) });
  assert.equal(ranks.trophies[0].code, 'AAAAAA');
  assert.equal(ranks.trophies.find((row: Any) => row.name === 'Trampa').trophies, 0);
  assert.equal(JSON.stringify(ranks.trophies).includes('BBBBBB'), false);
});

test('el árbitro y el móvil llegan a la misma mesa en todos los modos', async () => {
  const who = await join();
  let wins = 0;
  let played = 0;
  for (const rules of ['classic', 'fx', 'gold', 'king', 'hand', 'flash', 'coin', 'skills']) {
    for (let i = 0; i < 12; i += 1) {
      const end = await play(who, 'npc', rules);
      played += 1;
      if (end.won) wins += 1;
      assert.deepEqual([end.card.played, end.card.won, end.card.trophies], [played, wins, 0]);
    }
  }
});

test('una partida de clasificación suma una sola vez', async () => {
  const who = await join();
  let trophies = 0;
  for (let i = 0; i < 10; i += 1) {
    const end = await play(who, 'rank', 'classic');
    trophies = Math.max(0, trophies + (end.draw ? 0 : end.won ? 3 : -1));
    assert.equal(end.card.trophies, trophies);
    const again = await call(matchApi, { action: 'step', ...me(who), id: end.id, revision: end.revision, moves: [], want: { kind: 'end' } });
    assert.equal(again.status, 404);
  }
  assert.equal((await players.get(who.code)).trophies, trophies);
});

test('no se puede cerrar antes de tiempo, elegir el dado ni jugar en partidas ajenas', async () => {
  const who = await join();
  const other = await join();
  const open = await call(matchApi, { action: 'open', ...me(who), kind: 'rank' });
  const step = (body: Any, by = who): Promise<Any> => call(matchApi, { action: 'step', ...me(by), id: open.id, revision: 0, moves: [], ...body });
  assert.equal((await step({ want: { kind: 'end' } })).status, 422);
  assert.equal((await step({ want: { kind: 'roll' }, moves: [{ kind: 'roll', face: 6 }] })).status, 422);
  assert.equal((await step({ want: { kind: 'roll' } }, other)).status, 404);
  const first = await step({ want: { kind: 'roll' } });
  const same = await step({ want: { kind: 'roll' } });
  assert.deepEqual(first.table, same.table, 'repetir la petición no vuelve a tirar');
  assert.equal((await step({ revision: 1, want: { kind: 'roll' }, moves: [{ kind: 'rush' }] })).status, 422);
});

test('dejar a medias una clasificatoria cuenta como derrota', async () => {
  const who = await join();
  await players.setJSON(who.code, { ...(await players.get(who.code)), won: 5, trophies: 10 });
  const open = await call(matchApi, { action: 'open', ...me(who), kind: 'rank' });
  await call(matchApi, { action: 'step', ...me(who), id: open.id, revision: 0, moves: [], want: { kind: 'roll' } });
  const next = await call(matchApi, { action: 'open', ...me(who), kind: 'rank' });
  assert.deepEqual([next.card.trophies, next.card.lost], [9, 1]);
});

async function duel(a: Any, b: Any): Promise<Any> {
  await call(roomApi, { action: 'queue', kind: 'rank', ticket: `a${serial}`, player: a.code, key: a.token });
  const guest = await call(roomApi, { action: 'queue', kind: 'rank', ticket: `b${serial}`, player: b.code, key: b.token });
  const host = await call(roomApi, { action: 'queue', kind: 'rank', ticket: `a${serial}`, player: a.code, key: a.token });
  assert.ok(guest.matched && host.matched);
  const room = await call(roomApi, { action: 'start', code: host.code, token: host.token, seed: 7 });
  assert.equal(room.status, 'playing');
  return { host, guest, room };
}

test('online lo apunta el servidor en los dos perfiles', async () => {
  const a = await join();
  const b = await join();
  const { host, guest, room } = await duel(a, b);
  assert.notEqual(room.seed, 7);
  let now = room;
  for (let i = 0; i < 300 && !now.table.over; i += 1) {
    const seat = now.table.turn === 'you' ? host : guest;
    const move = now.table.die === null ? { kind: 'roll' } : { kind: 'place', col: openColumns(now.table[now.table.turn as 'you'])[0] };
    now = await call(roomApi, { action: 'move', code: host.code, token: seat.token, revision: now.revision, move });
  }
  assert.ok(now.table.over);
  const cards = [await players.get(a.code), await players.get(b.code)];
  assert.deepEqual(cards.map((card) => card.played), [1, 1]);
  const total = now.table.draw ? 0 : 3;
  assert.equal(cards[0].trophies + cards[1].trophies, total);
});

test('abandonar online da la victoria al que se queda', async () => {
  const a = await join();
  const b = await join();
  const { host } = await duel(a, b);
  await call(roomApi, { action: 'leave', code: host.code, token: host.token });
  assert.equal((await players.get(a.code)).lost, 1);
  assert.equal((await players.get(b.code)).trophies, 3);
});

test('una sala creada a mano no da trofeos y hay tope diario con la misma persona', async () => {
  const a = await join();
  const b = await join();
  const { creditMatch } = await import('../netlify/lib/players.mjs');
  for (let i = 0; i < 14; i += 1) await creditMatch(players as Any, a.code, { outcome: 'win', ranked: true, rival: b.code });
  assert.equal((await players.get(a.code)).won, 10);
  const made = await call(roomApi, { action: 'create', kind: 'rank', name: 'x', player: a.code, key: a.token });
  assert.equal((await getStore({ name: 'nuck-rooms' }).get(made.code)).ranked, false);
});
