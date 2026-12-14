// Hella Bumps by The Cynic Project. CC0 dance track for a menu. Not a copy of another song.

import { pokeAudio, soundOn } from './beat';

const SRC = '/music/hella-bumps.mp3';
const TITLE = 'Hella Bumps';

let audio: HTMLAudioElement | null = null;
let wanted = false;

function element(): HTMLAudioElement {
  if (audio) return audio;
  audio = new Audio(SRC);
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0.72;
  return audio;
}

export function lobbyLabel(): string {
  return soundOn() ? TITLE : 'Música en pausa';
}

function paint(): void {
  const node = document.querySelector('[data-lobby-title]');
  if (node) node.textContent = lobbyLabel();
}

export function syncLobby(live: boolean): void {
  wanted = live && soundOn();
  paint();
  if (!wanted) {
    audio?.pause();
    return;
  }
  pokeAudio();
  const el = element();
  if (!el.paused) return;
  void el.play().catch(() => {});
}

export function nudgeLobby(): void {
  if (!wanted) return;
  const el = element();
  if (!el.paused) return;
  void el.play().catch(() => {});
}
