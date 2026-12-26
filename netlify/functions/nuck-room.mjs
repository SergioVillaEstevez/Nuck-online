import { randomBytes, randomInt } from 'node:crypto';
import { applyNuckMove, newNuck, rulesFromSeed, serverRoll } from '../../src/game/nuck.ts';
import { clipTaunt } from '../../src/game/emotes.ts';
import { creditMatch, openStore, ownPlayer, playerStore, sameToken } from '../lib/players.mjs';

const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LEN = 5;
const ROOM_TTL_MS = 1000 * 60 * 90;
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Content-Type': 'application/json',
};

function ok(status, body) {
  return { statusCode: status, headers: cors, body: JSON.stringify(body) };
}

function makeCode() {
  const bytes = randomBytes(CODE_LEN);
  let out = '';
  for (let i = 0; i < CODE_LEN; i += 1) out += CODE_ABC[bytes[i] % CODE_ABC.length];
  return out;
}

function makeToken() {
  return randomBytes(16).toString('hex');
}

function normalizeCode(raw) {
  const clean = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (clean.length !== CODE_LEN) return null;
  for (const ch of clean) if (!CODE_ABC.includes(ch)) return null;
  return clean;
}

function clipSkin(value, fallback) {
  const clean = String(value || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 16);
  return clean || fallback;
}

function clipName(name, fallback) {
  const clean = String(name || '').trim().slice(0, 24);
  return clean || fallback;
}

const RULES = ['classic', 'fx', 'gold', 'king', 'hand', 'flash', 'coin', 'skills'];

function clipRules(value) {
  return RULES.includes(value) ? value : 'classic';
}

function clipKind(value) {
  if (value === 'duo' || value === 'cup' || value === 'wild' || value === 'rank') return value;
  return 'classic';
}

/** Misma tabla que src/game/ranks.ts. De 0 a 50 Plástico, de 50 en 50 hasta Plata, luego de 100 en 100. */
const RANK_MIN = [0, 50, 100, 150, 200, 300, 400, 500, 600, 700];

function clipMove(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.kind === 'roll') return { kind: 'roll' };
  if (raw.kind === 'skull') return { kind: 'skull' };
  if (raw.kind === 'restart') return { kind: 'restart' };
  if (raw.kind === 'keep') return { kind: 'keep', index: raw.index === 1 ? 1 : 0 };
  if (raw.kind === 'place') {
    const col = Number(raw.col);
    if (!Number.isInteger(col) || col < 0 || col > 2) return null;
    return { kind: 'place', col };
  }
  if (raw.kind === 'choose') {
    const face = Number(raw.face);
    if (!Number.isInteger(face) || face < 1 || face > 6) return null;
    return { kind: 'choose', face };
  }
  if (raw.kind === 'coin') {
    if (raw.call !== 'cara' && raw.call !== 'cruz') return null;
    return { kind: 'coin', call: raw.call };
  }
  if (raw.kind === 'veil') return { kind: 'veil' };
  if (raw.kind === 'smash' || raw.kind === 'ward') {
    const col = Number(raw.col);
    if (!Number.isInteger(col) || col < 0 || col > 2) return null;
    return { kind: raw.kind, col };
  }
  return null;
}

function tableForStart(room, seed, requested) {
  const kind = room.kind || 'classic';
  let rules = clipRules(requested);
  if (kind === 'cup' || kind === 'wild') rules = rulesFromSeed(seed >>> 0);
  if (kind === 'rank') rules = 'classic';
  if (kind === 'duo') rules = 'fx';
  const setup = { rules };
  if (kind === 'duo') {
    setup.duo = {
      you: [room.hostName || 'Anfitrión', room.hostPartner || 'Pareja'],
      foe: [room.guestName || 'Rival', room.guestPartner || 'Pareja'],
      youAt: 0,
      foeAt: 0,
    };
  }
  return { rules, table: newNuck(seed >>> 0, setup) };
}

function rankBand(trophies) {
  const raw = Number(trophies);
  const n = Number.isFinite(raw) && raw > 0 ? Math.min(100000, Math.floor(raw)) : 0;
  let index = 0;
  for (let i = 0; i < RANK_MIN.length; i += 1) if (n >= RANK_MIN[i]) index = i;
  return index;
}

