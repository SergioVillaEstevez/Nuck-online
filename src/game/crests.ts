/** Escudos de rango y el icono de trofeo. Todo en SVG, sin imágenes sueltas. */

function medal(id: string, rim: string, face: string, mark: string): string {
  return `<svg class="crest crest-${id}" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="34" r="26" fill="${rim}" stroke="#1a120e" stroke-width="3"/>
    <circle cx="32" cy="34" r="20" fill="${face}" stroke="#1a120e" stroke-width="2"/>
    <path d="M22 10h20l-3 8H25z" fill="${rim}" stroke="#1a120e" stroke-width="2"/>
    ${mark}
    <path d="M24 18c6-4 10-4 16 0" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/>
  </svg>`;
}

const MARKS: Record<string, [string, string, string]> = {
  plastico: ['#d7e4ee', '#f4fbff', '<rect x="24" y="28" width="16" height="14" rx="3" fill="#9fd0ea" stroke="#1a120e" stroke-width="2"/><path d="M27 32h10" stroke="#fff" stroke-width="2"/>'],
  madera: ['#8a5a32', '#e7c39a', '<path d="M32 26v16M32 34c-6-1-8 4-8 4M32 30c6-2 9 3 9 3" fill="none" stroke="#5c3a22" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="24" r="3" fill="#2f6b3a" stroke="#1a120e"/>'],
  hierro: ['#6e7782', '#c5ccd4', '<rect x="22" y="30" width="20" height="12" rx="2" fill="#8b949e" stroke="#1a120e" stroke-width="2"/><circle cx="26" cy="36" r="1.6" fill="#1a120e"/><circle cx="38" cy="36" r="1.6" fill="#1a120e"/><path d="M30 24h4v6h-4z" fill="#4a5158" stroke="#1a120e"/>'],
  bronce: ['#a86b32', '#e7a15a', '<path d="M32 24l2.2 5.2 5.6.5-4.2 3.6 1.3 5.4L32 35.6 27.1 38.7l1.3-5.4-4.2-3.6 5.6-.5z" fill="#fff1c4" stroke="#1a120e" stroke-width="1.4"/>'],
  plata: ['#b9c0cc', '#f2f4f8', '<path d="M32 24l2 4.6 5 .4-3.8 3.2 1.2 4.8L32 34.4 27.6 37l1.2-4.8-3.8-3.2 5-.4z" fill="#fff" stroke="#1a120e" stroke-width="1.4"/><circle cx="32" cy="40" r="2" fill="#9aa3b2"/>'],
  oro: ['#e2a51a', '#ffe08a', '<path d="M22 36h20v4H22zM23 36l3-8 3 5 3-7 3 7 3-5 3 8" fill="#fff6c8" stroke="#1a120e" stroke-width="1.6" stroke-linejoin="round"/>'],
  perla: ['#d7b4e8', '#f7e9ff', '<path d="M22 40c4-8 16-8 20 0" fill="#f3d2ea" stroke="#1a120e" stroke-width="1.6"/><circle cx="32" cy="32" r="5" fill="#fff" stroke="#1a120e" stroke-width="1.6"/><circle cx="30.5" cy="30.5" r="1.3" fill="#fff"/>'],
  diamante: ['#7ec8e8', '#e7f7ff', '<path d="M32 24l8 8-8 12-8-12z" fill="#b9ecff" stroke="#1a120e" stroke-width="1.8"/><path d="M24 32h16M32 24v16" stroke="#fff" stroke-width="1.2"/>'],
  esmeralda: ['#1f8a4c', '#b6f3c9', '<path d="M32 24l7 6-7 12-7-12z" fill="#3ecf78" stroke="#1a120e" stroke-width="1.8"/><path d="M25 30h14" stroke="#e9ffe8" stroke-width="1.4"/>'],
  legendario: ['#ff4d8d', '#ffe08a', '<path d="M20 34c4-8 8-8 12 0 4-8 8-8 12 0v6H20z" fill="#fff" stroke="#1a120e" stroke-width="1.6"/><path d="M26 28l6-8 6 8" fill="#ff4d8d" stroke="#1a120e" stroke-width="1.4"/><circle cx="32" cy="22" r="2" fill="#fff6c8" stroke="#1a120e"/>'],
};

export function crestSvg(id: string): string {
  const mark = MARKS[id] ?? MARKS.plastico!;
  return medal(id, mark[0], mark[1], mark[2]);
}

export function trophySvg(): string {
  return `<svg class="trophy-ico" viewBox="0 0 32 32" aria-hidden="true">
    <path fill="#ffe08a" stroke="#1a120e" stroke-width="1.6" stroke-linejoin="round" d="M10 4h12v2c0 5.2-2.4 8.4-6 9.2C12.4 14.4 10 11.2 10 6V4z"/>
    <path fill="none" stroke="#1a120e" stroke-width="1.6" stroke-linecap="round" d="M10 7H6.2A3.2 3.2 0 0 0 10 12.2M22 7h3.8A3.2 3.2 0 0 1 22 12.2"/>
    <path fill="#e0a36a" stroke="#1a120e" stroke-width="1.6" d="M14 16h4v4h-4zM11 20h10v2.4H11zM8.5 23.4h15V26h-15z"/>
    <circle cx="16" cy="9" r="1.3" fill="#fff6e8"/>
  </svg>`;
}
