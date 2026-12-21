import assert from 'node:assert/strict';
import { test } from 'node:test';
import { callRaise, canRaise, entryFor, openStake, pickDrop } from '../src/game/events.ts';

const empty = { coins: 0, boards: ['clasico'], dice: ['hueso'], ownedEmotes: [] as string[] };

test('la mesa iguala la subida y el bote crece por los dos', () => {
  const opened = openStake('classic');
  assert.equal(opened.entry, 20);
  assert.equal(opened.pot, 40);
  const called = callRaise(opened);
  assert.equal(called.folded, false);
  assert.equal(called.stake.pot, 60);
  assert.equal(called.stake.youIn, 30);
  assert.equal(called.stake.cpuBank, opened.cpuBank - 10);
});

test('si la mesa no llega, se retira y el bote se queda', () => {
  const stake = { ...openStake('random'), cpuBank: 5, pot: 50, youIn: 25 };
  assert.equal(entryFor('random'), 25);
  const called = callRaise(stake);
  assert.equal(called.folded, true);
  assert.equal(called.stake.pot, 60);
  assert.equal(called.stake.cpuBank, 5);
});

test('la mesa no acepta una subida que la pase de 100', () => {
  const atCap = { ...openStake('classic'), pot: 200, youIn: 100, cpuBank: 0, raises: 8 };
  assert.equal(canRaise(atCap), false);
  const room = { ...openStake('classic'), pot: 180, youIn: 90, cpuBank: 10, raises: 7 };
  assert.equal(canRaise(room), true);
  assert.equal(callRaise(room).stake.pot - callRaise(room).stake.youIn, 100);
});

test('el premio de evento es un cosmético que aún no tienes', () => {
  const drop = pickDrop(empty, 0);
  assert.equal(drop?.kind, 'board');
  assert.equal(drop?.id, 'roma');
  const owned = {
    ...empty,
    boards: ['clasico', 'roma', 'medieval', 'belle', 'diner'],
    dice: ['hueso', 'arcilla', 'roble', 'marfil', 'bakelita'],
    ownedEmotes: ['triston', 'corsario', 'ogro', 'noel'],
  };
  assert.equal(pickDrop(owned, 0.5), null);
});
