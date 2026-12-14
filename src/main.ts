import './style.css';
import {
  boardScore, columnScore, foeNuckPick, newNuck, nuckPerspective, openColumns, placeNuck, rollNuck,
  type NuckBoard, type NuckFace, type NuckTable,
} from './game/nuck';
import { NuckRoom, inviteUrl, normalizeRoomCode, randomFace, whatsAppUrl } from './game/room';

type Screen = 'pick' | 'online' | 'room' | 'npc' | 'play';
type Mode = 'npc' | 'online' | null;

const app = document.querySelector<HTMLDivElement>('#app')!;
const params = new URLSearchParams(location.search);
const invite = normalizeRoomCode(params.get('nuck') || '');

let screen: Screen = invite ? 'online' : 'pick';
let mode: Mode = invite ? 'online' : null;
let name = localStorage.getItem('nuck-name') || 'Jugador';
let draft = invite || '';
let note = invite
  ? `Sala ${invite} lista. Escribe tu nombre y pulsa Entrar.`
  : 'Elige Vs NPC u Online.';
let busy = false;
let room: NuckRoom | null = null;
let local: NuckTable | null = null;
let rolling = false;
let tumble: NuckFace = 1;
let tumbleClock = 0;
let npcTimers: number[] = [];
let unsub: (() => void) | null = null;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function viewTable(): NuckTable | null {
  if (mode === 'npc') {
    if (!local) return null;
    return rolling
      ? { ...local, rolling: true, die: null, line: local.turn === 'you' ? 'Lanzas los huesos…' : 'El rival agita los huesos…' }
      : local;
  }
  if (!room?.table) return null;
  const raw = nuckPerspective(room.table, room.side);
  return rolling
    ? { ...raw, rolling: true, die: null, line: raw.turn === 'you' ? 'Lanzas los huesos…' : 'El rival agita los huesos…' }
    : raw;
}

function saveName(): void {
  localStorage.setItem('nuck-name', name.trim() || 'Jugador');
}

function clearNpcTimers(): void {
  npcTimers.forEach((id) => window.clearTimeout(id));
  npcTimers = [];
}

function setRoom(next: NuckRoom | null): void {
  unsub?.();
  room?.close();
  room = next;
  unsub = next?.onChange(() => {
    if (next.status === 'playing') screen = 'play';
    if (next.status === 'ended' && screen === 'play') note = next.notice || 'La partida terminó.';
    render();
  }) ?? null;
}

function clearInviteFromUrl(): void {
  if (!location.search.includes('nuck=')) return;
  const url = new URL(location.href);
  url.searchParams.delete('nuck');
  history.replaceState({}, '', url.pathname + url.search + url.hash);
}

function goPick(): void {
  stopTumble();
  clearNpcTimers();
  setRoom(null);
  local = null;
  mode = null;
  rolling = false;
  screen = 'pick';
  note = 'Elige Vs NPC u Online.';
  render();
}

function playNpc(): void {
  stopTumble();
  clearNpcTimers();
  setRoom(null);
  mode = 'npc';
  local = newNuck(crypto.getRandomValues(new Uint32Array(1))[0]);
  rolling = false;
  screen = 'npc';
  note = '';
  render();
}

function openOnline(): void {
  mode = 'online';
  screen = 'online';
  note = 'Crea una sala o escribe el código de un amigo.';
  render();
}

async function createRoom(): Promise<void> {
  if (busy) return;
  busy = true;
  note = 'Creando sala…';
  render();
  try {
    saveName();
    setRoom(null);
    const next = await NuckRoom.host(name);
    room = next;
    unsub = next.onChange(() => {
      if (next.status === 'playing') screen = 'play';
      render();
    });
    screen = 'room';
    note = 'Comparte el código o mándalo por WhatsApp.';
  } catch (error) {
    note = error instanceof Error ? error.message : 'No se pudo crear la sala.';
  } finally {
    busy = false;
    render();
  }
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
    setRoom(null);
    const next = await NuckRoom.join(code, name);
    room = next;
    unsub = next.onChange(() => {
      if (next.status === 'playing') screen = 'play';
      render();
    });
    screen = 'room';
    note = 'Dentro. Cuando estéis los dos, el anfitrión pulsa Jugar.';
    clearInviteFromUrl();
  } catch (error) {
    note = error instanceof Error ? error.message : 'No se pudo entrar.';
  } finally {
    busy = false;
    render();
  }
}

function leave(): void {
  if (mode === 'npc' || screen === 'online' || screen === 'room' || screen === 'play') {
    goPick();
    return;
  }
  goPick();
}

function restartNpc(): void {
  clearNpcTimers();
  stopTumble();
  rolling = false;
  local = newNuck(crypto.getRandomValues(new Uint32Array(1))[0]);
  render();
}

function startMatch(): void {
  if (!room?.start()) {
    note = room?.notice || 'Espera a que entre el rival.';
    render();
  }
}

