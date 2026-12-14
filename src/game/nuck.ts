/** Nuck — minijuego de dados al estilo Knucklebones (Cult of the Lamb). */

export type NuckFace = 1 | 2 | 3 | 4 | 5 | 6;
export type NuckSide = 'you' | 'foe';
export type NuckColumn = [NuckFace | null, NuckFace | null, NuckFace | null];
export type NuckBoard = [NuckColumn, NuckColumn, NuckColumn];

export interface NuckTable {
  you: NuckBoard;
  foe: NuckBoard;
  turn: NuckSide;
  die: NuckFace | null;
  rolling: boolean;
  over: boolean;
  youWin: boolean;
  draw: boolean;
  line: string;
  tip: string;
  last: { side: NuckSide; col: number; face: NuckFace; cleared: number } | null;
  rng: number;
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

export function newNuck(seed = Date.now() >>> 0): NuckTable {
  return {
    you: emptyBoard(),
    foe: emptyBoard(),
    turn: 'you',
    die: null,
    rolling: false,
    over: false,
    youWin: false,
    draw: false,
    line: 'Nuck: tira y coloca. Las caras iguales en columna pesan más.',
    tip: TIPS[0],
    last: null,
    rng: seed || 1,
  };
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

export function columnOpen(column: NuckColumn): boolean {
  return column.some((face) => face === null);
}

export function openColumns(board: NuckBoard): number[] {
  return board.flatMap((column, index) => (columnOpen(column) ? [index] : []));
}

export function boardFull(board: NuckBoard): boolean {
  return openColumns(board).length === 0;
}

function nextRng(rng: number): number {
  return (Math.imul(rng, 1664525) + 1013904223) >>> 0;
}

export function rollNuck(table: NuckTable): NuckTable {
  if (table.over || table.die !== null) return table;
  const rng = nextRng(table.rng);
  return setNuckDie({ ...table, rng }, ((rng % 6) + 1) as NuckFace);
}

/** Aplica una cara ya conocida (online o animación). */
export function setNuckDie(table: NuckTable, die: NuckFace): NuckTable {
  if (table.over || table.die !== null || die < 1 || die > 6) return table;
  return {
    ...table,
    die,
    rolling: false,
    tip: TIPS[table.turn === 'you' ? 0 : 2],
    line: table.turn === 'you'
      ? `Te ha salido un ${die}. Elige columna.`
      : `El rival tira un ${die}…`,
  };
}

export type NuckMove = { kind: 'roll'; face: NuckFace } | { kind: 'place'; col: number };

export function applyNuckMove(table: NuckTable, side: NuckSide, move: NuckMove): NuckTable {
  if (table.over || table.turn !== side) return table;
  if (move.kind === 'roll') {
    if (table.die !== null || table.rolling) return table;
    return setNuckDie(table, move.face);
  }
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
  if (!columnOpen(own[col])) {
    return { ...table, line: 'Esa columna está llena. Elige otra.' };
  }
  const face = table.die;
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

  if (boardFull(next.you) && boardFull(next.foe)) return finish(next);

  const nextTurn: NuckSide = side === 'you' ? 'foe' : 'you';
  if (openColumns(next[nextTurn]).length === 0) {
    // El rival no tiene hueco: si tú tampoco, se cierra la partida.
    if (openColumns(next[side]).length === 0) return finish(next);
    return { ...next, turn: side, line: `${next.line} El otro tablero está lleno: sigues tú.` };
  }
  return { ...next, turn: nextTurn };
}

export function finish(table: NuckTable): NuckTable {
  const you = boardScore(table.you);
  const foe = boardScore(table.foe);
  const draw = you === foe;
  const youWin = you > foe;
  return {
    ...table,
    over: true,
    draw,
    youWin,
    die: null,
    rolling: false,
    tip: TIPS[3],
    line: draw
      ? `Empate ${you}–${foe}.`
      : youWin
        ? `Victoria ${you}–${foe}. ¡Nuck es tuyo!`
        : `Derrota ${you}–${foe}. El rival se lleva el Nuck.`,
  };
}

export function foeNuckPick(table: NuckTable): number {
  const die = table.die;
  if (die === null) return 0;
  const options = openColumns(table.foe);
  if (!options.length) return 0;
  let best = options[0];
  let bestScore = -Infinity;
  for (const col of options) {
    const trial = placeNuck(table, col);
    // Evaluate from foe's perspective after the place (turn may have flipped).
    const cleared = trial.last?.cleared ?? 0;
    const own = boardScore(trial.foe);
    const yours = boardScore(trial.you);
    const score = own * 3 + cleared * die * 8 - yours * 2 + ((table.rng + col * 17) % 5);
    if (score > bestScore) {
      bestScore = score;
      best = col;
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