function publicRoom(room) {
  return {
    code: room.code,
    hostName: room.hostName,
    hostPartner: room.hostPartner || '',
    guestName: room.guestName,
    guestPartner: room.guestPartner || '',
    kind: room.kind || 'classic',
    rules: clipRules(room.rules),
    hostBoard: clipSkin(room.hostBoard, 'clasico'),
    hostDie: clipSkin(room.hostDie, 'hueso'),
    guestBoard: clipSkin(room.guestBoard, 'clasico'),
    guestDie: clipSkin(room.guestDie, 'hueso'),
    status: room.status,
    revision: room.revision,
    seed: room.seed,
    table: room.table,
    notice: room.notice || '',
    pals: !!room.pals,
    rematchHost: !!room.rematchHost,
    rematchGuest: !!room.rematchGuest,
    taunt: publicTaunt(room),
  };
}

function publicTaunt(room) {
  const taunt = room.taunt;
  const id = clipTaunt(taunt?.id);
  const at = Number(taunt?.at);
  if (!id || !Number.isFinite(at)) return null;
  const avatar = String(taunt.avatar || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 16) || 'pipo';
  return { side: taunt.side === 'foe' ? 'foe' : 'you', id, at, avatar };
}

function expired(room) {
  return Date.now() - (room.updatedAt || 0) > ROOM_TTL_MS;
}

async function readRoom(store, code) {
  const got = await store.getWithMetadata(code, { type: 'json' });
  const raw = got?.data;
  if (!raw || expired(raw)) {
    if (raw) await store.delete(code);
    return null;
  }
  return { room: raw, etag: got.etag || '' };
}

async function writeRoom(store, room, etag) {
  room.updatedAt = Date.now();
  if (etag) {
    const result = await store.setJSON(room.code, room, { onlyIfMatch: etag });
    return result.modified ? room : null;
  }
  await store.setJSON(room.code, room);
  return room;
}

/** Relee y escribe solo si nadie cambió la sala en medio. Un latido no puede borrar la partida. */
async function updateRoom(store, code, change) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const fresh = await readRoom(store, code);
    if (!fresh) return { missing: true };
    const verdict = change(structuredClone(fresh.room));
    if (verdict.done) return verdict;
    const saved = await writeRoom(store, verdict.room, fresh.etag);
    if (saved) return { room: saved };
  }
  return { conflict: true };
}

function sideFor(room, token) {
  if (sameToken(token, room.hostToken)) return 'you';
  if (sameToken(token, room.guestToken)) return 'foe';
  return null;
}

/** Código de quien llama, solo si demuestra que el perfil es suyo. */
async function whoIs(body) {
  return ownPlayer(playerStore(), body.player, body.key);
}

function freshSeed() {
  return randomInt(1, 0xffffffff);
}

/** Apunta el resultado en los dos perfiles. winner: 'you' | 'foe' | '' si hay empate. */
async function creditRoom(room, winner, abandon = false) {
  const { hostId, guestId } = room;
  if (hostId && hostId === guestId) return;
  const store = playerStore();
  const pay = (code, side, rival) => (code ? creditMatch(store, code, {
    outcome: !winner ? 'draw' : winner === side ? 'win' : 'loss',
    ranked: !!room.ranked,
    cup: room.kind === 'cup',
    rival: rival || 'anon',
    abandon,
  }) : null);
  const paid = await Promise.allSettled([pay(hostId, 'you', guestId), pay(guestId, 'foe', hostId)]);
  for (const one of paid) if (one.status === 'rejected') console.error('No se apuntó un resultado', one.reason);
}

