/** Dibujos de las habilidades de Astucia: el ojo, la niebla, el blindaje y la moneda. */

const INK = '#1a120e';

/** El ojo que se abre, mira a los lados y se cierra de golpe. */
export function bigEyeSvg(): string {
  const almond = 'M10 60C38 16 74 6 100 6s62 10 90 54c-28 44-64 54-90 54S38 104 10 60z';
  return `<svg class="pw-eye" viewBox="0 0 200 120" aria-hidden="true">
    <defs>
      <radialGradient id="pw-iris"><stop offset=".28" stop-color="#fff3a8"/><stop offset=".55" stop-color="#ffb01f"/><stop offset=".8" stop-color="#e0448f"/><stop offset="1" stop-color="#5a1fb0"/></radialGradient>
      <radialGradient id="pw-white"><stop offset="0" stop-color="#fdf6ff"/><stop offset="1" stop-color="#b48ce8"/></radialGradient>
      <clipPath id="pw-lid"><path d="${almond}"/></clipPath>
    </defs>
    <path d="${almond}" fill="url(#pw-white)" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/>
    <g clip-path="url(#pw-lid)">
      <g class="pw-look">
        <circle cx="100" cy="60" r="44" fill="url(#pw-iris)" stroke="${INK}" stroke-width="5"/>
        <g stroke="#fff3a8" stroke-opacity=".5" stroke-width="2.5">${Array.from({ length: 14 }, (_, i) => `<path d="M100 38v-13" transform="rotate(${(i * 360) / 14} 100 60)"/>`).join('')}</g>
        <ellipse cx="100" cy="60" rx="9" ry="31" fill="${INK}"/>
        <circle cx="84" cy="42" r="8" fill="#fff"/><circle cx="114" cy="78" r="4" fill="#fff" fill-opacity=".8"/>
      </g>
      <path d="M0-4h200v34C150 8 50 8 0 30z" fill="#2a0f4a" fill-opacity=".45"/>
    </g>
    <path d="${almond}" fill="none" stroke="#c79bff" stroke-width="5" stroke-linejoin="round"/>
  </svg>`;
}

/** Niebla con ojos que parpadean. Tapa el tablero entero, sin dar pistas de lo que hay debajo. */
export function fogHtml(leaving = false, phase = 0): string {
  const peek = (x: number, y: number, size: number, wait: number): string => `<svg class="fog-eye" style="left:${x}%;top:${y}%;width:${size}px;--w:${wait}s" viewBox="0 0 40 24"><path d="M2 12C9 3 15 1 20 1s11 2 18 11c-7 9-13 11-18 11S9 21 2 12z" fill="#ffe98a" stroke="${INK}" stroke-width="2.5"/><ellipse cx="20" cy="12" rx="3.6" ry="8.5" fill="${INK}"/></svg>`;
  return `<div class="fog${leaving ? ' leave' : ''}" style="--ph:${-phase}ms" aria-hidden="true"><i></i><i></i><i></i>${peek(18, 24, 34, 0)}${peek(66, 48, 42, 1.3)}${peek(30, 74, 28, 2.4)}</div>`;
}

export function shieldSvg(cls = ''): string {
  return `<svg class="${cls}" viewBox="0 0 80 92" aria-hidden="true">
    <path d="M40 4 74 16v28c0 22-14 36-34 44C20 80 6 66 6 44V16z" fill="#eaf9ff" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M40 13 66 22v22c0 17-10 28-26 35z" fill="#1f7fd6"/><path d="M40 13 14 22v22c0 17 10 28 26 35z" fill="#58c4ff"/>
    <path d="M28 44v-7a12 12 0 0 1 24 0v7" fill="none" stroke="${INK}" stroke-width="12"/><path d="M28 44v-7a12 12 0 0 1 24 0v7" fill="none" stroke="#fff" stroke-width="5"/>
    <rect x="22" y="41" width="36" height="25" rx="6" fill="#ffd23a" stroke="${INK}" stroke-width="5"/><path d="M40 49v9" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
  </svg>`;
}

/** Mirilla para elegir la columna que se rompe. */
export function aimSvg(): string {
  return `<svg class="pw-aim" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke-linecap="round"><g stroke="${INK}" stroke-width="11"><circle cx="32" cy="32" r="19"/><path d="M32 6v13M32 45v13M6 32h13M45 32h13"/></g><g stroke="#ff4d5e" stroke-width="5"><circle cx="32" cy="32" r="19"/><path d="M32 6v13M32 45v13M6 32h13M45 32h13"/></g></g><circle cx="32" cy="32" r="4" fill="#fff"/></svg>`;
}

/** La moneda con canto. En la cara sale tu muñeco y en la cruz, un dado. */
export function coinHtml(face: 'cara' | 'cruz', doll: string, age: number): string {
  const rim = Array.from({ length: 7 }, (_, i) => `<i style="transform:translateZ(${i * 2 - 6}px)"></i>`).join('');
  return `<div class="pw-coin" style="--pa:${age}"><div class="pw-toss"><div class="pw-flip ${face}">${rim}<b class="heads">${doll}</b><b class="tails"><svg viewBox="0 0 60 60"><rect x="8" y="8" width="44" height="44" rx="11" fill="#fff" stroke="${INK}" stroke-width="5"/><g fill="${INK}"><circle cx="20" cy="20" r="4.6"/><circle cx="40" cy="20" r="4.6"/><circle cx="30" cy="30" r="4.6"/><circle cx="20" cy="40" r="4.6"/><circle cx="40" cy="40" r="4.6"/></g></svg></b></div></div><span class="pw-shadow"></span></div>`;
}
