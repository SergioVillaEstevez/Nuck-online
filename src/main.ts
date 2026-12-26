import './style.css';
import {
  applyNuckMove, applySkull, bestScoringDie, chooseNumber, columnCap, columnScore, continueMatch, foeBestFace, foeKeepIndex, foeNuckPick, foePowerMove, foeSmashCol, isRules, kitOf, ruleName, RULES, MODE_POOL, rulesFace, rulesFromSeed, scoreBoards,
  type CpuLevel,
  isPip, newNuck, nuckPerspective, openColumns, placeNuck, seriesWinner,
  type EffectFace, type NuckBoard, type NuckColumn, type NuckDuo, type NuckFace, type NuckKit, type NuckRules, type NuckSetup, type NuckSide, type NuckTable,
} from './game/nuck';
import {
  NuckRoom, cancelSeek, claimRoom, drawFace, forgetSeat, inviteUrl, normalizeRoomCode, savedSeat, seekMatch, whatsAppUrl,
  type RoomKind,
} from './game/room';
import { fxPoke, type PokeNoise, fxHeart, fxStreak, fxTally, fxWorldSound, fxZap, setHeat, fxBreak, fxClang, fxCoinEnd, fxCoinToss, fxCount, fxDrop, fxFull, fxUnveil, fxVeil, fxWard, playCasinoDice, pokeAudio, soundOn, syncBeat, toggleSound } from './audio/beat';
import { lobbyLabel, nudgeLobby, syncLobby } from './audio/lobby';
import {
  ALL_BOARDS, ALL_DICE,
  BOARDS, DICE, GEM_RATE, LEGACY_BOARDS, LEGACY_DICE, PASS_BOARDS, PASS_WORLDS, PASS_DICE, PASS_MAX, PASS_PRICE, PREMIUM_BOARDS, PREMIUM_DICE, TIERS,
  advancePass, boardSkinClass, buy, buyEmote, buyGems, buyPass, claimTier, dieSkinClass, dollOwned, grantCoins, grantGems, loadLocker, ownedSkin, passLevel, passReady, payout, saveLocker, spendCoins,
  type Locker, type ShopItem,
} from './game/shop';
import { EMOTES, clipTaunt, popHtml, tintOf, dieCubeHtml, emoteById, emoteOwned, flightHtml, isDieShow, loadout, shopEmotes } from './game/emotes';
import { DOLLS, PASS_DOLLS, PASS_PETS, STARTER_DOLLS, STARTER_PETS, dollById, dollSvg, isPet } from './game/avatars';
import {
  CUP_ROUNDS, addFriend, adoptCard, applyTrophies, countVisit, dropFriend, dropInvite, earnTitle, equipTitle, helloPlayer, loadGate, loadPlayer, loadRanks, monthKey, pullReward, rememberMatch, savePlayer, sendInvite, titleName,
  type Gate,
  type Outcome, type Player, type RankRow,
} from './game/player';
import { RefereedMatch } from './game/match';
import { RANKS, nextRank, rankFor } from './game/ranks';
import { crestSvg, trophySvg } from './game/crests';
import { aimSvg, bigEyeSvg, coinHtml, fogHtml, shieldSvg } from './game/powers';
import { fxTaunt, fxBlaze, fxCrown, fxDie, fxGoldRain, fxLightning, fxPoof, fxStarUp, fxWorld, hasWorld, WORLD_HIT, worldHits, worldNoise } from './game/spectacle';
import { clearFx, fxBlock, fxCoinLand, fxCombo, fxComet, fxCurse, fxEye, fxFog, fxParty, fxCanvas, fxShatter, fxShield, fxThump, fxWord, type Spot } from './game/fx';
import { paintBoards } from './game/worlds';
import { betSvg, cupMark, cupSvg, friendsSvg, gemMark, homeIcon, introSvg, localSvg, modeArt, onlineSvg, podiumSvg, profileSvg, radarSvg, robotSvg, sceneSvg, shopSvg, wheelSvg } from './game/scene';
import { ensureBracket, markChamp, markFell, resetBracket, viewBracket, type MatchView } from './game/bracket';
import {
  AD_COINS, AD_SECONDS, CLASSIC_ENTRY, RANDOM_ENTRY, RAISE,
  callRaise, canRaise, entryFor, grantDrop, openStake,
  type EventKind, type Stake,
} from './game/events';

type Screen = 'pick' | 'local' | 'online' | 'friend' | 'queue' | 'room' | 'shop' | 'profile' | 'figures' | 'emotes' | 'gear' | 'buddies' | 'ranks' | 'tournament' | 'bracket' | 'modes' | 'duo-names' | 'events' | 'npc' | 'play';
type ShopTab = 'coins' | 'premium' | 'pass';
type Mode = 'npc' | 'online' | null;
type Intent = 'classic' | 'cup' | 'duo';

interface Hit { side: NuckSide; col: number; row: number; }

interface SkullFx {
  at: number;
  side: NuckSide;
  col: number;
  row: number;
  face: NuckFace;
  worth: number;
  phase: 'mark' | 'break' | 'hold';
  you: NuckBoard;
  foe: NuckBoard;
  afterYou: NuckBoard;
  afterFoe: NuckBoard;
}

interface Impact {
  at: number;
  dur: number;
  you: NuckBoard;
  foe: NuckBoard;
  dying: Hit[];
  /** Había dados iguales, pero la columna está blindada. */
  blocked: boolean;
  /** El dado que acaba la partida: todo va a cámara lenta. */
  final: boolean;
  /** Cuándo toca la mesa y cuándo llega el golpe al rival. */
  land: number;
  blast: number;
  bornSide: NuckSide;
  bornCol: number;
  bornRow: number;
  col: number;
  face: NuckFace;
  cleared: number;
  mult: number;
  actor: NuckSide;
}

/** Una habilidad mientras se ve su animación. */
interface Power {
  kind: 'veil' | 'unveil' | 'ward' | 'smash';
  side: NuckSide;
  col: number;
  at: number;
  dur: number;
  dice: NuckColumn;
}

interface Settle {
  actor: NuckSide;
  victim: NuckSide;
  col: number;
  cleared: number;
}

interface Watch {
  sig: string;
  die: EffectFace | null;
  you: NuckBoard;
  foe: NuckBoard;
}

const PIPS: Record<NuckFace, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const app = document.querySelector<HTMLDivElement>('#app')!;
paintBoards();
const params = new URLSearchParams(location.search);
const invite = normalizeRoomCode(params.get('nuck') || '');
const seat = savedSeat();
const resume = Boolean(seat && (!invite || invite === seat.code));

const OFFLINE_NOTE = 'No se pudo comprobar la partida. No suma.';
const HOME_NOTE = '¡Elige tu mesa!';
/** El rótulo cae solo al llegar a la portada, no cada vez que se repinta. */
let homeSeen = false;

let screen: Screen = resume ? 'room' : invite ? 'friend' : 'pick';
/** La presentación sale siempre al abrir. Si vuelves a una partida a medias, se salta. */
let intro: 'on' | 'off' = resume ? 'off' : 'on';
let introTimer = 0;
let introLeaving = false;
let mode: Mode = resume || invite ? 'online' : null;
let intent: Intent = 'classic';
let duoLocal = false;
let localRules: NuckRules = 'classic';
let youBag: EffectFace[] = [];
let foeBag: EffectFace[] = [];
let bagStamp = '';
let queueTicket = '';
let queueTimer = 0;
let autoStart = false;
let skullKey = '';
let mates = { a: localStorage.getItem('nuck-name') || 'Jugador', b: 'Pareja', c: 'Rival 1', d: 'Rival 2' };
let name = localStorage.getItem('nuck-name') || 'Jugador';
let draft = invite || '';
let note = resume
  ? 'Volviendo a la mesa…'
  : invite
    ? `Sala ${invite} lista. Escribe tu nombre y pulsa Entrar.`
    : HOME_NOTE;
let busy = false;
let room: NuckRoom | null = null;
let local: NuckTable | null = null;
let rolling = false;
let settleUntil = 0;
let awaitingRoll = false;
let timers: number[] = [];
let unsub: (() => void) | null = null;
let impact: Impact | null = null;
let impactTimer = 0;
let skullFx: SkullFx | null = null;
let skullTimer = 0;
let settle: Settle | null = null;
let watch: Watch | null = null;
let rollSerial = 0;
let revealMark = { key: '', at: 0 };
let offerTutorial = localStorage.getItem('nuck-played') !== '1';
let tutorialOpen = false;
let locker: Locker = loadLocker();
let player: Player = loadPlayer();
let rankTab: 'friends' | 'life' | 'month' | 'trophies' = 'trophies';
let rankLife: RankRow[] = [];
let rankMonth: RankRow[] = [];
let rankTrophies: RankRow[] = [];
let rankMap: { cups: number; who: string } | null = null;
let ranked = false;
let cpuLevel: CpuLevel = 'hard';
let cpuLegend = false;
let queueMode: 'wild' | 'rank' | null = null;
let queueSince = 0;
let shotUntil = 0;
let shotKey = '';
let shotTimer = 0;
let trophyNote = '';
let cupNote = '';
let cupAt = 0;
name = player.name;
mates.a = player.name;
let shopTab: ShopTab = 'coins';
/** Artículo abierto en la ficha de la tienda. */
let shopLook: { kind: 'board' | 'die'; id: string } | null = null;
let friendDraft = '';
let friendOpen = '';
/** Destino de la barra que espera a que confirmes que dejas la sala o la cola. */
let leaveTo = '';
let noticesOpen = false;
let metricsOpen = false;
let meter: Gate | null = null;
let meterNote = '';
let rewarded = false;
/** Árbitro de la partida contra la IA. Sin él se juega, pero no suma. */
let proof: RefereedMatch | null = null;
/** Esperando la moneda del servidor. */
let dealing = false;
let rematchHold = false;
let emoteSlot = 0;
let emotePreview = '';
let previewAt = 0;
let liveTaunt: { side: NuckSide; id: string; at: number; avatar: string } | null = null;
let liveTauntTimer = 0;
let tauntShown = 0;
const POKE_NOISE: Record<string, PokeNoise> = {
  jaja: 'giggle', lengua: 'giggle', calaca: 'giggle', diablo: 'giggle', lloron: 'sob', triston: 'sob', lloro: 'sob', abajo: 'sob',
  fuego: 'fire', chile: 'fire', llamas: 'fire', bomba: 'boom', canon: 'boom', tomate: 'boom', grieta: 'boom', cometa: 'boom',
  beso: 'kiss', rabia: 'growl', furia: 'growl', ogro: 'growl', pirata: 'growl', corsario: 'growl', buu: 'ghost', sueno: 'ghost', siesta: 'ghost', mareo: 'ghost', grito: 'ghost',
  rayo: 'zap', trueno: 'zap', corona: 'chime', estrella: 'chime', arriba: 'chime', guino: 'chime', gafas: 'chime', suerte: 'chime', cofre: 'chime', ruleta: 'chime', bola: 'chime', fiesta: 'chime', fuegos: 'chime', noel: 'chime', hielo: 'chime', escarcha: 'chime',
};
let seenTauntAt = 0;
const TAUNT_MS = 2600;
const SHOW_MS = 3600;

function tauntMs(id: string): number {
  return emoteById(id).flight ? SHOW_MS : TAUNT_MS;
}
let purseNote = 0;
let eventStake: Stake | null = null;
let eventNote = '';
let adUntil = 0;
let adTimer = 0;
const SHOT_MS = 10000;
const EVENT_SHOT_MS = 5000;
const RANK_WAIT_MS = 9000;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function markPlayed(): void {
  localStorage.setItem('nuck-played', '1');
}

function dropTutorialOffer(): void {
  if (localStorage.getItem('nuck-played') === '1') offerTutorial = false;
}

function viewTable(): NuckTable | null {
  if (mode === 'npc') {
    if (!local) return null;
    return rolling
      ? { ...local, rolling: true, die: null, line: local.turn === 'you' ? 'Lanzas el dado…' : 'El rival agita el dado…' }
      : local;
  }
  if (!room?.table) return null;
  const raw = nuckPerspective(room.table, room.side);
  return rolling
    ? { ...raw, rolling: true, die: null, line: raw.turn === 'you' ? 'Lanzas el dado…' : 'El rival agita el dado…' }
    : raw;
}

function rawTable(): NuckTable | null {
  if (mode === 'npc') return local;
  if (!room?.table) return null;
  return nuckPerspective(room.table, room.side);
}

function greet(synced: Player): Player {
  const reward = pullReward();
  if (!reward) return synced;
  locker = grantCoins(locker, reward.coins);
  locker = grantGems(locker, reward.gems);
  const line = `Top ${reward.place} de ${reward.month}: +${reward.coins} monedas, +${reward.gems} gemas y el título Del podio.`;
  if (screen !== 'npc' && screen !== 'play') note = line;
  return synced;
}

function saveName(): void {
  const next = name.trim() || 'Jugador';
  name = next;
  player = { ...player, name: next };
  savePlayer(player);
  void helloPlayer(player).then((synced) => {
    player = greet(synced);
  });
}

function clearTimers(): void {
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
}

function clearImpact(): void {
  if (impactTimer) window.clearTimeout(impactTimer);
  impactTimer = 0;
  impact = null;
  settle = null;
}

function clearSkullFx(): void {
  if (skullTimer) window.clearTimeout(skullTimer);
  skullTimer = 0;
  skullFx = null;
}

function clearShot(): void {
  shotUntil = 0;
  shotKey = '';
  if (shotTimer) window.clearTimeout(shotTimer);
  shotTimer = 0;
}

function decisionKey(table: NuckTable): string {
  const filled = table.you.flat().filter(Boolean).length + table.foe.flat().filter(Boolean).length;
  return `${table.turn}:${filled}`;
}

function armShot(table: NuckTable): void {
  const deciding = table.turn === 'you' && !table.over && !eventStake?.folded && !rolling && !impact && (table.offer !== null || table.die === 'star' || isPip(table.die));
  const band = rankFor(player.trophies);
  const eventClock = !!eventStake;
  if (!deciding || (!eventClock && (!ranked || !band.clock))) {
    clearShot();
    return;
  }
  const key = decisionKey(table);
  if (shotKey === key && shotUntil > performance.now()) return;
  shotKey = key;
  shotUntil = performance.now() + (eventClock ? EVENT_SHOT_MS : SHOT_MS);
  if (shotTimer) window.clearTimeout(shotTimer);
  shotTimer = window.setTimeout(tickShot, 250);
}

function tickShot(): void {
  shotTimer = 0;
  if (!shotUntil) return;
  const left = shotUntil - performance.now();
  if (left <= 0) {
    if (eventStake) rushEventOne();
    else rushPlace();
    return;
  }
  const phase = document.querySelector<HTMLElement>('.stage .phase');
  if (phase) phase.textContent = `${Math.ceil(left / 1000)} s`;
  if (shotUntil) shotTimer = window.setTimeout(tickShot, 250);
}

function rushEventOne(): void {
  clearShot();
  if (!local || !eventStake || local.over || local.turn !== 'you' || rolling || dealing || impact) return;
  local = { ...local, die: 1, offer: null, rolling: false };
  const cols = openColumns(local.you, local.rules);
  if (!cols.length) return;
  const col = cols[0]!;
  proof?.log({ kind: 'rush' });
  const fx = planImpact(local, col);
  local = placeNuck(local, col);
  if (fx) armImpact(fx);
  note = 'Se acabó el tiempo. Se coloca un 1.';
  render();
  scheduleFoe();
}

function rushPlace(): void {
  clearShot();
  const table = viewTable();
  if (!table || table.over || impact || rolling) return;
  if (!duoLocal && table.turn !== 'you') return;
  if (table.offer) keepFace(0);
  let now = viewTable();
  if (now?.die === 'star' && now.turn === 'you') chooseFace(1);
  now = viewTable();
  if (!now || now.turn !== 'you' || !isPip(now.die)) return;
  const board = now.you;
  const cols = openColumns(board, now.rules);
  if (cols.length) place(cols[0]!);
}

function cpuBlurb(level: CpuLevel, legend: boolean): string {
  if (legend || level === 'brutal') return 'Muy difícil';
  if (level === 'soft') return 'Muy fácil';
  if (level === 'easy') return 'Fácil';
  return 'Difícil';
}

function trophyWords(before: number, outcome: Outcome): string {
  const band = rankFor(player.trophies);
  if (outcome === 'draw') return `Empate · los trofeos se quedan · ${band.name}`;
  if (outcome === 'win') return `+3 trofeos · ${band.name}`;
  if (player.trophies < before) return `−1 trofeo · ${band.name}`;
  return `Sigues en 0 trofeos · ${band.name}`;
}

function syncPlayer(): void {
  void helloPlayer(player).then((synced) => {
    player = greet(synced);
    if (screen === 'profile' || screen === 'ranks' || screen === 'pick' || screen === 'buddies') render();
  });
}

/** Los resultados online los apunta el servidor al cerrar la jugada: se recogen un momento después. */
function syncSoon(): void {
  window.setTimeout(() => syncPlayer(), 1500);
}

function trust(card: Record<string, unknown>): void {
  player = adoptCard(player, card);
}

/** Cierra la partida con el árbitro. Si no la da por buena, la ficha vuelve a lo que tiene el servidor. */
function settleProof(): void {
  const run = proof;
  proof = null;
  if (!run) return;
  void run.finish().then((card) => {
    if (card) {
      trust(card);
      return;
    }
    if (screen === 'npc' && !proof) {
      if (ranked) trophyNote = OFFLINE_NOTE;
      if (intent === 'cup') cupNote = OFFLINE_NOTE;
      note = OFFLINE_NOTE;
      render();
    }
    syncPlayer();
  });
}

/** Tirada o moneda de la mesa local. La da el árbitro; sin conexión, el móvil. */
async function deal(want: { kind: 'roll' } | { kind: 'coin'; call: 'cara' | 'cruz' }): Promise<NuckTable | null> {
  return proof?.counts ? proof.deal(want) : null;
}

function resetVisuals(): void {
  dealing = false;
  clearTimers();
  clearImpact();
  clearSkullFx();
  clearShot();
  rolling = false;
  watch = null;
  rollSerial += 1;
  revealMark = { key: '', at: 0 };
  skullKey = '';
  coinAsk = false;
  armingWard = false;
  coinKey = '';
  coinUntil = 0;
  powers = [];
  powerSeen = null;
  calmTable();
  forgetReveal();
}

const FACE_LABEL: Record<NuckRules, string> = {
  classic: 'Clásico',
  fx: 'Efectos',
  gold: '<span>Columna</span> <span>de oro</span>',
  king: '<span>Rey de</span> <span>columna</span>',
  hand: 'Mano',
  flash: 'Relámpago',
  coin: 'Cara o Cruz',
  skills: 'Astucia',
};

const MODE_SHOUT: Record<NuckRules, string> = {
  classic: '¡Hoy se juega limpio!',
  fx: '¡Ojo, que hay trucos!',
  gold: '¡Una columna vale oro!',
  king: '¡Manda quien más suma!',
  hand: '¡Dos dados, te quedas uno!',
  flash: '¡Esto va a toda pastilla!',
  coin: '¡Cara o cruz!',
  skills: '¡A tapar y a blindar!',
};

let revealKey = '';
let revealTimer = 0;
let coinAsk = false;
let armingWard = false;
let powers: Power[] = [];
let powerSeen: { you: NuckBoard; foe: NuckBoard; kit: NuckKit; die: EffectFace | null } | null = null;
let powerShown = new WeakSet<Power>();
let coinKey = '';
let coinUntil = 0;

function forgetReveal(): void {
  if (revealTimer) window.clearTimeout(revealTimer);
  revealTimer = 0;
  revealKey = '';
  document.body.classList.remove('mode-throwing');
  document.querySelector('.mode-reveal')?.remove();
}

function boardsClear(table: NuckTable): boolean {
  const blank = (board: NuckBoard) => board.every((column) => column.every((cell) => cell === null));
  return blank(table.you) && blank(table.foe) && table.die === null && !table.offer && !table.over;
}

function armReveal(rules: NuckRules, key: string): void {
  if (revealKey === key) return;
  if (revealTimer) window.clearTimeout(revealTimer);
  document.querySelector('.mode-reveal')?.remove();
  revealKey = key;
  const card = RULES.find((item) => item.id === rules) ?? RULES[0]!;
  const face = rulesFace(rules);
  const calm = reduceMotion.matches;
  const faces = MODE_POOL.map((item, index) => (
    `<div class="cube-face f${index + 1} tone-${item}"><b>${FACE_LABEL[item]}</b></div>`
  )).join('');
  const node = document.createElement('div');
  node.className = calm ? 'mode-reveal calm' : 'mode-reveal';
  node.setAttribute('role', 'dialog');
  node.setAttribute('aria-label', card.name);
  node.innerHTML = `
    <div class="mode-stage">
      <p class="mode-banner">
        <span>${escapeHtml(MODE_SHOUT[rules])}</span>
        <strong>${escapeHtml(card.name)}</strong>
        <small>${escapeHtml(card.line)}</small>
      </p>
      <div class="cube-scene" aria-hidden="true">
        <div class="cube mode-die ${calm ? '' : 'fresh'} show-${face}">${faces}</div>
      </div>
    </div>`;
  document.body.classList.add('mode-throwing');
  document.body.appendChild(node);
  revealTimer = window.setTimeout(() => {
    revealTimer = 0;
    document.body.classList.remove('mode-throwing');
    node.remove();
  }, calm ? 1700 : 3400);
}

function cloneBoard(board: NuckBoard): NuckBoard {
  return board.map((column) => [...column] as NuckColumn) as NuckBoard;
}

function boardSig(board: NuckBoard): string {
  return board.map((column) => column.map((face) => face ?? 0).join('')).join('-');
}

function punch(cleared: number): void {
  if (!cleared || reduceMotion.matches) return;
  navigator.vibrate?.(cleared > 1 ? [16, 40, 22] : 14);
}

/** Cuándo toca la mesa el dado que colocas, y cuándo llega el golpe al rival. */
const LAND_MS = 220;
const BLAST_MS = 460;
const FINAL_LAND = 1150;
const FINAL_BLAST = 1500;
/** Lo que dura el recuento antes de decir quién gana. */
const TALLY_MS = 1700;

/** El ojo se cierra y tapa el tablero; el escudo cae; la columna revienta. */
const VEIL_SHUT = 1000;
const WARD_SLAM = 340;
const SMASH_HIT = 420;
const COIN_LAND = 1350;
const COIN_MS = 2250;

/** La moneda está en el aire o se está rompiendo una columna: no se puede tirar todavía. */
function powerBusy(): boolean {
  const now = performance.now();
  return now < coinUntil || powers.some((power) => power.kind === 'smash' && now < power.at + power.dur);
}

/** Compara la mesa con la última vista y lanza la animación de la habilidad que se acaba de usar. */
function trackPowers(table: NuckTable): void {
  const kit = kitOf(table);
  const seen = powerSeen;
  powerSeen = { you: cloneBoard(table.you), foe: cloneBoard(table.foe), kit, die: rolling ? null : table.die };
  const now = performance.now();
  powers = powers.filter((power) => now < power.at + power.dur);
  if (!seen || (table.rules !== 'skills' && table.rules !== 'coin') || reduceMotion.matches) return;
  const start = (power: Omit<Power, 'at' | 'dice'> & { at?: number; dice?: NuckColumn }, ...paints: number[]): void => {
    const next: Power = { at: now, dice: [null, null, null], ...power };
    powers.push(next);
    for (const ms of [...paints, next.dur]) {
      timers.push(window.setTimeout(() => {
        if (screen === 'npc' || screen === 'play') render();
      }, next.at - now + ms + 10));
    }
  };
  for (const side of ['you', 'foe'] as const) {
    const veil = side === 'you' ? kit.veilYou : kit.veilFoe;
    const hadVeil = side === 'you' ? seen.kit.veilYou : seen.kit.veilFoe;
    const guard = side === 'you' ? kit.guardYou : kit.guardFoe;
    const hadGuard = side === 'you' ? seen.kit.guardYou : seen.kit.guardFoe;
    if (veil > hadVeil) {
      start({ kind: 'veil', side, col: 0, dur: 1500 }, VEIL_SHUT);
      fxVeil(VEIL_SHUT / 1000);
    } else if (!veil && hadVeil) {
      start({ kind: 'unveil', side, col: 0, dur: 800 });
      fxUnveil();
    }
    if (guard >= 0 && guard !== hadGuard) {
      start({ kind: 'ward', side, col: guard, dur: 1250 });
      fxWard(WARD_SLAM / 1000);
      timers.push(window.setTimeout(() => punch(1), WARD_SLAM));
    }
    const other: NuckSide = side === 'you' ? 'foe' : 'you';
    if (seen.die !== null || boardSig(seen[other]) !== boardSig(table[other])) continue;
    const gone = [0, 1, 2].filter((col) => seen[side][col].join() !== table[side][col].join());
    const col = gone[0];
    if (gone.length !== 1 || col === undefined || table[side][col].some((cell) => cell !== null)) continue;
    const at = Math.max(now, coinUntil);
    start({ kind: 'smash', side, col, at, dur: SMASH_HIT + 760, dice: seen[side][col] });
    const wait = at - now + SMASH_HIT;
    feel(side, 'ouch', wait);
    feel(other, 'laugh', wait);
    fxBreak(3, wait / 1000);
    timers.push(window.setTimeout(() => punch(3), wait));
  }
}

function livePower(kind: Power['kind'], side: NuckSide): Power | undefined {
  return powers.find((power) => power.kind === kind && power.side === side);
}

const powerAge = (power: Power): number => Math.round(performance.now() - power.at);

/** Rachas de cada lado: turnos seguidos rompiendo dados. */
let streak: Record<NuckSide, number> = { you: 0, foe: 0 };
type Mood = 'cheer' | 'laugh' | 'ouch' | 'angry';
let moods: Partial<Record<NuckSide, { kind: Mood; at: number }>> = {};

function feel(side: NuckSide, kind: Mood, wait: number): void {
  moods = { ...moods, [side]: { kind, at: performance.now() + wait } };
}

