/** Nuck — minijuego de dados al estilo Knucklebones (Cult of the Lamb). */

export type NuckFace = 1 | 2 | 3 | 4 | 5 | 6;
export type EffectFace = NuckFace | 'star' | 'skull';
export type NuckRules = 'classic' | 'fx' | 'gold' | 'king' | 'hand' | 'flash';

export const RULES: { id: NuckRules; name: string; line: string }[] = [
  { id: 'classic', name: 'Clásico', line: 'Del 1 al 6.' },
  { id: 'fx', name: 'Efectos', line: 'Estrella o calavera.' },
  { id: 'gold', name: 'Columna de oro', line: 'Una columna puntúa el doble.' },
  { id: 'king', name: 'Rey de columna', line: 'Cada columna se la queda quien sume más.' },
  { id: 'hand', name: 'Mano', line: 'Tiras dos dados y colocas uno.' },
  { id: 'flash', name: 'Relámpago', line: 'Dos dados por columna.' },
];

export function isRules(value: unknown): value is NuckRules {
  return value === 'classic' || value === 'fx' || value === 'gold' || value === 'king' || value === 'hand' || value === 'flash';
}

export function ruleName(rules: NuckRules): string {
  return RULES.find((item) => item.id === rules)?.name || 'Clásico';
}

export const MODE_POOL: NuckRules[] = ['classic', 'fx', 'gold', 'king', 'hand', 'flash'];

export function rulesFromSeed(seed: number): NuckRules {
  return MODE_POOL[(seed >>> 0) % MODE_POOL.length]!;
}

export function rulesFace(rules: NuckRules): NuckFace {
  const index = MODE_POOL.indexOf(rules);
  return ((index < 0 ? 0 : index) + 1) as NuckFace;
}
/** soft = muy fácil, easy = fácil, hard = difícil, brutal = muy difícil. */
export type CpuLevel = 'soft' | 'easy' | 'hard' | 'brutal';

export type NuckSide = 'you' | 'foe';
export type NuckColumn = [NuckFace | null, NuckFace | null, NuckFace | null];
export type NuckBoard = [NuckColumn, NuckColumn, NuckColumn];

export interface NuckSeries {
  you: number;
  foe: number;
  need: number;
}

export interface NuckDuo {
  you: [string, string];
  foe: [string, string];
  youAt: 0 | 1;
  foeAt: 0 | 1;
}

export interface NuckTable {
  you: NuckBoard;
  foe: NuckBoard;
  turn: NuckSide;
  die: EffectFace | null;
  rolling: boolean;
  over: boolean;
  youWin: boolean;
  draw: boolean;
  line: string;
  tip: string;
  last: { side: NuckSide; col: number; face: NuckFace; cleared: number } | null;
  rng: number;
  rules: NuckRules;
  /** Columna que puntúa doble en el modo columna de oro. */
  gold: 0 | 1 | 2;
  /** Dos dados a elegir en el modo mano. */
  offer: [NuckFace, NuckFace] | null;
  series: NuckSeries | null;
  duo: NuckDuo | null;
}

export interface NuckSetup {
  rules?: NuckRules;
  series?: NuckSeries | null;
  duo?: NuckDuo | null;
}

export function isPip(face: EffectFace | null): face is NuckFace {
  return typeof face === 'number';
}

const TIPS = [
  'Coloca el dado en una columna con hueco.',
  'Misma cara en la misma columna multiplica tu puntuación.',
  'Si el rival tiene esa cara en la misma columna, se la destruyes.',
  'Gana quien sume más al llenarse ambos tableros.',
];

export function emptyBoard(): NuckBoard {
  return [
    [null, null, null],
    [null, null, null],
    [null, null, null],
  ];
}

export function newNuck(seed = Date.now() >>> 0, setup: NuckSetup = {}): NuckTable {
  const rules = setup.rules ?? 'classic';
  const rng = seed || 1;
  const gold = (rng % 3) as 0 | 1 | 2;
  const goldName = ['izquierda', 'del centro', 'derecha'][gold];
  return {
    you: emptyBoard(),
    foe: emptyBoard(),
    turn: 'you',
    die: null,
    rolling: false,
    over: false,
    youWin: false,
    draw: false,
    line: setup.duo
      ? '2 vs 2. El dado puede ser estrella o calavera.'
      : rules === 'fx'
        ? 'Estrella: eliges el número. Calavera: quita tu dado que más puntúa.'
        : rules === 'gold'
          ? `Columna de oro: la ${goldName} puntúa el doble.`
          : rules === 'king'
            ? 'Rey de columna: cada columna se la queda quien sume más.'
            : rules === 'hand'
              ? 'Mano: tiras dos dados y colocas uno. El otro se descarta.'
              : rules === 'flash'
                ? 'Relámpago: dos dados por columna.'
                : 'Nuck: tira y coloca. Las caras iguales en columna pesan más.',
    tip: TIPS[0],
    last: null,
    rng,
    rules,
    gold,
    offer: null,
    series: setup.series ?? null,
    duo: setup.duo ?? null,
  };
}

