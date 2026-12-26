import { randomBytes, randomInt } from 'node:crypto';
import { Foul, KINDS, MIN_MATCH_MS, openMatch, step } from '../lib/referee.mjs';
import { changePlayer, creditMatch, openStore, ownPlayer, playerStore, statCard } from '../lib/players.mjs';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
  'Content-Type': 'application/json',
};

function ok(status, body) {
  return { statusCode: status, headers: cors, body: JSON.stringify(body) };
}

function pay(players, match) {
  const { draw, youWin } = match.table;
  return creditMatch(players, match.code, {
    outcome: draw ? 'draw' : youWin ? 'win' : 'loss',
    ranked: match.kind === 'rank',
    cup: match.kind === 'cup',
    match: match.id,
  });
}

/** Dejar a medias una partida de clasificación ya empezada es perderla. */
async function forfeit(matches, players, player) {
  if (!player.live) return player;
  const old = await matches.get(player.live, { type: 'json' });
  let after = player;
  if (old?.table.over && old.lastedOk) after = await pay(players, old) || player;
  else if (old?.kind === 'rank' && old.revision > 0) {
    after = await creditMatch(players, player.code, { outcome: 'loss', ranked: true, match: old.id, abandon: true }) || player;
  }
  if (old) await matches.delete(old.id);
  return after;
}

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: cors, body: '' };
  if (event.httpMethod !== 'POST') return ok(405, { error: 'Método no permitido.' });
  try {
    const body = JSON.parse(event.body || 'null');
    if (!body || typeof body !== 'object') return ok(400, { error: 'Petición inválida.' });
    const players = playerStore();
    const matches = openStore('nuck-matches');
    const player = await ownPlayer(players, body.code, body.token);
    if (!player) return ok(403, { error: 'Ese perfil no es tuyo. Abre el juego en este móvil.' });

    if (body.action === 'open') {
      if (!KINDS.includes(body.kind)) return ok(400, { error: 'Modo inválido.' });
      const after = await forfeit(matches, players, player);
      const id = randomBytes(12).toString('hex');
      const seed = Number.isInteger(body.seed) ? body.seed : randomInt(1, 0xffffffff);
      const match = openMatch(id, player.code, body.kind, body.rules, seed, after.trophies);
      await matches.setJSON(id, match);
      const saved = await changePlayer(players, player.code, (card) => { card.live = id; });
      return ok(200, { id, revision: 0, level: match.level, legend: match.legend, card: statCard(saved) });
    }

    if (body.action === 'drop') {
      if (!player.live || player.live !== body.id) return ok(200, { card: statCard(player) });
      return ok(200, { card: statCard(await forfeit(matches, players, player)) });
    }

    if (body.action === 'step') {
      const id = String(body.id || '');
      if (!/^[0-9a-f]{24}$/.test(id)) return ok(400, { error: 'Partida inválida.' });
      const got = await matches.getWithMetadata(id, { type: 'json' });
      const match = got?.data;
      if (!match || match.code !== player.code || player.live !== id) return ok(404, { error: 'Esa partida ya no está abierta.' });
      const ask = JSON.stringify([body.moves, body.want]);
      // Si la respuesta se perdió por el camino, repetir la misma petición devuelve lo mismo.
      const again = body.revision === match.revision - 1 && match.ask === ask;
      if (!again) {
        if (body.revision !== match.revision) return ok(409, { error: 'Jugada desfasada.' });
        step(match, body.moves, body.want);
        match.ask = ask;
        match.lastedOk = Date.now() - match.startedAt >= MIN_MATCH_MS;
        const saved = await matches.setJSON(id, match, { onlyIfMatch: got.etag });
        if (!saved?.modified) return ok(409, { error: 'Jugada desfasada.' });
      }
      if (!match.table.over) return ok(200, { revision: match.revision, table: match.table });
      if (body.want?.kind !== 'end') return ok(200, { revision: match.revision, table: match.table });
      if (!match.lastedOk) return ok(409, { error: 'Esa partida ha sido demasiado rápida.' });
      const card = await pay(players, match);
      await matches.delete(id);
      return ok(200, { revision: match.revision, table: match.table, card: statCard(card) });
    }
    return ok(400, { error: 'Acción desconocida.' });
  } catch (error) {
    if (error instanceof Foul) return ok(422, { error: error.message });
    console.error(error);
    return ok(500, { error: 'No se pudo comprobar la partida.' });
  }
}