/** Los muñecos y la racha responden a la jugada. */
function react(now: Impact): void {
  const rival: NuckSide = now.actor === 'you' ? 'foe' : 'you';
  const run = now.cleared ? streak[now.actor] + 1 : 0;
  streak = { ...streak, [now.actor]: run };
  setHeat(Math.max(streak.you, streak.foe));
  if (reduceMotion.matches) return;
  if (now.mult >= 3) feel(now.actor, 'cheer', now.land);
  else if (now.cleared) feel(now.actor, 'laugh', now.blast);
  else if (now.blocked) feel(now.actor, 'angry', now.blast);
  if (now.cleared) feel(rival, now.cleared > 1 ? 'ouch' : 'angry', now.blast);
  else if (now.blocked) feel(rival, 'laugh', now.blast);
  if (run >= 2) fxStreak(run, now.blast / 1000 + 0.3);
  if (now.mult >= 3 && hasWorld(sideBoard(now.actor))) fxWorldSound(worldNoise(sideBoard(now.actor)), (now.land + 240) / 1000);
}

function calmTable(): void {
  streak = { you: 0, foe: 0 };
  moods = {};
  tallyAt = 0;
  setHeat(0);
}

let tallyAt = 0;

function planImpact(table: NuckTable, col: number): Impact | null {
  if (!isPip(table.die) || col < 0 || col > 2) return null;
  const face = table.die;
  const actor = table.turn;
  const victim: NuckSide = actor === 'you' ? 'foe' : 'you';
  const own = cloneBoard(table[actor]);
  const other = cloneBoard(table[victim]);
  const slot = own[col].findIndex((cell) => cell === null);
  if (slot < 0) return null;
  own[col][slot] = face;
  const mult = own[col].filter((cell) => cell === face).length;
  const kit = kitOf(table);
  const hits: Hit[] = [];
  other[col].forEach((cell, row) => {
    if (cell === face) hits.push({ side: victim, col, row });
  });
  const blocked = hits.length > 0 && (victim === 'you' ? kit.guardYou : kit.guardFoe) === col;
  const dying = blocked ? [] : hits;
  const calm = reduceMotion.matches;
  const final = !calm && placeNuck({ ...table, rolling: false, over: false }, col).over;
  const land = final ? FINAL_LAND : LAND_MS;
  const blast = final ? FINAL_BLAST : BLAST_MS;
  const show = mult >= 3 && hasWorld(sideBoard(actor)) ? land + 1480 : 0;
  const base = dying.length ? blast + 700 + (dying.length - 1) * 90 : blocked ? blast + 800 : land + (mult >= 3 ? 780 : mult === 2 ? 540 : 340);
  return {
    at: performance.now(),
    dur: calm ? 240 : Math.max(base, show) + (final ? 520 : 0),
    you: actor === 'you' ? own : other,
    foe: actor === 'foe' ? own : other,
    dying,
    blocked,
    final,
    land,
    blast,
    bornSide: actor,
    bornCol: col,
    bornRow: slot,
    col,
    face,
    cleared: dying.length,
    mult,
    actor,
  };
}

function armImpact(next: Impact | null): void {
  if (impactTimer) window.clearTimeout(impactTimer);
  impactTimer = 0;
  impact = next;
  if (!next) return;
  const calm = reduceMotion.matches;
  const land = calm ? 0 : next.land / 1000;
  fxDrop(land);
  if (next.mult >= 2) fxCount(next.mult, land + 0.04);
  if (next.bornRow === 2) fxFull(land + (next.mult >= 2 ? 0.2 : 0));
  if (next.cleared) {
    fxBreak(next.cleared, calm ? 0 : next.blast / 1000);
    timers.push(window.setTimeout(() => punch(next.cleared), calm ? 0 : next.blast));
  }
  if (next.blocked) fxClang(calm ? 0 : next.blast / 1000);
  react(next);
  if (next.final && !calm) fxHeart(next.land / 1000);
  const saved = next;
  impactTimer = window.setTimeout(() => {
    if (impact !== saved) return;
    settle = {
      actor: saved.actor,
      victim: saved.actor === 'you' ? 'foe' : 'you',
      col: saved.col,
      cleared: saved.cleared,
    };
    impact = null;
    impactTimer = 0;
    render();
  }, saved.dur);
}

function trackRival(table: NuckTable): void {
  if (mode !== 'online') return;
  const sig = `${boardSig(table.you)}>${boardSig(table.foe)}`;
  if (watch && sig !== watch.sig && table.last?.side === 'foe') {
    rolling = false;
    const fx = planImpact({
      ...table,
      you: watch.you,
      foe: watch.foe,
      turn: 'foe',
      die: table.last.face,
      rolling: false,
      over: false,
    }, table.last.col);
    if (fx) armImpact(fx);
  } else if (
    watch
    && sig === watch.sig
    && watch.die === null
    && table.die
    && table.turn === 'foe'
    && !rolling
    && !impact
    && !reduceMotion.matches
  ) {
    rollSerial += 1;
    rolling = true;
    timers.push(window.setTimeout(() => {
      rolling = false;
      if (screen === 'play') render();
    }, 720));
  }
  watch = {
    sig,
    die: table.die,
    you: cloneBoard(table.you),
    foe: cloneBoard(table.foe),
  };
}

function revealAge(face: NuckFace): number {
  const key = `${rollSerial}:${face}`;
  if (revealMark.key !== key) revealMark = { key, at: performance.now() };
  return Math.max(0, Math.round(performance.now() - revealMark.at));
}

let paying = false;

function clearLiveTaunt(): void {
  liveTaunt = null;
  if (liveTauntTimer) window.clearTimeout(liveTauntTimer);
  liveTauntTimer = 0;
}

function armLiveTaunt(side: NuckSide, id: string, at: number, avatar = 'pipo'): void {
  liveTaunt = { side, id, at, avatar };
  fxPoke(POKE_NOISE[id] ?? 'pop');
  if (liveTauntTimer) window.clearTimeout(liveTauntTimer);
  const left = Math.max(280, tauntMs(id) - Math.max(0, Date.now() - at));
  liveTauntTimer = window.setTimeout(() => {
    liveTaunt = null;
    liveTauntTimer = 0;
    render();
  }, left);
}

function noteRoomTaunt(next: NuckRoom): void {
  const raw = next.taunt;
  if (!raw) return;
  if (raw.at === seenTauntAt) return;
  seenTauntAt = raw.at;
  if (Date.now() - raw.at > tauntMs(raw.id) + 700) return;
  const side: NuckSide = next.side === 'you' ? raw.side : (raw.side === 'you' ? 'foe' : 'you');
  if (liveTaunt && liveTaunt.side === side && liveTaunt.id === raw.id && Math.abs(liveTaunt.at - raw.at) < 3000) return;
  armLiveTaunt(side, raw.id, raw.at, raw.avatar || 'pipo');
}

function onRoom(next: NuckRoom): void {
  if (awaitingRoll && next.table) {
    const view = nuckPerspective(next.table, next.side);
    if (view.die || view.offer || view.over || next.notice) {
      awaitingRoll = false;
      rolling = false;
    }
  }
  if (next.status === 'ended' && !next.table && (screen === 'room' || screen === 'play')) {
    const quit = ranked && screen === 'play' && !rewarded;
    const line = quit ? 'El rival se fue. Si la partida había empezado, ganas por abandono.' : screen === 'play' ? 'Tu rival se fue y la partida se ha cerrado.' : next.notice || 'La sala ya no está.';
    if (quit) syncSoon();
    forgetSeat();
    setRoom(null);
    screen = 'pick';
    mode = null;
    note = line;
    return;
  }
  if (next.kind === 'cup') intent = 'cup';
  else if (next.kind === 'duo') intent = 'duo';
  else if (next.kind === 'rank') ranked = true;
  if (autoStart && next.role === 'host' && next.status === 'lobby' && next.bothHere) {
    autoStart = false;
    next.start(roomSetup(next));
  }
  if (next.status === 'playing') {
    if (next.table && boardsClear(next.table)) {
      if (rematchHold || watch) clearLiveTaunt();
      rematchHold = false;
      if (watch) {
        watch = null;
        clearImpact();
        rolling = false;
      }
    }
    if (!paying) beginMatch();
    paying = true;
    noteRoomTaunt(next);
    screen = 'play';
    if ((next.kind === 'cup' || next.kind === 'wild') && next.table && isRules(next.table.rules)) {
      const key = `${next.code}:${next.table.rng}`;
      if (boardsClear(next.table) || revealKey === key) armReveal(next.table.rules, key);
    }
  } else if (screen === 'play' && next.status === 'lobby') {
    paying = false;
    screen = 'room';
    if (next.kind === 'cup' || next.kind === 'wild') forgetReveal();
    if (next.notice) note = next.notice;
  } else {
    if ((next.kind === 'cup' || next.kind === 'wild') && next.status === 'lobby') forgetReveal();
    paying = false;
  }
  if (next.status === 'ended' && screen === 'play') {
    const live = rawTable();
    if (ranked && live && !live.over && !rewarded) {
      const before = player.trophies;
      player = applyTrophies(player, 'win');
      player = rememberMatch(player, 'win');
      rewarded = true;
      trophyNote = trophyWords(before, 'win');
      note = 'El rival se fue. Victoria por abandono.';
      syncSoon();
    } else note = next.notice || 'La partida terminó.';
  }
}

function setRoom(next: NuckRoom | null): void {
  unsub?.();
  room?.close();
  room = next;
  paying = false;
  unsub = next?.onChange(() => {
    onRoom(next);
    render();
  }) ?? null;
  next?.shareLook(locker.board, locker.die);
}

function clearInviteFromUrl(): void {
  if (!location.search.includes('nuck=')) return;
  const url = new URL(location.href);
  url.searchParams.delete('nuck');
  history.replaceState({}, '', url.pathname + url.search + url.hash);
}

function goPick(): void {
  stopQueue();
  duoLocal = false;
  ranked = false;
  queueMode = null;
  trophyNote = '';
  cpuLevel = 'hard';
  cpuLegend = false;
  intent = 'classic';
  dropTutorialOffer();
  resetVisuals();
  forgetSeat();
  setRoom(null);
  local = null;
  mode = null;
  eventStake = null;
  eventNote = '';
  screen = 'pick';
  friendOpen = '';
  noticesOpen = false;
  rematchHold = false;
  clearLiveTaunt();
  note = HOME_NOTE;
  render();
}

function beginMatch(): void {
  proof = null;
  rewarded = false;
  rematchHold = false;
  clearLiveTaunt();
  purseNote = 0;
  eventNote = '';
  trophyNote = '';
  cupNote = '';
  cupAt = Math.min(player.cupRound, CUP_ROUNDS.length - 1);
  youBag = [];
  foeBag = [];
  bagStamp = '';
  powers = [];
  powerSeen = null;
  calmTable();
}

function followTable(table: NuckTable): void {
  const stamp = `${table.rng}:${table.rules}:${table.series?.you ?? 'x'}:${table.series?.foe ?? 'x'}`;
  if (stamp === bagStamp) return;
  bagStamp = stamp;
  youBag = [];
  foeBag = [];
}

function pullDie(side: 'you' | 'foe', fx: boolean): EffectFace {
  const drawn = drawFace(side === 'you' ? youBag : foeBag, fx);
  if (side === 'you') youBag = drawn.rest;
  else foeBag = drawn.rest;
  return drawn.face;
}

function playEvent(kind: EventKind): void {
  const entry = entryFor(kind);
  const paid = spendCoins(locker, entry);
  if (!paid) {
    note = `La entrada son ${entry} monedas. Mira un anuncio y sumas ${AD_COINS}.`;
    openAd();
    return;
  }
  locker = paid;
  eventStake = openStake(kind);
  eventNote = '';
  ranked = false;
  cpuLevel = 'hard';
  cpuLegend = false;
  duoLocal = false;
  intent = 'classic';
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
  const rules: NuckRules = kind === 'classic' ? 'classic' : rulesFromSeed(seed);
  localRules = rules;
  beginMatch();
  resetVisuals();
  setRoom(null);
  mode = 'npc';
  local = newNuck(seed, { rules });
  proof = new RefereedMatch('event', rules, seed);
  screen = 'npc';
  note = `Entrada ${entry}. La mesa pone otras ${entry}. Bote ${eventStake.pot}.`;
  render();
  if (kind === 'random') armReveal(rules, `event:${seed}`);
}

function raiseEvent(): void {
  if (!eventStake || !canRaise(eventStake)) return;
  const paid = spendCoins(locker, RAISE);
  if (!paid) {
    note = `Subir cuesta ${RAISE} monedas.`;
    openAd();
    return;
  }
  locker = paid;
  const result = callRaise(eventStake);
  eventStake = result.stake;
  note = result.note;
  render();
}

function openAd(): void {
  adUntil = performance.now() + AD_SECONDS * 1000;
  render();
}

function paintAd(): void {
  if (adTimer) window.clearTimeout(adTimer);
  if (!adUntil) return;
  const left = Math.max(0, Math.ceil((adUntil - performance.now()) / 1000));
  const node = app.querySelector('.ad-count');
  if (node) node.textContent = left ? String(left) : 'Listo';
  const claim = app.querySelector('[data-act="claim-ad"]');
  if (claim instanceof HTMLButtonElement) claim.disabled = left > 0;
  if (left > 0) adTimer = window.setTimeout(paintAd, 200);
}

function closeAd(): void {
  adUntil = 0;
  if (adTimer) window.clearTimeout(adTimer);
  adTimer = 0;
  render();
}

function claimAd(): void {
  if (!adUntil || performance.now() < adUntil) return;
  adUntil = 0;
  if (adTimer) window.clearTimeout(adTimer);
  adTimer = 0;
  locker = grantCoins(locker, AD_COINS);
  note = `+${AD_COINS} monedas del anuncio.`;
  render();
}

function settleEvent(won: boolean, draw: boolean): void {
  if (!eventStake || rewarded) return;
  rewarded = true;
  markPlayed();
  if (draw) {
    locker = grantCoins(locker, eventStake.youIn);
    purseNote = eventStake.youIn;
    eventNote = 'Empate. Recuperas lo apostado.';
  } else if (won) {
    locker = grantCoins(locker, eventStake.pot);
    purseNote = eventStake.pot;
    const drop = grantDrop(locker);
    locker = { ...locker, ...drop.purse };
    saveLocker(locker);
    eventNote = drop.note;
  } else {
    purseNote = 0;
    eventNote = 'Pierdes la apuesta. La mesa se queda el bote.';
  }
  locker = advancePass(locker);
  const outcome: Outcome = draw ? 'draw' : won ? 'win' : 'loss';
  if (proof?.counts && !eventStake.folded) player = rememberMatch(player, outcome);
  if (!eventStake.folded) settleProof();
}

function openNpc(rules: NuckRules): void {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
  local = newNuck(seed, { rules });
  proof = new RefereedMatch('npc', rules, seed);
}

function playNpc(rules: NuckRules = 'classic'): void {
  eventStake = null;
  ranked = false;
  cpuLevel = 'hard';
  cpuLegend = false;
  duoLocal = false;
  intent = 'classic';
  localRules = rules;
  beginMatch();
  resetVisuals();
  setRoom(null);
  mode = 'npc';
  openNpc(rules);
  screen = 'npc';
  note = '';
  render();
}

function openOnline(): void {
  intent = 'classic';
  mode = 'online';
  screen = 'online';
  note = '';
  render();
}

function settleCup(table: NuckTable): void {
  if (mode === 'npc' && !proof?.counts) {
    cupNote = OFFLINE_NOTE;
    return;
  }
  const index = Math.min(cupAt, CUP_ROUNDS.length - 1);
  const round = CUP_ROUNDS[index]!;
  if (table.draw) {
    cupNote = `Empate en ${round.name}. Se repite la ronda.`;
    return;
  }
  if (table.youWin) {
    locker = grantCoins(locker, round.prize);
    purseNote += round.prize;
    if (index >= CUP_ROUNDS.length - 1) {
      locker = grantGems(locker, 2);
      player = earnTitle(player, 'campeon');
      if (mode === 'npc') markChamp();
      player = { ...player, cups: player.cups + 1, cupRound: 0 };
      savePlayer(player);
      cupNote = '¡Campeón del torneo! Título Campeón, 2 gemas y el premio de la final.';
    } else {
      const next = CUP_ROUNDS[index + 1]!;
      player = { ...player, cupRound: index + 1 };
      savePlayer(player);
      cupNote = `Ganas ${round.name}. Subes a ${next.name}.`;
    }
    return;
  }
  if (mode === 'npc') markFell(index);
  player = { ...player, cupRound: 0 };
  savePlayer(player);
  cupNote = `Caes en ${round.name}. La próxima empiezas en octavos.`;
}

function openBracket(keepNote = false): void {
  if (!keepNote) cupNote = '';
  intent = 'cup';
  duoLocal = false;
  resetVisuals();
  setRoom(null);
  mode = null;
  local = null;
  ensureBracket(player.cups);
  screen = 'bracket';
  note = cupNote;
  render();
}

function playCupLocal(): void {
  ranked = false;
  duoLocal = false;
  intent = 'cup';
  beginMatch();
  resetVisuals();
  setRoom(null);
  mode = 'npc';
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
  const rules = rulesFromSeed(seed);
  localRules = rules;
  local = newNuck(seed, { rules });
  proof = new RefereedMatch('cup', rules, seed);
  screen = 'npc';
  note = '';
  render();
  armReveal(rules, `cup:${seed}`);
}

function playRankedLocal(line = ''): void {
  ranked = true;
  duoLocal = false;
  intent = 'classic';
  queueMode = null;
  const band = rankFor(player.trophies);
  cpuLevel = band.cpu;
  cpuLegend = band.legend;
  localRules = 'classic';
  beginMatch();
  resetVisuals();
  setRoom(null);
  mode = 'npc';
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
  local = newNuck(seed, { rules: 'classic' });
  proof = new RefereedMatch('rank', 'classic', seed);
  local = {
    ...local,
    line: line || `${band.name} · CPU ${band.blurb}`,
    tip: band.clock ? 'Tras tirar, tienes 10 segundos para colocar.' : 'Sin límite de tiempo. Coloca con calma.',
  };
  screen = 'npc';
  note = '';
  render();
}

function playDuoLocal(): void {
  ranked = false;
  intent = 'duo';
  duoLocal = true;
  beginMatch();
  resetVisuals();
  setRoom(null);
  mode = 'npc';
  const duo: NuckDuo = {
    you: [mates.a.trim() || 'Verde 1', mates.b.trim() || 'Verde 2'],
    foe: [mates.c.trim() || 'Rosa 1', mates.d.trim() || 'Rosa 2'],
    youAt: 0,
    foeAt: 0,
  };
  local = newNuck(crypto.getRandomValues(new Uint32Array(1))[0]!, { rules: 'fx', duo });
  screen = 'npc';
  note = '';
  render();
}

function roomSetup(found: NuckRoom): NuckSetup {
  if (found.kind === 'cup' || found.kind === 'wild' || found.kind === 'rank') return found.kind === 'rank' ? { rules: 'classic' } : {};
  if (found.kind === 'duo') {
    const duo: NuckDuo = {
      you: [found.hostName || mates.a, found.hostPartner || 'Pareja'],
      foe: [found.guestName || 'Rival', found.guestPartner || 'Pareja'],
      youAt: 0,
      foeAt: 0,
    };
    return { rules: 'fx', duo };
  }
  return { rules: found.rules };
}

function queueKind(): RoomKind {
  if (intent === 'duo') return 'duo';
  if (intent === 'cup') return 'cup';
  if (queueMode === 'wild') return 'wild';
  if (queueMode === 'rank') return 'rank';
  return 'classic';
}

function queueNote(): string {
  if (queueMode === 'wild') return 'Buscando una partida aleatoria…';
  if (queueMode === 'rank') {
    const band = rankFor(player.trophies);
    return `Buscando en ${band.name} y en los rangos de abajo.`;
  }
  if (intent === 'duo') return 'Buscando otra pareja…';
  if (intent === 'cup') return 'Buscando rival para el torneo…';
  return 'Buscando rival…';
}

function beginQueue(): void {
  stopQueue(false);
  queueTicket = crypto.randomUUID();
  queueSince = Date.now();
  autoStart = true;
  mode = 'online';
  screen = 'queue';
  note = queueNote();
  render();
  void pollQueue();
}

function seekWithCap(ms: number): Promise<Awaited<ReturnType<typeof seekMatch>>> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('La búsqueda tardó demasiado.')), ms);
    seekMatch(mates.a.trim() || name, queueTicket, queueKind(), intent === 'duo' ? mates.b.trim() : '', { board: locker.board, die: locker.die }).then((hit) => {
      window.clearTimeout(timer);
      resolve(hit);
    }, (error: unknown) => {
      window.clearTimeout(timer);
      reject(error);
    });
  });
}

async function pollQueue(): Promise<void> {
  if (screen !== 'queue' || !queueTicket) return;
  try {
    const hit = await seekWithCap(2000);
    if (screen !== 'queue') return;
    if (hit.matched) {
      queueTicket = '';
      const found = claimRoom(hit);
      setRoom(found);
      screen = 'room';
      note = found.role === 'host' ? 'Rival encontrado.' : 'Rival encontrado. Preparando la mesa…';
      render();
      return;
    }
  } catch (error) {
    if (screen !== 'queue') return;
    if (queueMode !== 'rank') {
      note = error instanceof Error ? error.message : 'No se pudo buscar partida.';
      render();
    }
  }
  if (screen !== 'queue') return;
  if (queueMode === 'rank' && Date.now() - queueSince >= RANK_WAIT_MS) {
    fallToCpu();
    return;
  }
  if (queueMode === 'rank' && Date.now() - queueSince > 4000 && !note.includes('CPU')) {
    note = 'No hay nadie en tu rango. Si no aparece alguien, juegas contra la CPU.';
    render();
  }
  if (screen === 'queue') queueTimer = window.setTimeout(() => void pollQueue(), 1200);
}

function fallToCpu(): void {
  const ticket = queueTicket;
  const kind = queueKind();
  if (queueTimer) window.clearTimeout(queueTimer);
  queueTimer = 0;
  autoStart = false;
  queueTicket = '';
  if (ticket) void cancelSeek(ticket, kind);
  playRankedLocal('No había nadie en tu rango. Juegas contra la CPU.');
}

function stopQueue(cancel = true): void {
  if (queueTimer) window.clearTimeout(queueTimer);
  queueTimer = 0;
  autoStart = false;
  if (cancel && queueTicket) void cancelSeek(queueTicket, queueKind());
  queueTicket = '';
}

async function createRoom(): Promise<void> {
  if (busy) return;
  busy = true;
  note = 'Creando sala…';
  render();
  try {
    saveName();
    setRoom(null);
    const kind = intent === 'duo' ? 'duo' : intent === 'cup' ? 'cup' : 'classic';
    setRoom(await NuckRoom.host(mates.a.trim() || name, { kind, partner: intent === 'duo' ? mates.b.trim() : '', board: locker.board, die: locker.die }));
    screen = 'room';
    note = '';
  } catch (error) {
    note = error instanceof Error ? error.message : 'No se pudo crear la sala.';
  } finally {
    busy = false;
    render();
  }
}

async function inviteFriend(code: string): Promise<void> {
  if (busy) return;
  const card = player.friends.find((item) => item.code === code);
  if (!card) return;
  busy = true;
  friendOpen = '';
  noticesOpen = false;
  note = `Abriendo sala para ${card.name}…`;
  render();
  try {
    saveName();
    stopQueue();
    resetVisuals();
    local = null;
    mode = 'online';
    intent = 'classic';
    duoLocal = false;
    setRoom(null);
    const hosted = await NuckRoom.host(player.name.trim() || 'Jugador', { board: locker.board, die: locker.die });
    setRoom(hosted);
    screen = 'room';
    try {
      const result = await sendInvite(player, code, hosted.code);
      player = result.player;
      note = `Invitación enviada a ${card.name}. Elige clásico o efectos y pulsa Jugar.`;
    } catch (error) {
      note = error instanceof Error ? error.message : 'La sala está lista, pero no llegó el aviso.';
    }
  } catch (error) {
    note = error instanceof Error ? error.message : 'No se pudo invitar.';
    setRoom(null);
  } finally {
    busy = false;
    render();
  }
}

async function acceptInvite(id: string): Promise<void> {
  const invite = player.inbox.find((item) => item.id === id);
  if (!invite || busy) return;
  noticesOpen = false;
  friendOpen = '';
  await joinRoom(invite.room);
  if (screen !== 'room') return;
  player = await dropInvite(player, id);
  note = `Entraste a la sala de ${invite.name}.`;
  render();
}

async function joinRoom(raw = draft): Promise<void> {
  if (busy) return;
  const code = normalizeRoomCode(raw);
  if (!code) {
    note = 'El código tiene 5 letras o números.';
    render();
    return;
  }
  busy = true;
  note = 'Entrando en la sala…';
  render();
  try {
    saveName();
    mode = 'online';
    duoLocal = false;
    setRoom(null);
    setRoom(await NuckRoom.join(code, mates.a.trim() || name, { partner: intent === 'duo' ? mates.b.trim() : '', board: locker.board, die: locker.die }));
    screen = 'room';
    note = '';
    clearInviteFromUrl();
  } catch (error) {
    note = error instanceof Error ? error.message : 'No se pudo entrar.';
  } finally {
    busy = false;
    render();
  }
}

function leave(): void {
  if (intent === 'cup' && mode === 'npc') {
    openBracket(true);
    return;
  }
  const live = ranked && (screen === 'npc' || screen === 'play');
  const table = live ? rawTable() : null;
  let abandon = '';
  if (live && table && !table.over && !rewarded && (mode === 'online' || proof?.counts)) {
    const before = player.trophies;
    player = applyTrophies(player, 'loss');
    player = rememberMatch(player, 'loss');
    rewarded = true;
    const band = rankFor(player.trophies);
    abandon = player.trophies < before
      ? `Abandonas: −1 trofeo. Sigues en ${band.name}.`
      : `Abandonas. Sigues en 0 trofeos, ${band.name}.`;
    if (mode === 'online') syncSoon();
    else void proof?.drop().then((card) => { if (card) trust(card); });
  }
  goPick();
  if (abandon) {
    note = abandon;
    render();
  }
}

function restartNpc(): void {
  if (ranked) {
    playRankedLocal();
    return;
  }
  beginMatch();
  dropTutorialOffer();
  resetVisuals();
  if (duoLocal) local = newNuck(crypto.getRandomValues(new Uint32Array(1))[0], { rules: localRules });
  else openNpc(localRules);
  render();
}

function startMatch(): void {
  beginMatch();
  if (!room?.start(room ? roomSetup(room) : {})) {
    note = room?.notice || 'Espera a que entre el rival.';
    render();
  }
}

