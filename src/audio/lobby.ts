// Lobby playlist. Royalty-free instrumentals by ziniyeons (NiftyShelf).
// Credit stays on screen. These are not copies of commercial songs.
// Pastel Skyline Funk: https://niftyshelf.com/music/pastel-skyline-funk/
// Summer Festival Taiko: https://niftyshelf.com/music/summer-festival-taiko/
// Mehandi aur Dhol: https://niftyshelf.com/music/mehandi-aur-dhol/

import { pokeAudio, soundOn } from './beat';

const TRACKS = [
  { src: '/music/pastel-skyline-funk.mp3', title: 'Pastel Skyline Funk · ziniyeons' },
  { src: '/music/summer-festival-taiko.mp3', title: 'Summer Festival Taiko · ziniyeons' },
  { src: '/music/mehandi-aur-dhol.mp3', title: 'Mehandi aur Dhol · ziniyeons' },
];

let audio: HTMLAudioElement | null = null;
let index = 0;
let wanted = false;

function element(): HTMLAudioElement {
  if (audio) return audio;
  audio = new Audio(TRACKS[0].src);
  audio.preload = 'auto';
  audio.volume = 0.72;
  audio.addEventListener('ended', () => {
    index = (index + 1) % TRACKS.length;
    playCurrent();
  });
  return audio;
}

export function lobbyLabel(): string {
  return soundOn() ? TRACKS[index].title : 'Música en pausa';
}

function paint(): void {
  const node = document.querySelector('[data-lobby-title]');
  if (node) node.textContent = lobbyLabel();
}

function playCurrent(): void {
  const el = element();
  const track = TRACKS[index];
  if (!el.src.endsWith(track.src)) el.src = track.src;
  paint();
  if (!wanted) {
    el.pause();
    return;
  }
  pokeAudio();
  if (!el.paused) return;
  void el.play().catch(() => {});
}

export function syncLobby(live: boolean): void {
  wanted = live && soundOn();
  if (!wanted) {
    paint();
    audio?.pause();
    return;
  }
  playCurrent();
}

export function nudgeLobby(): void {
  if (!wanted) return;
  playCurrent();
}
