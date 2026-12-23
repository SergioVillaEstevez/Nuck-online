import { getStore } from '@netlify/blobs';
import { randomBytes, timingSafeEqual } from 'node:crypto';

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LEN = 6;
const ROOM_LEN = 5;
const FRIEND_CAP = 40;
const INBOX_CAP = 12;
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
  'Content-Type': 'application/json',
};

function ok(status, body) {
  return { statusCode: status, headers: cors, body: JSON.stringify(body) };
}

function makeCode() {
  const bytes = randomBytes(CODE_LEN);
  let out = '';
  for (let i = 0; i < CODE_LEN; i += 1) out += ABC[bytes[i] % ABC.length];
  return out;
}

function makeToken() {
  return randomBytes(16).toString('hex');
}

function sameToken(given, stored) {
  const left = Buffer.from(String(given || ''));
  const right = Buffer.from(String(stored || ''));
  if (left.length < 16 || left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function normalizeCode(raw) {
  const clean = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (clean.length !== CODE_LEN) return null;
  for (const ch of clean) if (!ABC.includes(ch)) return null;
  return clean;
}

function normalizeRoom(raw) {
  const clean = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (clean.length !== ROOM_LEN) return null;
  for (const ch of clean) if (!ABC.includes(ch)) return null;
  return clean;
}

function sanitizeInbox(list) {
  const out = [];
  for (const entry of (list || []).slice(0, INBOX_CAP)) {
    const from = normalizeCode(entry?.from);
    const room = normalizeRoom(entry?.room);
    const id = String(entry?.id || '').trim().slice(0, 24);
    if (!from || !room || !id) continue;
    out.push({
      id,
      from,
      name: clipName(entry?.name),
      avatar: clipAvatar(entry?.avatar),
      room,
      at: count(entry?.at) || Date.now(),
    });
  }
  return out;
}

function clipName(name) {
  const clean = String(name || '').trim().slice(0, 24);
  return clean || 'Jugador';
}

function clipAvatar(value) {
  const clean = String(value || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 16);
  return clean || 'pipo';
}

function count(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(100000, Math.floor(n));
}

const TITLES = ['campeon', 'podio'];
const PRIZES = [80, 60, 45, 30, 20];

function lastSundayUTC(year, monthIndex) {
  const last = new Date(Date.UTC(year, monthIndex + 1, 0));
  last.setUTCDate(last.getUTCDate() - last.getUTCDay());
  last.setUTCHours(1, 0, 0, 0);
  return last;
}

function monthKey(date = new Date()) {
  const start = lastSundayUTC(date.getUTCFullYear(), 2);
  const end = lastSundayUTC(date.getUTCFullYear(), 9);
  const hours = date >= start && date < end ? 2 : 1;
  const shifted = new Date(date.getTime() + hours * 60 * 60 * 1000);
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}`;
}

function clipTitle(value) {
  const clean = String(value || '').toLowerCase().replace(/[^a-z]/g, '');
  return TITLES.includes(clean) ? clean : '';
}

function clipTitles(list) {
  const out = [];
  for (const id of list || []) {
    const clean = clipTitle(id);
    if (clean && !out.includes(clean)) out.push(clean);
  }
  return out.slice(0, 8);
}

function fresh(code, token, body) {
  return {
    code,
    token,
    name: clipName(body?.name),
    avatar: clipAvatar(body?.avatar),
    played: count(body?.played),
    won: count(body?.won),
    lost: count(body?.lost),
    draws: count(body?.draws),
    titles: clipTitles(body?.titles),
    title: '',
    cupRound: Math.min(3, count(body?.cupRound)),
    cups: count(body?.cups),
    trophies: count(body?.trophies),
    month: monthKey(),
    monthWins: 0,
    claimed: '',
    friends: [],
    inbox: [],
    updatedAt: Date.now(),
  };
}

function applyStats(player, body) {
  if (body?.name) player.name = clipName(body.name);
  if (body?.avatar) player.avatar = clipAvatar(body.avatar);
  player.played = Math.max(player.played || 0, count(body?.played));
  player.won = Math.max(player.won || 0, count(body?.won));
  player.lost = Math.max(player.lost || 0, count(body?.lost));
  player.draws = Math.max(player.draws || 0, count(body?.draws));
  if (body && Object.prototype.hasOwnProperty.call(body, 'trophies')) player.trophies = count(body.trophies);
  player.updatedAt = Date.now();
}

async function readPlayer(store, code) {
  if (!code) return null;
  return store.get(code, { type: 'json' });
}

async function writePlayer(store, player) {
  player.updatedAt = Date.now();
  await store.setJSON(player.code, player);
  return player;
}

async function hydrate(store, player) {
  const friends = [];
  for (const entry of (player.friends || []).slice(0, FRIEND_CAP)) {
    const other = await readPlayer(store, entry.code);
    friends.push({
      code: entry.code,
      name: other?.name || entry.name || 'Jugador',
      avatar: other?.avatar || entry.avatar || 'pipo',
      played: other?.played || 0,
      won: other?.won || 0,
      lost: other?.lost || 0,
      draws: other?.draws || 0,
      trophies: count(other?.trophies),
      title: clipTitle(other?.title),
    });
  }
  return friends;
}

function reply(player, friends, note) {
  return {
    code: player.code,
    token: player.token,
    name: player.name,
    avatar: player.avatar || 'pipo',
    played: player.played || 0,
    won: player.won || 0,
    lost: player.lost || 0,
    draws: player.draws || 0,
    titles: clipTitles(player.titles),
    title: clipTitle(player.title),
    cupRound: Math.min(3, count(player.cupRound)),
    cups: count(player.cups),
    month: typeof player.month === 'string' ? player.month : monthKey(),
    monthWins: count(player.monthWins),
    trophies: count(player.trophies),
    friends,
    inbox: sanitizeInbox(player.inbox),
    note: note || '',
  };
}

async function readBoard(store, key) {
  const raw = await store.get(key, { type: 'json' });
  return Array.isArray(raw) ? raw.filter((row) => row && row.code) : [];
}

function publicRank(row) {
  return {
    code: String(row.code || ''),
    name: clipName(row.name),
    avatar: clipAvatar(row.avatar),
    title: clipTitle(row.title),
    wins: count(row.wins),
    trophies: count(row.trophies),
  };
}

async function upsertBoard(store, key, row, byTrophies = false) {
  const board = (await readBoard(store, key)).filter((entry) => entry.code !== row.code);
  board.push(row);
  board.sort((a, b) => {
    const score = byTrophies ? (b.trophies || 0) - (a.trophies || 0) : (b.wins || 0) - (a.wins || 0);
    return score || String(a.name).localeCompare(String(b.name), 'es');
  });
  await store.setJSON(key, board.slice(0, 40));
}

async function touchBoards(store, player) {
  const base = {
    code: player.code,
    name: player.name,
    avatar: player.avatar || 'pipo',
    title: clipTitle(player.title),
  };
  const row = { ...base, wins: player.won || 0, trophies: count(player.trophies) };
  if ((player.won || 0) > 0) await upsertBoard(store, 'rank:life', row);
  if ((player.monthWins || 0) > 0 && player.month) await upsertBoard(store, `rank:${player.month}`, { ...base, wins: player.monthWins, trophies: count(player.trophies) });
  if ((player.played || 0) > 0 || (player.trophies || 0) > 0) await upsertBoard(store, 'rank:trophies', row, true);
}

async function settleMonth(store, player, body) {
  const now = monthKey();
  let reward = null;
  const stored = typeof player.month === 'string' ? player.month : '';
  if (stored && stored !== now && player.claimed !== stored) {
    const board = await readBoard(store, `rank:${stored}`);
    const place = board.findIndex((row) => row.code === player.code);
    if (place >= 0 && place < 5) {
      const titles = clipTitles([...(player.titles || []), 'podio']);
      player.titles = titles;
      if (!player.title) player.title = 'podio';
      reward = {
        coins: PRIZES[place],
        gems: place < 3 ? 2 : 1,
        title: 'podio',
        place: place + 1,
        month: stored,
      };
    }
    player.claimed = stored;
    player.monthWins = 0;
  }
  player.month = now;
  if (String(body?.month || '') === now) player.monthWins = Math.max(player.monthWins || 0, count(body?.monthWins));
  player.titles = clipTitles([...(player.titles || []), ...(Array.isArray(body?.titles) ? body.titles : [])]);
  const wanted = clipTitle(body?.title);
  player.title = !wanted || player.titles.includes(wanted) ? wanted : clipTitle(player.title);
  player.cupRound = Math.min(3, count(body?.cupRound));
  player.cups = Math.max(count(player.cups), count(body?.cups));
  return reward;
}

const GATE_KEY = 'stats:gate';

function readGate(raw) {
  return { visits: count(raw?.visits), cards: count(raw?.cards) };
}

/** Una visita por apertura. La ficha solo suma la primera vez de ese código. */
async function bumpVisit(store, code) {
  const created = await store.setJSON(`seen:${code}`, { at: Date.now() }, { onlyIfNew: true });
  const extraCard = created?.modified ? 1 : 0;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const got = await store.getWithMetadata(GATE_KEY, { type: 'json' });
    const next = readGate(got?.data);
    next.visits += 1;
    next.cards += extraCard;
    const saved = got?.etag
      ? await store.setJSON(GATE_KEY, next, { onlyIfMatch: got.etag })
      : await store.setJSON(GATE_KEY, next, { onlyIfNew: true });
    if (saved?.modified) return next;
  }
  return readGate(await store.get(GATE_KEY, { type: 'json' }));
}

async function finishHello(store, player, body) {
  applyStats(player, body);
  const reward = await settleMonth(store, player, body);
  await touchBoards(store, player);
  await writePlayer(store, player);
  return { reward, friends: await hydrate(store, player) };
}

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: cors, body: '' };
  }
  if (event.httpMethod !== 'POST') return ok(405, { error: 'Método no permitido.' });

  try {
    const siteID = process.env.BLOBS_SITE_ID || process.env.SITE_ID;
    const blobsToken = process.env.NETLIFY_BLOBS_TOKEN || process.env.NETLIFY_AUTH_TOKEN;
    const store = siteID && blobsToken
      ? getStore({ name: 'nuck-players', consistency: 'strong', siteID, token: blobsToken })
      : getStore({ name: 'nuck-players', consistency: 'strong' });

    const body = JSON.parse(event.body || 'null');
    if (!body || typeof body !== 'object') return ok(400, { error: 'Petición inválida.' });
    const action = body.action;
    const code = normalizeCode(body.code);
    const token = String(body.token || '');

    async function own() {
      if (!code || !token) return null;
      const player = await readPlayer(store, code);
      if (!player || !sameToken(token, player.token)) return null;
      return player;
    }

    if (action === 'hello') {
      const current = await own();
      if (current) {
        const done = await finishHello(store, current, body);
        return ok(200, { ...reply(current, done.friends), reward: done.reward });
      }
      if (code && await readPlayer(store, code)) {
        return ok(403, { error: 'Ese perfil no es tuyo. Abre el juego en este móvil.' });
      }
      let nextCode = code || '';
      if (!nextCode) {
        for (let attempt = 0; attempt < 8; attempt += 1) {
          const candidate = makeCode();
          if (!(await readPlayer(store, candidate))) {
            nextCode = candidate;
            break;
          }
        }
      }
      if (!nextCode) return ok(503, { error: 'No se pudo crear el perfil. Prueba otra vez.' });
      const created = fresh(nextCode, token && token.length >= 16 ? token : makeToken(), body);
      const done = await finishHello(store, created, body);
      return ok(200, { ...reply(created, done.friends), reward: done.reward });
    }

    if (action === 'metrics') {
      const reader = await own();
      if (!reader) return ok(403, { error: 'Ese perfil no es tuyo. Abre el juego en este móvil.' });
      return ok(200, readGate(await store.get(GATE_KEY, { type: 'json' })));
    }

    if (action === 'visit') {
      const visitor = await own();
      if (!visitor) return ok(403, { error: 'Ese perfil no es tuyo. Abre el juego en este móvil.' });
      return ok(200, await bumpVisit(store, visitor.code));
    }

    const player = await own();
    if (!player) return ok(403, { error: 'Ese perfil no es tuyo. Abre el juego en este móvil.' });

    if (action === 'add' || action === 'remove') {
      const friendCode = normalizeCode(body.friend);
      if (!friendCode) return ok(400, { error: 'El código de amigo tiene 6 letras.' });
      if (friendCode === player.code) return ok(400, { error: 'Ese código es el tuyo.' });
      const friend = await readPlayer(store, friendCode);
      if (action === 'add' && !friend) {
        return ok(404, { error: 'No hay nadie con ese código. Que abra Nuck y te lo pase.' });
      }
      const mine = player.friends || [];
      const already = mine.some((entry) => entry.code === friendCode);
      if (action === 'add') {
        if (!already && mine.length >= FRIEND_CAP) return ok(409, { error: 'La lista de amigos está llena.' });
        if (!already) player.friends = mine.concat([{ code: friend.code, name: friend.name, avatar: friend.avatar || 'pipo' }]);
        const theirs = friend.friends || [];
        if (!theirs.some((entry) => entry.code === player.code)) {
          friend.friends = theirs.concat([{ code: player.code, name: player.name, avatar: player.avatar || 'pipo' }]);
          await writePlayer(store, friend);
        }
        await writePlayer(store, player);
        return ok(200, reply(player, await hydrate(store, player), already ? 'Ya lo tenías agregado.' : `${friend.name} está en tus amigos.`));
      }
      player.friends = mine.filter((entry) => entry.code !== friendCode);
      player.inbox = sanitizeInbox(player.inbox).filter((entry) => entry.from !== friendCode);
      if (friend) {
        friend.friends = (friend.friends || []).filter((entry) => entry.code !== player.code);
        friend.inbox = sanitizeInbox(friend.inbox).filter((entry) => entry.from !== player.code);
        await writePlayer(store, friend);
      }
      await writePlayer(store, player);
      return ok(200, reply(player, await hydrate(store, player), 'Amigo quitado.'));
    }

    if (action === 'invite') {
      const friendCode = normalizeCode(body.friend);
      const room = normalizeRoom(body.room);
      if (!friendCode) return ok(400, { error: 'El código de amigo tiene 6 letras.' });
      if (!room) return ok(400, { error: 'La sala no está lista.' });
      if (friendCode === player.code) return ok(400, { error: 'Ese código es el tuyo.' });
      const known = (player.friends || []).some((entry) => entry.code === friendCode);
      if (!known) return ok(403, { error: 'Solo puedes invitar a un amigo agregado.' });
      const friend = await readPlayer(store, friendCode);
      if (!friend) return ok(404, { error: 'Ese amigo ya no está.' });
      const invite = {
        id: randomBytes(6).toString('hex'),
        from: player.code,
        name: player.name,
        avatar: player.avatar || 'pipo',
        room,
        at: Date.now(),
      };
      const rest = sanitizeInbox(friend.inbox).filter((entry) => entry.from !== player.code);
      friend.inbox = [invite, ...rest].slice(0, INBOX_CAP);
      await writePlayer(store, friend);
      return ok(200, reply(player, await hydrate(store, player), `Invitación enviada a ${friend.name}.`));
    }

    if (action === 'ranks') {
      const now = monthKey();
      const life = (await readBoard(store, 'rank:life')).map(publicRank);
      const month = (await readBoard(store, `rank:${now}`)).map(publicRank);
      const trophies = (await readBoard(store, 'rank:trophies')).map(publicRank);
      return ok(200, { ...reply(player, await hydrate(store, player)), life, month, trophies });
    }

    if (action === 'drop-invite') {
      const id = String(body.invite || '').trim();
      player.inbox = sanitizeInbox(player.inbox).filter((entry) => entry.id !== id);
      await writePlayer(store, player);
      return ok(200, reply(player, await hydrate(store, player), ''));
    }

    return ok(400, { error: 'Acción desconocida.' });
  } catch (error) {
    return ok(500, { error: error instanceof Error ? error.message : 'Error de perfil.' });
  }
}
