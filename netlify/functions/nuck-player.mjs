import { randomBytes } from 'node:crypto';
import {
  changePlayer, clipAvatar, clipName, clipTitle, count, createPlayer, freshPlayer, makeCode, makeToken, maskCode, monthKey, monthPrize, normalizeCode, ownPlayer, playerStore, readBoard, readPlayer, statCard, touchBoards, turnMonth,
} from '../lib/players.mjs';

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

function sanitizeInbox(list) {
  const out = [];
  for (const entry of (list || []).slice(0, INBOX_CAP)) {
    const from = normalizeCode(entry?.from);
    const room = normalizeCode(entry?.room, ROOM_LEN);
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
    ...statCard(player),
    friends,
    inbox: sanitizeInbox(player.inbox),
    note: note || '',
  };
}

/** El código de amigo de los demás no sale en la clasificación. */
function publicRank(row, mine) {
  const code = String(row.code || '');
  return {
    code: code === mine ? code : maskCode(code),
    name: clipName(row.name),
    avatar: clipAvatar(row.avatar),
    title: clipTitle(row.title),
    wins: count(row.wins),
    trophies: count(row.trophies),
  };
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

function link(card, other) {
  const list = card.friends || [];
  if (list.some((entry) => entry.code === other.code)) return;
  card.friends = list.concat([{ code: other.code, name: other.name, avatar: other.avatar || 'pipo' }]);
}

function unlink(card, code) {
  card.friends = (card.friends || []).filter((entry) => entry.code !== code);
  card.inbox = sanitizeInbox(card.inbox).filter((entry) => entry.from !== code);
}

/** El móvil solo elige nombre, avatar y qué título suyo enseña. Los números que mande se ignoran. */
async function greet(store, before, body) {
  const prize = await monthPrize(store, before);
  let reward = null;
  const player = await changePlayer(store, before.code, (card) => {
    reward = null;
    if (body.name) card.name = clipName(body.name);
    if (body.avatar) card.avatar = clipAvatar(body.avatar);
    if (Object.prototype.hasOwnProperty.call(body, 'title')) {
      const wanted = clipTitle(body.title);
      if (!wanted || (card.titles || []).includes(wanted)) card.title = wanted;
    }
    const owed = Array.isArray(card.owed) ? card.owed : [];
    if (prize && card.month === prize.month) owed.push(prize);
    turnMonth(card, prize);
    reward = owed.shift() || null;
    card.owed = owed;
  });
  await touchBoards(store, player);
  return { player, reward };
}

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: cors, body: '' };
  }
  if (event.httpMethod !== 'POST') return ok(405, { error: 'Método no permitido.' });

  try {
    const store = playerStore();
    const body = JSON.parse(event.body || 'null');
    if (!body || typeof body !== 'object') return ok(400, { error: 'Petición inválida.' });
    const action = body.action;
    const code = normalizeCode(body.code);
    const token = String(body.token || '');

    const own = () => ownPlayer(store, code, token);

    if (action === 'hello') {
      let current = await own();
      if (!current) {
        if (code && await readPlayer(store, code)) {
          return ok(403, { error: 'Ese perfil no es tuyo. Abre el juego en este móvil.' });
        }
        for (let attempt = 0; attempt < 8 && !current; attempt += 1) {
          const created = freshPlayer(attempt === 0 && code ? code : makeCode(), token.length >= 16 ? token : makeToken(), body);
          if (await createPlayer(store, created)) current = created;
        }
        if (!current) return ok(503, { error: 'No se pudo crear el perfil. Prueba otra vez.' });
      }
      const done = await greet(store, current, body);
      return ok(200, { ...reply(done.player, await hydrate(store, done.player)), reward: done.reward });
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
        const saved = await changePlayer(store, player.code, (card) => link(card, friend));
        await changePlayer(store, friend.code, (card) => link(card, player));
        return ok(200, reply(saved, await hydrate(store, saved), already ? 'Ya lo tenías agregado.' : `${friend.name} está en tus amigos.`));
      }
      const saved = await changePlayer(store, player.code, (card) => unlink(card, friendCode));
      if (friend) await changePlayer(store, friend.code, (card) => unlink(card, player.code));
      return ok(200, reply(saved, await hydrate(store, saved), 'Amigo quitado.'));
    }

    if (action === 'invite') {
      const friendCode = normalizeCode(body.friend);
      const room = normalizeCode(body.room, ROOM_LEN);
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
      await changePlayer(store, friend.code, (card) => {
        const rest = sanitizeInbox(card.inbox).filter((entry) => entry.from !== player.code);
        card.inbox = [invite, ...rest].slice(0, INBOX_CAP);
      });
      return ok(200, reply(player, await hydrate(store, player), `Invitación enviada a ${friend.name}.`));
    }

    if (action === 'ranks') {
      const now = monthKey();
      const life = (await readBoard(store, 'rank:life')).map((row) => publicRank(row, player.code));
      const month = (await readBoard(store, `rank:${now}`)).map((row) => publicRank(row, player.code));
      const trophies = (await readBoard(store, 'rank:trophies')).map((row) => publicRank(row, player.code));
      return ok(200, { ...reply(player, await hydrate(store, player)), life, month, trophies });
    }

    if (action === 'drop-invite') {
      const id = String(body.invite || '').trim();
      const saved = await changePlayer(store, player.code, (card) => {
        card.inbox = sanitizeInbox(card.inbox).filter((entry) => entry.id !== id);
      });
      return ok(200, reply(saved, await hydrate(store, saved), ''));
    }

    return ok(400, { error: 'Acción desconocida.' });
  } catch (error) {
    return ok(500, { error: error instanceof Error ? error.message : 'Error de perfil.' });
  }
}