function startTumble(): void {
  stopTumble();
  if (reduceMotion.matches) return;
  let tick = 0;
  tumbleClock = window.setInterval(() => {
    tick += 1;
    tumble = ((((tick * 3) % 6) + 1) as NuckFace);
    render();
  }, 70);
}

function stopTumble(): void {
  if (tumbleClock) window.clearInterval(tumbleClock);
  tumbleClock = 0;
}

function playRoll(commit: () => void): void {
  rolling = true;
  startTumble();
  render();
  const wait = reduceMotion.matches ? 120 : 1100;
  npcTimers.push(window.setTimeout(() => {
    stopTumble();
    rolling = false;
    commit();
    render();
  }, wait));
}

function queueFoe(): void {
  npcTimers.push(window.setTimeout(() => {
    if (!local || local.over || local.turn !== 'foe') return;
    playRoll(() => {
      if (!local) return;
      local = rollNuck({ ...local, rolling: false });
      tumble = local.die ?? 1;
      render();
      npcTimers.push(window.setTimeout(() => {
        if (!local || local.over || local.die === null || local.turn !== 'foe') return;
        const col = foeNuckPick(local);
        local = placeNuck(local, col);
        render();
        if (local && !local.over && local.turn === 'foe') queueFoe();
      }, reduceMotion.matches ? 80 : 420));
    });
  }, reduceMotion.matches ? 80 : 360));
}

function roll(): void {
  const table = viewTable();
  if (!table || rolling || table.over || table.turn !== 'you' || table.die !== null) return;
  if (mode === 'npc') {
    playRoll(() => {
      if (!local) return;
      local = rollNuck({ ...local, rolling: false });
      tumble = local.die ?? 1;
    });
    return;
  }
  if (!room) return;
  playRoll(() => {
    const face = randomFace();
    tumble = face;
    room?.act({ kind: 'roll', face });
  });
}

function place(col: number): void {
  const table = viewTable();
  if (!table || rolling || table.over || table.turn !== 'you' || table.die === null) return;
  if (!openColumns(table.you).includes(col)) return;
  if (mode === 'npc') {
    if (!local) return;
    local = placeNuck(local, col);
    render();
    if (local && !local.over && local.turn === 'foe') queueFoe();
    return;
  }
  room?.act({ kind: 'place', col });
}

function nextSlot(board: NuckBoard, col: number): number {
  return board[col].findIndex((face) => face === null);
}

function boardHtml(board: NuckBoard, opts: {
  rival?: boolean;
  clickable?: boolean;
  open?: number[];
  dieReady?: boolean;
}): string {
  const open = opts.open ?? [];
  return `
    <div class="felt ${opts.rival ? 'rival' : ''}">
      <div class="board">
        ${[0, 1, 2].map((col) => {
          const can = opts.clickable && opts.dieReady && open.includes(col);
          const cells = [2, 1, 0].map((row) => {
            const face = board[col][row];
            const target = can && nextSlot(board, col) === row ? ' target' : '';
            if (!face) return `<span class="slot${target}"></span>`;
            return `<span class="slot filled${target}"><span class="bone">${face}</span></span>`;
          }).join('');
          if (opts.clickable) {
            return `<button type="button" class="column${can ? ' open' : ''}" data-col="${col}" ${can ? '' : 'disabled'}>${cells}</button>`;
          }
          return `<div class="column">${cells}</div>`;
        }).join('')}
      </div>
    </div>
    <div class="colscores">${board.map((column) => `<small>${columnScore(column)}</small>`).join('')}</div>
  `;
}

function renderPick(): string {
  return `
    <section class="panel">
      <p class="note">Dos tableros, tres columnas y dados que se destruyen entre sí.</p>
      <div class="row">
        <button type="button" class="gold" data-act="npc">Vs NPC</button>
        <button type="button" data-act="online">Online</button>
      </div>
      <p class="tip">${escapeHtml(note)}</p>
    </section>
  `;
}

function renderOnline(): string {
  return `
    <section class="panel">
      <button type="button" class="ghost" data-act="back">← Volver</button>
      <label>Tu nombre
        <input id="name" maxlength="24" value="${escapeAttr(name)}" />
      </label>
      <div class="row">
        <button type="button" class="gold" data-act="create" ${busy ? 'disabled' : ''}>Crear sala</button>
      </div>
      <label>Código de sala
        <input id="code" maxlength="5" value="${escapeAttr(draft)}" placeholder="ABC12" />
      </label>
      <button type="button" data-act="join" ${busy ? 'disabled' : ''}>Entrar en la sala</button>
      <p class="note">${escapeHtml(note)}</p>
    </section>
  `;
}