export function continueMatch(table: NuckTable, seed: number): NuckTable {
  return newNuck(seed, {
    rules: table.rules,
    series: table.series,
    duo: table.duo ? { ...table.duo, youAt: 0, foeAt: 0 } : null,
  });
}

export function seriesWinner(table: NuckTable): NuckSide | null {
  if (!table.series) return null;
  if (table.series.you >= table.series.need) return 'you';
  if (table.series.foe >= table.series.need) return 'foe';
  return null;
}

export function activeName(table: NuckTable): string | null {
  if (!table.duo) return null;
  return table.turn === 'you' ? table.duo.you[table.duo.youAt] : table.duo.foe[table.duo.foeAt];
}

export function columnScore(column: NuckColumn): number {
  const counts = new Map<NuckFace, number>();
  for (const face of column) {
    if (face) counts.set(face, (counts.get(face) ?? 0) + 1);
  }
  let total = 0;
  for (const face of column) {
    if (face) total += face * (counts.get(face) ?? 1);
  }
  return total;
}

export function boardScore(board: NuckBoard): number {
  return board.reduce((sum, column) => sum + columnScore(column), 0);
}

export function columnCap(rules: NuckRules): number {
  return rules === 'flash' ? 2 : 3;
}

export function columnOpen(column: NuckColumn, cap = 3): boolean {
  let filled = 0;
  for (let row = 0; row < cap; row += 1) if (column[row]) filled += 1;
  return filled < cap;
}

export function openColumns(board: NuckBoard, rules: NuckRules = 'classic'): number[] {
  const cap = columnCap(rules);
  return board.flatMap((column, index) => (columnOpen(column, cap) ? [index] : []));
}

export function boardFull(board: NuckBoard, rules: NuckRules = 'classic'): boolean {
  return openColumns(board, rules).length === 0;
}

export function scoreBoards(rules: NuckRules, gold: 0 | 1 | 2, you: NuckBoard, foe: NuckBoard): { you: number; foe: number } {
  if (rules === 'king') {
    let yours = 0;
    let theirs = 0;
    for (let col = 0; col < 3; col += 1) {
      const a = columnScore(you[col]!);
      const b = columnScore(foe[col]!);
      if (a > b) yours += a;
      else if (b > a) theirs += b;
    }
    return { you: yours, foe: theirs };
  }
  const scale = (board: NuckBoard) => board.reduce((sum, column, col) => {
    const pts = columnScore(column);
    return sum + (rules === 'gold' && gold === col ? pts * 2 : pts);
  }, 0);
  return { you: scale(you), foe: scale(foe) };
}

function nextRng(rng: number): number {
  return (Math.imul(rng, 1664525) + 1013904223) >>> 0;
}

const FX_BAG: EffectFace[] = [1, 2, 3, 4, 5, 6, 'star', 'skull'];

function faceFromRng(rng: number, rules: NuckRules): EffectFace {
  const mixed = Math.imul(rng ^ (rng >>> 16), 0x7feb352d) >>> 0;
  if (rules === 'fx') return FX_BAG[mixed % FX_BAG.length]!;
  return ((mixed % 6) + 1) as NuckFace;
}

export function rollNuck(table: NuckTable): NuckTable {
  if (table.over || table.die !== null) return table;
  const rng = nextRng(table.rng);
  // The low bits of this generator flip every step, so `rng % 6` alternates odd and even.
  return setNuckDie({ ...table, rng }, faceFromRng(rng, table.rules));
}

/** La tirada online sale aquí. El móvil no elige la cara. En mano salen dos dados. */
export function serverRoll(table: NuckTable): NuckTable {
  if (table.over || table.die !== null || table.offer) return table;
  if (table.rules === 'hand') {
    const rng1 = nextRng(table.rng);
    const rng2 = nextRng(rng1);
    const a = faceFromRng(rng1, 'classic');
    const b = faceFromRng(rng2, 'classic');
    if (!isPip(a) || !isPip(b)) return table;
    return offerHand({ ...table, rng: rng2 }, a, b);
  }
  return rollNuck(table);
}