function playRoll(commit: () => void, ready: Promise<unknown> = Promise.resolve()): void {
  rollSerial += 1;
  const serial = rollSerial;
  rolling = true;
  render();
  const wait = reduceMotion.matches ? 140 : 880;
  timers.push(window.setTimeout(() => void ready.then(() => {
    if (serial !== rollSerial) return;
    rolling = false;
    commit();
    settleUntil = performance.now() + (reduceMotion.matches ? 0 : 520);
    if (screen === 'npc' || screen === 'play') render();
    if (!reduceMotion.matches) {
      timers.push(window.setTimeout(() => {
        if (screen === 'npc' || screen === 'play') render();
      }, 540));
    }
  }), wait));
}

function foeDelay(): number {
  if (reduceMotion.matches) return 80;
  if (skullFx) return 360;
  const now = performance.now();
  const show = Math.max(0, coinUntil - now, ...powers.map((power) => power.at + power.dur - now));
  if (show && !impact) return show + 260;
  if (!impact) return 420;
  const left = Math.max(0, impact.at + impact.dur - performance.now());
  return left + (impact.cleared ? 420 : 260);
}

function scheduleFoe(): void {
  if (duoLocal || mode !== 'npc' || !local || local.over || local.turn !== 'foe') return;
  timers.push(window.setTimeout(() => foeAct(), foeDelay()));
}

function foeAct(): void {
  if (!local || local.over || local.turn !== 'foe' || local.die !== null || local.offer) return;
  if (kitOf(local).aim === 'foe') {
    const next = applyNuckMove(local, 'foe', { kind: 'smash', col: foeSmashCol(local) });
    local = next === local ? { ...local, kit: { ...kitOf(local), aim: null } } : next;
    render();
    scheduleFoe();
    return;
  }
  const power = foePowerMove(local);
  if (power?.kind === 'coin') {
    tossCoin(power);
    return;
  }
  if (power) {
    local = applyNuckMove(local, 'foe', power);
    render();
    scheduleFoe();
    return;
  }
  const asked = deal({ kind: 'roll' });
  let dealt: NuckTable | null = null;
  void asked.then((table) => { dealt = table; });
  playRoll(() => {
    if (!local || local.over || local.turn !== 'foe') return;
    if (dealt) {
      local = dealt;
      timers.push(window.setTimeout(() => (local?.offer ? foeKeep() : foePlace()), reduceMotion.matches ? 80 : 640));
      return;
    }
    if (local.rules === 'hand') {
      const face = pullDie('foe', false);
      const mate = pullDie('foe', false);
      if (!isPip(face) || !isPip(mate)) return;
      local = applyNuckMove(local, 'foe', { kind: 'roll', face, mate });
      render();
      timers.push(window.setTimeout(() => foeKeep(), reduceMotion.matches ? 80 : 700));
      return;
    }
    local = applyNuckMove(local, 'foe', { kind: 'roll', face: pullDie('foe', local.rules === 'fx') });
    timers.push(window.setTimeout(() => foePlace(), reduceMotion.matches ? 80 : 640));
  }, asked);
}

function tossCoin(move: { kind: 'coin'; call: 'cara' | 'cruz' }): void {
  if (!local || dealing) return;
  const serial = rollSerial;
  dealing = true;
  void deal(move).then((dealt) => {
    if (serial !== rollSerial || !local) return;
    dealing = false;
    local = dealt ?? applyNuckMove(local, local.turn, move);
    render();
    scheduleFoe();
  });
}

function npcLevel(): CpuLevel {
  if (eventStake) return 'hard';
  return ranked ? proof?.skill?.level ?? cpuLevel : 'hard';
}

/** El dado que no se elige desaparece en una nube. */
function dropMate(kept: 0 | 1): void {
  const spot = spotOf(`.hand-pick button:nth-child(${2 - kept})`);
  if (spot) fxPoof(spot);
}

function foeKeep(): void {
  if (!local || local.over || local.turn !== 'foe' || !local.offer) return;
  const skill = npcLevel();
  const index = foeKeepIndex(local, skill);
  dropMate(index);
  local = applyNuckMove(local, 'foe', { kind: 'keep', index });
  render();
  timers.push(window.setTimeout(() => foePlace(), reduceMotion.matches ? 80 : 520));
}

function foePlace(): void {
  if (!local || local.over || local.turn !== 'foe' || local.die === null || rolling || impact || skullFx) return;
  if (local.die === 'skull') return;
  if (local.die === 'star') {
    local = chooseNumber(local, foeBestFace(local, npcLevel()));
    render();
    timers.push(window.setTimeout(() => foePlace(), reduceMotion.matches ? 80 : 520));
    return;
  }
  const col = foeNuckPick(local, npcLevel(), !eventStake && ranked && (proof?.skill?.legend ?? cpuLegend));
  const fx = planImpact(local, col);
  local = placeNuck(local, col);
  if (fx) armImpact(fx);
  render();
  scheduleFoe();
}

function localPlay(): boolean {
  return mode === 'npc';
}

function roll(): void {
  const table = viewTable();
  if (impact || skullFx || !table || rolling || dealing || powerBusy() || table.over || table.die !== null || kitOf(table).aim) return;
  if (!duoLocal && table.turn !== 'you') return;
  coinAsk = false;
  armingWard = false;
  if (localPlay()) {
    const asked = deal({ kind: 'roll' });
    let dealt: NuckTable | null = null;
    void asked.then((next) => { dealt = next; });
    const face = pullDie(table.turn, table.rules === 'fx');
    const drawn = table.rules === 'hand' ? pullDie(table.turn, false) : undefined;
    const mate = drawn && isPip(drawn) ? drawn : undefined;
    const move = mate && isPip(face) ? { kind: 'roll' as const, face, mate } : { kind: 'roll' as const, face };
    playRoll(() => {
      if (!local || local.turn === undefined) return;
      local = dealt ?? applyNuckMove(local, local.turn, move);
    }, asked);
    return;
  }
  if (!room) return;
  awaitingRoll = true;
  rolling = true;
  render();
  if (!room.act({ kind: 'roll', face: 1 })) {
    awaitingRoll = false;
    rolling = false;
    render();
  }
}

function keepFace(index: 0 | 1): void {
  const table = viewTable();
  if (impact || skullFx || !table || rolling || !table.offer) return;
  if (!duoLocal && table.turn !== 'you') return;
  if (localPlay()) {
    if (!local) return;
    dropMate(index);
    proof?.log({ kind: 'keep', index });
    local = applyNuckMove(local, local.turn, { kind: 'keep', index });
    render();
    scheduleFoe();
    return;
  }
  dropMate(index);
  room?.act({ kind: 'keep', index });
}

function chooseFace(face: NuckFace): void {
  const table = viewTable();
  if (impact || skullFx || !table || rolling || table.die !== 'star') return;
  if (!duoLocal && table.turn !== 'you') return;
  if (localPlay()) {
    if (!local) return;
    proof?.log({ kind: 'choose', face });
    local = chooseNumber(local, face);
    render();
    return;
  }
  room?.act({ kind: 'choose', face });
}

function usePower(move: { kind: 'coin'; call: 'cara' | 'cruz' } | { kind: 'veil' } | { kind: 'ward'; col: number } | { kind: 'smash'; col: number }): void {
  const table = viewTable();
  if (impact || skullFx || !table || rolling || dealing || powerBusy() || table.over) return;
  if (!duoLocal && table.turn !== 'you') return;
  coinAsk = false;
  armingWard = false;
  if (localPlay()) {
    if (!local) return;
    const next = applyNuckMove(local, local.turn, move);
    if (next === local) return;
    if (move.kind === 'coin') {
      tossCoin(move);
      return;
    }
    proof?.log(move);
    local = next;
    render();
    scheduleFoe();
    return;
  }
  room?.act(move);
}

function place(col: number): void {
  const table = viewTable();
  if (impact || skullFx || !table || rolling || table.over || !isPip(table.die) || kitOf(table).aim) return;
  if (!duoLocal && table.turn !== 'you') return;
  const board = table.turn === 'you' ? table.you : table.foe;
  if (!openColumns(board, table.rules).includes(col)) return;
  const fx = planImpact(table, col);
  if (localPlay()) {
    if (!local) return;
    proof?.log({ kind: 'place', col });
    local = applyNuckMove(local, local.turn, { kind: 'place', col });
    if (fx) armImpact(fx);
    render();
    scheduleFoe();
    return;
  }
  if (fx) armImpact(fx);
  if (!room?.act({ kind: 'place', col })) {
    armImpact(null);
    render();
  }
}

function nextSlot(board: NuckBoard, col: number, cap = 3): number {
  for (let row = 0; row < cap; row += 1) if (board[col][row] === null) return row;
  return -1;
}

function pipsHtml(face: NuckFace): string {
  const on = new Set<number>(PIPS[face]);
  const dots = Array.from({ length: 9 }, (_, index) => `<i${on.has(index) ? ' class="on"' : ''}></i>`).join('');
  return `<span class="pips">${dots}</span>`;
}

function dieHtml(face: EffectFace, extra = '', lag = 0, look: string | false = locker.die): string {
  if (face === 'star' || face === 'skull') {
    const mark = face === 'star' ? '★' : '☠';
    const label = face === 'star' ? 'Estrella' : 'Calavera';
    const cls = ['die', 'fx', face, extra].filter(Boolean).join(' ');
    return `<span class="${cls}" role="img" aria-label="${label}"><b>${mark}</b></span>`;
  }
  const crack = extra.includes('smash') ? '<i class="crack"></i>' : '';
  const style = lag ? ` style="--lag:${lag}ms"` : '';
  const skin = look ? dieSkinClass(look) : '';
  const cls = ['die', extra, skin].filter(Boolean).join(' ');
  return `<span class="${cls}"${style} role="img" aria-label="Dado ${face}">${crack}${pipsHtml(face)}</span>`;
}

let impactShown: Impact | null = null;
let skullShown = 0;
let blockShown: Impact | null = null;
let coinShown = '';
let rollShown = '';
let partyShown = false;

function spotOf(selector: string): Spot | null {
  const node = app.querySelector(selector);
  if (!node) return null;
  const box = node.getBoundingClientRect();
  return box.width ? { x: box.left, y: box.top, w: box.width, h: box.height } : null;
}

/** Las filas se pintan de arriba abajo, así que la 0 es la última. */
function slotPath(side: NuckSide, col: number, row: number): string {
  return `.lane.${side} .column:nth-child(${col + 1}) .slot:nth-child(${3 - row})`;
}

function dieTones(selector: string): string[] {
  const node = app.querySelector(`${selector} .die`);
  const look = node ? getComputedStyle(node) : null;
  const tone = (name: string, spare: string): string => look?.getPropertyValue(name).trim() || spare;
  return [tone('--face-a', '#fffefb'), tone('--face-b', '#f3e2c6'), tone('--face-c', '#e4c9a4'), tone('--pip', '#3a1f14')];
}

/** La cámara se acerca al último dado. El lienzo se mueve igual para que los efectos no se descoloquen. */
function zoom(now: Impact): void {
  const table = app.querySelector<HTMLElement>('.table');
  const layer = fxCanvas();
  const home = spotOf(slotPath(now.bornSide, now.bornCol, now.bornRow));
  if (!table || !home) return;
  const box = table.getBoundingClientRect();
  const x = home.x + home.w / 2;
  const y = home.y + home.h / 2;
  const close = { transform: 'scale(1.5)' };
  const frames: Keyframe[] = [
    { transform: 'none', easing: 'cubic-bezier(.3, 0, .2, 1)' },
    { ...close, offset: (now.land * 0.9) / now.dur },
    { ...close, offset: (now.blast + 260) / now.dur, easing: 'cubic-bezier(.5, 0, .3, 1)' },
    { transform: 'none' },
  ];
  const move = (node: HTMLElement, left: number, top: number): void => {
    node.style.transformOrigin = `${x - left}px ${y - top}px`;
    node.animate(frames, { duration: now.dur }).currentTime = performance.now() - now.at;
  };
  move(table, box.left, box.top);
  if (layer && zoomed !== now) {
    zoomed = now;
    move(layer, 0, 0);
  }
}
let zoomed: Impact | null = null;

/** Lo que añade cada mundo, cada racha y cada modo a la jugada. */
function extras(now: Impact): void {
  const table = rawTable();
  const view = viewTable();
  if (!table || !view) return;
  const at = (side: NuckSide, col: number): Spot | null => spotOf(`.lane.${side} .column:nth-child(${col + 1})`);
  const column = at(now.actor, now.col);
  const board = spotOf(`.lane.${now.actor} .felt`);
  if (!column || !board) return;
  const shrouded = now.actor === 'foe' && kitOf(view).veilFoe > 0;
  if (now.mult >= 3 && !shrouded) fxWorld(sideBoard(now.actor), board, column, now.land + 240);
  if (streak[now.actor] >= 2) {
    fxBlaze(board, streak[now.actor], now.blast + 300);
    fxWord({ ...board, y: board.y + board.h * 0.12, h: 20 }, `¡RACHA ×${streak[now.actor]}!`, streak[now.actor] >= 4 ? '#8fe3ff' : '#ff9a3a', 36, now.blast + 420);
  }
  if (table.rules === 'gold' && table.gold === now.col) fxGoldRain(column, now.land);
  if (table.rules === 'flash' && (now.bornRow === 1 || now.cleared)) {
    fxLightning(column, now.land);
    fxZap(now.land / 1000);
  }
  if (table.rules === 'king') {
    const lord = (you: NuckColumn, foe: NuckColumn): NuckSide | null => {
      const gap = columnScore(you) - columnScore(foe);
      return gap > 0 ? 'you' : gap < 0 ? 'foe' : null;
    };
    const born = now[now.actor][now.col].map((cell, row) => (row === now.bornRow ? null : cell)) as NuckColumn;
    const before = now.actor === 'you' ? lord(born, now.foe[now.col]) : lord(now.you[now.col], born);
    const hit = (side: NuckSide): NuckColumn => now[side][now.col].map((cell) => (now.cleared && side !== now.actor && cell === now.face ? null : cell)) as NuckColumn;
    const after = lord(hit('you'), hit('foe'));
    const goal = after && at(after, now.col);
    if (goal && after !== before) fxCrown(before && at(before, now.col), goal, (now.cleared ? now.blast : now.land) + 120);
  }
}

/** Recuento: los dos marcadores suben a la vez y el que más tiene sigue solo. */
function tick(): void {
  const nodes = app.querySelectorAll<HTMLElement>('.ty-num');
  if (!nodes.length || !tallyAt) return;
  const t = Math.min(1, Math.max(0, (performance.now() - tallyAt - 200) / (TALLY_MS - 500)));
  const top = Math.max(1, ...Array.from(nodes, (node) => Number(node.dataset.to)));
  const level = top * (1 - (1 - t) ** 2);
  nodes.forEach((node) => {
    const now = Math.min(Number(node.dataset.to), level);
    node.textContent = String(Math.round(now));
    node.parentElement?.style.setProperty('--fill', String(now / top));
  });
  if (t < 1 && !tallyFrame) {
    tallyFrame = requestAnimationFrame(() => {
      tallyFrame = 0;
      tick();
    });
  }
}
let tallyFrame = 0;

