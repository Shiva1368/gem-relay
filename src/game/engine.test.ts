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

function boardFrom(types: number[][]): Board {
  return types.map((row, r) =>
    row.map((t, c) => ({ id: r * BOARD_SIZE + c + 1, type: t as GemType }))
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

// 1. Horizontal match detection
const hBoard = boardFrom([
  [0, 0, 0, 1, 2, 3, 4],
  [1, 2, 3, 4, 1, 2, 3],
  [0, 1, 2, 3, 4, 0, 1],
  [2, 3, 4, 0, 1, 2, 3],
  [4, 0, 1, 2, 3, 4, 0],
  [1, 2, 3, 4, 0, 1, 2],
  [3, 4, 0, 1, 2, 3, 4],
]);
check('horizontal match found', findMatches(hBoard).length === 1);
check('horizontal match length 3', findMatches(hBoard)[0].length === 3);

// 2. Vertical match detection
const vBoard = boardFrom([
  [0, 1, 2, 3, 4, 0, 1],
  [0, 2, 3, 4, 0, 1, 2],
  [0, 3, 4, 0, 1, 2, 3],
  [1, 4, 0, 1, 2, 3, 4],
  [2, 0, 1, 2, 3, 4, 0],
  [3, 1, 2, 3, 4, 0, 1],
  [4, 2, 3, 4, 0, 1, 2],
]);
const vMatches = findMatches(vBoard);
check('vertical match found', vMatches.length === 1 && vMatches[0].length === 3);

// 3. Two-length runs do not match
const shortBoard = boardFrom([
  [0, 0, 1, 1, 2, 2, 3],
  [1, 2, 3, 4, 0, 1, 2],
  [2, 3, 4, 0, 1, 2, 3],
  [3, 4, 0, 1, 2, 3, 4],
  [4, 0, 1, 2, 3, 4, 0],
  [0, 1, 2, 3, 4, 0, 1],
  [1, 2, 3, 4, 0, 1, 2],
]);
check('no false positives on pairs', findMatches(shortBoard).length === 0);

// 4. Swap producing a match: swapping (0,0)<->(0,1) puts type 2 above a vertical pair
const swapBoard = boardFrom([
  [0, 2, 1, 1, 2, 3, 4],
  [2, 1, 2, 4, 1, 2, 3],
  [2, 3, 4, 0, 1, 2, 3],
  [3, 4, 0, 1, 2, 3, 4],
  [4, 0, 1, 2, 3, 4, 0],
  [0, 1, 2, 3, 4, 0, 1],
  [1, 2, 3, 4, 0, 1, 2],
]);
check('no match before swap', findMatches(swapBoard).length === 0);
const swapped = swappedBoard(swapBoard, { row: 0, col: 0 }, { row: 0, col: 1 });
check('swappedBoard returns new board', swapped !== null);
if (swapped) {
  check('swap creates match', findMatches(swapped).length > 0);
}

// 5. Non-adjacent swap rejected
check(
  'non-adjacent swap rejected',
  swappedBoard(swapBoard, { row: 0, col: 0 }, { row: 3, col: 3 }) === null
);

// 6. Gravity: gems fall to bottom, spawned fill top
const gBoard = boardFrom([
  [0, 1, 2, 3, 4, 0, 1],
  [null as unknown as number, 2, 3, 4, 0, 1, 2],
  [null as unknown as number, 3, 4, 0, 1, 2, 3],
  [2, 4, 0, 1, 2, 3, 4],
  [3, 0, 1, 2, 3, 4, 0],
  [4, 1, 2, 3, 4, 0, 1],
  [1, 2, 3, 4, 0, 1, 2],
]);
const gBoardClean: Board = gBoard.map((row) =>
  row.map((cell) => (cell === null ? null : cell))
);
gBoardClean[1][0] = null;
gBoardClean[2][0] = null;
const gravity = applyGravity(gBoardClean);
check('gravity: no holes left', gravity.board.every((row) => row.every((c) => c !== null)));
check('gravity: two gems spawned in col 0', gravity.spawned.filter((s) => s.col === 0).length === 2);
check(
  'gravity: surviving gem keeps order (bottom gem stays id-mapped)',
  gravity.board[6][0]!.id === gBoardClean[6][0]!.id &&
    gravity.board[5][0]!.id === gBoardClean[5][0]!.id &&
    gravity.board[4][0]!.id === gBoardClean[4][0]!.id &&
    gravity.board[3][0]!.id === gBoardClean[3][0]!.id
);
check('gravity: drops recorded', gravity.drops.length === BOARD_SIZE * BOARD_SIZE - 2);

// 7. Cascade scoring multiplies
const threeGems = [{ cells: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }], length: 3 }];
check('level 1 = 150', pointsForStep(threeGems, 1) === 150);
check('level 2 = 225', pointsForStep(threeGems, 2) === 225);
check('level 3 = 300', pointsForStep(threeGems, 3) === 300);

