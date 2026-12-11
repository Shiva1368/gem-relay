import { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyGravity,
  createBoard,
  findAnyMove,
  findMatches,
  hasValidMove,
  pointsForStep,
  shuffleBoard,
  swappedBoard,
  type Board,
  type Pos,
} from '@/game/engine';

export type Phase = 'idle' | 'won' | 'lost';

export const MAX_MOVES = 25;
export const TARGET_SCORE = 1200;

export interface FloatText {
  id: number;
  row: number;
  col: number;
  text: string;
  tone: 'normal' | 'cascade';
}

export interface Spark {
  id: number;
  row: number;
  col: number;
}

export interface HintPair {
  a: Pos;
  b: Pos;
}

let floatId = 1;
let sparkId = 1;

const SWAP_MS = 180;
const POP_MS = 280;
const FALL_MS = 340;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useGemGame(levelConfig: { targetScore: number; moves: number } = { targetScore: TARGET_SCORE, moves: MAX_MOVES }) {
  const [board, setBoard] = useState<Board>(() => createBoard());
  const [phase, setPhase] = useState<Phase>('idle');
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(levelConfig.moves);
  const [bestCombo, setBestCombo] = useState(0);
  const [selected, setSelected] = useState<Pos | null>(null);
  const [invalidShake, setInvalidShake] = useState(0);
  const [floats, setFloats] = useState<FloatText[]>([]);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [hint, setHint] = useState<HintPair | null>(null);
  const [poppingIds, setPoppingIds] = useState<Set<number>>(new Set());
  const [landingIds, setLandingIds] = useState<Set<number>>(new Set());
  const [swapping, setSwapping] = useState<{ a: Pos; b: Pos } | null>(null);

  const busyRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);
  const boardRef = useRef(board);
  boardRef.current = board;

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const bumpActivity = useCallback(() => {
    setHint(null);
    clearIdleTimer();
    idleTimerRef.current = window.setTimeout(() => {
      setHint(findAnyMove(boardRef.current));
    }, 5000);
  }, [clearIdleTimer]);

  useEffect(() => {
    bumpActivity();
    return clearIdleTimer;
  }, [bumpActivity, clearIdleTimer]);

  const addFloat = useCallback(
    (row: number, col: number, text: string, tone: FloatText['tone']) => {
      const id = floatId++;
      setFloats((f) => [...f, { id, row, col, text, tone }]);
      window.setTimeout(() => {
        setFloats((f) => f.filter((x) => x.id !== id));
      }, 900);
    },
    []
  );

  const addSparks = useCallback((matches: { cells: Pos[] }[]) => {
    const fresh: Spark[] = matches.flatMap((m) =>
      m.cells.map((c) => ({ id: sparkId++, row: c.row, col: c.col }))
    );
    setSparks((s) => [...s, ...fresh]);
    window.setTimeout(() => {
      const ids = new Set(fresh.map((s) => s.id));
      setSparks((s) => s.filter((x) => !ids.has(x.id)));
    }, 420);
  }, []);

  const resolveBoard = useCallback(
    async (startBoard: Board, startScore: number): Promise<{ score: number; cascade: number }> => {
      let current = startBoard;
      let runningScore = startScore;
      let cascade = 0;

      for (;;) {
        const matches = findMatches(current);
        if (matches.length === 0) break;

        cascade++;
        const points = pointsForStep(matches, cascade);
        runningScore += points;
        setScore(runningScore);
        setBestCombo((b) => Math.max(b, cascade));

        const popIds = new Set<number>();
        for (const m of matches) {
          for (const { row, col } of m.cells) {
            const cell = current[row][col];
            if (cell) popIds.add(cell.id);
          }
        }
        setPoppingIds(popIds);
        addSparks(matches);
        const anchor = matches[0].cells[Math.floor(matches[0].cells.length / 2)];
        addFloat(
          anchor.row,
          anchor.col,
          cascade > 1 ? `+${points}  x${cascade}` : `+${points}`,
          cascade > 1 ? 'cascade' : 'normal'
        );

        await sleep(POP_MS);

        const cleared: Board = current.map((row) =>
          row.map((cell) => (cell && popIds.has(cell.id) ? null : cell))
        );
        const gravity = applyGravity(cleared);
        setLandingIds(new Set(gravity.spawned.map((s) => s.id)));
        setPoppingIds(new Set());
        setBoard(gravity.board);
        current = gravity.board;

        await sleep(FALL_MS);
        setLandingIds(new Set());
        await sleep(60);
      }

      // Deadlock guard: never leave the player without a move.
      if (cascade > 0 && !hasValidMove(current)) {
        current = shuffleBoard(current);
        setBoard(current);
        await sleep(400);
      }

      return { score: runningScore, cascade };
    },
    [addFloat, addSparks]
  );

  const tapCell = useCallback(
    async (row: number, col: number) => {
      if (busyRef.current || phase !== 'idle' || movesLeft <= 0) return;
      bumpActivity();

      const pos = { row, col };

      if (!selected) {
        setSelected(pos);
        return;
      }
      if (selected.row === row && selected.col === col) {
        setSelected(null);
        return;
      }
      const adjacent = Math.abs(selected.row - row) + Math.abs(selected.col - col) === 1;
      if (!adjacent) {
        setSelected(pos);
        return;
      }

      const a = selected;
      const b = pos;
      setSelected(null);
      busyRef.current = true;

      const swapped = swappedBoard(boardRef.current, a, b);
      if (!swapped) {
        busyRef.current = false;
        return;
      }

      if (findMatches(swapped).length === 0) {
        // Invalid: show the swap, shake, snap back. No move spent.
        setSwapping({ a, b });
        setBoard(swapped);
        await sleep(SWAP_MS);
        setSwapping({ a: b, b: a });
        setBoard(board);
        await sleep(SWAP_MS);
        setSwapping(null);
        setInvalidShake((n) => n + 1);
        busyRef.current = false;
        return;
      }

      setSwapping({ a, b });
      setBoard(swapped);
      await sleep(SWAP_MS);
      setSwapping(null);

      const nextMoves = movesLeft - 1;
      setMovesLeft(nextMoves);

      const result = await resolveBoard(swapped, score);

      if (result.score >= levelConfig.targetScore) {
        setPhase('won');
      } else if (nextMoves <= 0) {
        setPhase('lost');
      }
      busyRef.current = false;
      bumpActivity();
    },
    [selected, movesLeft, phase, score, board, resolveBoard, bumpActivity, levelConfig.targetScore]
  );

  const restart = useCallback(() => {
    busyRef.current = false;
    setBoard(createBoard());
    setPhase('idle');
    setScore(0);
    setMovesLeft(levelConfig.moves);
    setBestCombo(0);
    setSelected(null);
    setFloats([]);
    setSparks([]);
    setPoppingIds(new Set());
    setLandingIds(new Set());
    setSwapping(null);
    setHint(null);
    bumpActivity();
  }, [bumpActivity, levelConfig.moves]);

  return {
    board,
    phase,
    score,
    movesLeft,
    totalMoves: levelConfig.moves,
    targetScore: levelConfig.targetScore,
    bestCombo,
    selected,
    poppingIds,
    landingIds,
    swapping,
    invalidShake,
    floats,
    sparks,
    hint,
    tapCell,
    restart,
  };
}