/** Lanza los efectos de la jugada. Se llama tras pintar, cuando los dados ya están en su sitio. */
function matchFx(): void {
  if (!app.querySelector('.stage')) {
    clearFx();
    impactShown = null;
    rollShown = '';
    partyShown = false;
    return;
  }
  if (reduceMotion.matches) return;
  const well = spotOf('.well');
  if (impact) {
    const now = impact;
    const path = slotPath(now.bornSide, now.bornCol, now.bornRow);
    const home = spotOf(path);
    const node = app.querySelector<HTMLElement>(`${path} .die`);
    if (home && well && node) {
      const dx = well.x + well.w / 2 - (home.x + home.w / 2);
      const dy = well.y + well.h / 2 - (home.y + home.h / 2);
      const spin = dx < 0 ? 200 : -200;
      const flight = node.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(1.35) rotate(${spin}deg)`, easing: 'cubic-bezier(.4, 0, .9, .6)' },
        { transform: 'scale(1.12, .84)', offset: 0.5, easing: 'ease-out' },
        { transform: 'scale(.94, 1.08)', offset: 0.72 },
        { transform: 'none' },
      ], { duration: now.land * 2, fill: 'backwards' });
      flight.currentTime = performance.now() - now.at;
    }
    if (impactShown !== now && home) {
      impactShown = now;
      const tone = now.actor === 'you' ? '#ffd23a' : '#ff6b6b';
      const table = rawTable();
      const own = now[now.actor][now.col];
      const before = own.map((cell, row) => (row === now.bornRow ? null : cell)) as NuckColumn;
      const times = table?.rules === 'gold' && table.gold === now.col ? 2 : 1;
      const veiled = !!table && kitOf(viewTable() ?? table).veilFoe > 0;
      const gain = (columnScore(own) - columnScore(before)) * times;
      fxThump(home, tone, now.land);
      if (well) fxDie(sideDie(now.actor), { ...well, y: well.y + well.h * 0.3, h: well.h * 0.6 }, home, now.land);
      if (now.final && well) fxWord({ ...well, y: well.y - 8, h: 30 }, '¡ÚLTIMO DADO!', '#fff', Math.min(26, window.innerWidth * 0.058), 60);
      extras(now);
      const column = spotOf(`.lane.${now.actor} .column:nth-child(${now.col + 1})`);
      if (!(veiled && now.actor === 'foe')) {
        fxWord({ ...home, y: home.y - home.h * 0.62 }, `+${gain}`, now.actor === 'you' ? '#7ff0a4' : '#ffd0d0', now.mult >= 2 ? 30 : 23, now.land);
        if (now.mult >= 2 && column) {
          fxCombo(column, now.mult, now.land);
          if (now.mult >= 3) fxWord(column, '¡TRIPLE!', '#ffd23a', 38, now.land + 90);
        }
      }
      const victim: NuckSide = now.actor === 'you' ? 'foe' : 'you';
      now.dying.forEach((hit, index) => {
        const goal = slotPath(hit.side, hit.col, hit.row);
        const spot = spotOf(goal);
        if (!spot) return;
        const lag = index * 90;
        fxComet(home, spot, tone, now.land + lag, now.blast - now.land);
        fxShatter(spot, dieTones(goal), tone, now.blast + lag);
      });
      const hurt = spotOf(`.lane.${victim} .column:nth-child(${now.col + 1})`);
      if (now.dying.length && hurt && !(veiled && victim === 'foe')) {
        const hitColumn = now[victim][now.col];
        const left = hitColumn.map((cell) => (cell === now.face ? null : cell)) as NuckColumn;
        fxWord({ ...hurt, y: hurt.y + hurt.h * 0.3 }, `−${(columnScore(hitColumn) - columnScore(left)) * times}`, '#ff8d9d', 28, now.blast + 180);
      }
    }
  }
  if (impact?.final) zoom(impact);
  if (impact?.blocked && blockShown !== impact) {
    blockShown = impact;
    const victim: NuckSide = impact.actor === 'you' ? 'foe' : 'you';
    const from = spotOf(slotPath(impact.bornSide, impact.bornCol, impact.bornRow));
    const wall = spotOf(`.lane.${victim} .column:nth-child(${impact.col + 1})`);
    if (from && wall) {
      fxComet(from, wall, impact.actor === 'you' ? '#ffd23a' : '#ff6b6b', impact.land, impact.blast - impact.land);
      fxBlock(wall, impact.actor === 'you' ? 1 : -1, impact.blast);
      fxWord(wall, '¡BLOQUEADO!', '#8fe3ff', 30, impact.blast + 60);
    }
  }
  powers.filter((power) => !powerShown.has(power)).forEach((power) => {
    powerShown.add(power);
    const wait = Math.max(0, power.at - performance.now());
    const lane = spotOf(`.lane.${power.side} .board`);
    const column = spotOf(`.lane.${power.side} .column:nth-child(${power.col + 1})`);
    if (!lane || !column) return;
    if (power.kind === 'veil') {
      fxEye(lane, VEIL_SHUT);
      fxWord(lane, '¡OCULTO!', '#e3c4ff', 38, VEIL_SHUT + 40);
    } else if (power.kind === 'unveil') {
      fxFog(lane);
      if (power.side === 'foe') fxWord(lane, '¡TE PILLÉ!', '#ffe98a', 32, 120);
    } else if (power.kind === 'ward') {
      fxShield(column, WARD_SLAM);
      fxWord(column, '¡BLINDADA!', '#8fe3ff', 28, WARD_SLAM + 120);
    } else {
      const hit = wait + SMASH_HIT;
      const above = { ...column, y: power.side === 'foe' ? column.y + column.h * 2 : column.y - column.h * 1.4, h: 10 };
      fxComet(above, column, '#ffc928', wait, SMASH_HIT);
      const hush = power.side === 'foe' && kitOf(viewTable()!).veilFoe > 0;
      power.dice.forEach((cell, row) => {
        const path = slotPath(power.side, power.col, row);
        const spot = cell && !hush ? spotOf(path) : null;
        if (spot) fxShatter(spot, dieTones(path), '#ffd23a', hit + (2 - row) * 70);
      });
      if (hush) fxFog(column, hit);
      fxCoinLand(column, power.side === 'foe', hit);
      fxWord(column, hush ? '¡ROTA!' : `−${columnScore(power.dice)}`, power.side === 'foe' ? '#ffd23a' : '#ff8d9d', 40, hit + 120);
    }
  });
  if (liveTaunt && tauntShown !== liveTaunt.at) {
    tauntShown = liveTaunt.at;
    const spot = spotOf('.taunt-pop .emote');
    if (spot) fxTaunt(liveTaunt.id, spot);
  }
  if (coinUntil > performance.now() && coinShown !== coinKey) {
    coinShown = coinKey;
    const spot = spotOf('.coin-overlay .pw-coin');
    const flip = kitOf(viewTable()!).flip;
    if (spot && flip) fxCoinLand(spot, (flip.face === flip.call) === (flip.side === 'you'), COIN_LAND);
  }
  if (skullFx?.phase === 'mark' && skullShown !== skullFx.at) {
    skullShown = skullFx.at;
    const spot = spotOf(slotPath(skullFx.side, skullFx.col, skullFx.row));
    if (spot) fxCurse(spot);
  }
  if (skullFx?.phase === 'break' && skullShown !== skullFx.at) {
    skullShown = skullFx.at;
    const path = slotPath(skullFx.side, skullFx.col, skullFx.row);
    const spot = spotOf(path);
    if (spot) {
      fxCurse(spot);
      fxShatter(spot, dieTones(path), '#a86bff', 760);
    }
  }
  const shown = app.querySelector('.well .cube.fresh, .well .cube-scene.flat .die:not(.tumble)');
  const key = shown ? `${rollSerial}:${shown.className}` : '';
  if (key && key !== rollShown && !impact) {
    rollShown = key;
    const spot = spotOf('.well .cube-scene');
    if (spot) fxThump(spot, shown?.classList.contains('skull') ? '#a86bff' : '#ffd23a', 330);
    if (spot && shown?.classList.contains('star')) fxStarUp(spot);
  }
  if (app.querySelector('.verdict.tally')) {
    tick();
    return;
  }
  const won = !!app.querySelector('.verdict.win');
  if (won && !partyShown) {
    fxParty();
    fxCount(3, 0.1);
  }
  partyShown = !!app.querySelector('.verdict:not(.tally)');
}

function heatOf(column: NuckColumn, face: NuckFace): string {
  const count = column.filter((cell) => cell === face).length;
  if (count >= 3) return 'triple';
  if (count >= 2) return 'pair';
  return '';
}

function columnHot(column: NuckColumn): string {
  let best = 0;
  const counts = new Map<number, number>();
  for (const face of column) {
    if (!face) continue;
    const next = (counts.get(face) ?? 0) + 1;
    counts.set(face, next);
    if (next > best) best = next;
  }
  if (best >= 3) return 'hot';
  if (best >= 2) return 'warm';
  return '';
}

function columnLabel(column: NuckColumn, col: number, can: boolean): string {
  const faces = column.filter((face) => face !== null);
  const body = faces.length ? faces.join(' ') : 'vacía';
  return `Columna ${col + 1}, dados ${body}${can ? '. Colocar' : ''}`;
}

function boomText(fx: Impact): string {
  if (fx.actor === 'you') return fx.cleared > 1 ? '¡RUINA!' : '¡FUERA!';
  return fx.cleared > 1 ? '¡ROTO!' : '¡AY!';
}

/** Muñeco de cada asiento. La sala no dice cuál lleva el rival, así que sale el de tu lista de amigos si está. */
function rivalDoll(): string {
  const who = room ? (room.role === 'host' ? room.guestName : room.hostName) : '';
  return player.friends.find((card) => card.name === who)?.avatar || 'lula';
}

const flameSvg = (): string => '<svg viewBox="0 0 20 28" aria-hidden="true"><path class="fl-a" d="M10 0c1 6 9 9 9 18a9 9 0 0 1-18 1C1 13 6 12 5 6c3 1 4 3 4 5 2-3 2-7 1-11z"/><path class="fl-b" d="M10 12c1 3 5 5 5 9a5 5 0 0 1-10 0c0-3 3-4 5-9z"/></svg>';

/** El borde del tablero arde mientras dura la racha. */
function blazeHtml(side: NuckSide): string {
  const level = Math.min(4, streak[side]);
  if (level < 2) return '';
  const phase = Math.round(performance.now() % 4000);
  const wait = impact?.actor === side && level === streak[side] && level === 2 ? impact.blast + 300 - (performance.now() - impact.at) : 0;
  return `<div class="on-fire b${level}" style="--ph:${-phase}ms;--in:${Math.round(Math.max(0, wait))}ms" aria-hidden="true">${Array.from({ length: 11 }, (_, i) => `<i style="--i:${i}">${flameSvg()}</i>`).join('')}</div>`;
}

/** El muñeco salta, se ríe, se enfada o se lleva las manos a la cabeza. */
function faceHtml(side: NuckSide): string {
  const mood = moods[side];
  const age = mood ? performance.now() - mood.at : 0;
  if (!mood || age > 1700) return `<i class="who-face" aria-hidden="true">${laneFace(side)}</i>`;
  return `<i class="who-face mood ${mood.kind}" style="--md:${Math.round(-age)}ms" aria-hidden="true"><span class="mood-body">${laneFace(side)}${mood.kind === 'ouch' ? handsSvg() : ''}</span>${moodMark(mood.kind)}</i>`;
}

function handsSvg(): string {
  return '<svg class="mood-hands" viewBox="0 0 16 20" shape-rendering="crispEdges"><g fill="#1a120e"><path d="M1 4h4v4H4v6H1zM11 4h4v10h-3V8h-1z"/><path d="M7 8h3v3H7z"/></g><g fill="#fff"><path d="M2 5h2v2H2zM12 5h2v2h-2z"/></g><path fill="#ffd9b0" d="M2 7h1v6H2zM13 7h1v6h-1z"/></svg>';
}

function moodMark(kind: Mood): string {
  if (kind === 'laugh') return '<b class="mood-say">¡JA!</b><b class="mood-say two">¡JA!</b>';
  if (kind === 'angry') return '<svg class="mood-vein" viewBox="0 0 24 24"><path d="M9 2v7H2M15 2v7h7M9 22v-7H2M15 22v-7h7" fill="none" stroke="#1a120e" stroke-width="7"/><path d="M9 2v7H2M15 2v7h7M9 22v-7H2M15 22v-7h7" fill="none" stroke="#ff3b4e" stroke-width="3.5"/></svg>';
  if (kind === 'ouch') return '<svg class="mood-tears" viewBox="0 0 40 24"><path d="M5 2c5 7 4 13 0 13S0 9 5 2zM35 2c5 7 4 13 0 13s-5-6 0-13z" fill="#7fd6ff" stroke="#1a120e" stroke-width="2"/></svg>';
  return '<svg class="mood-stars" viewBox="0 0 60 40"><g fill="#ffd23a" stroke="#1a120e" stroke-width="2.5" stroke-linejoin="round"><path d="m9 14 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="m51 14 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="m30 0 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g></svg>';
}

function laneFace(side: NuckSide): string {
  if (side === 'you') return dollSvg(player.avatar);
  return mode === 'npc' && !duoLocal ? robotSvg(player.avatar) : dollSvg(rivalDoll());
}

function headPop(side: NuckSide, stamp: Settle | null): string {
  if (!stamp) return '';
  if (side === stamp.actor) return 'pop up';
  if (side === stamp.victim && stamp.cleared) return 'pop down';
  return '';
}

function sideDie(side: NuckSide): string {
  if (side === 'you') return locker.die;
  if (mode === 'online' && room) return ownedSkin('die', room.role === 'host' ? room.guestDie : room.hostDie);
  return '';
}

function sideBoard(side: NuckSide): string {
  if (side === 'you') return locker.board;
  if (mode === 'online' && room) return ownedSkin('board', room.role === 'host' ? room.guestBoard : room.hostBoard);
  return '';
}

function boardHtml(side: NuckSide, board: NuckBoard, opts: {
  clickable: boolean;
  open: number[];
  die: NuckFace | null;
  stamp: Settle | null;
  skin: string | false;
  rules: NuckRules;
  gold: 0 | 1 | 2;
  rival: NuckBoard;
  veil?: boolean;
  smash?: Power;
  warding?: Power;
  guard?: number;
  smashCols?: number[];
  wardPick?: boolean;
  rail?: string;
}): string {
  const cap = columnCap(opts.rules);
  const cols = [0, 1, 2].map((col) => {
    const smashing = opts.smashCols?.includes(col) ?? false;
    const wrecked = opts.smash?.col === col ? opts.smash : undefined;
    const warding = !!opts.wardPick;
    const can = (opts.clickable && opts.open.includes(col)) || smashing || warding;
    const mine = columnScore(board[col]);
    const theirs = columnScore(opts.rival[col]);
    const ore = opts.rules === 'gold' && opts.gold === col;
    const crown = !opts.veil && opts.rules === 'king' && mine > theirs && mine > 0;
    const cells = [2, 1, 0].map((row) => {
      if (row >= cap) return `<span class="slot shut"></span>`;
      const face = board[col][row];
      const doomed = !!skullFx && skullFx.side === side && skullFx.col === col && skullFx.row === row && skullFx.phase === 'mark';
      const skullBreak = !!skullFx && skullFx.side === side && skullFx.col === col && skullFx.row === row && skullFx.phase === 'break';
      const smash = !!wrecked || skullBreak || (impact?.dying.some((hit) => hit.side === side && hit.col === col && hit.row === row) ?? false);
      const born = !!impact && impact.bornSide === side && impact.bornCol === col && impact.bornRow === row;
      const dropped = !!face && !!opts.stamp && opts.stamp.col === col
        && (side === opts.stamp.actor || side === opts.stamp.victim);
      if (opts.veil) return '<span class="slot veiled"><b>?</b></span>';
      if (!face) {
        const ghost = can && opts.die !== null && !smashing && !warding && nextSlot(board, col, cap) === row;
        return `<span class="slot${ghost ? ' target' : ''}">${ghost && opts.die ? dieHtml(opts.die, 'ghost', 0, opts.skin) : ''}</span>`;
      }
      const fx = [heatOf(board[col], face), smash ? 'smash' : '', skullBreak ? 'slow' : '', doomed ? 'doomed' : '', born ? 'land' : '', dropped ? 'settle' : '']
        .filter(Boolean)
        .join(' ');
      const lag = wrecked
        ? (2 - row) * 70
        : smash
        ? Math.max(0, impact?.dying.filter((hit) => hit.side === side && hit.col === col).findIndex((hit) => hit.row === row) ?? 0) * 90
        : 0;
      return `<span class="slot filled">${dieHtml(face, fx, lag, opts.skin)}</span>`;
    }).join('');
    const skullCol = !!skullFx && skullFx.side === side && skullFx.col === col && skullFx.phase !== 'hold';
    const blast = skullCol && skullFx?.phase === 'break' || (!!impact?.cleared && impact.col === col && impact.dying.some((hit) => hit.side === side));
    const glow = !!impact && impact.bornSide === side && impact.bornCol === col;
    const cls = [
      'column',
      ore ? 'ore' : '',
      crown ? 'crown' : '',
      opts.guard === col ? 'warded' : '',
      opts.guard === col && impact?.blocked && impact.col === col && impact.actor !== side ? 'parry' : '',
      wrecked ? 'wrecked' : '',
      smashing ? 'smashable' : '',
      warding ? 'ward-pick' : '',
      can ? 'open' : '',
      skullCol ? 'skull-col' : '',
      blast ? (skullCol || impact?.actor !== 'you' ? 'blast blast-red' : 'blast blast-gold') : '',
      glow ? 'glow' : '',
    ].filter(Boolean).join(' ');
    const boom = blast && (skullCol || impact)
      ? `<em class="boom">${skullCol ? '¡FUERA!' : boomText(impact!)}</em>`
      : '';
    const fresh = opts.warding?.col === col ? opts.warding : undefined;
    const ward = opts.guard === col
      ? `<span class="ward${fresh ? ' cast' : ''}" style="--pa:${fresh ? powerAge(fresh) : 9999};--ph:${-Math.round(performance.now() % 3200)}ms"><i class="ward-field"></i>${shieldSvg('ward-badge')}${fresh ? shieldSvg('ward-drop') : ''}<span class="hm-sr">Blindada</span></span>`
      : '';
    const pickMark = smashing ? aimSvg() : warding ? shieldSvg('ward-ghost') : '';
    const inner = `${cells}${ward}${pickMark}${boom}`;
    const clock = wrecked ? ` style="--hit:${SMASH_HIT};--age:${powerAge(wrecked)}"` : '';
    const act = smashing ? 'smash' : warding ? 'ward-col' : '';
    if (opts.clickable || smashing || warding) {
      return `<button type="button" class="${cls}" ${act ? `data-act="${act}"` : ''} data-col="${col}" aria-label="${columnLabel(board[col], col, can)}"${clock} ${can ? '' : 'disabled'}>${inner}</button>`;
    }
    return `<div class="${cls}" role="group" aria-label="${opts.veil ? `Columna ${col + 1}, oculta` : columnLabel(board[col], col, false)}"${clock}>${inner}</div>`;
  }).join('');

  const scores = board.map((column, col) => {
    let pop = '';
    if (opts.stamp && opts.stamp.col === col) {
      if (side === opts.stamp.actor) pop = 'pop up';
      else if (side === opts.stamp.victim && opts.stamp.cleared) pop = 'pop down';
    }
    const shown = opts.veil ? '·' : opts.rules === 'gold' && opts.gold === col ? columnScore(column) * 2 : columnScore(column);
    return `<small class="${[pop, columnHot(column), opts.rules === 'gold' && opts.gold === col ? 'ore' : '', opts.rules === 'king' && columnScore(column) > columnScore(opts.rival[col]) && columnScore(column) > 0 ? 'crown' : ''].filter(Boolean).join(' ')}"><span>${shown}</span>${!opts.veil && columnHot(column) ? `<b>×${columnHot(column) === 'hot' ? 3 : 2}</b>` : ''}</small>`;
  }).join('');

  return `<div class="mat">${opts.rail || ''}<div class="board">${cols}</div><div class="colscores">${scores}</div></div>`;
}

function heroHtml(spinning: boolean, face: EffectFace | null, toss: NuckSide | null, fx = false, look = '', throwable = false, flight: '' | NuckSide = '', flightKind: '' | 'fall' | 'settle' = ''): string {
  const label = spinning ? 'Dado girando' : face === 'star' ? 'Estrella' : face === 'skull' ? 'Calavera' : face ? `Dado ${face}` : 'Dado en espera';
  if (toss) return '<div class="cube-scene quiet" aria-hidden="true"></div>';
  const skin = look ? dieSkinClass(look) : '';
  const flat = face === 'star' || face === 'skull' || (fx && face !== null) || ((fx || reduceMotion.matches) && spinning) || (reduceMotion.matches && face !== null);
  const motion = `${throwable ? ' throwable' : ''}${flight && flightKind ? ` ${flightKind}-${flight}` : ''}`;
  if (flat) {
    const body = spinning || face === null
      ? '<span class="die tumble" aria-hidden="true">?</span>'
      : dieHtml(face, '', 0, look || false);
    return `<div class="cube-scene flat ${skin}${motion}" role="img" aria-label="${label}">${body}</div>`;
  }
  const pip = isPip(face) ? face : null;
  const cube = spinning ? 'cube spin' : pip ? `cube show show-${pip} fresh` : 'cube idle';
  const reveal = !spinning && pip ? revealAge(pip) : 0;
  const faces = ([1, 2, 3, 4, 5, 6] as NuckFace[])
    .map((n) => `<div class="cube-face f${n}">${pipsHtml(n)}</div>`)
    .join('');
  return `<div class="cube-scene ${skin}${motion}" role="img" aria-label="${label}"><div class="${cube}" style="--reveal:${reveal}">${faces}</div></div>`;
}

function packedSkull(table: NuckTable, col: number, row: number): { you: NuckBoard; foe: NuckBoard } {
  const side = table.turn;
  const own = cloneBoard(table[side]);
  own[col]![row] = null;
  const packed = own[col]!.filter((face) => face !== null);
  while (packed.length < 3) packed.push(null);
  own[col] = packed as NuckColumn;
  return side === 'you' ? { you: own, foe: cloneBoard(table.foe) } : { you: cloneBoard(table.you), foe: own };
}

function beginSkullFx(table: NuckTable): void {
  if (skullFx || table.die !== 'skull') return;
  const hit = bestScoringDie(table[table.turn]);
  if (!hit) {
    skullFx = {
      at: performance.now(),
      side: table.turn,
      col: 0,
      row: 0,
      face: 1,
      worth: 0,
      phase: 'hold',
      you: cloneBoard(table.you),
      foe: cloneBoard(table.foe),
      afterYou: cloneBoard(table.you),
      afterFoe: cloneBoard(table.foe),
    };
    finishSkullFx();
    return;
  }
  const after = packedSkull(table, hit.col, hit.row);
  skullFx = {
    at: performance.now(),
    side: table.turn,
    col: hit.col,
    row: hit.row,
    face: hit.face,
    worth: hit.worth,
    phase: 'mark',
    you: cloneBoard(table.you),
    foe: cloneBoard(table.foe),
    afterYou: after.you,
    afterFoe: after.foe,
  };
  render();
  const mark = reduceMotion.matches ? 280 : 1500;
  const brk = reduceMotion.matches ? 240 : 1700;
  skullTimer = window.setTimeout(() => {
    if (!skullFx || skullFx.phase !== 'mark') return;
    skullFx = { ...skullFx, phase: 'break', at: performance.now() };
    fxBreak(1);
    render();
    skullTimer = window.setTimeout(() => finishSkullFx(), brk);
  }, mark);
}

function finishSkullFx(): void {
  skullTimer = 0;
  const fx = skullFx;
  if (!fx) return;
  if (localPlay() && local?.die === 'skull') {
    local = applySkull(local);
    skullFx = null;
    render();
    scheduleFoe();
    return;
  }
  const table = viewTable();
  const mine = duoLocal || table?.turn === 'you';
  if (mine && table?.die === 'skull' && room && !room.act({ kind: 'skull' })) {
    skullKey = '';
    skullFx = null;
    render();
    return;
  }
  skullFx = { ...fx, phase: 'hold' };
  render();
}

function armSkull(table: NuckTable): void {
  if (table.die !== 'skull') {
    if (!skullFx) skullKey = '';
    return;
  }
  if (impact || rolling || skullFx) return;
  const raw = rawTable();
  if (!raw || raw.die !== 'skull') return;
  const key = `${rollSerial}:${raw.turn}:skull`;
  if (skullKey === key) return;
  skullKey = key;
  // La mesa en pantalla ya está girada: tu turno es 'you' aunque en la sala seas el invitado.
  const wait = reduceMotion.matches ? 80 : 900;
  timers.push(window.setTimeout(() => {
    const now = viewTable();
    if (!now || now.die !== 'skull' || skullFx) return;
    beginSkullFx(now);
  }, wait));
}

function tutorialButton(kind: 'panel' | 'tiny'): string {
  if (!offerTutorial) return '';
  const cls = kind === 'tiny' ? 'ghost tiny teach-mini' : 'teach-btn';
  const label = kind === 'tiny' ? 'Tutorial' : 'Cómo se juega';
  return `<button type="button" class="${cls}" data-act="tutorial">${label}</button>`;
}

function tutorialHtml(): string {
  if (!tutorialOpen) return '';
  const step = (dice: string, title: string, text: string) => `
    <li>
      <span class="teach-dice" aria-hidden="true">${dice}</span>
      <span>
        <h3>${title}</h3>
        <p>${text}</p>
      </span>
    </li>`;
  return `
    <div class="teach" data-act="close-tutorial">
      <div class="teach-card" data-act="teach-card" role="dialog" aria-modal="true" aria-labelledby="teach-title">
        <h2 id="teach-title">Cómo se juega</h2>
        <ol>
          ${step(dieHtml(5), 'Tira y coloca', 'Toca o desliza el dado para tirarlo. Luego tócalo en una columna de tu tablero, el verde de abajo. Hay tres columnas y en cada una caben tres dados.')}
          ${step(`${dieHtml(4, 'pair')}${dieHtml(4, 'pair')}`, 'Las iguales multiplican', 'La misma cara en la misma columna vale más. Dos 4 no suman 8: cada uno vale 4×2, así que la columna suma 16. Con tres iguales, el triple.')}
          ${step(dieHtml(6), 'Rompes al rival', 'Si el rival tiene esa cara en la misma columna, se la quitas. Esos dados dejan de puntuar.')}
          ${step(dieHtml(1), 'Gana la suma', 'Cuando los dos tableros se llenan, gana quien sume más. El rival juega en el tablero de arriba.')}
        </ol>
        <button type="button" class="gold" data-act="close-tutorial">Entendido</button>
      </div>
    </div>`;
}

function money(currency: ShopItem['currency'] | undefined): string {
  return currency === 'gems' ? gemMark() : coinMark();
}

function unitWord(currency: ShopItem['currency'] | undefined, amount: number): string {
  if (currency === 'gems') return amount === 1 ? 'gema' : 'gemas';
  return amount === 1 ? 'moneda' : 'monedas';
}

/** Etiqueta de la tarjeta: el precio siempre se ve, aunque no llegue el dinero. */
function shopTag(currency: ShopItem['currency'] | undefined, price: number, worn: boolean, owned: boolean): string {
  if (worn) return '<span class="sh-tag worn">Puesto</span>';
  if (owned) return '<span class="sh-tag mine">Tuyo</span>';
  if (currency === 'pass') return '<span class="sh-tag mine">Pase</span>';
  const short = (currency === 'gems' ? locker.gems : locker.coins) < price;
  return `<span class="sh-tag${short ? ' short' : ''}">${money(currency)}${price}</span>`;
}

/** Botón de la ficha. Si no llega, dice cuánto falta y cómo conseguirlo. */
function shopAction(currency: ShopItem['currency'] | undefined, price: number, worn: boolean, owned: boolean, attrs: string): string {
  if (worn) return '<button type="button" class="pg-gold done" disabled>Puesto</button>';
  if (owned) return `<button type="button" class="pg-gold" ${attrs}>Poner</button>`;
  if (currency === 'pass') return '<button type="button" class="pg-gold" data-act="shop-tab" data-tab="pass">Ver el pase</button>';
  const missing = price - (currency === 'gems' ? locker.gems : locker.coins);
  if (missing > 0) {
    const how = currency === 'gems'
      ? `Una gema cuesta ${GEM_RATE} monedas, en Premium.`
      : `Ganas ${payout(true, false)} monedas por victoria y ${payout(false, false)} aunque pierdas.`;
    return `<button type="button" class="pg-gold" disabled>${missing === 1 ? 'Te falta' : 'Te faltan'} ${missing} ${unitWord(currency, missing)}</button><p class="sh-how">${how}</p>`;
  }
  return `<button type="button" class="pg-gold" ${attrs}>Comprar por ${money(currency)}${price}</button>`;
}

const SAMPLE: (NuckFace | 0)[][] = [[0, 4, 4], [2, 0, 6], [5, 1, 3]];

/** Tablero de muestra con dados encima, para ver cómo queda en la mesa. */
function matHtml(board: string, die: string): string {
  const cols = SAMPLE.map((col) => `<span>${col.map((face) => (face ? dieHtml(face, '', 0, die) : '<i></i>')).join('')}</span>`).join('');
  return `<span class="felt sh-mat ${boardSkinClass(board)}" aria-hidden="true">${cols}</span>`;
}

function itemState(kind: 'board' | 'die', id: string): { worn: boolean; owned: boolean } {
  return kind === 'board'
    ? { worn: locker.board === id, owned: locker.boards.includes(id) }
    : { worn: locker.die === id, owned: locker.dice.includes(id) };
}

function itemCard(kind: 'board' | 'die', item: ShopItem): string {
  const { worn, owned } = itemState(kind, item.id);
  const art = kind === 'board' ? matHtml(item.id, locker.die) : `<span class="sh-spot" aria-hidden="true">${dieHtml(5, '', 0, item.id)}</span>`;
  return `<button type="button" class="sh-card k-${kind}${worn ? ' on' : ''}" data-act="shop-look" data-kind="${kind}" data-id="${item.id}">
      ${art}<strong>${item.name}</strong>${item.level && !owned ? `<span class="sh-tag mine">Nivel ${item.level}</span>` : shopTag(item.currency, item.price, worn, owned)}
    </button>`;
}

const boardCard = (item: ShopItem): string => itemCard('board', item);
const dieCard = (item: ShopItem): string => itemCard('die', item);

/** Un mundo del pase: cuánto falta, o si ya se puede recoger. */
function worldAction(level: number): string {
  const left = level - passLevel(locker);
  if (left <= 0 && locker.pass) return `<button type="button" class="pg-gold" data-act="pass-claim" data-id="world-${level}">Recoger</button>`;
  const how = left > 0 ? `Vas por el nivel ${passLevel(locker)}. Subes uno con cada partida.` : 'Ya tienes el nivel. Solo te falta el pase.';
  return `<button type="button" class="pg-gold" disabled>${left > 0 ? `Nivel ${level} del pase` : 'Necesitas el pase'}</button><p class="sh-how">${how}</p>`;
}

/** Ficha del artículo: se ve puesto en la mesa antes de comprarlo. */
function shopLookHtml(): string {
  if (screen !== 'shop' || !shopLook) return '';
  const { kind, id } = shopLook;
  const item = (kind === 'board' ? ALL_BOARDS : ALL_DICE).find((entry) => entry.id === id);
  if (!item) return '';
  const { worn, owned } = itemState(kind, id);
  return `
    <div class="teach" data-act="shop-look-close">
      <article class="teach-card friend-sheet sh-sheet" data-act="teach-card" role="dialog" aria-modal="true" aria-labelledby="look-title">
        ${matHtml(kind === 'board' ? id : locker.board, kind === 'die' ? id : locker.die)}
        <h2 id="look-title">${item.name}</h2>
        <p>${item.blurb}. Así se ve con ${kind === 'board' ? 'tus dados' : 'tu tablero'}.</p>
        ${item.level && !owned ? worldAction(item.level) : shopAction(item.currency, item.price, worn, owned, `data-act="shop-pick" data-kind="${kind}" data-id="${id}"`)}
        <button type="button" class="pg-plain" data-act="shop-look-close">Volver</button>
      </article>
    </div>`;
}

function chosenPokes(): string[] {
  return loadout(locker.emotes, locker.ownedEmotes);
}

function emoteState(id: string): { worn: boolean; owned: boolean } {
  return { worn: chosenPokes().includes(id), owned: emoteOwned(id, locker.ownedEmotes) };
}

function emoteCard(itemId: string): string {
  const emote = emoteById(itemId);
  const { worn, owned } = emoteState(emote.id);
  const show = isDieShow(emote.flight);
  return `<button type="button" class="sh-card emo${show ? ' show' : ''}${worn ? ' on' : ''}" style="${tintOf(emote.id)}" data-act="emote-preview" data-id="${emote.id}">
      <span class="sh-face${show ? ` die-card ${emote.flight}` : ''}" aria-hidden="true">${show ? dieCubeHtml(emote.flight || 'weep') : emote.svg}</span>
      <strong>${escapeHtml(emote.name)}</strong>${shopTag(emote.shop, emote.price || 0, worn, owned)}
    </button>`;
}

function emotePreviewHtml(): string {
  if (screen !== 'shop' || !emotePreview) return '';
  const emote = emoteById(emotePreview);
  if (!emote.shop) return '';
  const age = Math.max(0, Date.now() - previewAt);
  const show = emote.flight
    ? flightHtml(emote.flight, 'you', age)
    : `<div class="taunt-pop stay" style="--pop:${age}">${popHtml(emote)}</div>`;
  const { worn, owned } = emoteState(emote.id);
  return `
    <div class="teach emote-preview" data-act="emote-preview-close">
      <article class="teach-card friend-sheet sh-sheet" data-act="preview-card" role="dialog" aria-modal="true" aria-label="Vista previa de ${escapeAttr(emote.name)}">
        <div class="preview-stage">${show}</div>
        <h2>${escapeHtml(emote.name)}</h2>
        <p>${escapeHtml(emote.blurb || emote.shout)}</p>
        ${shopAction(emote.shop, emote.price || 0, worn, owned, `data-act="emote-buy" data-id="${emote.id}"`)}
        <div class="pg-pair">
          <button type="button" class="pg-plain" data-act="emote-preview-close">Volver</button>
          <button type="button" class="pg-plain" data-act="emote-replay">Otra vez</button>
        </div>
      </article>
    </div>`;
}

function shelf(title: string, kind: string, cards: string[], line = ''): string {
  if (!cards.length) return '';
  return `<section class="sh-shelf"><h2>${title}</h2>${line ? `<p>${line}</p>` : ''}<div class="sh-row ${kind}">${cards.join('')}</div></section>`;
}

/** Los artículos de antes que ya no se venden, solo si los tienes. */
function kept(kind: 'board' | 'die', currency: 'coins' | 'gems'): ShopItem[] {
  const owned = kind === 'board' ? locker.boards : locker.dice;
  return (kind === 'board' ? LEGACY_BOARDS : LEGACY_DICE).filter((item) => item.currency === currency && owned.includes(item.id));
}

function gemOffer(gems: number, line: string): string {
  const cost = gems * GEM_RATE;
  const short = locker.coins < cost;
  return `<button type="button" class="sh-offer" data-act="gem-buy" data-count="${gems}"${short ? ' disabled' : ''}>
      <span class="sh-gems" aria-hidden="true">${gemMark().repeat(gems)}</span>
      <strong>${gems} ${unitWord('gems', gems)}</strong><small>${line}</small>
      <span class="sh-tag${short ? ' short' : ''}">${coinMark()}${cost}</span>
    </button>`;
}

function prizeHtml(tier: (typeof TIERS)[number]): string {
  const claimed = locker.passClaimed.includes(tier.id);
  const shut = tier.premium && !locker.pass;
  const ready = !claimed && !shut && locker.seasonGames >= tier.level;
  const art = tier.board ? `<span class="felt sh-mat ${boardSkinClass(tier.board)}" aria-hidden="true">${'<span><i></i><i></i></span>'.repeat(3)}</span>` : tier.doll ? dollSvg(tier.doll) : tier.gems ? gemMark() : `<span class="sh-pile">${coinMark().repeat(3)}</span>`;
  const label = tier.doll || tier.board ? escapeHtml(tier.label) : String(tier.gems || tier.coins || '');
  const state = claimed ? 'Recogido' : shut ? 'Con el pase' : ready ? 'Recoger' : `Nivel ${tier.level}`;
  const cls = `sh-prize${tier.premium ? ' plus' : ''}${claimed ? ' done' : ''}${ready ? ' ready' : ''}${shut ? ' shut' : ''}${tier.doll ? ' doll-prize' : ''}${tier.board ? ' world-prize' : ''}${tier.doll === 'robot' ? ' top-prize' : ''}`;
  return `<button type="button" class="${cls}" data-act="pass-claim" data-id="${tier.id}" aria-label="${escapeAttr(tier.label)}, ${tier.premium ? 'del pase' : 'gratis'}. ${state}"${ready ? '' : ' disabled'}>
      ${art}<b>${label}</b><small>${ready ? 'Recoger' : claimed ? '✓' : shut ? '<svg class="sh-lock" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="3" y="7" width="10" height="7" rx="2" fill="currentColor"/></svg>' : ''}</small>
    </button>`;
}

function passBody(): string {
  const at = passLevel(locker);
  const levels = Array.from({ length: PASS_MAX }, (_, index) => {
    const level = index + 1;
    const pair = TIERS.filter((tier) => tier.level === level);
    const free = pair.find((tier) => !tier.premium);
    const plus = pair.find((tier) => tier.premium);
    const state = level === at ? ' here' : level < at ? ' reached' : '';
    return `<li class="${state.trim()}">${free ? prizeHtml(free) : ''}<i>${level}</i>${plus ? prizeHtml(plus) : ''}</li>`;
  }).join('');
  const missing = PASS_PRICE - locker.gems;
  const cta = locker.pass
    ? '<span class="sh-tag worn">Pase activo</span>'
    : `<button type="button" class="pg-gold" data-act="pass-buy"${missing > 0 ? ' disabled' : ''}>${missing > 0 ? `${missing === 1 ? 'Te falta' : 'Te faltan'} ${missing} ${unitWord('gems', missing)} de ${PASS_PRICE}` : `Comprar por ${gemMark()}${PASS_PRICE}`}</button>`;
  return `
      <article class="pg-card sh-pass">
        <div><strong>Pase Fiesta</strong><b>Nivel ${at}<small> de ${PASS_MAX}</small></b></div>
        <span class="pg-meter" role="img" aria-label="Nivel ${at} de ${PASS_MAX}"><i style="width:${(at / PASS_MAX) * 100}%"></i></span>
        <p>Subes un nivel con cada partida, ganes o pierdas.${locker.pass ? '' : ' Con el pase recoges también la fila de abajo, con mundos, muñecos y mascotas.'}</p>
        ${dollOwned(locker, 'robot') ? '' : `<p class="sh-goal">${dollSvg('robot')}<span><b>Premio final: el Robot</b>Llega al nivel ${PASS_MAX} con el pase y póntelo en el perfil.</span></p>`}
        ${cta}
      </article>
      <section class="sh-shelf"><h2>Premios</h2>
        <div class="sh-road"><div class="sh-side" aria-hidden="true"><span>Gratis</span><span>Pase</span></div><ol>${levels}</ol></div>
      </section>
      ${shelf('Mundos del pase', 'boards', PASS_WORLDS.map(boardCard), 'Tableros que solo salen aquí. Toca uno para verlo.')}
      ${shelf('Vienen al comprarlo', 'boards gift', [...PASS_BOARDS.filter((item) => !item.level).map(boardCard), ...PASS_DICE.map(dieCard)])}`;
}

function renderShop(): string {
  const tabs = [
    { tab: 'coins' as const, title: 'Monedas', icon: coinMark() },
    { tab: 'premium' as const, title: 'Premium', icon: gemMark() },
    { tab: 'pass' as const, title: 'Pase', icon: homeIcon('star') },
  ].map((item) => `<button type="button" class="${shopTab === item.tab ? 'on' : ''}" data-act="shop-tab" data-tab="${item.tab}" aria-pressed="${shopTab === item.tab}">${item.icon}${item.title}${item.tab === 'pass' && passReady(locker) ? '<i class="sh-dot" role="img" aria-label="Hay premios por recoger"></i>' : ''}</button>`).join('');
  const body = shopTab === 'coins'
    ? `${shelf('Tableros', 'boards', BOARDS.map(boardCard))}
      ${shelf('Dados', 'dice', DICE.map(dieCard))}
      ${shelf('Emojis', 'emos', shopEmotes('coins').map((emote) => emoteCard(emote.id)), 'Para picar al rival en la partida.')}
      ${shelf('Tableros de antes', 'boards', kept('board', 'coins').map(boardCard))}
      ${shelf('Dados de antes', 'dice', kept('die', 'coins').map(dieCard))}`
    : shopTab === 'premium'
      ? `<section class="sh-shelf"><h2>Consigue gemas</h2><div class="sh-offers">${gemOffer(1, 'Cambia tus monedas')}${gemOffer(3, 'Para un dado de gala')}</div></section>
      ${shelf('Tableros de gala', 'boards', PREMIUM_BOARDS.map(boardCard))}
      ${shelf('Dados de gala', 'dice', PREMIUM_DICE.map(dieCard))}
      ${shelf('Emojis en 3D', 'emos', shopEmotes('gems').filter((emote) => isDieShow(emote.flight)).map((emote) => emoteCard(emote.id)), 'Dados con cara que ruedan por la mesa.')}
      ${shelf('Tableros de antes', 'boards', kept('board', 'gems').map(boardCard))}
      ${shelf('Dados de antes', 'dice', kept('die', 'gems').map(dieCard))}`
      : passBody();
  return `
    <section class="lobby pg sh ${shopTab}">
      <h1 class="pg-title">Tienda</h1>
      <div class="sh-stage">
        ${shopSvg(shopTab)}
        <p class="sh-purse"><span>${coinMark()}${locker.coins}<b class="hm-sr"> monedas</b></span><span>${gemMark()}${locker.gems}<b class="hm-sr"> gemas</b></span></p>
      </div>
      <nav class="sh-tabs" aria-label="Puestos de la tienda">${tabs}</nav>
      ${body}
      ${note ? `<p class="sh-toast" role="status">${escapeHtml(note)}</p>` : ''}
    </section>
  `;
}

function dollPick(id: string, name: string, owned: boolean, level = 0): string {
  const on = id === player.avatar;
  if (!owned) {
    return `<button type="button" class="doll-pick locked" disabled>
      ${dollSvg(id)}
      <span>${escapeHtml(name)}</span>
      <small>Nv. ${level}</small>
    </button>`;
  }
  return `<button type="button" class="doll-pick${on ? ' on' : ''}" data-act="avatar" data-id="${id}" aria-pressed="${on ? 'true' : 'false'}">
      ${dollSvg(id)}
      <span>${escapeHtml(name)}</span>
    </button>`;
}

function pencilHtml(): string {
  return `<span class="edit-pen" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="#1a120e" d="M3 17.2V21h3.8L20.1 7.7l-3.8-3.8L3 17.2zm15.8-9.3 1.1-1.1a1.2 1.2 0 0 0 0-1.7l-2-2a1.2 1.2 0 0 0-1.7 0l-1.1 1.1 3.7 3.7z"/></svg></span>`;
}

function renderFigures(): string {
  const dolls = STARTER_DOLLS.map((doll) => dollPick(doll.id, doll.name, true)).join('');
  const earned = PASS_DOLLS.map((doll) => dollPick(doll.id, doll.name, dollOwned(locker, doll.id), doll.level)).join('');
  const pets = STARTER_PETS.map((pet) => dollPick(pet.id, pet.name, true)).join('');
  const earnedPets = PASS_PETS.map((pet) => dollPick(pet.id, pet.name, dollOwned(locker, pet.id), pet.level)).join('');
  return `
    <section class="lobby pg">
      <h1 class="pg-title"><button type="button" class="pg-back" data-act="profile" aria-label="Volver a Perfil">←</button>Muñecos</h1>
      <p class="tip pg-news" role="status">${escapeHtml(note)}</p>
      <h2>De serie</h2>
      <div class="doll-grid">${dolls}</div>
      <h2>Del pase</h2>
      <div class="doll-grid">${earned}</div>
      <h2>Mascotas</h2>
      <div class="doll-grid">${pets}</div>
      <h2>Mascotas del pase</h2>
      <div class="doll-grid">${earnedPets}</div>
      <p class="tip">Los del pase salen al subir de nivel.</p>
    </section>
  `;
}

const skins = (kind: 'board' | 'die'): ShopItem[] => (kind === 'board' ? ALL_BOARDS : ALL_DICE);
const skinName = (kind: 'board' | 'die', id: string): string => skins(kind).find((item) => item.id === id)?.name ?? '';

/** Solo lo que ya es tuyo: un toque y queda puesto. */
function gearShelf(kind: 'board' | 'die', title: string): string {
  const mine = skins(kind).filter((item) => itemState(kind, item.id).owned);
  const cards = mine.map((item) => {
    const { worn } = itemState(kind, item.id);
    const art = kind === 'board' ? matHtml(item.id, locker.die) : `<span class="sh-spot" aria-hidden="true">${dieHtml(5, '', 0, item.id)}</span>`;
    return `<button type="button" class="sh-card k-${kind}${worn ? ' on' : ''}" data-act="wear" data-kind="${kind}" data-id="${item.id}" aria-pressed="${worn}">
      ${art}<strong>${item.name}</strong><span class="sh-tag ${worn ? 'worn' : 'mine'}">${worn ? 'Puesto' : 'Poner'}</span>
    </button>`;
  });
  return `<section class="sh-shelf"><h2>${title} <small>Tienes ${mine.length}</small></h2><div class="sh-row ${kind === 'board' ? 'boards' : 'dice'}">${cards.join('')}</div></section>`;
}

function renderGear(): string {
  return `
    <section class="lobby pg gear">
      <h1 class="pg-title"><button type="button" class="pg-back" data-act="profile" aria-label="Volver a Perfil">←</button>Tu mesa</h1>
      <div class="gr-stage">
        ${matHtml(locker.board, locker.die)}
        <p role="status"><small>Tablero</small><strong>${skinName('board', locker.board)}</strong><small>Dado</small><strong>${skinName('die', locker.die)}</strong></p>
      </div>
      ${gearShelf('board', 'Tableros')}
      ${gearShelf('die', 'Dados')}
      <button type="button" class="pg-gold" data-act="shop">Conseguir más en la tienda</button>
    </section>
  `;
}

function renderProfile(): string {
  const mine = dollById(player.avatar);
  const title = (id: string, label: string) => `<button type="button" class="${player.title === id ? 'on' : ''}" data-act="title" data-id="${id}" aria-pressed="${player.title === id}">${escapeHtml(label)}</button>`;
  return `
    <section class="lobby pg">
      <h1 class="pg-title">Perfil</h1>
      <button type="button" class="pg-stage" data-act="figures" aria-label="Cambiar muñeco o mascota">
        ${profileSvg(mine.id, crestSvg(rankFor(player.trophies).id))}
        <span class="pg-change">${pencilHtml()}Cambiar</span>
      </button>
      <header class="pg-name">
        <h2>${escapeHtml(player.name.trim() || 'Jugador')}</h2>
        <p>${player.title ? escapeHtml(titleName(player.title)) : 'Sin título'}</p>
      </header>
      <p class="tip pg-news" role="status">${escapeHtml(note)}</p>
      ${rankStrip(player.trophies, player.name || 'Tú')}
      ${recordHtml(player)}
      <button type="button" class="pg-card pg-pokes pg-gear" data-act="gear">
        <span><strong>Tu mesa</strong><small>${skinName('board', locker.board)} con dados ${skinName('die', locker.die)}</small><span class="pg-swap">${pencilHtml()}Cambiar</span></span>
        ${matHtml(locker.board, locker.die)}
      </button>
      ${codeHtml()}
      <div class="pg-card pg-form">
        <label for="profile-name">Tu nombre</label>
        <input id="profile-name" maxlength="24" value="${escapeAttr(player.name)}" autocomplete="nickname" />
        <button type="button" class="pg-gold" data-act="profile-save">Guardar</button>
      </div>
      <button type="button" class="pg-card pg-pokes" data-act="emotes">
        <span><strong>Para picar</strong><small>Tus 4 emojis en la partida</small></span>
        <span class="poke-faces" aria-hidden="true">${chosenPokes().map((id) => emoteById(id).svg).join('')}</span>
      </button>
      <div class="pg-card pg-titles">
        <span class="pg-row"><strong>Títulos</strong><small>Torneos ganados: ${player.cups}</small></span>
        ${player.titles.length
          ? `<div class="pg-chips">${player.titles.map((id) => title(id, titleName(id))).join('')}${title('', 'Sin título')}</div>`
          : '<small>Se ganan en el torneo y en el podio del mes.</small>'}
      </div>
    </section>
  `;
}

function renderEmotes(): string {
  const chosen = chosenPokes();
  const cell = (id: string): string => {
    const emote = emoteById(id);
    const owned = emoteOwned(id, locker.ownedEmotes);
    const mark = chosen.includes(id) ? ' used' : '';
    const lock = owned ? '' : ' locked';
    const tag = owned ? emote.name : 'Tienda';
    return `<button type="button" class="${mark}${lock}" style="${tintOf(emote.id)}" data-act="emote-pick" data-id="${emote.id}" aria-label="${escapeAttr(owned ? emote.name : `${emote.name}, en la tienda`)}">${emote.svg}<small>${escapeHtml(tag)}</small></button>`;
  };
  const free = EMOTES.filter((emote) => !emote.shop).map((emote) => cell(emote.id)).join('');
  const bought = EMOTES.filter((emote) => emote.shop).map((emote) => cell(emote.id)).join('');
  return `
    <section class="lobby pg">
      <h1 class="pg-title"><button type="button" class="pg-back" data-act="profile" aria-label="Volver a Perfil">←</button>Para picar</h1>
      <p class="tip">Elige los 4. Al pulsar uno sale en grande y tu rival lo ve al momento.</p>
      <div class="poke-slots stand">
        ${chosen.map((id, index) => `<button type="button" class="${index === emoteSlot ? 'on' : ''}" style="${tintOf(id)}" data-act="emote-slot" data-slot="${index}" aria-label="Hueco ${index + 1}, ${emoteById(id).name}">${emoteById(id).svg}</button>`).join('')}
      </div>
      <h2>De serie</h2>
      <div class="poke-grid">${free}</div>
      <h2>De la tienda</h2>
      <div class="poke-grid">${bought}</div>
      <p class="tip">${escapeHtml(note)}</p>
    </section>
  `;
}

function renderBuddies(): string {
  const open = player.friends.find((card) => card.code === friendOpen);
  const sheet = open
    ? `<div class="teach" data-act="friend-close">
        <div class="teach-card friend-sheet" data-act="friend-card" role="dialog" aria-modal="true" aria-label="${escapeAttr(open.name)}">
          <span class="pg-doll big">${dollSvg(open.avatar)}</span>
          <h2>${escapeHtml(open.name)}</h2>
          <p>${open.title ? `${escapeHtml(titleName(open.title))} · ` : ''}${escapeHtml(open.code)}</p>
          ${rankStrip(open.trophies, open.name)}
          ${recordHtml(open)}
          <button type="button" class="pg-gold" data-act="invite" data-code="${escapeAttr(open.code)}">Invitar a jugar</button>
          <div class="pg-pair">
            <button type="button" class="pg-plain danger" data-act="friend-remove" data-code="${escapeAttr(open.code)}">Quitar amigo</button>
            <button type="button" class="pg-plain" data-act="friend-close">Cerrar</button>
          </div>
        </div>
      </div>`
    : '';
  const friends = player.friends.length
    ? `<ul class="pg-friends">${player.friends.map((card) => `
        <li class="pg-card">
          <button type="button" class="pg-friend" data-act="friend-open" data-code="${escapeAttr(card.code)}">
            <span class="pg-doll">${dollSvg(card.avatar)}</span>
            <span class="pg-friend-copy">
              <strong>${escapeHtml(card.name)}</strong>
              ${card.title ? `<em>${escapeHtml(titleName(card.title))}</em>` : ''}
              <small>${crestSvg(rankFor(card.trophies).id)}${escapeHtml(rankFor(card.trophies).name)} ${cupsHtml(card.trophies, false)}</small>
            </span>
          </button>
          <button type="button" class="pg-gold" data-act="invite" data-code="${escapeAttr(card.code)}" aria-label="Invitar a ${escapeAttr(card.name)}">Invitar</button>
        </li>`).join('')}</ul>`
    : `<p class="pg-empty"><strong>Tu mesa tiene sitio libre</strong>Pasa tu código a un amigo o escribe el suyo aquí arriba.</p>`;
  return `
    <section class="lobby pg">
      <h1 class="pg-title">Amigos</h1>
      <div class="pg-stage">${friendsSvg(player.avatar, player.friends.map((card) => card.avatar))}</div>
      ${codeHtml()}
      <div class="pg-card pg-form">
        <label for="friend-code">Código de tu amigo</label>
        <input id="friend-code" class="code-in" maxlength="6" placeholder="ABC123" value="${escapeAttr(friendDraft)}" autocomplete="off" />
        <button type="button" class="pg-gold" data-act="friend-add">Agregar</button>
      </div>
      <p class="tip pg-news" role="status">${escapeHtml(note)}</p>
      ${friends}
    </section>
    ${sheet}
  `;
}

function renderPick(): string {
  const who = player.name.trim() || 'Jugador';
  const news = note && note !== HOME_NOTE ? `<p class="tip hm-news" role="status">${escapeHtml(note)}</p>` : '';
  return `
    <section class="lobby home">
      <div class="hm-top">
        <button type="button" class="hm-me" data-act="profile" aria-label="Tu ficha, ${escapeAttr(who)}">
          <span class="hm-face">${dollSvg(player.avatar)}</span>
          <span class="hm-who"><strong>${escapeHtml(who)}</strong>${cupsHtml(player.trophies, false)}</span>
        </button>
        ${crestButton(player.trophies, player.name || 'Tú')}
      </div>
      <header class="hm-hero${homeSeen ? '' : ' enter'}">
        <h1 class="hm-sr">Nuck</h1>
        ${sceneSvg(player.avatar)}
        <p class="hm-line">Multiplica tus dados. <b>Rompe los del rival.</b></p>
      </header>
      <div class="hm-play">
        <button type="button" class="hm-go solo" data-act="local">
          <span><strong>Partida local</strong><small>Juega ya contra la IA</small></span>
          <span class="hm-cast" aria-hidden="true">${robotSvg(player.avatar)}</span>
        </button>
        <button type="button" class="hm-go net" data-act="online">
          <span><strong>Online</strong><small>Con un amigo o un rival</small></span>
          <span class="hm-cast" aria-hidden="true">${dollSvg('lula')}${dollSvg('menta')}</span>
        </button>
        <button type="button" class="hm-learn${offerTutorial ? ' new' : ''}" data-act="tutorial">${offerTutorial ? '¿Primera vez? ' : ''}<b>Cómo se juega</b></button>
        ${news}
      </div>
      <div class="hm-more">
        <button type="button" class="hm-tile cup" data-act="tournament">${homeIcon('cup')}<strong>Torneo</strong><small>Gana la final</small></button>
        <button type="button" class="hm-tile fx" data-act="modes">${homeIcon('star')}<strong>Modos</strong><small>Dados especiales</small></button>
        <button type="button" class="hm-tile event" data-act="events">${homeIcon('coins')}<strong>Eventos</strong><small>Apuesta monedas</small></button>
      </div>
    </section>
  `;
}

function cupsHtml(trophies: number, word = true): string {
  const label = trophies === 1 ? 'trofeo' : 'trofeos';
  return `<span class="cups">${trophySvg()}<b>${trophies}</b>${word ? ` ${label}` : ''}</span>`;
}

function crestButton(trophies: number, who: string): string {
  const band = rankFor(trophies);
  return `<button type="button" class="crest-hit" data-act="rank-map" data-cups="${trophies}" data-who="${escapeAttr(who)}" aria-label="Mapa de rangos, ${escapeAttr(band.name)}">${crestSvg(band.id)}</button>`;
}

/** Tu rango y cuánto falta para el siguiente. Al tocarlo se abre el mapa. */
function rankStrip(trophies: number, who: string): string {
  const band = rankFor(trophies);
  const next = nextRank(trophies);
  const share = next ? Math.round(((trophies - band.min) / (next.min - band.min)) * 100) : 100;
  const gap = next ? `Faltan ${next.min - trophies} para ${next.name}` : 'Rango máximo';
  return `<button type="button" class="pg-card pg-rank" data-act="rank-map" data-cups="${trophies}" data-who="${escapeAttr(who)}">
      ${crestSvg(band.id)}
      <span class="pg-rank-copy">
        <span class="pg-rank-top"><strong>${escapeHtml(band.name)}</strong>${cupsHtml(trophies, false)}</span>
        <span class="pg-meter" aria-hidden="true"><i style="width:${share}%"></i></span>
        <small>${escapeHtml(gap)}</small>
      </span>
      ${next ? `<span class="pg-next">${crestSvg(next.id)}</span>` : ''}
    </button>`;
}

function recordHtml(card: { played: number; won: number; lost: number; draws: number }): string {
  const share = card.played ? Math.round((card.won / card.played) * 100) : 0;
  return `<div class="pg-card pg-record">
      <ul>
        <li><strong>${card.played}</strong><span>Partidas</span></li>
        <li class="won"><strong>${card.won}</strong><span>Ganadas</span></li>
        <li class="lost"><strong>${card.lost}</strong><span>Derrotas</span></li>
        <li><strong>${card.draws}</strong><span>Empates</span></li>
      </ul>
      ${card.played ? `<span class="pg-meter win" aria-hidden="true"><i style="width:${share}%"></i></span><small>${share} % de victorias</small>` : ''}
    </div>`;
}

function codeHtml(): string {
  return `<div class="pg-card pg-code">
      <span><small>Tu código de amigo</small><strong>${escapeHtml(player.code)}</strong></span>
      <button type="button" class="pg-gold" data-act="copy-player">Copiar</button>
    </div>`;
}

function rankMapHtml(): string {
  if (!rankMap) return '';
  const cups = rankMap.cups;
  const band = rankFor(cups);
  const next = nextRank(cups);
  const mine = rankMap.who === (player.name || 'Tú') || rankMap.who === 'Tú';
  const hereWord = mine ? 'Estás aquí' : 'Está aquí';
  const span = next ? Math.max(1, next.min - band.min) : 1;
  const filled = next ? Math.min(1, Math.max(0, (cups - band.min) / span)) : 1;
  const stops = RANKS.map((item, index) => {
    const state = item.min < band.min ? 'done' : item.id === band.id ? 'here' : 'soon';
    const detail = state === 'here' && next
      ? `<span class="road-meter" aria-hidden="true"><i style="width:${Math.round(filled * 100)}%"></i></span><small>${cupsHtml(cups, false)} · faltan ${next.min - cups} para ${escapeHtml(next.name)}</small>`
      : `<small>${cupsHtml(item.min, false)}${index === RANKS.length - 1 ? ' y más' : ''}</small>`;
    return `<li class="road-stop ${state}">
      <span class="rail"><i></i></span>
      ${crestSvg(item.id)}
      <span class="road-copy">
        <strong>${escapeHtml(item.name)}</strong>
        ${state === 'here' ? `<em>${hereWord}</em>` : ''}
        ${detail}
      </span>
    </li>`;
  }).join('');
  return `<div class="teach rank-map" data-act="rank-map-close">
    <div class="teach-card friend-sheet road-card" data-act="rank-map-card" role="dialog" aria-label="Mapa de rangos">
      <div class="road-hero">
        ${crestSvg(band.id)}
        <div>
          <p class="road-kicker">${mine ? 'Tu camino' : escapeHtml(rankMap.who)}</p>
          <h2>${escapeHtml(band.name)}</h2>
          <p>${cupsHtml(cups)}</p>
        </div>
      </div>
      <div class="road-scroll">
        <ol class="road">${stops}</ol>
      </div>
      <button type="button" class="pg-gold" data-act="rank-map-close">Cerrar</button>
    </div>
  </div>`;
}


function coinMark(): string {
  return '<i class="coin-ico" aria-hidden="true"></i>';
}

function renderEvents(): string {
  const fee = (text: string, amount: string, gain = false): string => `<em class="ev-fee${gain ? ' gain' : ''}">${text}${coinMark()}<b>${amount}</b></em>`;
  const short = locker.coins < CLASSIC_ENTRY;
  const ad = playCard('watch-ad', `amber${short ? ' main' : ''}`, 'tv', 'Ver anuncio', short ? 'No te llega para entrar. Míralo y cobras' : 'Míralo entero y cobras', '', fee('Ganas', String(AD_COINS), true));
  return `
    <section class="lobby pg pl ev">
      ${backTitle('back', 'Volver a Inicio', 'Eventos')}
      <div class="sh-stage">
        ${betSvg()}
        <p class="sh-purse"><span>${coinMark()}${locker.coins}<b class="hm-sr"> monedas en tu bolsa</b></span></p>
      </div>
      ${newsHtml()}
      ${short ? ad : ''}
      ${playCard('event-play', 'main crimson', 'pot', 'Tradicional', 'Reglas clásicas. Quien gana se lleva el bote', ' data-kind="classic"', fee('Entrada', String(CLASSIC_ENTRY)))}
      ${playCard('event-play', 'main violet', 'gift', 'Aleatorio', 'Un dado elige las reglas. Ganas el bote y un premio', ' data-kind="random"', fee('Entrada', String(RANDOM_ENTRY)))}
      ${short ? '' : ad}
      <ul class="pg-card ev-rules">
        <li><b>La mesa iguala</b> tu entrada y juega en difícil.</li>
        <li><b>5 segundos</b> para colocar. Si se pasan, se coloca un 1.</li>
        <li><b>Subir</b> añade ${RAISE} monedas y la mesa iguala, hasta 100.</li>
      </ul>
    </section>
  `;
}

/** Botón de un modo, con su dibujo. */
function playCard(act: string, look: string, art: Parameters<typeof modeArt>[0], title: string, line: string, attrs = '', extra = ''): string {
  return `<button type="button" class="pl-card ${look}" data-act="${act}"${attrs}>${modeArt(art)}<span><strong>${title}</strong><small>${line}</small>${extra}</span></button>`;
}

/** Clasificatorio: tu rango, lo que falta para el siguiente y lo que te juegas. */
function rankedCard(act: string): string {
  const band = rankFor(player.trophies);
  const next = nextRank(player.trophies);
  const share = next ? Math.round(((player.trophies - band.min) / (next.min - band.min)) * 100) : 100;
  return `<button type="button" class="pg-card pg-rank pl-rank" data-act="${act}">
      ${crestSvg(band.id)}
      <span class="pg-rank-copy">
        <span class="pg-rank-top"><strong>Clasificatorio</strong>${cupsHtml(player.trophies, false)}</span>
        <span class="pg-meter" aria-hidden="true"><i style="width:${share}%"></i></span>
        <small>${escapeHtml(band.name)}. Ganas 3 trofeos o pierdes 1.</small>
      </span>
    </button>`;
}

const newsHtml = (): string => `<p class="tip pg-news" role="status">${escapeHtml(note)}</p>`;

const backTitle = (act: string, label: string, title: string): string => `<h1 class="pg-title"><button type="button" class="pg-back" data-act="${act}" aria-label="${label}">←</button>${title}</h1>`;

function renderLocal(): string {
  const band = rankFor(player.trophies);
  return `
    <section class="lobby pg pl">
      ${backTitle('back', 'Volver a Inicio', 'Local')}
      <div class="pg-stage">${localSvg(player.avatar)}</div>
      ${newsHtml()}
      ${playCard('npc-classic', 'main blue', 'classic', 'Clásica', 'Dados del 1 al 6 contra la máquina')}
      <div class="pl-pair">
        ${playCard('npc-fx', 'green', 'fx', 'Con efectos', 'Salen estrellas y calaveras')}
        ${playCard('npc-random', 'violet', 'wild', 'Aleatoria', 'Un dado elige las reglas')}
      </div>
      ${rankedCard('npc-rank')}
      <p class="pl-foot">En ${escapeHtml(band.name)} la máquina juega en ${escapeHtml(band.blurb.toLowerCase())}${band.clock ? ' y tienes 10 segundos para colocar' : ' y colocas sin límite de tiempo'}.</p>
    </section>
  `;
}

function renderOnline(): string {
  const friend = playCard('friend', intent === 'classic' ? 'pink' : 'main pink', 'pals', 'Con un amigo', 'Le pasas un código');
  const seek = playCard('queue', 'main blue', 'seek', 'Buscar rival', intent === 'duo' ? 'Otra pareja al azar' : 'Alguien al azar, partida clásica');
  return `
    <section class="lobby pg pl">
      ${backTitle('back', 'Volver a Inicio', 'Online')}
      <div class="pg-stage">${onlineSvg(player.avatar)}</div>
      ${newsHtml()}
      ${seek}
      ${intent === 'classic' ? `<div class="pl-pair">${friend}${playCard('queue-wild', 'violet', 'wild', 'Aleatoria', 'Un dado elige las reglas')}</div>${rankedCard('queue-rank')}` : friend}
    </section>
  `;
}

function ladderHtml(at = player.cupRound): string {
  const spot = Math.min(at, CUP_ROUNDS.length);
  const dots = CUP_ROUNDS.map((_, index) => `<i class="${index < spot ? 'done' : index === spot ? 'on' : ''}"></i>`).join('');
  return `<p class="cu-hud"><b>${spot < CUP_ROUNDS.length ? CUP_ROUNDS[spot]!.name : '¡Campeón!'}</b><span aria-hidden="true">${dots}</span></p>`;
}

const pillHtml = (pill: MatchView['pills'][number]): string => `<span class="pill ${pill.tone}">${pill.name ? `${pill.tone === 'you' || pill.tone === 'out' ? dollSvg(player.avatar) : dollSvg(namedDoll(pill.name))}<b>${escapeHtml(pill.name)}</b>` : ''}</span>`;

function bracketColumn(matches: MatchView[]): string {
  return `<div class="bracket-col">${matches.map((match) => `
    <div class="bracket-match${match.live ? ' live' : ''}"><div class="bracket-pair">${match.pills.map(pillHtml).join('')}</div></div>`).join('')}</div>`;
}

/** Cada rival del cuadro lleva su muñeco, nunca el tuyo. */
function namedDoll(name: string): string {
  const sum = [...name].reduce((total, char) => total * 31 + char.charCodeAt(0), 7) >>> 0;
  const cast = DOLLS.filter((doll) => doll.id !== player.avatar);
  return cast[sum % cast.length]!.id;
}

function renderBracket(): string {
  const card = ensureBracket(player.cups);
  const view = viewBracket(card, player.name, player.cupRound);
  const act = view.action === 'play' ? 'bracket-play' : 'bracket-reset';
  const out = card.fell !== null;
  const duel = view.champ
    ? `<div class="cu-champ">${cupMark()}<span class="pg-doll big">${dollSvg(player.avatar)}</span><strong>¡Campeón!</strong></div>`
    : `<div class="pl-vs cu-duel${out ? ' lost' : ''}">
        <div class="pl-seat"><span class="pg-doll big">${dollSvg(player.avatar)}</span><strong>${escapeHtml(player.name || 'Tú')}</strong><small>${out ? 'Eliminado' : 'Tú'}</small></div>
        <i aria-hidden="true">VS</i>
        <div class="pl-seat"><span class="pg-doll big">${dollSvg(namedDoll(view.rival))}</span><strong>${escapeHtml(view.rival)}</strong><small>${out ? 'Pasa de ronda' : view.roundName}</small></div>
      </div>`;
  return `
    <section class="lobby pg pl bracket-screen">
      ${backTitle('bracket-back', 'Volver a Torneo', 'Cuadro')}
      ${duel}
      ${cupNote ? `<p class="tip pg-news" role="status">${escapeHtml(cupNote)}</p>` : ''}
      <button type="button" class="pg-gold pl-start" data-act="${act}">${escapeHtml(view.actionLabel)}</button>
      <p class="pl-foot">${escapeHtml(view.line)}</p>
      <div class="bracket-scroll" tabindex="0" role="group" aria-label="Cuadro del torneo, 16 jugadores">
        <div class="bracket">
          <div class="bracket-heads" aria-hidden="true">${['Octavos', 'Cuartos', 'Semis', 'Final', 'Semis', 'Cuartos', 'Octavos'].map((name) => `<span${name === 'Final' ? ' class="mid"' : ''}>${name}</span>`).join('')}</div>
          <div class="bracket-tree">
            <div class="bracket-half">${view.left.map(bracketColumn).join('')}</div>
            <div class="bracket-final">${cupMark()}${view.final.pills.map(pillHtml).join('')}</div>
            <div class="bracket-half mirror">${view.right.map(bracketColumn).join('')}</div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderTournament(): string {
  const at = Math.min(player.cupRound, CUP_ROUNDS.length - 1);
  const round = CUP_ROUNDS[at]!;
  return `
    <section class="lobby pg pl cu">
      ${backTitle('back', 'Volver a Inicio', 'Torneo')}
      <div class="pg-stage">${cupSvg(player.avatar, at, CUP_ROUNDS)}</div>
      <ol class="hm-sr" aria-label="Rondas y monedas que dan">${CUP_ROUNDS.map((item, index) => `<li>${item.name}, ${item.prize} monedas${index < at ? ', superada' : index === at ? ', estás aquí' : ''}</li>`).join('')}</ol>
      ${newsHtml()}
      ${playCard('cup-local', 'main orange', 'tree', at === CUP_ROUNDS.length - 1 ? 'Jugar la final' : at ? `Seguir en ${round.name}` : 'Jugar el cuadro', 'Contra la máquina, ronda a ronda')}
      ${playCard('cup-online', 'main blue', 'net', 'Online', 'Con un amigo o contra alguien al azar')}
      <div class="pg-card cu-prize">
        ${cupMark()}
        <span><strong>Premio al campeón</strong><small><i>${coinMark()}80</i><i>${gemMark()}2</i> y el título Campeón</small></span>
        <span class="cu-won"><b>${player.cups}</b><small>${player.cups === 1 ? 'ganado' : 'ganados'}</small></span>
      </div>
      <p class="pl-foot">En cada partida un dado elige las reglas. Si ganas, subes un escalón; si empatas, se repite.</p>
    </section>
  `;
}

function friendBoard(): RankRow[] {
  const rows: RankRow[] = [
    { code: player.code, name: player.name || 'Tú', avatar: player.avatar, title: player.title, wins: player.won, trophies: player.trophies },
    ...player.friends.map((card) => ({
      code: card.code,
      name: card.name,
      avatar: card.avatar,
      title: card.title || '',
      wins: card.won,
      trophies: card.trophies,
    })),
  ];
  rows.sort((a, b) => b.trophies - a.trophies || b.wins - a.wins || a.name.localeCompare(b.name, 'es'));
  return rows;
}

function withMe(rows: RankRow[], wins: number): RankRow[] {
  if (wins <= 0 || rows.some((row) => row.code === player.code)) return rows;
  const next = [...rows, { code: player.code, name: player.name || 'Tú', avatar: player.avatar, title: player.title, wins, trophies: player.trophies }];
  next.sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name, 'es'));
  return next.slice(0, 40);
}

function withMeTrophies(rows: RankRow[]): RankRow[] {
  const mine: RankRow = { code: player.code, name: player.name || 'Tú', avatar: player.avatar, title: player.title, wins: player.won, trophies: player.trophies };
  const next = rows.some((row) => row.code === player.code)
    ? rows.map((row) => row.code === player.code ? { ...row, trophies: player.trophies, wins: player.won, name: mine.name, avatar: mine.avatar } : row)
    : [...rows, mine];
  next.sort((a, b) => b.trophies - a.trophies || b.wins - a.wins || a.name.localeCompare(b.name, 'es'));
  return next.slice(0, 40);
}

const RANK_TABS = [
  { id: 'trophies', name: 'Trofeos', line: 'Los que más trofeos tienen.' },
  { id: 'friends', name: 'Amigos', line: 'Tú y tus amigos, por trofeos.' },
  { id: 'life', name: 'General', line: 'Más victorias desde el principio.' },
  { id: 'month', name: 'Mes', line: 'Más victorias este mes.' },
] as const;

/** Lo que cobra cada puesto a fin de mes. La misma tabla está en netlify/lib/players.mjs (PRIZES). */
const MONTH_PRIZES = [[80, 2], [60, 2], [45, 2], [30, 1], [20, 1]] as const;

const winsText = (wins: number): string => `${wins} ${wins === 1 ? 'victoria' : 'victorias'}`;

/** Tu puesto y lo que te falta para adelantar al de delante. */
function myRankCard(rows: RankRow[], cups: boolean, wins: number): string {
  const band = rankFor(player.trophies);
  const next = nextRank(player.trophies);
  const at = rows.findIndex((row) => row.code === player.code);
  const score = (row: RankRow): number => (cups ? row.trophies : row.wins);
  const mine = cups ? player.trophies : wins;
  const gap = at > 0 ? score(rows[at - 1]!) - mine : 0;
  const unit = (count: number): string => (cups ? `${count} ${count === 1 ? 'trofeo' : 'trofeos'}` : winsText(count));
  const chase = at < 0
    ? wins || cups ? 'Todavía no entras en los 40 primeros.' : 'Gana una partida y entras en la lista.'
    : at === 0 ? rows.length > 1 ? 'Vas en cabeza.' : 'Aún no hay rivales en la lista.'
      : gap > 0 ? `A ${unit(gap)} de ${escapeHtml(rows[at - 1]!.name)}.` : `Empate con ${escapeHtml(rows[at - 1]!.name)}.`;
  const share = next ? Math.round(((player.trophies - band.min) / (next.min - band.min)) * 100) : 100;
  return `<button type="button" class="pg-card rk-me" data-act="rank-map" data-cups="${player.trophies}" data-who="${escapeAttr(player.name || 'Tú')}">
      <b class="rk-spot"><small>Tu puesto</small>${at < 0 ? '–' : at + 1}</b>
      <span class="rk-info">
        <strong>${cups ? cupsHtml(player.trophies) : winsText(wins)}</strong>
        <small>${chase}</small>
        ${cups ? `<span class="pg-meter" aria-hidden="true"><i style="width:${share}%"></i></span><small>${escapeHtml(band.name)}${next ? `. ${next.min - player.trophies} para ${escapeHtml(next.name)}` : ', el rango más alto'}</small>` : ''}
      </span>
      ${crestSvg(band.id)}
    </button>`;
}

function renderRanks(): string {
  const monthWins = player.month === monthKey() ? player.monthWins : 0;
  const cups = rankTab === 'trophies' || rankTab === 'friends';
  const rows = rankTab === 'friends'
    ? friendBoard()
    : rankTab === 'life'
      ? withMe(rankLife, player.won)
      : rankTab === 'trophies'
        ? withMeTrophies(rankTrophies)
        : withMe(rankMonth, monthWins);
  const score = (row: RankRow): string => (cups ? cupsHtml(row.trophies, false) : `<span class="rk-wins">${winsText(row.wins)}</span>`);
  const name = (row: RankRow): string => `<strong>${escapeHtml(row.name)}</strong>`;
  const honour = (row: RankRow): string => (row.title ? `<em>${escapeHtml(titleName(row.title))}</em>` : '');
  const mine = (row: RankRow): string => (row.code === player.code ? 'me' : '');
  const top = [0, 1, 2].map((index) => {
    const row = rows[index];
    return row
      ? `<li class="${mine(row)}">${name(row)}${score(row)}${cups ? crestButton(row.trophies, row.name) : ''}${honour(row)}</li>`
      : '<li class="empty"><strong>Libre</strong></li>';
  }).join('');
  const rest = rows.slice(3).map((row, index) => `<li class="${mine(row)}">
      <b>${index + 4}</b>
      <span class="rk-doll">${dollSvg(row.avatar || 'pipo')}</span>
      <span class="rk-who">${name(row)}${honour(row)}</span>
      ${score(row)}
      ${cups ? crestButton(row.trophies, row.name) : ''}
    </li>`).join('');
  return `
    <section class="lobby pg pl rk">
      <h1 class="pg-title">Ranking</h1>
      <nav class="sh-tabs rk-tabs" aria-label="Clasificaciones">${RANK_TABS.map((tab) => `<button type="button" class="${rankTab === tab.id ? 'on' : ''}" data-act="rank-tab" data-tab="${tab.id}" aria-pressed="${rankTab === tab.id}">${tab.name}</button>`).join('')}</nav>
      <section class="rk-podium" aria-label="${RANK_TABS.find((tab) => tab.id === rankTab)!.line}">
        ${podiumSvg([0, 1, 2].map((index) => rows[index] && (rows[index]!.avatar || 'pipo')))}
        <ol class="rk-top">${top}</ol>
      </section>
      ${newsHtml()}
      ${myRankCard(rows, cups, rankTab === 'month' ? monthWins : player.won)}
      ${rest ? `<ol class="rk-list" start="4">${rest}</ol>` : ''}
      ${rankTab === 'friends' && !player.friends.length ? '<button type="button" class="pg-gold" data-act="buddies">Añadir amigos</button>' : ''}
      ${rankTab === 'month' ? `<section class="pg-card rk-prizes"><strong>Premios del mes</strong><small>Para los 5 primeros, con el título Del podio.</small><ol>${MONTH_PRIZES.map(([coins, gems], index) => `<li><b>${index + 1}</b><span>${coinMark()}${coins}</span><span>${gemMark()}${gems}</span></li>`).join('')}</ol></section>` : ''}
      <p class="pl-foot">${RANK_TABS.find((tab) => tab.id === rankTab)!.line}${cups ? ' Toca un escudo para ver los rangos.' : ''}</p>
    </section>
  `;
}

async function refreshRanks(): Promise<void> {
  try {
    player = greet(await helloPlayer(player));
    const boards = await loadRanks(player);
    rankLife = boards.life;
    rankMonth = boards.month;
    rankTrophies = boards.trophies;
    if (note.startsWith('La clasificación')) note = '';
  } catch (error) {
    note = error instanceof Error && !(error instanceof TypeError) ? error.message : 'La clasificación no tiene conexión. Solo ves tus datos.';
  }
  if (screen === 'ranks') render();
}

function renderModes(): string {
  const rule = (id: string, look: string, art: Parameters<typeof modeArt>[0], name: string, line: string): string => playCard('rule-local', look, art, name, line, ` data-rules="${id}"`);
  return `
    <section class="lobby pg pl mo">
      ${backTitle('back', 'Volver a Inicio', 'Modos')}
      <div class="pg-stage">${wheelSvg(player.avatar)}</div>
      <section class="sh-shelf"><h2>Contra la máquina</h2>
        <div class="pl-pair">
          ${rule('gold', 'amber', 'gold', 'Oro', 'Una columna vale el doble')}
          ${rule('king', 'violet', 'king', 'Rey', 'Gana quien más suma')}
          ${rule('hand', 'blue', 'hand', 'Mano', 'Dos dados, te quedas uno')}
          ${rule('flash', 'orange', 'bolt', 'Relámpago', 'Dos dados por columna')}
          ${rule('coin', 'teal', 'coin', 'Cara o Cruz', 'Una moneda de un uso')}
          ${rule('skills', 'green', 'skills', 'Astucia', 'Oculta, blinda y moneda')}
        </div>
      </section>
      <section class="sh-shelf"><h2>En pareja</h2>
        ${playCard('mode-local', 'main pink', 'duo', '2 vs 2', 'Cuatro jugadores en un móvil')}
        ${playCard('mode-online', 'main blue', 'net', '2 vs 2 online', 'Tu pareja contra otra')}
      </section>
    </section>
  `;
}

function renderDuoNames(): string {
  const online = intent === 'duo' && !duoLocal;
  const field = (id: string, label: string, value: string): string => `<label for="${id}">${label}</label><input id="${id}" maxlength="16" value="${escapeAttr(value)}" />`;
  const team = (tone: string, title: string, dolls: [string, string], fields: string): string => `<div class="pg-card pg-form mo-team ${tone}"><div>${dollSvg(dolls[0])}${dollSvg(dolls[1])}<strong>${title}</strong></div>${fields}</div>`;
  return `
    <section class="lobby pg pl">
      ${backTitle('to-modes', 'Volver a Modos', online ? '2 vs 2 online' : '2 vs 2')}
      ${newsHtml()}
      ${team('green', online ? 'Tu pareja' : 'Equipo verde', ['menta', 'limon'], field('mate-a', 'Jugador 1', mates.a) + field('mate-b', 'Jugador 2', mates.b))}
      ${online
        ? `${playCard('friend', 'main pink', 'pals', 'Con amigos', 'La otra pareja entra con el código')}
          ${playCard('queue', 'main blue', 'seek', 'Buscar rival', 'Otra pareja que también busca')}`
        : `${team('pink', 'Equipo rosa', ['fresa', 'chicle'], field('mate-c', 'Jugador 1', mates.c) + field('mate-d', 'Jugador 2', mates.d))}
          <button type="button" class="pg-gold pl-start" data-act="duo-start">Empezar</button>
          <p class="pl-foot">Os vais pasando el móvil en cada turno.</p>`}
    </section>
  `;
}

function renderQueue(): string {
  const title = queueMode === 'rank' ? 'Clasificatorio' : queueMode === 'wild' ? 'Aleatoria' : 'Buscar rival';
  const line = queueMode === 'rank'
    ? 'Si no aparece nadie, juegas contra la máquina.'
    : queueMode === 'wild'
      ? 'Un dado elige las reglas cuando empieza la partida.'
      : 'En cuanto entre alguien, se abre la mesa.';
  return `
    <section class="lobby pg pl pl-queue">
      ${backTitle('queue-stop', 'Dejar de buscar', 'Cola')}
      <div class="pg-stage" style="--spin:${-(Date.now() % 12000)}ms">${radarSvg(player.avatar)}</div>
      <h2>${title}</h2>
      ${line ? `<p class="pl-foot">${line}</p>` : ''}
      ${newsHtml()}
      <button type="button" class="pg-plain" data-act="queue-stop">Dejar de buscar</button>
    </section>
  `;
}

function renderFriend(): string {
  return `
    <section class="lobby pg pl">
      ${backTitle('to-online', intent === 'duo' ? 'Volver a Modos' : 'Volver a Online', 'Sala')}
      <div class="pg-stage">${onlineSvg(player.avatar, 'menta')}</div>
      ${newsHtml()}
      <div class="pg-card pg-form pl-form">
        <strong>Crea la sala</strong>
        <label for="name">Tu nombre</label>
        <input id="name" maxlength="24" value="${escapeAttr(mates.a)}" placeholder="Tu nombre" autocomplete="nickname" />
        ${intent === 'duo' ? `<label for="mate-b">Tu pareja</label>
        <input id="mate-b" maxlength="16" value="${escapeAttr(mates.b)}" />` : ''}
        <button type="button" class="pg-gold" data-act="create" ${busy ? 'disabled' : ''}>Crear sala</button>
      </div>
      <div class="pg-card pg-form pl-form">
        <strong>O entra en la suya</strong>
        <label for="code">Código de tu amigo</label>
        <input id="code" class="code-in" maxlength="5" value="${escapeAttr(draft)}" placeholder="ABC12" autocomplete="off" autocapitalize="characters" />
        <button type="button" class="pg-gold" data-act="join" ${busy ? 'disabled' : ''}>Entrar</button>
      </div>
      ${tutorialButton('panel')}
    </section>
  `;
}

function renderRoom(): string {
  if (!room) return renderFriend();
  const table = room;
  const ready = table.bothHere && !busy;
  const names = (main: string, mate: string): string => (table.kind === 'duo' && mate ? `${main} · ${mate}` : main);
  const chair = (side: 'host' | 'guest'): string => {
    const who = side === 'host' ? names(table.hostName, table.hostPartner) : names(table.guestName, table.guestPartner);
    const mine = table.role === side;
    return `<div class="pl-seat ${side}${who ? '' : ' empty'}"><span class="pg-doll big">${who ? dollSvg(mine ? player.avatar : rivalDoll()) : '<b>?</b>'}</span><strong>${escapeHtml(who || 'Esperando…')}</strong><small>${mine ? 'Tú' : side === 'host' ? 'Anfitrión' : who ? 'Rival' : 'Falta tu rival'}</small></div>`;
  };
  const rules = table.kind === 'cup' || table.kind === 'wild'
    ? '<p class="pl-foot">Un dado elige las reglas al empezar: clásico, efectos, oro, rey, mano o relámpago.</p>'
    : table.kind === 'rank'
      ? `<p class="pl-foot">Clasificatorio. Ganas 3 trofeos o pierdes 1. ${rankFor(player.trophies).clock ? 'Tienes 10 segundos para colocar.' : 'Colocas sin límite de tiempo.'}</p>`
      : table.kind !== 'classic' ? ''
        : table.role === 'host'
          ? `<div class="pg-card pl-rules"><strong>Reglas</strong><div class="pg-chips" role="group" aria-label="Reglas de la partida">${RULES.map((item) => `<button type="button" class="${table.rules === item.id ? 'on' : ''}" data-act="rules" data-rules="${item.id}" aria-pressed="${table.rules === item.id}">${item.name}</button>`).join('')}</div><small>${escapeHtml(RULES.find((item) => item.id === table.rules)?.line || '')}</small></div>`
          : `<p class="pl-foot"><b>${escapeHtml(ruleName(table.rules))}.</b> ${escapeHtml(RULES.find((item) => item.id === table.rules)?.line || '')}</p>`;
  return `
    <section class="lobby pg pl">
      ${backTitle('leave', 'Salir de la sala', 'Sala')}
      <div class="pl-vs">${chair('host')}<i aria-hidden="true">VS</i>${chair('guest')}</div>
      <p class="tip pg-news" role="status">${escapeHtml(note || table.notice)}</p>
      ${table.role === 'host'
        ? `<button type="button" class="pg-gold pl-start" data-act="start" ${ready ? '' : 'disabled'}>${table.bothHere ? 'Jugar' : 'Jugar cuando entre tu rival'}</button>`
        : `<p class="pl-foot">${table.bothHere ? 'Espera a que el anfitrión empiece la partida.' : 'Estás dentro. Falta el anfitrión.'}</p>`}
      <div class="pg-card pl-code">
        <span>Código de la sala</span>
        <strong>${escapeHtml(table.code)}</strong>
        <div class="pg-pair">
          <button type="button" class="pg-plain" data-act="copy-code">Copiar código</button>
          <button type="button" class="pg-plain" data-act="copy-link">Copiar enlace</button>
        </div>
        <button type="button" class="pg-plain wa" data-act="whatsapp">Invitar por WhatsApp</button>
      </div>
      ${rules}
    </section>
  `;
}

function renderMatch(): string {
  const raw = rawTable();
  if (!raw) return '';
  followTable(raw);
  if (mode === 'online') trackRival(raw);
  const table = viewTable();
  if (!table) return '';
  if (skullFx?.phase === 'hold' && table.die !== 'skull') skullFx = null;

  const stamp = impact ? null : settle;
  if (!impact) settle = null;

  watchCoin(table);
  trackPowers(table);
  const boards = skullFx
    ? (skullFx.phase === 'hold' ? { you: skullFx.afterYou, foe: skullFx.afterFoe } : { you: skullFx.you, foe: skullFx.foe })
    : impact ? { you: impact.you, foe: impact.foe } : { you: table.you, foe: table.foe };
  if (!impact && !skullFx) {
    for (const power of powers) {
      if (power.kind !== 'smash') continue;
      const held = cloneBoard(boards[power.side]);
      held[power.col] = power.dice;
      boards[power.side] = held;
    }
  }
  const scored = scoreBoards(table.rules, table.gold, boards.you, boards.foe);
  const youScore = scored.you;
  const foeScore = scored.foe;
  const folded = !!eventStake?.folded;
  const spinning = (rolling || table.rolling) && !impact;
  const acting = duoLocal || table.turn === 'you';
  const kit = kitOf(table);
  const busy = powerBusy();
  /** El tablero del rival se tapa cuando el ojo se cierra, no antes. */
  const closing = livePower('veil', 'foe');
  const hidden = kit.veilFoe > 0 && !(closing && powerAge(closing) < VEIL_SHUT);
  const aiming = !busy && !impact && !skullFx && !table.over && acting && kit.aim === table.turn;
  const canRoll = !folded && !impact && !skullFx && !table.over && acting && table.die === null && !table.offer && !rolling && !busy && !kit.aim;
  const canPlace = !impact && !skullFx && !table.over && acting && isPip(table.die) && !rolling && !kit.aim;
  const youLive = impact ? impact.actor === 'you' : !table.over && table.turn === 'you';
  const foeLive = impact ? impact.actor === 'foe' : !table.over && table.turn === 'foe';
  const foeLabel = table.duo
    ? table.duo.foe.join(' · ')
    : mode === 'npc'
      ? (eventStake ? 'Mesa · Difícil' : ranked ? `CPU · ${cpuBlurb(cpuLevel, cpuLegend)}` : 'Rival')
      : (room?.role === 'host' ? (room.guestName || 'Rival') : (room?.hostName || 'Rival'));
  const youLabel = table.duo ? table.duo.you.join(' · ') : ranked ? `Tú · ${rankFor(player.trophies).name}` : 'Tú';
  const champ = table.series ? seriesWinner(table) : null;
  let endAction = 'leave';
  let endLabel = 'Menú';
  const rise = intent === 'cup' && table.over && !impact && !skullFx
    ? (table.draw ? 'draw' : table.youWin ? (cupAt >= CUP_ROUNDS.length - 1 ? 'champ' : 'up') : 'out')
    : '';
  if (rise) {
    if (mode === 'npc') {
      endAction = 'bracket-open';
      endLabel = 'Ver cuadro';
    } else if (mode === 'online') {
      endAction = 'cup-home';
      endLabel = rise === 'champ' ? 'Al podio' : rise === 'out' ? 'Al torneo' : 'Volver al torneo';
    } else {
      endAction = 'cup-home';
      endLabel = rise === 'champ' ? 'Al podio' : 'Al torneo';
    }
  } else if (table.series && !champ) {
    if (mode === 'online' && room?.role !== 'host') {
      endAction = '';
      endLabel = 'Esperando la siguiente…';
    } else {
      endAction = 'next-cup';
      endLabel = 'Siguiente';
    }
  } else if (duoLocal) {
    endAction = 'duo-start';
    endLabel = 'Otra';
  } else if (!table.series && mode === 'npc') {
    endAction = 'restart-npc';
    endLabel = 'Otra partida';
  }
  if (eventStake) {
    endAction = 'events';
    endLabel = 'A eventos';
  }
  if (!table.over) tallyAt = 0;
  if (!table.over && !folded && room?.status !== 'ended') rewarded = false;
  else if ((table.over || folded) && !impact && !skullFx) {
    if (eventStake) {
      settleEvent(folded || table.youWin, !folded && table.draw);
    } else {
      markPlayed();
      if (!rewarded) {
        rewarded = true;
        purseNote = payout(table.youWin, table.draw);
        locker = grantCoins(locker, purseNote);
        locker = advancePass(locker);
        const outcome: Outcome = table.draw ? 'draw' : table.youWin ? 'win' : 'loss';
        const counts = mode === 'online' || !!proof?.counts;
        if (ranked) {
          const before = player.trophies;
          if (counts) player = applyTrophies(player, outcome);
          trophyNote = counts ? trophyWords(before, outcome) : OFFLINE_NOTE;
        }
        if (counts) player = rememberMatch(player, outcome);
        if (intent === 'cup') settleCup(table);
        if (mode === 'online') syncSoon();
        else settleProof();
      }
    }
  }
  const age = impact ? Math.max(0, Math.round(performance.now() - impact.at)) : skullFx ? Math.max(0, Math.round(performance.now() - skullFx.at)) : 0;
  const heroFace: EffectFace | null = spinning ? null : (impact?.face ?? (skullFx && table.die !== 'skull' ? 'skull' : table.die));
  if (!impact && !rolling) armSkull(table);
  const toss = impact && !spinning ? impact.actor : null;

  let hint = '';
  if (skullFx && skullFx.phase !== 'hold') {
    hint = skullFx.phase === 'mark'
      ? `Calavera: se va el ${skullFx.face} de la columna ${skullFx.col + 1}`
      : `Se elimina el ${skullFx.face}`;
  } else if (impact) {
    hint = impact.blocked
      ? (impact.actor === 'you' ? 'Su escudo lo para' : 'Tu escudo lo para')
      : impact.cleared
      ? `${impact.actor === 'you' ? 'Le rompes' : 'Te rompe'} ${impact.cleared === 1 ? 'un dado' : `${impact.cleared} dados`}`
      : (impact.actor === 'you' ? 'Dado colocado' : 'El rival coloca');
  } else if (busy) hint = performance.now() < coinUntil ? 'La moneda decide' : 'Columna rota';
  else if (table.offer && acting) hint = 'Elige un dado. El otro se descarta.';
  else if (table.die === 'star' && acting) hint = 'Elige el número de la estrella';
  else if (table.die === 'skull') hint = 'La calavera elige un dado';
  else if (aiming) hint = 'Toca la columna del rival';
  else if (armingWard && acting) hint = 'Toca la columna que quieres blindar';
  else if (canRoll) hint = 'Toca o desliza el dado';
  else if (canPlace) hint = 'Toca una columna libre';
  else if (!table.over && table.turn === 'foe') hint = rolling ? 'Está tirando…' : 'Mira su jugada';

  let secret = !!impact?.final;
  const lane = (side: NuckSide, title: string, score: number, live: boolean): string => {
    const victim = impact?.cleared ? (impact.actor === 'you' ? 'foe' : 'you') : null;
    const shake = victim === side ? (impact && impact.cleared > 1 ? 'shake shake-hard' : 'shake') : '';
    const shaking = jolt(side);
    const flash = shake
      ? `<div class="flash ${impact?.actor === 'you' ? 'gold' : 'red'}"></div>`
      : '';
    return `
      <article class="lane ${side} ${live ? 'live' : ''} ${shake}${shaking.cls}"${shaking.style}>
        <header>
          <p class="who">${faceHtml(side)}<span>${escapeHtml(title)}</span>${streak[side] >= 2 ? `<b class="streak" role="img" aria-label="Racha de ${streak[side]}">${flameSvg()}×${streak[side]}</b>` : ''}</p>
          <strong class="score ${headPop(side, stamp)}">${side === 'foe' && hidden ? '???' : secret ? '?' : score}</strong>
        </header>
        <div class="felt ${boardSkinClass(sideBoard(side))}">
          ${boardHtml(side, boards[side], {
            clickable: (duoLocal ? side === table.turn : side === 'you') && canPlace,
            open: openColumns(table[side], table.rules),
            rules: table.rules,
            gold: table.gold,
            rival: side === 'you' ? boards.foe : boards.you,
            die: canPlace && isPip(table.die) ? table.die : null,
            stamp,
            skin: sideDie(side) || false,
            veil: side === 'foe' && hidden,
            smash: livePower('smash', side),
            warding: livePower('ward', side),
            guard: side === 'you' ? kit.guardYou : kit.guardFoe,
            smashCols: aiming && side === 'foe' ? [0, 1, 2].filter((col) => col !== kit.guardFoe && boards.foe[col].some((cell) => cell !== null)) : [],
            wardPick: armingWard && acting && side === (duoLocal ? table.turn : 'you'),
            rail: abilityRail(table, side, canRoll && side === (duoLocal ? table.turn : 'you')),
          })}
          ${blazeHtml(side)}
          ${flash}
          ${tauntPop(side)}
          ${veilHtml(side, side === 'you' ? kit.veilYou : kit.veilFoe, side === 'foe' && hidden)}
          ${side === 'you' ? pokeTray() : ''}
        </div>
      </article>
    `;
  };

  let well = '';
  let finish = '';
  if ((table.over || folded) && !impact && !skullFx) {
    const title = folded ? 'Se retiran' : champ === 'you' ? 'Campeón' : champ === 'foe' ? 'Subcampeón' : table.draw ? 'Empate' : table.youWin ? 'Victoria' : 'Derrota';
    const mood = folded || table.youWin ? 'win' : table.draw ? 'draw' : 'lose';
    if (!tallyAt && !folded && !partyShown && !reduceMotion.matches) {
      tallyAt = performance.now();
      fxTally((TALLY_MS - 200) / 1000);
      timers.push(window.setTimeout(render, TALLY_MS + 10));
    }
    const counting = !folded && tallyAt > 0 && performance.now() - tallyAt < TALLY_MS;
    secret = counting;
    finish = counting ? tallyHtml(youLabel, youScore, foeLabel, foeScore) : `
      <div class="verdict ${mood}">
        ${verdictArt(mood)}
        <strong>${title}</strong>
        <span class="vd-score"><b>${youScore}</b><i>${escapeHtml(youLabel)}</i><b>${foeScore}</b><i>${escapeHtml(foeLabel)}</i></span>
        ${purseNote ? `<em class="loot">${eventStake ? coinMark() : ''}+${purseNote}${eventStake ? '' : ' monedas'}</em>` : ''}
        ${eventNote ? `<p class="cup-rise">${escapeHtml(eventNote)}</p>` : ''}
        ${trophyNote ? `<em class="loot">${trophySvg()} ${escapeHtml(trophyNote)}</em>` : ''}
        ${cupNote ? `<p class="cup-rise">${escapeHtml(cupNote)}</p>` : ''}
        ${table.series ? `<em class="loot">${table.series.you}–${table.series.foe}</em>` : ''}
        ${endAction ? `<button type="button" class="gold" data-act="${endAction}">${endLabel}</button>` : `<p class="hint">${endLabel}</p>`}
        ${rematchButton(table)}
      </div>`;
  } else if (room?.status === 'ended' && !impact && !skullFx) {
    finish = `
      <div class="verdict win">
        ${verdictArt('win')}
        <strong>Victoria</strong>
        <span>El rival se fue</span>
        ${trophyNote ? `<em class="loot">${trophySvg()} ${escapeHtml(trophyNote)}</em>` : ''}
        <button type="button" class="gold" data-act="leave">Menú</button>
      </div>`;
  } else {
    const picker = table.die === 'star' && acting && !impact && !skullFx
      ? `<div class="faces">${[1, 2, 3, 4, 5, 6].map((n) => `<button type="button" data-act="choose" data-face="${n}">${n}</button>`).join('')}</div>`
      : '';
    const hand = table.offer && !impact && !skullFx
      ? `<div class="hand-pick">${table.offer.map((face, index) => `<button type="button" data-act="keep" data-index="${index}" ${acting ? '' : 'disabled'}>${dieHtml(face, '', 0, sideDie(table.turn))}</button>`).join('')}</div>`
      : '';
    const stakeCoin = coinMark();
    const stake = eventStake && !folded
      ? `<div class="stake"><b>${stakeCoin} Bote ${eventStake.pot}</b>${canRoll ? (canRaise(eventStake) ? (locker.coins >= RAISE ? `<button type="button" data-act="event-raise">${stakeCoin} Subir ${RAISE}</button>` : `<button type="button" data-act="watch-ad">${stakeCoin} +${AD_COINS}</button>`) : `<span>Tope ${stakeCoin}100</span>`) : ''}</div>`
      : '';
    well = `
      ${stake}
      <p class="hint" data-base="${escapeAttr(hint)}">${escapeHtml(hint)}</p>
      ${hand || heroHtml(spinning, heroFace, toss, table.rules === 'fx', sideDie(table.turn), canRoll, spinning || performance.now() < settleUntil ? table.turn : '', spinning ? 'fall' : performance.now() < settleUntil ? 'settle' : '')}
      ${picker}`;
  }

  if (!table.over && room?.status !== 'ended') armShot(table);
  else clearShot();
  const seconds = shotUntil > performance.now() ? Math.ceil((shotUntil - performance.now()) / 1000) : 0;

  return `
    <div class="stage${acting && !table.over ? ' mine' : ''}${impact?.final ? ' finale' : ''}${secret ? ' secret' : ''}" style="--age:${age};--hit:${(impact?.cleared || impact?.blocked) && !reduceMotion.matches ? impact.blast : 0}">
      <header class="topbar">
        <button type="button" class="ghost tiny" data-act="leave">Salir</button>
        <div class="top-status">
          ${bellButton()}
          <button type="button" class="ghost tiny sound${soundOn() ? '' : ' off'}" data-act="sound" aria-pressed="${soundOn() ? 'true' : 'false'}" aria-label="${soundOn() ? 'Silenciar ritmo' : 'Activar ritmo'}">♪</button>
          ${seconds ? `<p class="phase clock">${seconds} s</p>` : ''}
        </div>
      </header>
      <p class="ticker" aria-live="polite">${escapeHtml(table.line)}</p>
      ${intent === 'cup' ? ladderHtml(cupNote.startsWith('¡Campeón') ? CUP_ROUNDS.length : player.cupRound) : ''}
      <div class="table">
        ${lane('foe', foeLabel, foeScore, foeLive)}
        <div class="well">${well}</div>
        ${lane('you', youLabel, youScore, youLive)}
        ${tauntFlight()}
      </div>
      ${finish ? `<div class="vd${partyShown ? '' : ' enter'}">${finish}</div>` : ''}
      ${coinLayer(table)}
    </div>
  `;
}

/** Mientras se cuentan los puntos no se dice quién gana. Un toque lo salta. */
function tallyHtml(you: string, youScore: number, foe: string, foeScore: number): string {
  const side = (who: NuckSide, name: string, score: number): string => `<div class="ty-side ${who}"><i class="ty-doll">${laneFace(who)}</i><div class="ty-bar"><b class="ty-num" data-to="${score}">0</b></div><span>${escapeHtml(name)}</span></div>`;
  return `<button type="button" class="verdict tally" data-act="tally-skip" aria-label="Contando puntos. Toca para ver el resultado" style="--va:${Math.round(performance.now() - tallyAt)}">
      <strong>¿Quién gana?</strong>
      <div class="ty-race">${side('you', you, youScore)}${side('foe', foe, foeScore)}</div>
    </button>`;
}

function verdictArt(mood: 'win' | 'draw' | 'lose'): string {
  return `<div class="vd-art" aria-hidden="true"><i class="vd-rays"></i>${mood === 'win' ? '<svg class="vd-crown" viewBox="0 0 48 32"><path d="M4 28 2 8l12 8L24 2l10 14 12-8-2 20z" fill="#ffd23a" stroke="#1a120e" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="20" r="3.5" fill="#ff4d8d"/></svg>' : ''}${dollSvg(player.avatar)}</div>`;
}

function token(act: string, label: string, ready: boolean, mark: string, extra = ''): string {
  const on = ready ? `data-act="${act}"` : 'disabled';
  return `<button type="button" class="token${ready ? '' : ' spent'}${extra}" ${on} aria-label="${escapeAttr(label)}">${mark}</button>`;
}

function abilityRail(table: NuckTable, side: NuckSide, canUse: boolean): string {
  if (table.rules !== 'coin' && table.rules !== 'skills') return '';
  if (side !== (duoLocal ? table.turn : 'you')) return '';
  const kit = kitOf(table);
  const mine = side === 'you';
  const coin = token('coin-ask', 'Moneda', canUse && (mine ? kit.coinYou : kit.coinFoe), '<b class="disc"></b>', ' coin');
  if (table.rules === 'coin') return `<div class="ability-rail one"><span></span>${coin}<span></span></div>`;
  const eye = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 6C7.2 6 3.2 8.8 1.6 12c1.6 3.2 5.6 6 10.4 6s8.8-2.8 10.4-6C20.8 8.8 16.8 6 12 6zm0 9.2A3.2 3.2 0 1 1 12 8.8a3.2 3.2 0 0 1 0 6.4z"/></svg>';
  const shield = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 4 5.2V12c0 4.6 3.2 8.2 8 9.6 4.8-1.4 8-5 8-9.6V5.2L12 2z"/></svg>';
  return `<div class="ability-rail">${token('veil', 'Ocultar', canUse && (mine ? kit.hideYou : kit.hideFoe), eye, ' hide')}${token('ward-arm', 'Blindar', canUse && (mine ? kit.wardYou : kit.wardFoe), shield, armingWard ? ' ward on' : ' ward')}${coin}</div>`;
}

/** El ojo al usarlo, la niebla mientras dura y las tiradas que quedan. */
function veilHtml(side: NuckSide, left: number, hidden: boolean): string {
  const cast = livePower('veil', side);
  const gone = livePower('unveil', side);
  const phase = Math.round(performance.now() % 24000);
  const eye = (on: boolean): string => `<svg class="${on ? 'on' : ''}" viewBox="0 0 24 16"><path d="M1 8c4-5 7.5-7 11-7s7 2 11 7c-4 5-7.5 7-11 7S5 13 1 8z"/><circle cx="12" cy="8" r="3.6"/></svg>`;
  return `${hidden ? fogHtml(false, phase) : gone && side === 'foe' ? fogHtml(true, phase) : ''}
    ${left > 0 && side === 'you' ? `<div class="cloak" style="--ph:${-phase}ms" aria-hidden="true"></div>` : ''}
    ${left > 0 ? `<p class="veil-flag" role="img" aria-label="Oculto durante ${left} ${left === 1 ? 'tirada' : 'tiradas'}">${[1, 2, 3].map((n) => eye(n <= left)).join('')}</p>` : ''}
    ${cast ? `<div class="pw-cast" style="--pa:${powerAge(cast)}" aria-hidden="true"><i></i>${bigEyeSvg()}</div>` : ''}`;
}

/** El tablero tiembla al caer el escudo o al reventar la columna: clase y retardo. */
function jolt(side: NuckSide): { cls: string; style: string } {
  const smash = livePower('smash', side);
  const hit = smash ?? livePower('ward', side);
  if (impact?.actor === side && impact.mult >= 3 && worldHits(sideBoard(side)) && !reduceMotion.matches) {
    return { cls: ' jolt jolt-hard', style: ` style="--jolt:${Math.round(impact.land + 240 + WORLD_HIT - (performance.now() - impact.at))}ms"` };
  }
  if (!hit) return { cls: '', style: '' };
  return { cls: smash ? ' jolt jolt-hard' : ' jolt', style: ` style="--jolt:${(smash ? SMASH_HIT : WARD_SLAM) - powerAge(hit)}ms"` };
}

function watchCoin(table: NuckTable): void {
  const flip = kitOf(table).flip;
  const key = flip ? `${table.rng}:${flip.side}:${flip.call}:${flip.face}` : '';
  if (key === coinKey) return;
  coinKey = key;
  if (!flip) {
    coinUntil = 0;
    return;
  }
  const calm = reduceMotion.matches;
  const ms = calm ? 1400 : COIN_MS;
  coinUntil = performance.now() + ms;
  if (!calm) fxCoinToss(COIN_LAND / 1000);
  fxCoinEnd(flip.face === flip.call, calm ? 0 : COIN_LAND / 1000 + 0.05);
  timers.push(window.setTimeout(() => {
    if (screen === 'npc' || screen === 'play') render();
  }, ms + 30));
}

function coinLayer(table: NuckTable): string {
  const flip = kitOf(table).flip;
  const spinning = !!flip && performance.now() < coinUntil;
  if (coinAsk && !flip) {
    return `<div class="coin-overlay ask" role="dialog" aria-label="Cara o cruz">
      <p>¿Cara o cruz?</p>
      <small>Si aciertas, eliges la columna del rival. Si fallas, se rompe una tuya al azar.</small>
      <div class="coin-calls">
        <button type="button" data-act="coin-call" data-call="cara"><i class="pw-face heads">${dollSvg(player.avatar)}</i>Cara</button>
        <button type="button" data-act="coin-call" data-call="cruz"><i class="pw-face tails">${homeIcon('home')}</i>Cruz</button>
      </div>
      <button type="button" class="ghost" data-act="coin-cancel">Ahora no</button>
    </div>`;
  }
  if (!flip || !spinning) return '';
  const calm = reduceMotion.matches;
  const age = calm ? COIN_LAND + 400 : Math.max(0, Math.round(COIN_MS - (coinUntil - performance.now())));
  const ok = flip.face === flip.call;
  const mine = flip.side === 'you';
  const spared = /\bno (hay|tienes?)\b/.test(table.line);
  const told = spared
    ? `${ok ? (mine ? 'Aciertas' : 'Acierta') : (mine ? 'Fallas' : 'Falla')}, pero no hay nada que romper`
    : ok ? (mine ? 'Aciertas: rompe una columna' : 'Acierta: va a por ti') : (mine ? 'Fallas: pierdes una columna' : 'Falla: pierde una columna');
  return `<div class="coin-overlay toss ${ok === mine ? 'good' : 'bad'}" style="--pa:${age}" role="dialog" aria-label="Moneda">
    <i class="pw-rays" aria-hidden="true"></i>
    <small>${mine ? 'Has pedido' : 'El rival pide'} ${flip.call}</small>
    ${coinHtml(flip.face, mine || duoLocal ? dollSvg(player.avatar) : laneFace('foe'), age)}
    <p class="pw-result"><span>${flip.face === 'cara' ? '¡Cara!' : '¡Cruz!'}</span><small>${told}</small></p>
  </div>`;
}

function tauntFlight(): string {
  if (!liveTaunt) return '';
  const emote = emoteById(liveTaunt.id);
  if (!emote.flight) return '';
  const age = Math.max(0, Date.now() - liveTaunt.at);
  if (age > tauntMs(liveTaunt.id)) return '';
  return flightHtml(emote.flight, liveTaunt.side, age);
}

function tauntPop(side: NuckSide): string {
  if (!liveTaunt || liveTaunt.side !== side) return '';
  const emote = emoteById(liveTaunt.id);
  const age = Math.max(0, Date.now() - liveTaunt.at);
  if (age > tauntMs(liveTaunt.id)) return '';
  return `<div class="taunt-pop" style="--pop:${age}">${popHtml(emote)}</div>`;
}

function pokeTray(): string {
  return `<div class="poke-tray">${chosenPokes().map((id) => {
    const emote = emoteById(id);
    return `<button type="button" style="${tintOf(emote.id)}" data-act="taunt" data-id="${emote.id}" aria-label="${escapeAttr(emote.name)}">${emote.svg}</button>`;
  }).join('')}</div>`;
}

function rematchButton(table: NuckTable): string {
  if (!room?.pals || mode !== 'online' || !table.over || table.series) return '';
  const mine = room.mineRematch || rematchHold;
  const wait = mine ? '' : room.theirsRematch ? '<p class="hint">Tu amigo quiere la revancha.</p>' : '';
  const label = mine ? 'Esperando a tu amigo' : 'Revancha';
  return `${wait}<button type="button" class="rematch" data-act="rematch" ${mine ? 'disabled' : ''}>${label}</button>`;
}

function bellButton(): string {
  const count = player.inbox.length;
  const badge = count ? `<i>${count > 9 ? '9+' : String(count)}</i>` : '';
  const label = count ? `Avisos, ${count}` : 'Avisos';
  return `<button type="button" class="ghost tiny bell" data-act="bell" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3a6 6 0 0 0-6 6v3.2L4.2 16h15.6L18 12.2V9a6 6 0 0 0-6-6zm-1.6 15a1.8 1.8 0 0 0 3.2 0h-3.2z"/></svg>${badge}</button>`;
}

function eyeButton(): string {
  return `<button type="button" class="ghost tiny eye" data-act="metrics" aria-label="Ver las visitas"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 5C7 5 2.7 8.2 1 12c1.7 3.8 6 7 11 7s9.3-3.2 11-7c-1.7-3.8-6-7-11-7zm0 11.2a4.2 4.2 0 1 1 0-8.4 4.2 4.2 0 0 1 0 8.4z"/><circle cx="12" cy="12" r="2.1" fill="currentColor"/></svg></button>`;
}

function formatCount(value: number): string {
  return new Intl.NumberFormat('es-ES').format(value);
}

function metricsHtml(): string {
  if (!metricsOpen) return '';
  const body = meter
    ? `<ul class="meter">
        <li><span>Fichas</span><b>${formatCount(meter.cards)}</b><small>Móviles que han abierto Nuck</small></li>
        <li><span>Visitas</span><b>${formatCount(meter.visits)}</b><small>Veces que se ha abierto</small></li>
      </ul>`
    : `<p class="tip">${escapeHtml(meterNote || 'Contando…')}</p>`;
  return `
    <div class="teach" data-act="gate-close">
      <div class="teach-card" data-act="gate-card" role="dialog" aria-label="La app">
        <h2>La app</h2>
        ${body}
        <button type="button" class="gold" data-act="gate-close">Cerrar</button>
      </div>
    </div>`;
}

function noticesHtml(): string {
  if (!noticesOpen) return '';
  const rows = player.inbox.length
    ? `<ul class="notices">${player.inbox.map((invite) => `
        <li>
          <span class="friend-doll">${dollSvg(invite.avatar)}</span>
          <span>
            <strong>${escapeHtml(invite.name)}</strong>
            <small>Te invita a jugar · sala ${escapeHtml(invite.room)}</small>
          </span>
          <span class="notice-actions">
            <button type="button" class="gold" data-act="invite-accept" data-id="${escapeAttr(invite.id)}">Entrar</button>
            <button type="button" data-act="invite-decline" data-id="${escapeAttr(invite.id)}">No</button>
          </span>
        </li>`).join('')}</ul>`
    : '<p class="tip">No tienes avisos.</p>';
  return `
    <div class="teach" data-act="notice-close">
      <div class="teach-card" data-act="notice-card" role="dialog" aria-label="Avisos">
        <h2>Avisos</h2>
        ${rows}
        <button type="button" class="gold" data-act="notice-close">Cerrar</button>
      </div>
    </div>`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
}

function escapeAttr(value: string): string {
  return escapeHtml(value);
}

const NAV = [
  { act: 'back', to: 'pick', icon: 'home', label: 'Inicio' },
  { act: 'shop', to: 'shop', icon: 'shop', label: 'Tienda' },
  { act: 'buddies', to: 'buddies', icon: 'pals', label: 'Amigos' },
  { act: 'ranks', to: 'ranks', icon: 'ranks', label: 'Ranking' },
  { act: 'profile', to: 'profile', icon: 'me', label: 'Perfil' },
] as const;

/** Pantallas sueltas: se puede saltar de una a otra sin deshacer nada. */
const CALM: Screen[] = ['pick', 'shop', 'buddies', 'ranks', 'profile', 'figures', 'emotes', 'gear'];

/** Barra fija de todos los menús. En la partida no sale, porque la mesa no pasa por shell(). */
function navHtml(): string {
  const here = screen === 'figures' || screen === 'emotes' || screen === 'gear' ? 'profile' : CALM.includes(screen) ? screen : 'pick';
  return `<nav class="hm-nav" aria-label="Menú">${NAV.map((item) => `
    <button type="button" class="${item.to === here ? 'on' : ''}" data-act="${item.act}"${item.to === screen ? ' aria-current="page"' : ''}${item.act === 'shop' ? ` aria-label="Tienda, tienes ${locker.coins} monedas y ${locker.gems} gemas"` : ''}>${homeIcon(item.icon)}<span>${item.label}</span>${item.act === 'shop' ? `<i class="hm-coins">${coinMark()}${locker.coins}</i>` : ''}</button>`).join('')}
  </nav>`;
}

function leaveHtml(): string {
  if (!leaveTo) return '';
  const queue = screen === 'queue';
  return `
    <div class="teach" data-act="leave-stay">
      <div class="teach-card friend-sheet" data-act="teach-card" role="alertdialog" aria-modal="true" aria-labelledby="leave-title">
        <h2 id="leave-title">${queue ? '¿Dejar de buscar?' : '¿Salir de la sala?'}</h2>
        <p>${queue ? 'Pierdes tu sitio en la cola.' : 'Si te vas, dejas la sala y a quien esté dentro.'}</p>
        <div class="pg-pair">
          <button type="button" class="pg-plain danger" data-act="leave-go">Salir</button>
          <button type="button" class="pg-gold" data-act="leave-stay">Quedarme</button>
        </div>
      </div>
    </div>`;
}

function shell(): string {
  const body = screen === 'pick'
    ? renderPick()
    : screen === 'shop'
      ? renderShop()
      : screen === 'profile'
        ? renderProfile()
      : screen === 'figures'
        ? renderFigures()
      : screen === 'gear'
        ? renderGear()
      : screen === 'emotes'
        ? renderEmotes()
      : screen === 'buddies'
        ? renderBuddies()
      : screen === 'ranks'
        ? renderRanks()
      : screen === 'local'
        ? renderLocal()
        : screen === 'online'
        ? renderOnline()
        : screen === 'friend'
          ? renderFriend()
          : screen === 'queue'
            ? renderQueue()
            : screen === 'tournament'
              ? renderTournament()
              : screen === 'bracket'
                ? renderBracket()
              : screen === 'modes'
                ? renderModes()
                : screen === 'events'
                  ? renderEvents()
                : screen === 'duo-names'
                  ? renderDuoNames()
                  : screen === 'room'
                    ? renderRoom()
                    : renderMatch() || renderPick();
  return `
    <div class="shell party bare">
      <div class="corner">
        ${bellButton()}
        ${eyeButton()}
        <button type="button" class="ghost tiny sound${soundOn() ? '' : ' off'}" data-act="sound" aria-pressed="${soundOn() ? 'true' : 'false'}" aria-label="${soundOn() ? 'Silenciar música' : 'Activar música'}">♪</button>
      </div>
      <p class="now-playing sr" data-lobby-title>${escapeHtml(lobbyLabel())}</p>
      ${body}
      ${navHtml()}
    </div>
  `;
}

function adHtml(): string {
  if (!adUntil) return '';
  const left = Math.max(0, Math.ceil((adUntil - performance.now()) / 1000));
  return `
    <div class="teach ad-watch">
      <article class="teach-card friend-sheet sh-sheet ev-ad" role="dialog" aria-modal="true" aria-label="Anuncio">
        ${modeArt('tv')}
        <h2>Anuncio</h2>
        <strong class="ad-count">${left ? left : 'Listo'}</strong>
        <p>Al terminar cobras ${AD_COINS} monedas.</p>
        <button type="button" class="pg-gold" data-act="claim-ad" ${left ? 'disabled' : ''}>Recoger ${coinMark()}${AD_COINS}</button>
        <button type="button" class="pg-plain" data-act="ad-close">Cerrar</button>
      </article>
    </div>`;
}

function introHtml(): string {
  if (intro !== 'on' || introLeaving) return '';
  return `
    <div class="intro" data-act="skip-intro">
      ${introSvg()}
      <p class="intro-skip">Toca para seguir</p>
    </div>`;
}

function dismissIntro(): void {
  if (intro === 'off' || introLeaving) return;
  introLeaving = true;
  if (introTimer) window.clearTimeout(introTimer);
  const node = app.querySelector('.intro');
  if (!node) {
    intro = 'off';
    introTimer = 0;
    document.body.classList.remove('booting');
    render();
    return;
  }
  node.classList.add('leave');
  introTimer = window.setTimeout(() => {
    intro = 'off';
    introTimer = 0;
    document.body.classList.remove('booting');
    render();
  }, reduceMotion.matches ? 180 : 560);
}

function armIntro(): void {
  if (intro !== 'on' || introTimer || introLeaving) return;
  playCasinoDice();
  introTimer = window.setTimeout(() => dismissIntro(), reduceMotion.matches ? 1200 : 3000);
}

function render(): void {
  if (screen !== 'room' && screen !== 'queue') leaveTo = '';
  const match = (screen === 'npc' || screen === 'play') ? renderMatch() : '';
  const liveMatch = match.length > 0;
  const roadAt = app.querySelector('.sh-road')?.scrollLeft;
  app.innerHTML = (match || shell()) + noticesHtml() + metricsHtml() + tutorialHtml() + rankMapHtml() + emotePreviewHtml() + shopLookHtml() + adHtml() + leaveHtml() + introHtml();
  matchFx();
  homeSeen = screen === 'pick' && intro === 'off';
  if (adUntil) paintAd();
  syncBeat(liveMatch && intro === 'off');
  syncLobby(!liveMatch && intro === 'off');
  if (intro === 'on') armIntro();
  else document.body.classList.remove('booting');
  const scroller = app.querySelector('.bracket-scroll');
  const focus = app.querySelector('.bracket-match.live') || app.querySelector(".bracket-final .pill.you");
  if (scroller instanceof HTMLElement && focus instanceof HTMLElement) {
    const board = scroller.getBoundingClientRect();
    const spot = focus.getBoundingClientRect();
    scroller.scrollLeft += spot.left - board.left - board.width / 2 + spot.width / 2;
  }
  const passRoad = app.querySelector<HTMLElement>('.sh-road');
  if (passRoad) {
    const stop = passRoad.querySelector('.ready') || passRoad.querySelector('li.here');
    if (roadAt !== undefined) passRoad.scrollLeft = roadAt;
    else if (stop) passRoad.scrollLeft = stop.getBoundingClientRect().left - passRoad.getBoundingClientRect().left - 60;
  }
  const road = app.querySelector('.road-scroll');
  const here = road?.querySelector('.road-stop.here');
  if (road instanceof HTMLElement && here instanceof HTMLElement) {
    const top = here.getBoundingClientRect().top - road.getBoundingClientRect().top + road.scrollTop;
    road.scrollTop = Math.max(0, top - road.clientHeight / 2 + here.clientHeight / 2);
  }
}

app.addEventListener('input', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  if (target.id === 'name' || target.id === 'mate-a') {
    name = target.value;
    mates.a = target.value;
  }
  if (target.id === 'mate-b') mates.b = target.value;
  if (target.id === 'mate-c') mates.c = target.value;
  if (target.id === 'mate-d') mates.d = target.value;
  if (target.id === 'code') draft = target.value.toUpperCase();
  if (target.id === 'profile-name') {
    player = { ...player, name: target.value };
    name = target.value;
    mates.a = target.value;
  }
  if (target.id === 'friend-code') friendDraft = target.value.toUpperCase();
});

