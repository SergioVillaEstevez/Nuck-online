/** Perfiles y clasificación. Partidas, victorias y trofeos solo cambian desde creditMatch(). */
import { getStore } from '@netlify/blobs';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LEN = 6;
const WIN = 3;
const FINAL = 3;
/** Partidas al día contra la misma persona que cuentan. Evita sumar con dos móviles propios. */
const PAIR_CAP = 10;
const PRIZES = [80, 60, 45, 30, 20];
const TITLES = ['campeon', 'podio'];

export function openStore(name) {
  const siteID = process.env.BLOBS_SITE_ID || process.env.SITE_ID;
  const token = process.env.NETLIFY_BLOBS_TOKEN || process.env.NETLIFY_AUTH_TOKEN;
  return siteID && token
    ? getStore({ name, consistency: 'strong', siteID, token })
    : getStore({ name, consistency: 'strong' });
}

export function playerStore() {
  return openStore('nuck-players');
}

export function makeToken() {
  return randomBytes(16).toString('hex');
}

export function makeCode() {
  return Array.from(randomBytes(CODE_LEN), (byte) => ABC[byte % ABC.length]).join('');
}

export function sameToken(given, stored) {
  const left = Buffer.from(String(given || ''));
  const right = Buffer.from(String(stored || ''));
  if (left.length < 16 || left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function normalizeCode(raw, length = CODE_LEN) {
  const clean = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (clean.length !== length) return null;
  for (const ch of clean) if (!ABC.includes(ch)) return null;
  return clean;
}

export function clipName(name) {
  return String(name || '').trim().slice(0, 24) || 'Jugador';
}

export function clipAvatar(value) {
  return String(value || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 16) || 'pipo';
}

export function count(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(100000, Math.floor(n));
}

export function clipTitle(value) {
  const clean = String(value || '').toLowerCase().replace(/[^a-z]/g, '');
  return TITLES.includes(clean) ? clean : '';
}

export function clipTitles(list) {
  return [...new Set((Array.isArray(list) ? list : []).map(clipTitle).filter(Boolean))];
}

/** Cada victoria da 3 trofeos como mucho. Lo que pase de ahí no se ha ganado jugando. */
function fairTrophies(trophies, wins) {
  return Math.min(count(trophies), count(wins) * WIN);
}

function lastSundayUTC(year, monthIndex) {
  const last = new Date(Date.UTC(year, monthIndex + 1, 0));
  last.setUTCDate(last.getUTCDate() - last.getUTCDay());
  last.setUTCHours(1, 0, 0, 0);
  return last;
}

export function monthKey(date = new Date()) {
  const start = lastSundayUTC(date.getUTCFullYear(), 2);
  const end = lastSundayUTC(date.getUTCFullYear(), 9);
  const hours = date >= start && date < end ? 2 : 1;
  const shifted = new Date(date.getTime() + hours * 60 * 60 * 1000);
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function freshPlayer(code, token, body) {
  return {
    code,
    token,
    name: clipName(body?.name),
    avatar: clipAvatar(body?.avatar),
    played: 0,
    won: 0,
    lost: 0,
    draws: 0,
    titles: [],
    title: '',
    cupRound: 0,
    cups: 0,
    trophies: 0,
    month: monthKey(),
    monthWins: 0,
    claimed: '',
    friends: [],
    inbox: [],
    updatedAt: Date.now(),
  };
}

function tidy(player) {
  player.trophies = fairTrophies(player.trophies, player.won);
  return player;
}

export async function readPlayer(store, code) {
  if (!code) return null;
  const player = await store.get(code, { type: 'json' });
  return player ? tidy(player) : null;
}

/** Perfil de quien llama, o null si la clave no es la suya. */
export async function ownPlayer(store, code, token) {
  const clean = normalizeCode(code);
  if (!clean || !token) return null;
  const player = await readPlayer(store, clean);
  return player && sameToken(token, player.token) ? player : null;
}

async function change(store, key, edit) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const got = await store.getWithMetadata(key, { type: 'json' });
    const next = edit(got?.data ?? null);
    if (!next) return null;
    const saved = await store.setJSON(key, next, got?.etag ? { onlyIfMatch: got.etag } : { onlyIfNew: true });
    if (saved?.modified) return next;
    await new Promise((resolve) => setTimeout(resolve, 15 + Math.random() * 40 * (attempt + 1)));
  }
  throw new Error('El perfil estaba ocupado. Prueba otra vez.');
}

/** Relee y guarda solo si nadie lo ha tocado en medio, para no pisar un resultado recién apuntado. */
export function changePlayer(store, code, edit) {
  return change(store, code, (player) => {
    if (!player) return null;
    edit(tidy(player));
    player.updatedAt = Date.now();
    return player;
  });
}

export async function createPlayer(store, player) {
  const saved = await store.setJSON(player.code, player, { onlyIfNew: true });
  return Boolean(saved?.modified);
}

export async function readBoard(store, key) {
  const raw = await store.get(key, { type: 'json' });
  return fairBoard(raw, key === 'rank:trophies');
}

function fairBoard(raw, byTrophies) {
  const rows = (Array.isArray(raw) ? raw : []).filter((row) => row && row.code);
  if (!byTrophies) return rows;
  return sortBoard(rows
    .map((row) => (count(row.trophies) > count(row.wins) * WIN ? { ...row, trophies: 0 } : row)), true);
}

function sortBoard(rows, byTrophies) {
  return rows.sort((a, b) => {
    const score = byTrophies ? count(b.trophies) - count(a.trophies) : count(b.wins) - count(a.wins);
    return score || String(a.name).localeCompare(String(b.name), 'es');
  });
}

function upsertBoard(store, key, row, byTrophies = false) {
  return change(store, key, (raw) => {
    const rows = fairBoard(raw, byTrophies).filter((entry) => entry.code !== row.code);
    rows.push(row);
    return sortBoard(rows, byTrophies).slice(0, 40);
  });
}

export async function touchBoards(store, player) {
  const base = {
    code: player.code,
    name: player.name,
    avatar: player.avatar || 'pipo',
    title: clipTitle(player.title),
  };
  const row = { ...base, wins: count(player.won), trophies: count(player.trophies) };
  if (player.won > 0) await upsertBoard(store, 'rank:life', row);
  if (player.monthWins > 0 && player.month) await upsertBoard(store, `rank:${player.month}`, { ...base, wins: player.monthWins, trophies: row.trophies });
  if (player.played > 0 || player.trophies > 0) await upsertBoard(store, 'rank:trophies', row, true);
}

/** Al cambiar de mes paga el podio del anterior y pone a cero las victorias del mes. */
export async function monthPrize(store, player) {
  const now = monthKey();
  const stored = typeof player.month === 'string' ? player.month : '';
  if (!stored || stored === now || player.claimed === stored) return null;
  const board = await readBoard(store, `rank:${stored}`);
  const place = board.findIndex((row) => row.code === player.code);
  if (place < 0 || place >= PRIZES.length) return null;
  return { coins: PRIZES[place], gems: place < 3 ? 2 : 1, title: 'podio', place: place + 1, month: stored };
}

export function turnMonth(player, reward) {
  const now = monthKey();
  if (player.month === now) return;
  if (reward && reward.month === player.month) {
    player.claimed = reward.month;
    player.titles = clipTitles([...(player.titles || []), 'podio']);
    if (!player.title) player.title = 'podio';
  }
  player.month = now;
  player.monthWins = 0;
}

/**
 * Único sitio donde suben o bajan partidas, victorias, trofeos y rondas.
 * result: { outcome: 'win' | 'loss' | 'draw', ranked, cup, rival, abandon, match }
 * Con match solo cuenta si es la partida abierta de ese perfil, así cada una se paga una vez.
 */
export async function creditMatch(store, code, result) {
  const before = await readPlayer(store, code);
  if (!before) return null;
  const reward = await monthPrize(store, before);
  const today = new Date().toISOString().slice(0, 10);
  const player = await changePlayer(store, code, (card) => {
    if (result.match) {
      if (card.live !== result.match) return;
      card.live = '';
    }
    if (reward && card.month === reward.month) card.owed = [...(Array.isArray(card.owed) ? card.owed : []), reward].slice(-3);
    turnMonth(card, reward);
    if (result.rival) {
      const pairs = card.pairs?.day === today ? card.pairs : { day: today, met: {} };
      pairs.met[result.rival] = (pairs.met[result.rival] || 0) + 1;
      card.pairs = pairs;
      if (pairs.met[result.rival] > PAIR_CAP) return;
    }
    const win = result.outcome === 'win';
    const loss = result.outcome === 'loss';
    card.played = count(card.played) + 1;
    if (win) {
      card.won = count(card.won) + 1;
      card.monthWins = count(card.monthWins) + 1;
    } else if (loss) card.lost = count(card.lost) + 1;
    else card.draws = count(card.draws) + 1;
    if (result.ranked) card.trophies = Math.max(0, count(card.trophies) + (win ? WIN : loss ? -1 : 0));
    if (result.cup && !result.abandon) {
      const round = Math.min(FINAL, count(card.cupRound));
      if (loss) card.cupRound = 0;
      else if (win && round < FINAL) card.cupRound = round + 1;
      else if (win) {
        card.cupRound = 0;
        card.cups = count(card.cups) + 1;
        card.titles = clipTitles([...(card.titles || []), 'campeon']);
        if (!card.title) card.title = 'campeon';
      }
    }
  });
  if (player) await touchBoards(store, player);
  return player;
}

/** Lo que el móvil puede enseñar de su propia ficha. */
export function statCard(player) {
  return {
    played: count(player.played),
    won: count(player.won),
    lost: count(player.lost),
    draws: count(player.draws),
    titles: clipTitles(player.titles),
    title: clipTitle(player.title),
    cupRound: Math.min(FINAL, count(player.cupRound)),
    cups: count(player.cups),
    month: typeof player.month === 'string' ? player.month : monthKey(),
    monthWins: count(player.monthWins),
    trophies: count(player.trophies),
  };
}

/** Identificador público que no sirve para agregar ni invitar a nadie. */
export function maskCode(code) {
  return `~${createHash('sha256').update(`nuck:${code}`).digest('hex').slice(0, 10)}`;
}
