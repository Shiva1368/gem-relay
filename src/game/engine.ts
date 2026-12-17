export const BOARD_SIZE = 7;
export const GEM_TYPE_COUNT = 5;
export const BASE_POINTS = 50;
export const RUN_BONUS_PER_EXTRA_GEM = 30;
export const CASCADE_STEP = 0.5;

export type GemType = 0 | 1 | 2 | 3 | 4;
export type Cell = { id: number; type: GemType };
export type Board = (Cell | null)[][]; // board[row][col], row 0 = top
export type Pos = { row: number; col: number };

export interface Match {
  cells: Pos[];
  length: number;
}

export interface GravityResult {
  board: Board;
  /** Existing gems that fell: pixel-independent, keyed by gem id. */
  drops: { id: number; col: number; fromRow: number; toRow: number }[];
  /** Fresh gems spawned above the board that fall into `row`. */
  spawned: { id: number; col: number; row: number }[];
}

let nextId = 1;

export function makeGem(type: GemType): Cell {
  return { id: nextId++, type };
}

export function randomType(): GemType {
  return Math.floor(Math.random() * GEM_TYPE_COUNT) as GemType;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

export function areAdjacent(a: Pos, b: Pos): boolean {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
}

/**
 * Create a board with no pre-existing matches and at least one valid move.
 */
export function createBoard(blockers: ReadonlySet<string> = new Set(), locked: ReadonlySet<string> = blockers): Board {
  let board: Board;
  do {
    board = Array.from({ length: BOARD_SIZE }, () =>
      Array.from({ length: BOARD_SIZE }, () => makeGem(randomType()))
    );
    for (const key of blockers) {
      const [row, col] = key.split(',').map(Number);
      if (inBounds(row, col)) board[row][col] = null;
    }
    // Remove initial matches by re-rolling matched cells.
    let changed = true;
    while (changed) {
      changed = false;
      const matches = findMatches(board);
      if (matches.length > 0) {
        for (const match of matches) {
          for (const { row, col } of match.cells) {
            const cell = board[row][col];
            if (cell) cell.type = randomType();
          }
        }
        changed = true;
      }
    }
  } while (!hasValidMove(board, locked));
  return board;
}

/**
 * All horizontal and vertical runs of length >= 3.
 */
export function findMatches(board: Board): Match[] {
  const matches: Match[] = [];

  const scan = (fixed: 'row' | 'col') => {
    const outer = BOARD_SIZE;
    for (let f = 0; f < outer; f++) {
      let runStart = 0;
      for (let v = 1; v <= BOARD_SIZE; v++) {
        const prevCell =
          fixed === 'row' ? board[f][v - 1] : board[v - 1][f];
        const curCell =
          v < BOARD_SIZE ? (fixed === 'row' ? board[f][v] : board[v][f]) : null;
        const same = prevCell !== null && curCell !== null && prevCell.type === curCell.type;
        if (!same) {
          const runLen = v - runStart;
          const startCell =
            fixed === 'row' ? board[f][runStart] : board[runStart][f];
          if (runLen >= 3 && startCell !== null) {
            const cells: Pos[] = [];
            for (let k = runStart; k < v; k++) {
              cells.push(fixed === 'row' ? { row: f, col: k } : { row: k, col: f });
            }
            matches.push({ cells, length: runLen });
          }
          runStart = v;
        }
      }
    }
  };

  scan('row');
  scan('col');
  return matches;
}

/**
 * Points for one clear step (all matches cleared together), cascades multiply.
 */
export function pointsForStep(matches: Match[], cascadeLevel: number): number {
  const seen = new Set<string>();
  let gemCount = 0;
  let extraRunGems = 0;
  for (const match of matches) {
    extraRunGems += match.length - 3;
    for (const { row, col } of match.cells) {
      const key = `${row},${col}`;
      if (!seen.has(key)) {
        seen.add(key);
        gemCount++;
      }
    }
  }
  const cascadeMult = 1 + (cascadeLevel - 1) * CASCADE_STEP;
  return Math.round((gemCount * BASE_POINTS + extraRunGems * RUN_BONUS_PER_EXTRA_GEM) * cascadeMult);
}

/**
 * Swap two adjacent cells in a new board copy. Returns null if out of bounds.
 */
export function swappedBoard(board: Board, a: Pos, b: Pos): Board | null {
  if (!inBounds(a.row, a.col) || !inBounds(b.row, b.col)) return null;
  if (!areAdjacent(a, b)) return null;
  if (!board[a.row][a.col] || !board[b.row][b.col]) return null;
  const next = cloneBoard(board);
  const tmp = next[a.row][a.col];
  next[a.row][a.col] = next[b.row][b.col];
  next[b.row][b.col] = tmp;
  return next;
}

/**
 * Collapse every column downward and fill empty cells with fresh gems.
 * Pure: returns a new board plus animation data.
 */
export function applyGravity(board: Board, blockers: ReadonlySet<string> = new Set()): GravityResult {
  const next: Board = Array.from({ length: BOARD_SIZE }, () =>
    Array<Cell | null>(BOARD_SIZE).fill(null)
  );
  const drops: GravityResult['drops'] = [];
  const spawned: GravityResult['spawned'] = [];

  for (let col = 0; col < BOARD_SIZE; col++) {
    let segmentStart = 0;
    const settleSegment = (start: number, end: number) => {
      if (start > end) return;
      const surviving: { cell: Cell; fromRow: number }[] = [];
      for (let row = end; row >= start; row--) {
        const cell = board[row][col];
        if (cell) surviving.push({ cell, fromRow: row });
      }
      const spawnCount = end - start + 1 - surviving.length;
      surviving.forEach(({ cell, fromRow }, index) => {
        const toRow = end - index;
        next[toRow][col] = cell;
        if (fromRow !== toRow) drops.push({ id: cell.id, col, fromRow, toRow });
      });
      for (let row = start; row < start + spawnCount; row++) {
        const gem = makeGem(randomType());
        next[row][col] = gem;
        spawned.push({ id: gem.id, col, row });
      }
    };

    for (let row = 0; row < BOARD_SIZE; row++) {
      if (!blockers.has(`${row},${col}`)) continue;
      settleSegment(segmentStart, row - 1);
      next[row][col] = board[row][col];
      segmentStart = row + 1;
    }
    settleSegment(segmentStart, BOARD_SIZE - 1);
  }
  return { board: next, drops, spawned };
}

/** Four-gem lines clear their full row/column; five-gem lines cross-clear both. */
export function specialClearCells(matches: Match[]): Pos[] {
  const cells = new Map<string, Pos>();
  for (const match of matches) {
    for (const pos of match.cells) cells.set(`${pos.row},${pos.col}`, pos);
    if (match.length < 4) continue;
    const horizontal = match.cells.every((pos) => pos.row === match.cells[0].row);
    const vertical = match.cells.every((pos) => pos.col === match.cells[0].col);
    if (horizontal) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const pos = { row: match.cells[0].row, col };
        cells.set(`${pos.row},${pos.col}`, pos);
      }
    }
    if (vertical) {
      for (let row = 0; row < BOARD_SIZE; row++) {
        const pos = { row, col: match.cells[0].col };
        cells.set(`${pos.row},${pos.col}`, pos);
      }
    }
    if (match.length >= 5 && (horizontal || vertical)) {
      const pivot = match.cells[Math.floor(match.cells.length / 2)];
      for (let col = 0; col < BOARD_SIZE; col++) {
        const pos = { row: pivot.row, col };
        cells.set(`${pos.row},${pos.col}`, pos);
      }
      for (let row = 0; row < BOARD_SIZE; row++) {
        const pos = { row, col: pivot.col };
        cells.set(`${pos.row},${pos.col}`, pos);
      }
    }
  }
  return [...cells.values()];
}