let flick: { x: number; y: number; id: number } | null = null;

app.addEventListener('pointerdown', (event) => {
  if (!(event.target instanceof Element)) return;
  const die = event.target.closest('.cube-scene.throwable');
  if (!die) return;
  flick = { x: event.clientX, y: event.clientY, id: event.pointerId };
  die.classList.add('holding');
});

app.addEventListener('pointermove', (event) => {
  if (!flick || flick.id !== event.pointerId) return;
  const die = document.querySelector<HTMLElement>('.cube-scene.throwable');
  if (!die) return;
  const dx = event.clientX - flick.x;
  const dy = event.clientY - flick.y;
  die.style.transform = `translate(${dx * 0.45}px, ${dy * 0.45}px)`;
});

function releaseFlick(event: PointerEvent): void {
  if (!flick || flick.id !== event.pointerId) return;
  const dx = event.clientX - flick.x;
  const dy = event.clientY - flick.y;
  flick = null;
  const die = document.querySelector<HTMLElement>('.cube-scene.throwable');
  if (die) {
    die.classList.remove('holding');
    die.style.transform = '';
  }
  const dist = Math.hypot(dx, dy);
  if (dist < 14 || dist >= 42) roll();
}

app.addEventListener('pointerup', releaseFlick);
app.addEventListener('pointercancel', releaseFlick);