function renderRoom(): string {
  if (!room) return renderOnline();
  return `
    <section class="panel">
      <button type="button" class="ghost" data-act="leave">← Salir</button>
      <p class="tip">Tu sala</p>
      <p class="code">${escapeHtml(room.code)}</p>
      <div class="row">
        <button type="button" data-act="copy-code">Copiar código</button>
        <button type="button" data-act="copy-link">Copiar enlace</button>
        <button type="button" class="gold" data-act="whatsapp">WhatsApp</button>
      </div>
      <ul class="seats">
        <li><span>Anfitrión</span><strong>${escapeHtml(room.hostName || '—')}</strong></li>
        <li class="${room.guestName ? '' : 'waiting'}"><span>Invitado</span><strong>${escapeHtml(room.guestName || 'Esperando…')}</strong></li>
      </ul>
      ${room.role === 'host'
        ? `<button type="button" class="gold" data-act="start" ${room.bothHere && !busy ? '' : 'disabled'}>Jugar</button>
           <p class="note">${room.bothHere ? 'Los dos estáis. Pulsa Jugar.' : 'Cuando tu amigo entre, se activará Jugar.'}</p>`
        : `<p class="note">${room.bothHere ? 'Esperando a que el anfitrión pulse Jugar…' : 'Conectado. Esperando al anfitrión…'}</p>`}
      <p class="tip">${escapeHtml(note || room.notice)}</p>
    </section>
  `;
}

function renderPlay(): string {
  const table = viewTable();
  if (!table) return mode === 'npc' ? renderPick() : renderRoom();
  const youScore = boardScore(table.you);
  const foeScore = boardScore(table.foe);
  const canRoll = !table.over && table.turn === 'you' && table.die === null && !rolling;
  const canPlace = !table.over && table.turn === 'you' && table.die !== null && !rolling;
  const open = openColumns(table.you);
  const foeLabel = mode === 'npc'
    ? 'Rival NPC'
    : (room?.role === 'host' ? (room.guestName || 'Rival') : (room?.hostName || 'Rival'));
  const dieFace = table.die ?? tumble;
  const endAction = mode === 'npc' ? 'restart-npc' : 'leave';
  const endLabel = mode === 'npc' ? 'Otra partida' : 'Menú';
  return `
    <div class="banner">
      <p class="line">${escapeHtml(table.line)}</p>
      <p class="tip">${escapeHtml(table.tip)}</p>
    </div>
    <div class="arena">
      <article class="side foe ${table.turn === 'foe' && !table.over ? 'active' : ''}">
        <header>
          <div>
            <p class="who">${escapeHtml(foeLabel)}</p>
            <h2>Tablero rival</h2>
          </div>
          <strong class="score">${foeScore}</strong>
        </header>
        ${boardHtml(table.foe, { rival: true })}
      </article>
      <div class="well">
        <div class="cup">
          <span class="bone hero ${table.rolling || rolling ? 'tumble' : ''}">${table.die || rolling ? dieFace : '·'}</span>
        </div>
        ${table.over
          ? `<button type="button" class="gold" data-act="${endAction}">${endLabel}</button>`
          : canRoll
            ? `<button type="button" class="gold" data-act="roll">Tirar huesos</button>`
            : `<p class="tip">${table.turn === 'foe' ? 'El rival juega…' : 'Toca una columna libre'}</p>`}
        <button type="button" class="ghost" data-act="leave">Salir</button>
      </div>
      <article class="side you ${table.turn === 'you' && !table.over ? 'active' : ''}">
        <header>
          <div>
            <p class="who">Tú</p>
            <h2>Tu tablero</h2>
          </div>
          <strong class="score">${youScore}</strong>
        </header>
        ${boardHtml(table.you, { clickable: true, open, dieReady: canPlace })}
      </article>
    </div>
    ${table.over ? `
      <footer class="result ${table.youWin ? 'win' : ''}">
        <strong>${table.draw ? 'Empate' : table.youWin ? 'Victoria' : 'Derrota'}</strong>
        <span>${youScore} — ${foeScore}</span>
      </footer>` : ''}
  `;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
}

function escapeAttr(value: string): string {
  return escapeHtml(value);
}

function body(): string {
  if (screen === 'pick') return renderPick();
  if (screen === 'online') return renderOnline();
  if (screen === 'room') return renderRoom();
  return renderPlay();
}

function render(): void {
  app.innerHTML = `
    <div class="shell">
      <header class="brand">
        <span class="mark" aria-hidden="true"></span>
        <p>Dados · online o NPC</p>
        <h1>Nuck</h1>
        <p class="lead">Tres columnas, caras que multiplican y destruyen las del rival.</p>
      </header>
      ${body()}
    </div>
  `;
}

app.addEventListener('input', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  if (target.id === 'name') name = target.value;
  if (target.id === 'code') draft = target.value.toUpperCase();
});

app.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLElement>('[data-act], [data-col]');
  if (!button) return;
  const act = button.getAttribute('data-act');
  const col = button.getAttribute('data-col');
  if (col !== null) {
    place(Number(col));
    return;
  }
  if (act === 'npc') playNpc();
  if (act === 'online') openOnline();
  if (act === 'back') goPick();
  if (act === 'create') void createRoom();
  if (act === 'join') void joinRoom();
  if (act === 'leave') leave();
  if (act === 'restart-npc') restartNpc();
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

render();
