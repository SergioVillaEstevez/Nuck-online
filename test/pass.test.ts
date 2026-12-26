import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

registerHooks({
  resolve: (name, context, next) => next(/^\.\.?\/[\w/]+$/.test(name) ? `${name}.ts` : name, context),
});
const store = new Map<string, string>();
Object.assign(globalThis, { localStorage: { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => store.set(key, value) } });
const { PASS_WORLDS, REPEAT_COINS, TIERS, buyPass, claimTier, freshLocker, loadLocker } = await import('../src/game/shop.ts');

test('cada mundo del pase tiene su nivel y no pisa otro premio', () => {
  for (const world of PASS_WORLDS) {
    const tiers = TIERS.filter((tier) => tier.level === world.level && tier.premium);
    assert.equal(tiers.length, 1);
    assert.equal(tiers[0]!.board, world.id);
  }
  assert.equal(TIERS.filter((tier) => tier.doll).length, 23);
});

test('el Robot es el premio del último nivel del pase', () => {
  const last = TIERS.filter((tier) => tier.premium).at(-1)!;
  assert.equal(last.level, 70);
  assert.equal(last.doll, 'robot');
  const locker = { ...freshLocker(), pass: true, seasonGames: 69 };
  assert.equal(claimTier(locker, last.id).locker, locker);
  assert.equal(claimTier({ ...locker, pass: false, seasonGames: 70 }, last.id).locker.dolls.length, 0);
  assert.ok(claimTier({ ...locker, seasonGames: 70 }, last.id).locker.dolls.includes('robot'));
  assert.ok(loadLocker().dolls.includes('robot'));
});

test('quien ya recogió los niveles 69 y 70 de antes tiene a Trono y al Robot', () => {
  store.set('nuck-locker', JSON.stringify({ ...freshLocker(), pass: true, seasonGames: 70, passClaimed: ['plus-69', 'plus-70'], dolls: ['trono'] }));
  assert.deepEqual([...loadLocker().dolls].sort(), ['robot', 'trono']);
});

test('comprar el pase no regala los mundos: salen por nivel', () => {
  const { locker } = buyPass({ ...freshLocker(), gems: 5, seasonGames: 4 });
  assert.deepEqual(locker.boards, ['clasico', 'confeti']);
  assert.deepEqual(claimTier(locker, 'world-5').locker.boards, locker.boards);
  const won = claimTier({ ...locker, seasonGames: 5 }, 'world-5').locker;
  assert.ok(won.boards.includes('lava'));
  assert.ok(loadLocker().boards.includes('lava'));
  assert.equal(claimTier(won, 'world-5').locker, won);
});

test('sin pase no se recoge, y un mundo repetido se cobra en monedas', () => {
  const free = { ...freshLocker(), seasonGames: 5 };
  assert.equal(claimTier(free, 'world-5').locker, free);
  const old = { ...free, pass: true, boards: ['clasico', 'lava'] };
  const paid = claimTier(old, 'world-5').locker;
  assert.equal(paid.coins, old.coins + REPEAT_COINS);
  assert.deepEqual(paid.boards, old.boards);
});