/** Aplica una cara ya conocida (online o animación). */
export function setNuckDie(table: NuckTable, die: EffectFace): NuckTable {
  if (table.over || table.die !== null) return table;
  if (isPip(die) && (die < 1 || die > 6)) return table;
  if (!isPip(die) && table.rules !== 'fx') return table;
  const who = activeName(table);
  let line: string;
  if (die === 'star') line = who ? `${who}: estrella. Elige el número.` : 'Estrella. Elige el número.';
  else if (die === 'skull') line = who ? `${who}: calavera. Se lleva su dado que más puntúa.` : 'Calavera. Se lleva el dado que más te puntúa.';
  else line = who ? `${who} saca un ${die}. Elige columna.` : table.turn === 'you' ? `Te ha salido un ${die}. Elige columna.` : `El rival tira un ${die}…`;
  return {
    ...table,
    die,
    rolling: false,
    tip: die === 'star' ? 'Elige del 1 al 6.' : die === 'skull' ? 'La calavera mira tu tablero.' : TIPS[table.turn === 'you' ? 0 : 2],
    line,
  };
}

export type NuckMove =
  | { kind: 'roll'; face: EffectFace; mate?: NuckFace }
  | { kind: 'keep'; index: 0 | 1 }
  | { kind: 'place'; col: number }
  | { kind: 'choose'; face: NuckFace }
  | { kind: 'skull' }
  | { kind: 'restart'; seed: number };

export function applyNuckMove(table: NuckTable, side: NuckSide, move: NuckMove): NuckTable {
  if (move.kind === 'restart') {
    if (!table.over || !table.series || seriesWinner(table)) return table;
    return continueMatch(table, move.seed);
  }
  if (table.over || table.turn !== side) return table;
  if (move.kind === 'roll') {
    if (table.die !== null || table.rolling || table.offer) return table;
    if (table.rules === 'hand') {
      if (!isPip(move.face) || !isPip(move.mate)) return table;
      return offerHand(table, move.face, move.mate);
    }
    return setNuckDie(table, move.face);
  }
  if (move.kind === 'keep') return keepDie(table, move.index);
  if (move.kind === 'choose') return chooseNumber(table, move.face);
  if (move.kind === 'skull') return applySkull(table);
  return placeNuck(table, move.col);
}

/** Vista local: el jugador actual siempre es `you` abajo. */
export function nuckPerspective(table: NuckTable, side: NuckSide): NuckTable {
  if (side === 'you') return table;
  const flip = (value: NuckSide): NuckSide => (value === 'you' ? 'foe' : 'you');
  const last = table.last;
  return {
    ...table,
    you: table.foe,
    foe: table.you,
    turn: flip(table.turn),
    youWin: table.over && !table.draw && !table.youWin,
    last: last && { ...last, side: flip(last.side) },
    line: table.line,
    series: table.series
      ? { you: table.series.foe, foe: table.series.you, need: table.series.need }
      : null,
    duo: table.duo
      ? { you: table.duo.foe, foe: table.duo.you, youAt: table.duo.foeAt, foeAt: table.duo.youAt }
      : null,
  };
}

/** Starts a short rolling beat before the face is revealed (UI can call rollNuck after). */
export function beginRoll(table: NuckTable): NuckTable {
  if (table.over || table.die !== null || table.rolling) return table;
  return { ...table, rolling: true, line: table.turn === 'you' ? 'Lanzas los huesos…' : 'El rival agita los huesos…', tip: TIPS[0] };
}

export function placeNuck(table: NuckTable, col: number): NuckTable {
  if (table.over || table.die === null || table.rolling) return table;
  if (col < 0 || col > 2) return table;
  const side = table.turn;
  const own = cloneBoard(table[side]);
  if (!columnOpen(own[col], columnCap(table.rules))) {
    return { ...table, line: 'Esa columna está llena. Elige otra.' };
  }
  const face = table.die;
  if (!isPip(face)) return table;
  const slot = own[col].findIndex((cell) => cell === null);
  own[col][slot] = face;

  const otherSide: NuckSide = side === 'you' ? 'foe' : 'you';
  const other = cloneBoard(table[otherSide]);
  let cleared = 0;
  other[col] = other[col].map((cell) => {
    if (cell === face) {
      cleared += 1;
      return null;
    }
    return cell;
  }) as NuckColumn;
  // Compact remaining dice toward the bottom of the column.
  other[col] = packColumn(other[col]);

  const next: NuckTable = {
    ...table,
    [side]: own,
    [otherSide]: other,
    die: null,
    rolling: false,
    last: { side, col, face, cleared },
    tip: cleared ? TIPS[2] : TIPS[1],
    line: cleared
      ? `${side === 'you' ? 'Destruyes' : 'El rival destruye'} ${cleared}×${face} en la columna ${col + 1}.`
      : `${side === 'you' ? 'Colocas' : 'El rival coloca'} un ${face} en la columna ${col + 1}.`,
  };

  return handoff(next, next.line, next.tip);
}