async function snapshot(store, code, token) {
  if (!code) return ok(400, { error: 'Código inválido.' });
  const fresh = await readRoom(store, code);
  if (!fresh) return ok(404, { error: 'Esa sala no existe o ya caducó.' });
  const side = sideFor(fresh.room, token);
  if (!side) return ok(403, { error: 'No perteneces a esta sala.' });
  return ok(200, publicRoom(fresh.room));
}

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: cors, body: '' };
  }

  try {
    const store = openStore('nuck-rooms');

    if (event.httpMethod === 'GET') {
      return ok(405, { error: 'La sala se consulta sin poner la clave en el enlace.' });
    }

    if (event.httpMethod !== 'POST') return ok(405, { error: 'Método no permitido.' });

    const body = JSON.parse(event.body || 'null');
    if (!body || typeof body !== 'object') return ok(400, { error: 'Petición inválida.' });
    const action = body.action;

    if (action === 'sync') {
      return snapshot(store, normalizeCode(body.code), String(body.token || ''));
    }

    if (action === 'create') {
      const me = await whoIs(body);
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const code = makeCode();
        const existing = await readRoom(store, code);
        if (existing) continue;
        const room = {
          code,
          kind: clipKind(body.kind),
          hostName: clipName(body.name, 'Anfitrión'),
          hostPartner: clipName(body.partner, ''),
          hostToken: makeToken(),
          hostId: me?.code || '',
          guestId: '',
          ranked: false,
          guestName: null,
          guestPartner: '',
          guestToken: null,
          status: 'lobby',
          rules: 'classic',
          hostBoard: clipSkin(body.board, 'clasico'),
          hostDie: clipSkin(body.die, 'hueso'),
          guestBoard: 'clasico',
          guestDie: 'hueso',
          revision: 0,
          seed: null,
          table: null,
          notice: '',
          pals: clipKind(body.kind) === 'classic',
          rematchHost: false,
          rematchGuest: false,
          hostSeen: Date.now(),
          guestSeen: 0,
          updatedAt: Date.now(),
        };
        room.updatedAt = Date.now();
        const created = await store.setJSON(code, room, { onlyIfNew: true });
        if (!created.modified) continue;
        return ok(200, { ...publicRoom(room), token: room.hostToken, role: 'host' });
      }
      return ok(503, { error: 'No se pudo crear la sala. Prueba otra vez.' });
    }

    if (action === 'join') {
      const code = normalizeCode(body.code);
      if (!code) return ok(400, { error: 'Código inválido.' });
      const guestToken = makeToken();
      const me = await whoIs(body);
      const result = await updateRoom(store, code, (room) => {
        if (room.status !== 'lobby') return { done: true, error: 409, body: { error: 'Esa partida ya empezó.' } };
        if (room.guestToken) return { done: true, error: 409, body: { error: 'La sala ya tiene invitado.' } };
        room.guestName = clipName(body.name, 'Invitado');
        room.guestPartner = clipName(body.partner, '');
        room.guestBoard = clipSkin(body.board, 'clasico');
        room.guestDie = clipSkin(body.die, 'hueso');
        room.guestToken = guestToken;
        room.guestId = me?.code || '';
        room.guestSeen = Date.now();
        room.notice = '';
        return { room };
      });
      if (result.missing) return ok(404, { error: 'Esa sala no existe. Que el anfitrión la cree otra vez.' });
      if (result.error) return ok(result.error, result.body);
      if (!result.room) return ok(409, { error: 'La sala estaba ocupada. Prueba otra vez.' });
      return ok(200, { ...publicRoom(result.room), token: guestToken, role: 'guest' });
    }

    if (action === 'queue' || action === 'queue-cancel') {
      const kind = clipKind(body.kind);
      const key = `queue:${kind}`;
      const ticket = String(body.ticket || '').slice(0, 80);
      if (!ticket) return ok(400, { error: 'Falta el turno de la cola.' });
      const current = (await store.get(key, { type: 'json' })) || { waiters: [], stamp: 0 };
      const fresh = (current.waiters || []).filter((waiter) => Date.now() - (waiter.at || 0) < 50000);
      if (action === 'queue-cancel') {
        await store.setJSON(key, { waiters: fresh.filter((waiter) => waiter.ticket !== ticket), stamp: (current.stamp || 0) + 1 });
        return ok(200, { ok: true });
      }
      const mine = fresh.find((waiter) => waiter.ticket === ticket);
      if (mine?.room) {
        await store.setJSON(key, { waiters: fresh.filter((waiter) => waiter.ticket !== ticket), stamp: (current.stamp || 0) + 1 });
        return ok(200, { matched: true, ...mine.room });
      }
      const me = await whoIs(body);
      const cups = me ? me.trophies : 0;
      let other = null;
      if (kind === 'rank') {
        const mineBand = rankBand(cups);
        let gap = 99;
        for (const waiter of fresh) {
          if (waiter.ticket === ticket || waiter.room) continue;
          const band = rankBand(waiter.trophies);
          if (band > mineBand) continue;
          const distance = mineBand - band;
          if (distance < gap) {
            gap = distance;
            other = waiter;
          }
        }
      } else {
        other = fresh.find((waiter) => waiter.ticket !== ticket && !waiter.room) || null;
      }
      if (other) {
        const code = makeCode();
        const hostToken = other.token;
        const guestToken = makeToken();
        const room = {
          code,
          kind,
          hostName: other.name,
          hostPartner: other.partner || '',
          hostToken,
          hostId: other.id || '',
          guestId: me?.code || '',
          ranked: kind === 'rank',
          guestName: clipName(body.name, 'Jugador'),
          guestPartner: clipName(body.partner, ''),
          guestToken,
          status: 'lobby',
          rules: 'classic',
          hostBoard: clipSkin(other.board, 'clasico'),
          hostDie: clipSkin(other.die, 'hueso'),
          guestBoard: clipSkin(body.board, 'clasico'),
          guestDie: clipSkin(body.die, 'hueso'),
          revision: 0,
          seed: null,
          table: null,
          notice: '',
          hostSeen: Date.now(),
          guestSeen: Date.now(),
          updatedAt: Date.now(),
        };
        room.updatedAt = Date.now();
        const created = await store.setJSON(code, room, { onlyIfNew: true });
        if (!created.modified) return ok(503, { error: 'No se pudo emparejar. Prueba otra vez.' });
        const rest = fresh.filter((waiter) => waiter.ticket !== ticket && waiter.ticket !== other.ticket);
        rest.push({ ...other, room: { code, token: hostToken, role: 'host' }, at: Date.now() });
        await store.setJSON(key, { waiters: rest, stamp: (current.stamp || 0) + 1 });
        return ok(200, { matched: true, code, token: guestToken, role: 'guest' });
      }
      if (mine && !mine.room) {
        mine.trophies = cups;
        mine.at = Date.now();
      }
      const waiters = mine
        ? fresh
        : fresh.concat([{
          ticket,
          id: me?.code || '',
          name: clipName(body.name, 'Jugador'),
          partner: clipName(body.partner, ''),
          board: clipSkin(body.board, 'clasico'),
          die: clipSkin(body.die, 'hueso'),
          token: makeToken(),
          trophies: cups,
          at: Date.now(),
        }]);
      await store.setJSON(key, { waiters, stamp: (current.stamp || 0) + 1 });
      return ok(200, { matched: false });
    }

    const code = normalizeCode(body.code);
    const token = String(body.token || '');
    if (!code) return ok(400, { error: 'Código inválido.' });

    if (action === 'rules') {
      const rules = clipRules(body.rules) === body.rules ? body.rules : '';
      if (!rules) return ok(400, { error: 'Modo inválido.' });
      const result = await updateRoom(store, code, (room) => {
        const side = sideFor(room, token);
        if (!side) return { done: true, error: 403, body: { error: 'No perteneces a esta sala.' } };
        if (side !== 'you') return { done: true, error: 403, body: { error: 'Solo el anfitrión elige el modo.' } };
        if (room.status !== 'lobby') return { done: true, error: 409, body: { error: 'La partida ya empezó.' } };
        if ((room.kind || 'classic') !== 'classic') return { done: true, room };
        room.rules = rules;
        return { room };
      });
      if (result.missing) return ok(404, { error: 'Esa sala no existe o ya caducó.' });
      if (result.error) return ok(result.error, result.body);
      if (!result.room) return ok(409, { error: 'La sala estaba ocupada. Prueba otra vez.' });
      return ok(200, publicRoom(result.room));
    }

    if (action === 'look') {
      const result = await updateRoom(store, code, (room) => {
        const side = sideFor(room, token);
        if (!side) return { done: true, error: 403, body: { error: 'No perteneces a esta sala.' } };
        if (side === 'you') {
          room.hostBoard = clipSkin(body.board, 'clasico');
          room.hostDie = clipSkin(body.die, 'hueso');
          room.hostSeen = Date.now();
        } else {
          room.guestBoard = clipSkin(body.board, 'clasico');
          room.guestDie = clipSkin(body.die, 'hueso');
          room.guestSeen = Date.now();
        }
        return { room };
      });
      if (result.missing) return ok(404, { error: 'Esa sala no existe o ya caducó.' });
      if (result.error) return ok(result.error, result.body);
      if (!result.room) return ok(409, { error: 'La sala estaba ocupada. Prueba otra vez.' });
      return ok(200, publicRoom(result.room));
    }

    if (action === 'leave') {
      let quit = null;
      const result = await updateRoom(store, code, (room) => {
        quit = null;
        const side = sideFor(room, token);
        if (!side) return { done: true, error: 403, body: { error: 'No perteneces a esta sala.' } };
        if (room.ranked && room.status === 'playing' && room.table && !room.table.over) quit = { room: structuredClone(room), winner: side === 'you' ? 'foe' : 'you' };
        if (side === 'you') return { done: true, remove: true };
        room.guestName = null;
        room.guestToken = null;
        room.guestId = '';
        room.guestPartner = '';
        room.guestBoard = 'clasico';
        room.guestDie = 'hueso';
        room.guestSeen = 0;
        if (room.status === 'playing') {
          room.status = 'ended';
          room.notice = 'El invitado se ha ido.';
        } else {
          room.notice = 'El invitado salió. La sala sigue abierta.';
        }
        return { room };
      });
      if (result.missing) return ok(404, { error: 'Esa sala no existe o ya caducó.' });
      if (result.error) return ok(result.error, result.body);
      if (result.remove) {
        await store.delete(code);
        if (quit) await creditRoom(quit.room, quit.winner, true);
        return ok(200, { ok: true });
      }
      if (!result.room) return ok(409, { error: 'La sala estaba ocupada. Prueba otra vez.' });
      if (quit) await creditRoom(quit.room, quit.winner, true);
      return ok(200, { ok: true });
    }

    if (action === 'start') {
      const seed = freshSeed();
      const result = await updateRoom(store, code, (room) => {
        const side = sideFor(room, token);
        if (!side) return { done: true, error: 403, body: { error: 'No perteneces a esta sala.' } };
        if (side !== 'you') return { done: true, error: 403, body: { error: 'Solo el anfitrión puede pulsar Jugar.' } };
        if (room.status !== 'lobby') return { done: true, error: 409, body: { error: 'La partida ya no está en la sala.' } };
        if (!room.guestToken || !room.guestName) return { done: true, error: 409, body: { error: 'Falta el invitado.' } };
        const picked = clipRules(body.rules === 'fx' || RULES.includes(body.rules) ? body.rules : room.rules);
        room.hostSeen = Date.now();
        room.hostBoard = clipSkin(body.board, room.hostBoard || 'clasico');
        room.hostDie = clipSkin(body.die, room.hostDie || 'hueso');
        room.seed = seed;
        room.status = 'playing';
        room.revision = 0;
        const opened = tableForStart(room, seed, picked);
        room.rules = opened.rules;
        room.table = opened.table;
        room.notice = '';
        room.taunt = null;
        return { room };
      });
      if (result.missing) return ok(404, { error: 'Esa sala no existe o ya caducó.' });
      if (result.error) return ok(result.error, result.body);
      if (!result.room) return ok(409, { error: 'La sala estaba ocupada. Prueba otra vez.' });
      return ok(200, publicRoom(result.room));
    }

    if (action === 'move') {
      const revision = Number(body.revision);
      const move = clipMove(body.move);
      if (!Number.isInteger(revision) || !move) return ok(400, { error: 'Jugada inválida.' });
      const result = await updateRoom(store, code, (room) => {
        const side = sideFor(room, token);
        if (!side) return { done: true, error: 403, body: { error: 'No perteneces a esta sala.' } };
        if (room.status !== 'playing' || !room.table) {
          return { done: true, error: 409, body: { error: 'La partida no está en juego.', room: publicRoom(room) } };
        }
        if (revision !== room.revision) {
          return { done: true, error: 409, body: { error: 'Jugada desfasada.', room: publicRoom(room) } };
        }
        if (move.kind === 'restart' && side !== 'you') {
          return { done: true, error: 403, body: { error: 'Solo el anfitrión pasa de ronda.' } };
        }
        // El azar se renueva en cada tirada: ver la mesa no sirve para saber qué sale después.
        const dealt = move.kind === 'roll' || move.kind === 'coin' ? { ...room.table, rng: freshSeed() } : room.table;
        const played = move.kind === 'roll'
          ? (room.table.turn === side ? serverRoll(dealt) : dealt)
          : move.kind === 'restart'
            ? applyNuckMove(room.table, 'you', { kind: 'restart', seed: freshSeed() })
            : applyNuckMove(dealt, side, move);
        const next = played === dealt ? room.table : played;
        if (next === room.table) {
          return { done: true, error: 409, body: { error: 'Esa jugada no vale.', room: publicRoom(room) } };
        }
        if (side === 'you') room.hostSeen = Date.now();
        else room.guestSeen = Date.now();
        room.table = next;
        room.revision = revision + 1;
        room.notice = '';
        return { room };
      });
      if (result.missing) return ok(404, { error: 'Esa sala no existe o ya caducó.' });
      if (result.error) return ok(result.error, result.body);
      if (!result.room) return ok(409, { error: 'La sala estaba ocupada. Prueba otra vez.' });
      const table = result.room.table;
      if (table.over) await creditRoom(result.room, table.draw ? '' : table.youWin ? 'you' : 'foe');
      return ok(200, publicRoom(result.room));
    }

    if (action === 'rematch') {
      const result = await updateRoom(store, code, (room) => {
        const side = sideFor(room, token);
        if (!side) return { done: true, error: 403, body: { error: 'No perteneces a esta sala.' } };
        if (!room.pals || room.status !== 'playing' || !room.table?.over) {
          return { done: true, error: 409, body: { error: 'Ahora no hay revancha.', room: publicRoom(room) } };
        }
        if (side === 'you') room.rematchHost = true;
        else room.rematchGuest = true;
        if (room.rematchHost && room.rematchGuest) {
          const seed = freshSeed();
          const opened = tableForStart(room, seed, room.rules);
          room.seed = seed;
          room.rules = opened.rules;
          room.table = opened.table;
          room.revision = (room.revision || 0) + 1;
          room.rematchHost = false;
          room.rematchGuest = false;
          room.notice = '';
          room.taunt = null;
        }
        return { room };
      });
      if (result.missing) return ok(404, { error: 'Esa sala no existe o ya caducó.' });
      if (result.error) return ok(result.error, result.body);
      if (!result.room) return ok(409, { error: 'La sala estaba ocupada. Prueba otra vez.' });
      return ok(200, publicRoom(result.room));
    }

    if (action === 'taunt') {
      const id = clipTaunt(body.id);
      if (!id) return ok(400, { error: 'Ese emoji no existe.' });
      const result = await updateRoom(store, code, (room) => {
        const side = sideFor(room, token);
        if (!side) return { done: true, error: 403, body: { error: 'No perteneces a esta sala.' } };
        if (room.status !== 'playing') {
          return { done: true, error: 409, body: { error: 'La partida no está en juego.', room: publicRoom(room) } };
        }
        const prev = room.taunt;
        if (prev && prev.side === side && Date.now() - Number(prev.at) < 700) return { room };
        const avatar = String(body.avatar || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 16) || 'pipo';
        room.taunt = { side, id, at: Date.now(), avatar };
        return { room };
      });
      if (result.missing) return ok(404, { error: 'Esa sala no existe o ya caducó.' });
      if (result.error) return ok(result.error, result.body);
      if (!result.room) return ok(409, { error: 'La sala estaba ocupada. Prueba otra vez.' });
      return ok(200, publicRoom(result.room));
    }

    return ok(400, { error: 'Acción desconocida.' });
  } catch (error) {
    return ok(500, { error: error instanceof Error ? error.message : 'Error de sala.' });
  }
}
