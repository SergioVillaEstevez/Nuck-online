import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  applySkull, chooseNumber, columnScore, newNuck, placeNuck, serverRoll, setNuckDie,
} from '../src/game/nuck.ts';
import { rankFor } from '../src/game/ranks.ts';
import { PASS_DOLLS, PASS_PETS, PETS, dollSvg } from '../src/game/avatars.ts';

test('dos cuatros en la misma columna suman 16', () => {
  assert.equal(columnScore([4, 4, null]), 16);
  assert.equal(columnScore([4, 4, 4]), 36);
});

test('la misma cara en la columna del rival se rompe', () => {
  let table = setNuckDie(newNuck(1), 4);
  table = placeNuck(table, 0);
  assert.equal(table.you[0][0], 4);
  table = setNuckDie(table, 4);
  table = placeNuck(table, 0);
  assert.equal(table.last?.cleared, 1);
  assert.equal(table.you[0][0], null);
  assert.equal(table.foe[0][0], 4);
});

test('la estrella se convierte en el número elegido', () => {
  const table = chooseNumber(setNuckDie(newNuck(2, { rules: 'fx' }), 'star'), 6);
  assert.equal(table.die, 6);
});

test('la calavera quita el dado que más puntúa y pasa el turno', () => {
  let table = setNuckDie(newNuck(3, { rules: 'fx' }), 6);
  table = placeNuck(table, 0);
  table = setNuckDie({ ...table, turn: 'you' }, 'skull');
  table = applySkull(table);
  assert.equal(table.die, null);
  assert.equal(table.turn, 'foe');
  assert.equal(table.you[0][0], null);
});

test('la calavera con el tablero vacío pasa el turno', () => {
  const table = applySkull(setNuckDie(newNuck(4, { rules: 'fx' }), 'skull'));
  assert.equal(table.die, null);
  assert.equal(table.turn, 'foe');
});

test('la tirada online sale del servidor y no de la cara que mande el móvil', () => {
  const table = newNuck(11, { rules: 'fx' });
  const rolled = serverRoll(table);
  assert.notEqual(rolled, table);
  assert.ok(rolled.die !== null || rolled.offer);
  const again = serverRoll(table);
  assert.equal(again.die, rolled.die);
});

test('en mano el servidor ofrece dos dados', () => {
  const rolled = serverRoll(newNuck(9, { rules: 'hand' }));
  assert.equal(rolled.die, null);
  assert.equal(rolled.offer?.length, 2);
});

test('los rangos saltan en 50 hasta plata y luego en 100', () => {
  assert.equal(rankFor(0).name, 'Plástico');
  assert.equal(rankFor(49).name, 'Plástico');
  assert.equal(rankFor(50).name, 'Madera');
  assert.equal(rankFor(199).name, 'Bronce');
  assert.equal(rankFor(200).name, 'Plata');
  assert.equal(rankFor(699).name, 'Esmeralda');
  assert.equal(rankFor(700).name, 'Legendario');
  assert.equal(rankFor(0).clock, false);
  assert.equal(rankFor(50).clock, true);
});

test('las mascotas del pase no ocupan el nivel de un muñeco', () => {
  const dolls = new Set(PASS_DOLLS.map((doll) => doll.level));
  const ids = new Set<string>();
  assert.ok(PETS.length >= 16);
  for (const pet of PETS) {
    assert.equal(ids.has(pet.id), false);
    ids.add(pet.id);
    assert.match(dollSvg(pet.id), /<svg/);
  }
  for (const pet of PASS_PETS) assert.equal(dolls.has(pet.level), false);
});