export function offerHand(table: NuckTable, a: NuckFace, b: NuckFace): NuckTable {
  if (table.over || table.die !== null || table.offer) return table;
  const who = activeName(table);
  return {
    ...table,
    offer: [a, b],
    rolling: false,
    die: null,
    tip: 'Elige uno. El otro se descarta.',
    line: who ? `${who} elige entre ${a} y ${b}.` : `Te salen ${a} y ${b}. Elige uno.`,
  };
}

export function keepDie(table: NuckTable, index: 0 | 1): NuckTable {
  if (table.over || !table.offer) return table;
  const face = table.offer[index];
  return setNuckDie({ ...table, offer: null }, face);
}

function sway(seed: number, salt: number): number {
  let x = (seed ^ salt) >>> 0;
  x ^= x << 13;
  x >>>= 0;
  x ^= x >>> 17;
  x ^= x << 5;
  return x >>> 0;
}

function filledDice(table: NuckTable): number {
  return table.you.flat().filter(Boolean).length + table.foe.flat().filter(Boolean).length;
}

/** Qué dado se queda el rival en el modo mano. El dado ya salió al azar. */
export function foeKeepIndex(table: NuckTable, level: CpuLevel = 'hard'): 0 | 1 {
  if (!table.offer) return 0;
  const roll = sway(table.rng, filledDice(table) * 19 + 3);
  if (level === 'soft') return (roll % 2) as 0 | 1;
  if (level === 'easy' && roll % 2 === 0) return ((roll >>> 3) % 2) as 0 | 1;
  let best: 0 | 1 = 0;
  let bestScore = -Infinity;
  for (const index of [0, 1] as const) {
    const face = table.offer[index];
    const ready = { ...table, die: face, offer: null };
    for (const col of openColumns(ready.foe, ready.rules)) {
      const trial = placeNuck(ready, col);
      const cleared = trial.last?.face === face ? trial.last.cleared : 0;
      const scored = scoreBoards(trial.rules, trial.gold, trial.you, trial.foe);
      const score = scored.foe * 3 + cleared * face * 8 - scored.you * 2;
      if (score > bestScore) {
        bestScore = score;
        best = index;
      }
    }
  }
  return best;
}

export function chooseNumber(table: NuckTable, face: NuckFace): NuckTable {
  if (table.over || table.die !== 'star' || face < 1 || face > 6) return table;
  const who = activeName(table);
  return {
    ...table,
    die: face,
    tip: TIPS[0],
    line: who ? `${who} convierte la estrella en un ${face}.` : `Estrella: eliges un ${face}. Elige columna.`,
  };
}

export function applySkull(table: NuckTable): NuckTable {
  if (table.over || table.die !== 'skull') return table;
  const side = table.turn;
  const own = cloneBoard(table[side]);
  const hit = bestScoringDie(own);
  const who = activeName(table);
  if (!hit) {
    return handoff(
      { ...table, [side]: own },
      who ? `${who} saca calavera, pero no tiene dados.` : 'Calavera, y el tablero está vacío.',
      'La calavera pasa el turno.',
    );
  }
  own[hit.col][hit.row] = null;
  own[hit.col] = packColumn(own[hit.col]);
  const line = who
    ? `La calavera le quita a ${who} el ${hit.face} (${hit.worth} pts).`
    : side === 'you'
      ? `La calavera te quita el ${hit.face} (${hit.worth} pts).`
      : `La calavera le quita al rival el ${hit.face} (${hit.worth} pts).`;
  return handoff(
    { ...table, [side]: own, last: null },
    line,
    'Se va el dado que más puntos daba.',
  );
}

export function finish(table: NuckTable): NuckTable {
  const scored = scoreBoards(table.rules, table.gold, table.you, table.foe);
  const you = scored.you;
  const foe = scored.foe;
  const draw = you === foe;
  const youWin = you > foe;
  let series = table.series;
  if (series && !draw) {
    series = { ...series, you: series.you + (youWin ? 1 : 0), foe: series.foe + (youWin ? 0 : 1) };
  }
  const cup = series ? ` Torneo ${series.you}–${series.foe}.` : '';
  return {
    ...table,
    over: true,
    draw,
    youWin,
    series,
    die: null,
    offer: null,
    rolling: false,
    tip: TIPS[3],
    line: draw
      ? `Empate ${you}–${foe}.${series ? ' El punto se repite.' : ''}`
      : youWin
        ? `Victoria ${you}–${foe}.${cup}`
        : `Derrota ${you}–${foe}.${cup}`,
  };
}