// 8. Generated boards are match-free with valid moves
for (let i = 0; i < 20; i++) {
  const b = createBoard();
  if (findMatches(b).length !== 0 || !hasValidMove(b)) {
    check('createBoard invariant', false);
    break;
  }
}
check('createBoard invariant over 20 boards', true);

// 8b. Generated boards must have a valid move that avoids frozen cells.
const frozen = new Set(['1,1', '1,3', '2,2', '3,3', '4,4', '5,5']);
let frozenSafe = true;
for (let i = 0; i < 50; i++) {
  const b = createBoard(new Set(), frozen);
  if (!hasValidMove(b, frozen)) { frozenSafe = false; break; }
}
check('createBoard respects frozen cells when finding opening moves', frozenSafe);

// 9. Shuffle always yields a playable board
const shuffled = shuffleBoard(createBoard());
check('shuffle yields playable board', findMatches(shuffled).length === 0 && hasValidMove(shuffled));

// 10. findAnyMove finds a move on a playable board
const playable = createBoard();
check('findAnyMove on fresh board', findAnyMove(playable) !== null);

// 11. Blockers remain fixed and split gravity columns into independent segments
const blockedBoard = boardFrom([
  [0, 1, 2, 3, 4, 0, 1],
  [1, 2, 3, 4, 0, 1, 2],
  [2, 3, 4, 0, 1, 2, 3],
  [3, 4, 0, 1, 2, 3, 4],
  [4, 0, 1, 2, 3, 4, 0],
  [0, 1, 2, 3, 4, 0, 1],
  [1, 2, 3, 4, 0, 1, 2],
]);
const fixed = new Set(['3,3']);
const withGap = blockedBoard.map((row) => row.map((cell) => cell ? { ...cell } : null));
withGap[1][3] = null;
const blockedGravity = applyGravity(withGap, fixed);
check('gravity preserves blocker position', blockedGravity.board[3][3] === blockedBoard[3][3]);
check('gravity fills upper segment without crossing blocker', blockedGravity.board[0][3] !== null && blockedGravity.board[2][3] !== null);
check('gravity fills lower segment independently', blockedGravity.board[4][3] !== null && blockedGravity.board[6][3] !== null);
check('swap into blocker rejected', swappedBoard(withGap, { row: 2, col: 3 }, { row: 3, col: 3 }) === null);

// 12. Four-in-a-row creates a line clear; five creates a cross clear.
const fourMatch = [{ cells: [{row:2,col:1},{row:2,col:2},{row:2,col:3},{row:2,col:4}], length: 4 }];
const fourClear = specialClearCells(fourMatch);
check('four-match clears entire row', fourClear.length === BOARD_SIZE && fourClear.every((pos) => pos.row === 2));
const fiveMatch = [{ cells: [{row:2,col:1},{row:2,col:2},{row:2,col:3},{row:2,col:4},{row:2,col:5}], length: 5 }];
const fiveClear = specialClearCells(fiveMatch);
check('five-match creates cross clear', fiveClear.length === BOARD_SIZE * 2 - 1 && fiveClear.some((pos) => pos.row === 0 && pos.col === 3));

console.log(failures === 0 ? 'ALL TESTS PASSED' : `${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
