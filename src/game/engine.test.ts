import {
  BOARD_SIZE,
  createBoard,
  findMatches,
  swappedBoard,
  applyGravity,
  pointsForStep,
  findAnyMove,
  shuffleBoard,
  hasValidMove,
  specialClearCells,
  type Board,
  type GemType,
} from './engine';

function boardFrom(types: (number | null)[][]): Board {
  return types.map((row, r) =>
    row.map((t, c) => t === null ? null : ({ id: r * BOARD_SIZE + c + 1, type: t as GemType }))
  );
}

let failures = 0;
function check(name: string, cond: boolean) {
  if (!cond) {
    failures++;
    console.error(`FAIL: ${name}`);
  } else {
    console.log(`ok: ${name}`);
  }
}

// Horizontal and vertical match detection.
const hBoard = boardFrom([
  [0, 0, 0, 1, 2, 3, 4], [1, 2, 3, 4, 1, 2, 3],
  [0, 1, 2, 3, 4, 0, 1], [2, 3, 4, 0, 1, 2, 3],
  [4, 0, 1, 2, 3, 4, 0], [1, 2, 3, 4, 0, 1, 2],
  [3, 4, 0, 1, 2, 3, 4],
]);
check('horizontal match found', findMatches(hBoard).length === 1);
check('horizontal match length 3', findMatches(hBoard)[0]?.length === 3);

const vBoard = boardFrom([
  [0, 1, 2, 3, 4, 0, 1], [0, 2, 3, 4, 0, 1, 2],
  [0, 3, 4, 0, 1, 2, 3], [1, 4, 0, 1, 2, 3, 4],
  [2, 0, 1, 2, 3, 4, 0], [3, 1, 2, 3, 4, 0, 1],
  [4, 2, 3, 4, 0, 1, 2],
]);
check('vertical match found', findMatches(vBoard).length === 1 && findMatches(vBoard)[0].length === 3);

const shortBoard = boardFrom([
  [0, 0, 1, 1, 2, 2, 3], [1, 2, 3, 4, 0, 1, 2],
  [2, 3, 4, 0, 1, 2, 3], [3, 4, 0, 1, 2, 3, 4],
  [4, 0, 1, 2, 3, 4, 0], [0, 1, 2, 3, 4, 0, 1],
  [1, 2, 3, 4, 0, 1, 2],
]);
check('two-gem runs do not match', findMatches(shortBoard).length === 0);

// Valid and invalid swaps.
const swapBoard = boardFrom([
  [0, 2, 1, 1, 2, 3, 4], [2, 1, 2, 4, 1, 2, 3],
  [2, 3, 4, 0, 1, 2, 3], [3, 4, 0, 1, 2, 3, 4],
  [4, 0, 1, 2, 3, 4, 0], [0, 1, 2, 3, 4, 0, 1],
  [1, 2, 3, 4, 0, 1, 2],
]);
check('no match before swap', findMatches(swapBoard).length === 0);
const swapped = swappedBoard(swapBoard, { row: 0, col: 0 }, { row: 0, col: 1 });
check('swap returns a new board', swapped !== null);
check('swap creates a match', swapped !== null && findMatches(swapped).length > 0);
check('non-adjacent swap rejected', swappedBoard(swapBoard, { row: 0, col: 0 }, { row: 3, col: 3 }) === null);

// Gravity and refill preserve surviving gem order.
const gBoard = boardFrom([
  [0, 1, 2, 3, 4, 0, 1], [null, 2, 3, 4, 0, 1, 2],
  [null, 3, 4, 0, 1, 2, 3], [2, 4, 0, 1, 2, 3, 4],
  [3, 0, 1, 2, 3, 4, 0], [4, 1, 2, 3, 4, 0, 1],
  [1, 2, 3, 4, 0, 1, 2],
]);
const gravity = applyGravity(gBoard);
check('gravity fills every empty cell', gravity.board.every((row) => row.every((cell) => cell !== null)));
check('gravity spawns two gems in column zero', gravity.spawned.filter((s) => s.col === 0).length === 2);
check('gravity preserves surviving order', gravity.board[6][0]!.id === gBoard[6][0]!.id && gravity.board[5][0]!.id === gBoard[5][0]!.id && gravity.board[4][0]!.id === gBoard[4][0]!.id && gravity.board[3][0]!.id === gBoard[3][0]!.id);
check('gravity records all drops', gravity.drops.length === 1);

// Cascade scoring.
const threeGems = [{ cells: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }], length: 3 }];
check('cascade level 1 scores 150', pointsForStep(threeGems, 1) === 150);
check('cascade level 2 scores 225', pointsForStep(threeGems, 2) === 225);
check('cascade level 3 scores 300', pointsForStep(threeGems, 3) === 300);

// Board generation invariants (the previous test accidentally passed even after a failure).
let generatedBoardsSafe = true;
for (let i = 0; i < 30; i++) {
  const board = createBoard();
  if (findMatches(board).length !== 0 || !hasValidMove(board)) {
    generatedBoardsSafe = false;
    break;
  }
}
check('generated boards are match-free and playable', generatedBoardsSafe);

const frozen = new Set(['1,1', '1,3', '2,2', '3,3', '4,4', '5,5']);
let frozenSafe = true;
for (let i = 0; i < 50; i++) {
  if (!hasValidMove(createBoard(new Set(), frozen), frozen)) {
    frozenSafe = false;
    break;
  }
}
check('opening moves avoid frozen cells', frozenSafe);

const shuffled = shuffleBoard(createBoard());
check('shuffle produces a playable match-free board', findMatches(shuffled).length === 0 && hasValidMove(shuffled));
check('findAnyMove returns a move on a playable board', findAnyMove(createBoard()) !== null);

// Fixed blockers split gravity columns into independent segments.
const blockedBoard = boardFrom([
  [0, 1, 2, 3, 4, 0, 1], [1, 2, 3, 4, 0, 1, 2],
  [2, 3, 4, 0, 1, 2, 3], [3, 4, 0, 1, 2, 3, 4],
  [4, 0, 1, 2, 3, 4, 0], [0, 1, 2, 3, 4, 0, 1],
  [1, 2, 3, 4, 0, 1, 2],
]);
const fixed = new Set(['3,3']);
const withGap = blockedBoard.map((row) => row.map((cell) => cell ? { ...cell } : null));
withGap[1][3] = null;
withGap[3][3] = null;
const blockedGravity = applyGravity(withGap, fixed);
check('gravity preserves fixed blocker', blockedGravity.board[3][3] === null);
check('gravity does not cross blocker', blockedGravity.board[0][3] !== null && blockedGravity.board[2][3] !== null && blockedGravity.board[4][3] !== null && blockedGravity.board[6][3] !== null);
check('swap into blocker rejected', swappedBoard(withGap, { row: 2, col: 3 }, { row: 3, col: 3 }) === null);

// Special clears.
const fourMatch = [{ cells: [{row:2,col:1},{row:2,col:2},{row:2,col:3},{row:2,col:4}], length: 4 }];
const fourClear = specialClearCells(fourMatch);
check('four-match clears entire row', fourClear.length === BOARD_SIZE && fourClear.every((pos) => pos.row === 2));
const fiveMatch = [{ cells: [{row:2,col:1},{row:2,col:2},{row:2,col:3},{row:2,col:4},{row:2,col:5}], length: 5 }];
const fiveClear = specialClearCells(fiveMatch);
check('five-match creates cross clear', fiveClear.length === BOARD_SIZE * 2 - 1 && fiveClear.some((pos) => pos.row === 0 && pos.col === 3));

console.log(failures === 0 ? 'ALL TESTS PASSED' : `${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