/**
 * Any adjacent swap that would produce a match.
 */
export function findAnyMove(board: Board, locked: ReadonlySet<string> = new Set()): { a: Pos; b: Pos } | null {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (locked.has(`${row},${col}`)) continue;
      const right: Pos = { row, col: col + 1 };
      if (col + 1 < BOARD_SIZE && !locked.has(`${row},${col + 1}`)) {
        const test = swappedBoard(board, { row, col }, right);
        if (test && findMatches(test).length > 0) {
          return { a: { row, col }, b: right };
        }
      }
      const down: Pos = { row: row + 1, col };
      if (row + 1 < BOARD_SIZE && !locked.has(`${row + 1},${col}`)) {
        const test = swappedBoard(board, { row, col }, down);
        if (test && findMatches(test).length > 0) {
          return { a: { row, col }, b: down };
        }
      }
    }
  }
  return null;
}

export function hasValidMove(board: Board, locked: ReadonlySet<string> = new Set()): boolean {
  return findAnyMove(board, locked) !== null;
}

/**
 * Shuffle gem types until the board has no matches and at least one valid move.
 */
export function shuffleBoard(board: Board, blockers: ReadonlySet<string> = new Set(), locked: ReadonlySet<string> = blockers): Board {
  const next = cloneBoard(board);
  for (let attempt = 0; attempt < 200; attempt++) {
    const positions = next.flatMap((row, r) => row.map((cell, col) => cell && !locked.has(`${r},${col}`) ? { row: r, col } : null).filter((pos): pos is Pos => pos !== null));
    const types = positions.map(({ row, col }) => next[row][col]!.type);
    for (let i = types.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [types[i], types[j]] = [types[j], types[i]];
    }
    positions.forEach(({ row, col }, index) => {
      const cell = next[row][col];
      if (cell) cell.type = types[index] as GemType;
    });
    if (findMatches(next).length === 0 && hasValidMove(next, locked)) return next;
  }
  return next;
}