app.addEventListener('click', (event) => {
  pokeAudio();
  nudgeLobby();
  if (intro === 'on') {
    dismissIntro();
    return;
  }
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLElement>('[data-act], [data-col]');
  if (!button) return;
  const act = button.getAttribute('data-act');
  const col = button.getAttribute('data-col');
  if (button.closest('.hm-nav')) {
    if (busy) return;
    if (button.getAttribute('aria-current')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (screen === 'room' || screen === 'queue') {
      leaveTo = act || '';
      render();
      return;
    }
    if (!CALM.includes(screen)) goPick();
    window.scrollTo(0, 0);
  }
  if (act === 'leave-stay') {
    leaveTo = '';
    render();
    return;
  }
  if (act === 'leave-go') {
    const to = leaveTo;
    goPick();
    window.scrollTo(0, 0);
    if (to !== 'back') app.querySelector<HTMLElement>(`.hm-nav [data-act="${to}"]`)?.click();
    return;
  }
  if (act === 'smash' && col !== null) {
    usePower({ kind: 'smash', col: Number(col) });
    return;
  }
  if (act === 'ward-col' && col !== null) {
    usePower({ kind: 'ward', col: Number(col) });
    return;
  }
  if (col !== null && act !== 'smash' && act !== 'ward-col') {
    place(Number(col));
    return;
  }
  if (act === 'teach-card') return;
  if (act === 'tutorial') {
    tutorialOpen = true;
    render();
    return;
  }
  if (act === 'close-tutorial') {
    tutorialOpen = false;
    render();
    return;
  }
  if (act === 'sound') {
    toggleSound();
    render();
    return;
  }
  if (act === 'shop') {
    screen = 'shop';
    shopLook = null;
    emotePreview = '';
    note = '';
    render();
    return;
  }
  if (act === 'shop-tab') {
    const tab = button.getAttribute('data-tab');
    if (tab === 'coins' || tab === 'premium' || tab === 'pass') {
      shopTab = tab;
      shopLook = null;
      emotePreview = '';
      note = '';
      render();
    }
    return;
  }
  if (act === 'shop-look') {
    const kind = button.getAttribute('data-kind');
    if (kind !== 'board' && kind !== 'die') return;
    shopLook = { kind, id: button.getAttribute('data-id') || '' };
    note = '';
    render();
    return;
  }
  if (act === 'shop-look-close') {
    shopLook = null;
    render();
    return;
  }
  if (act === 'shop-pick') {
    const kind = button.getAttribute('data-kind');
    const id = button.getAttribute('data-id') || '';
    if (kind === 'board' || kind === 'die') {
      const result = buy(locker, kind, id);
      locker = result.locker;
      note = result.note;
      shopLook = null;
      render();
    }
    return;
  }
  if (act === 'gem-buy') {
    const result = buyGems(locker, Number(button.getAttribute('data-count')));
    locker = result.locker;
    note = result.note;
    render();
    return;
  }
  if (act === 'pass-buy') {
    const result = buyPass(locker);
    locker = result.locker;
    note = result.note;
    render();
    return;
  }
  if (act === 'pass-claim') {
    const result = claimTier(locker, button.getAttribute('data-id') || '');
    locker = result.locker;
    note = result.note;
    render();
    return;
  }
  if (act === 'avatar') {
    const doll = dollById(button.getAttribute('data-id') || '');
    if (doll.id !== (button.getAttribute('data-id') || '')) return;
    if (!dollOwned(locker, doll.id)) {
      note = isPet(doll.id) ? 'Esa mascota sale en el pase.' : 'Ese muñeco sale en el pase.';
      render();
      return;
    }
    player = { ...player, avatar: doll.id };
    savePlayer(player);
    note = isPet(doll.id) ? `${doll.name} es tu mascota.` : `${doll.name} es tu muñeco.`;
    render();
    void helloPlayer(player).then((synced) => {
      const next = greet(synced);
      if (player.avatar !== doll.id) return;
      player = { ...next, avatar: doll.id, name: player.name };
      savePlayer(player);
    });
    return;
  }
  if (act === 'figures') {
    screen = 'figures';
    note = 'Toca uno para ponerlo en tu ficha.';
    render();
    return;
  }
  if (act === 'gear') {
    screen = 'gear';
    note = '';
    render();
    window.scrollTo(0, 0);
    return;
  }
  if (act === 'wear') {
    const kind = button.getAttribute('data-kind');
    const id = button.getAttribute('data-id') || '';
    if ((kind !== 'board' && kind !== 'die') || !itemState(kind, id).owned) return;
    locker = buy(locker, kind, id).locker;
    render();
    return;
  }
  if (act === 'emotes') {
    emoteSlot = 0;
    screen = 'emotes';
    note = 'Toca un hueco y luego el emoji.';
    render();
    return;
  }
  if (act === 'emote-slot') {
    emoteSlot = Math.max(0, Math.min(3, Number(button.getAttribute('data-slot')) || 0));
    render();
    return;
  }
  if (act === 'emote-preview') {
    const id = clipTaunt(button.getAttribute('data-id'));
    if (!id || !emoteById(id).shop) return;
    emotePreview = id;
    note = '';
    previewAt = Date.now();
    render();
    return;
  }
  if (act === 'emote-replay') {
    if (!emotePreview) return;
    previewAt = Date.now();
    render();
    return;
  }
  if (act === 'emote-preview-close' || act === 'preview-card') {
    if (act === 'preview-card') return;
    emotePreview = '';
    render();
    return;
  }
  if (act === 'emote-buy') {
    const result = buyEmote(locker, clipTaunt(button.getAttribute('data-id')));
    locker = result.locker;
    note = result.note;
    emotePreview = '';
    render();
    return;
  }
  if (act === 'emote-pick') {
    const id = clipTaunt(button.getAttribute('data-id'));
    if (!id) return;
    if (!emoteOwned(id, locker.ownedEmotes)) {
      const emote = emoteById(id);
      note = emote.shop === 'gems'
        ? `${emote.name} se compra en la tienda premium.`
        : `${emote.name} se compra en la tienda.`;
      render();
      return;
    }
    const next = loadout(locker.emotes, locker.ownedEmotes);
    const other = next.indexOf(id);
    if (other !== emoteSlot) {
      if (other >= 0) next[other] = next[emoteSlot]!;
      next[emoteSlot] = id;
      locker = { ...locker, emotes: next };
      saveLocker(locker);
      emoteSlot = (emoteSlot + 1) % 4;
    }
    render();
    return;
  }
  if (act === 'taunt') {
    const id = clipTaunt(button.getAttribute('data-id'));
    if (!id) return;
    const now = Date.now();
    if (liveTaunt && liveTaunt.side === 'you' && now - liveTaunt.at < 700) return;
    armLiveTaunt('you', id, now, player.avatar);
    render();
    if (mode === 'online' && room) void room.poke(id, player.avatar).catch(() => undefined);
    return;
  }
  if (act === 'buddies') {
    screen = 'buddies';
    friendOpen = '';
    noticesOpen = false;
    note = '';
    render();
    void helloPlayer(player).then((synced) => {
      player = greet(synced);
      if (screen === 'buddies') render();
    });
    return;
  }
  if (act === 'friend-open') {
    friendOpen = button.getAttribute('data-code') || '';
    render();
    return;
  }
  if (act === 'rank-map') {
    const cups = Number(button.getAttribute('data-cups'));
    rankMap = {
      cups: Number.isFinite(cups) ? Math.max(0, Math.floor(cups)) : player.trophies,
      who: button.getAttribute('data-who') || player.name || 'Tú',
    };
    render();
    return;
  }
  if (act === 'rank-map-close' || act === 'rank-map-card') {
    if (act === 'rank-map-card') return;
    rankMap = null;
    render();
    return;
  }
  if (act === 'friend-close' || act === 'friend-card') {
    if (act === 'friend-card') return;
    friendOpen = '';
    render();
    return;
  }
  if (act === 'invite') {
    void inviteFriend(button.getAttribute('data-code') || '');
    return;
  }
  if (act === 'metrics') {
    noticesOpen = false;
    metricsOpen = !metricsOpen;
    if (!metricsOpen) {
      render();
      return;
    }
    meterNote = meter ? '' : 'Contando…';
    render();
    void loadGate(player).then((next) => {
      meter = next;
      meterNote = '';
      if (metricsOpen) render();
    }).catch(() => {
      meterNote = 'Ahora no se puede leer. Prueba en un momento.';
      if (metricsOpen) render();
    });
    return;
  }
  if (act === 'gate-close' || act === 'gate-card') {
    if (act === 'gate-card') return;
    metricsOpen = false;
    render();
    return;
  }
  if (act === 'bell') {
    metricsOpen = false;
    noticesOpen = !noticesOpen;
    render();
    if (noticesOpen) {
      void helloPlayer(player).then((synced) => {
        const next = greet(synced);
        player = screen === 'profile' ? { ...next, name: player.name, avatar: player.avatar } : next;
        if (noticesOpen) render();
      });
    }
    return;
  }
  if (act === 'notice-close' || act === 'notice-card') {
    if (act === 'notice-card') return;
    noticesOpen = false;
    render();
    return;
  }
  if (act === 'invite-accept') {
    void acceptInvite(button.getAttribute('data-id') || '');
    return;
  }
  if (act === 'invite-decline') {
    const id = button.getAttribute('data-id') || '';
    player = { ...player, inbox: player.inbox.filter((invite) => invite.id !== id) };
    savePlayer(player);
    render();
    void dropInvite(player, id).then((synced) => {
      player = synced;
      if (noticesOpen) render();
    });
    return;
  }
  if (act === 'profile') {
    screen = 'profile';
    note = '';
    render();
    const typed = player.name;
    void helloPlayer(player).then((synced) => {
      const next = greet(synced);
      player = { ...next, name: typed };
      name = typed.trim() || next.name;
      if (screen === 'profile' || screen === 'pick') render();
    });
    return;
  }
  if (act === 'profile-save') {
    const next = player.name.trim() || 'Jugador';
    player = { ...player, name: next };
    name = next;
    mates.a = next;
    savePlayer(player);
    note = 'Nombre guardado.';
    render();
    void helloPlayer(player).then((synced) => {
      player = greet(synced);
    });
    return;
  }
  if (act === 'copy-player') {
    void navigator.clipboard?.writeText(player.code).then(() => {
      note = 'Código copiado.';
      render();
    });
    return;
  }
  if (act === 'friend-add') {
    const code = friendDraft.trim();
    if (!code) {
      note = 'Escribe el código de tu amigo.';
      render();
      return;
    }
    note = 'Buscando ese código…';
    render();
    void addFriend(player, code).then((result) => {
      player = result.player;
      friendDraft = '';
      note = result.note;
      render();
    }).catch((error: unknown) => {
      note = error instanceof Error ? error.message : 'No se pudo agregar.';
      render();
    });
    return;
  }
  if (act === 'friend-remove') {
    const code = button.getAttribute('data-code') || '';
    friendOpen = '';
    note = 'Quitando…';
    render();
    void dropFriend(player, code).then((result) => {
      player = result.player;
      note = result.note;
      render();
    }).catch((error: unknown) => {
      note = error instanceof Error ? error.message : 'No se pudo quitar.';
      render();
    });
    return;
  }
  if (act === 'local') {
    screen = 'local';
    note = '';
    render();
    return;
  }
  if (act === 'npc-rank') playRankedLocal();
  if (act === 'npc-classic') playNpc('classic');
  if (act === 'npc-fx') playNpc('fx');
  if (act === 'npc-random') {
    const rules = rulesFromSeed(crypto.getRandomValues(new Uint32Array(1))[0]!);
    playNpc(rules);
    if (local) armReveal(rules, `local:${local.rng}`);
  }
  if (act === 'npc') playNpc('classic');
  if (act === 'online') openOnline();
  if (act === 'tournament') {
    screen = 'tournament';
    note = 'Una partida por ronda. La final corona al campeón.';
    render();
    return;
  }
  if (act === 'modes') {
    screen = 'modes';
    note = 'Estrella: eliges el número. Calavera: quita tu dado que más puntúa.';
    render();
    return;
  }
  if (act === 'events') {
    eventStake = null;
    screen = 'events';
    note = eventNote || 'Elige la mesa. La entrada sale de tus monedas.';
    eventNote = '';
    render();
    return;
  }
  if (act === 'event-play') {
    const kind = button.getAttribute('data-kind');
    if (kind === 'classic' || kind === 'random') playEvent(kind);
    return;
  }
  if (act === 'event-raise') {
    raiseEvent();
    return;
  }
  if (act === 'watch-ad') {
    openAd();
    return;
  }
  if (act === 'ad-close') {
    closeAd();
    return;
  }
  if (act === 'claim-ad') {
    claimAd();
    return;
  }
  if (act === 'cup-local') openBracket();
  if (act === 'bracket-back') {
    screen = 'tournament';
    note = 'Una partida por ronda. La final corona al campeón.';
    render();
    return;
  }
  if (act === 'bracket-play') playCupLocal();
  if (act === 'bracket-reset') {
    resetBracket(player.cups);
    cupNote = '';
    note = '';
    render();
    return;
  }
  if (act === 'bracket-open') {
    openBracket(true);
    return;
  }
  if (act === 'cup-online') {
    intent = 'cup';
    screen = 'online';
    const round = CUP_ROUNDS[Math.min(player.cupRound, CUP_ROUNDS.length - 1)]!;
    note = `Torneo · ${round.name}. Si ganas, subes de ronda.`;
    render();
    return;
  }
  if (act === 'mode-local') {
    intent = 'duo';
    duoLocal = true;
    screen = 'duo-names';
    note = 'Verde juega abajo. Rosa, arriba.';
    render();
    return;
  }
  if (act === 'mode-online') {
    intent = 'duo';
    duoLocal = false;
    screen = 'duo-names';
    note = 'Escribís los dos nombres y buscáis a la otra pareja.';
    render();
    return;
  }
  if (act === 'friend') {
    mode = 'online';
    screen = 'friend';
    note = intent === 'duo' ? 'Tu pareja va contigo en este móvil.' : '';
    render();
    return;
  }
  if (act === 'queue') {
    ranked = false;
    queueMode = null;
    beginQueue();
  }
  if (act === 'queue-wild') {
    ranked = false;
    queueMode = 'wild';
    beginQueue();
  }
  if (act === 'queue-rank') {
    ranked = true;
    queueMode = 'rank';
    beginQueue();
  }
  if (act === 'queue-stop') {
    stopQueue();
    ranked = false;
    queueMode = null;
    screen = intent === 'duo' ? 'duo-names' : 'online';
    render();
    return;
  }
  if (act === 'duo-start') playDuoLocal();
  if (act === 'to-online') {
    screen = intent === 'duo' ? 'duo-names' : 'online';
    render();
    return;
  }
  if (act === 'to-modes') {
    screen = 'modes';
    render();
    return;
  }
  if (act === 'choose') {
    const face = Number(button.getAttribute('data-face'));
    if (face >= 1 && face <= 6) chooseFace(face as NuckFace);
    return;
  }
  if (act === 'title') {
    player = equipTitle(player, button.getAttribute('data-id') || '');
    note = player.title ? `Llevas ${titleName(player.title)}.` : 'Sin título equipado.';
    render();
    void helloPlayer(player).then((synced) => {
      player = greet(synced);
    });
    return;
  }
  if (act === 'ranks') {
    screen = 'ranks';
    note = '';
    render();
    void refreshRanks();
    return;
  }
  if (act === 'rank-tab') {
    const tab = button.getAttribute('data-tab');
    if (tab === 'friends' || tab === 'life' || tab === 'month' || tab === 'trophies') rankTab = tab;
    render();
    return;
  }
  if (act === 'cup-home') {
    setRoom(null);
    mode = null;
    screen = 'tournament';
    note = cupNote || 'Cada ronda es una partida. Si ganas, subes.';
    render();
    return;
  }
  if (act === 'next-cup') {
    if (intent === 'cup' && mode === 'npc') {
      playCupLocal();
      return;
    }
    if (localPlay()) {
      if (!local?.series || seriesWinner(local)) {
        goPick();
        return;
      }
      const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
      const carried = local;
      resetVisuals();
      proof = null;
      local = continueMatch(carried, seed);
      render();
      scheduleFoe();
      return;
    }
    if (room?.role === 'host') {
      const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
      room.act({ kind: 'restart', seed });
    }
    return;
  }
  if (act === 'back') goPick();
  if (act === 'create') void createRoom();
  if (act === 'join') void joinRoom();
  if (act === 'leave') leave();
  if (act === 'restart-npc') restartNpc();
  if (act === 'rematch') {
    if (!room || room.mineRematch || rematchHold) return;
    rematchHold = true;
    render();
    void room.rematch().catch(() => {
      rematchHold = false;
      if (screen === 'play') render();
    });
    return;
  }
  if (act === 'rules') {
    const picked = button.getAttribute('data-rules');
    if (picked && room && isRules(picked)) room.pickRules(picked);
    return;
  }
  if (act === 'rule-local') {
    const picked = button.getAttribute('data-rules');
    if (isRules(picked) && picked !== 'classic' && picked !== 'fx') playNpc(picked);
    return;
  }
  if (act === 'tally-skip') {
    tallyAt = 1;
    render();
    return;
  }
  if (act === 'coin-ask') {
    coinAsk = true;
    armingWard = false;
    render();
    return;
  }
  if (act === 'coin-cancel') {
    coinAsk = false;
    render();
    return;
  }
  if (act === 'coin-call') {
    const call = button.getAttribute('data-call');
    if (call === 'cara' || call === 'cruz') usePower({ kind: 'coin', call });
    return;
  }
  if (act === 'veil') {
    usePower({ kind: 'veil' });
    return;
  }
  if (act === 'ward-arm') {
    armingWard = !armingWard;
    coinAsk = false;
    render();
    return;
  }
  if (act === 'keep') {
    const index = Number(button.getAttribute('data-index'));
    if (index === 0 || index === 1) keepFace(index);
    return;
  }
  if (act === 'start') startMatch();
  if (act === 'roll') roll();
  if (act === 'copy-code' && room) {
    void navigator.clipboard?.writeText(room.code).then(() => {
      note = 'Código copiado.';
      render();
    });
  }
  if (act === 'copy-link' && room) {
    void navigator.clipboard?.writeText(inviteUrl(room.code)).then(() => {
      note = 'Enlace copiado.';
      render();
    });
  }
  if (act === 'whatsapp' && room) {
    window.open(whatsAppUrl(room.code), '_blank', 'noopener');
  }
});

if (resume && seat) setRoom(NuckRoom.claim(seat.code, seat.token, seat.role));
render();
warmOffline();
void helloPlayer(player).then((synced) => {
  player = greet(synced);
  name = player.name;
  mates.a = player.name;
  if ((screen === 'pick' || screen === 'profile' || screen === 'buddies') && intro !== 'on') render();
  if (sessionStorage.getItem('nuck-visit') === '1') return;
  void countVisit(player).then((next) => {
    sessionStorage.setItem('nuck-visit', '1');
    meter = next;
    if (metricsOpen) render();
  }).catch(() => undefined);
});

window.setInterval(() => {
  if (document.hidden || intro === 'on' || screen === 'npc' || screen === 'play') return;
  void helloPlayer(player).then((synced) => {
    const before = player.inbox.map((invite) => invite.id).join();
    const next = greet(synced);
    player = screen === 'profile' ? { ...next, name: player.name, avatar: player.avatar } : next;
    if (screen !== 'profile') {
      name = player.name;
      mates.a = player.name;
    }
    const changed = player.inbox.map((invite) => invite.id).join() !== before;
    const typing = document.activeElement instanceof HTMLInputElement;
    if (!typing && intro !== 'on' && changed) render();
  });
}, 12000);

function warmOffline(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !('caches' in window)) return;
  void navigator.serviceWorker.register('/sw.js');
  const urls = [
    '/',
    '/index.html',
    '/manifest.webmanifest',
    '/favicon.svg',
    '/icon-192.png',
    '/icon-512.png',
    '/apple-touch-icon.png',
    '/dice-casino.wav',
  ];
  document.querySelectorAll<HTMLScriptElement>('script[src]').forEach((node) => {
    if (node.src) urls.push(node.src);
  });
  document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]').forEach((node) => {
    if (node.href && node.href.startsWith(location.origin)) urls.push(node.href);
  });
  void caches.open('nuck-shell-v1').then(async (cache) => {
    await Promise.all(urls.map((url) => cache.add(url).catch(() => undefined)));
  });
}