export function foeNuckPick(table: NuckTable, level: CpuLevel = 'hard', legend = false): number {
  const die = table.die;
  if (!isPip(die)) return 0;
  const options = openColumns(table.foe, table.rules);
  if (!options.length) return 0;
  const roll = sway(table.rng, filledDice(table) * 131 + die * 17);
  if (level === 'soft' && roll % 5 < 3) return options[roll % options.length]!;
  if (level === 'easy' && roll % 4 === 0) return options[roll % options.length]!;
  const clearW = legend ? 18 : level === 'brutal' ? 12 : level === 'hard' ? 8 : 4;
  const oppW = legend ? 6 : level === 'brutal' ? 4 : level === 'hard' ? 2 : 1;
  let best = options[0]!;
  let bestScore = -Infinity;
  for (const col of options) {
    const trial = placeNuck(table, col);
    const cleared = trial.last?.cleared ?? 0;
    const scored = scoreBoards(trial.rules, trial.gold, trial.you, trial.foe);
    const wobble = level === 'hard' && !legend ? (table.rng + col * 17) % 5 : 0;
    const score = scored.foe * 3 + cleared * die * clearW - scored.you * oppW + wobble;
    if (score > bestScore) {
      bestScore = score;
      best = col;
    }
  }
  return best;
}

/** Cara que más le conviene al rival cuando saca estrella. El dado sigue saliendo al azar. */
export function foeBestFace(table: NuckTable, level: CpuLevel = 'hard'): NuckFace {
  const options = openColumns(table.foe, table.rules);
  if (!options.length) return 1;
  const roll = sway(table.rng, filledDice(table) * 41 + 7);
  if (level === 'soft' || (level === 'easy' && roll % 2 === 0)) return ((roll % 6) + 1) as NuckFace;
  let best: NuckFace = 1;
  let bestScore = -Infinity;
  for (const face of [1, 2, 3, 4, 5, 6] as NuckFace[]) {
    for (const col of options) {
      const trial = placeNuck({ ...table, die: face }, col);
      const cleared = trial.last?.face === face ? trial.last.cleared : 0;
      const scored = scoreBoards(trial.rules, trial.gold, trial.you, trial.foe);
      const score = scored.foe * 3 + cleared * face * 8 - scored.you * 2;
      if (score > bestScore) {
        bestScore = score;
        best = face;
      }
    }
  }
  return best;
}

function handoff(table: NuckTable, line: string, tip: string): NuckTable {
  const duo = bumpDuo(table);
  const next = { ...table, duo, die: null, rolling: false, line, tip };
  if (boardFull(next.you, next.rules) && boardFull(next.foe, next.rules)) return finish(next);
  const nextTurn: NuckSide = table.turn === 'you' ? 'foe' : 'you';
  if (openColumns(next[nextTurn], next.rules).length === 0) {
    if (openColumns(next[table.turn], next.rules).length === 0) return finish(next);
    return { ...next, turn: table.turn, line: `${line} El otro tablero está lleno: seguís vosotros.` };
  }
  return { ...next, turn: nextTurn };
}

function bumpDuo(table: NuckTable): NuckDuo | null {
  if (!table.duo) return null;
  if (table.turn === 'you') return { ...table.duo, youAt: table.duo.youAt === 0 ? 1 : 0 };
  return { ...table.duo, foeAt: table.duo.foeAt === 0 ? 1 : 0 };
}

function bestScoringDie(board: NuckBoard): { col: number; row: number; face: NuckFace; worth: number } | null {
  let best: { col: number; row: number; face: NuckFace; worth: number } | null = null;
  for (let col = 0; col < 3; col += 1) {
    const counts = new Map<NuckFace, number>();
    for (const face of board[col]!) {
      if (face) counts.set(face, (counts.get(face) ?? 0) + 1);
    }
    for (let row = 2; row >= 0; row -= 1) {
      const face = board[col]![row];
      if (!face) continue;
      const worth = face * (counts.get(face) ?? 1);
      if (!best || worth > best.worth || (worth === best.worth && face > best.face)) {
        best = { col, row, face, worth };
      }
    }
  }
  return best;
}

function packColumn(column: NuckColumn): NuckColumn {
  const filled = column.filter((face): face is NuckFace => face !== null);
  return [filled[0] ?? null, filled[1] ?? null, filled[2] ?? null];
}

function cloneBoard(board: NuckBoard): NuckBoard {
  return board.map((column) => [...column] as NuckColumn) as NuckBoard;
}
