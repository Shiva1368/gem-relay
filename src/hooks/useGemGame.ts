import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { applyGravity, createBoard, findAnyMove, findMatches, hasValidMove, pointsForStep, shuffleBoard, specialClearCells, swappedBoard, type Board, type Pos } from '@/game/engine';
import type { CampaignGoal, ObstaclePattern } from '@/game/campaign';
export type Phase = 'idle' | 'won' | 'lost';
export const MAX_MOVES = 25;
export const TARGET_SCORE = 1200;
export interface FloatText { id: number; row: number; col: number; text: string; tone: 'normal' | 'cascade'; }
export interface Spark { id: number; row: number; col: number; }
export interface HintPair { a: Pos; b: Pos; }
const OBSTACLE_LAYOUTS: Record<ObstaclePattern, Pos[]> = {
  corners: [{row:0,col:0},{row:0,col:6},{row:2,col:0},{row:2,col:6},{row:4,col:0},{row:4,col:6},{row:6,col:0},{row:6,col:6}],
  cross: [{row:1,col:3},{row:3,col:1},{row:3,col:5},{row:5,col:3}],
  pillars: [{row:1,col:1},{row:1,col:5},{row:3,col:1},{row:3,col:5},{row:5,col:1},{row:5,col:5}],
  zigzag: [{row:1,col:1},{row:2,col:5},{row:3,col:2},{row:4,col:4},{row:5,col:1},{row:5,col:5}],
  ring: [{row:1,col:2},{row:1,col:4},{row:2,col:1},{row:2,col:5},{row:4,col:1},{row:4,col:5},{row:5,col:2},{row:5,col:4}],
  staircase: [{row:0,col:1},{row:1,col:2},{row:2,col:3},{row:3,col:4},{row:4,col:5},{row:5,col:6}],
  lanes: [{row:1,col:1},{row:1,col:3},{row:1,col:5},{row:5,col:1},{row:5,col:3},{row:5,col:5}],
  diamond: [{row:0,col:3},{row:1,col:2},{row:1,col:4},{row:3,col:0},{row:3,col:6},{row:5,col:2},{row:5,col:4},{row:6,col:3}],
  fortress: [{row:1,col:1},{row:1,col:2},{row:1,col:4},{row:1,col:5},{row:3,col:1},{row:3,col:5},{row:5,col:1},{row:5,col:2}],
};
function makeBlockerSet(count: number, pattern: ObstaclePattern = 'corners'): Set<string> {
  return new Set(OBSTACLE_LAYOUTS[pattern].slice(0, count).map(({row,col}) => `${row},${col}`));
}
const ICE_LAYOUT: Pos[] = [
  {row:1,col:1},{row:1,col:3},{row:1,col:5},{row:2,col:2},{row:2,col:4},{row:3,col:0},{row:3,col:3},{row:3,col:6},
  {row:4,col:1},{row:4,col:4},{row:5,col:2},{row:5,col:5},{row:0,col:2},{row:0,col:4},{row:6,col:2},{row:6,col:4},
];
function makeIceSet(count: number, blockers: ReadonlySet<string> = new Set()): Set<string> {
  return new Set(ICE_LAYOUT.filter(({ row, col }) => !blockers.has(`${row},${col}`)).slice(0, count).map(({ row, col }) => `${row},${col}`));
}
let floatId = 1;
let sparkId = 1;
const SWAP_MS = 180, POP_MS = 280, FALL_MS = 340;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useGemGame(levelConfig: { targetScore: number; moves: number; goal?: CampaignGoal; obstacles?: number; obstaclePattern?: ObstaclePattern } = { targetScore: TARGET_SCORE, moves: MAX_MOVES }) {
  const blockerCells = useMemo(() => makeBlockerSet(levelConfig.obstacles ?? 0, levelConfig.obstaclePattern), [levelConfig.obstacles, levelConfig.obstaclePattern]);
  const initialIceCells = useMemo(() => makeIceSet(levelConfig.goal?.ice ?? 0, blockerCells), [levelConfig.goal?.ice, blockerCells]);
  const initialLockedCells = useMemo(() => new Set([...blockerCells, ...initialIceCells]), [blockerCells, initialIceCells]);
  const [board, setBoard] = useState<Board>(() => createBoard(blockerCells, initialLockedCells));
  const [phase, setPhase] = useState<Phase>('idle');
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(levelConfig.moves);
  const [bestCombo, setBestCombo] = useState(0);
  const [collected, setCollected] = useState(0);
  const [collectedBonus, setCollectedBonus] = useState(0);
  const [iceCleared, setIceCleared] = useState(0);
  const [specialCleared, setSpecialCleared] = useState(0);
  const [iceCells, setIceCells] = useState<Set<string>>(() => new Set(initialIceCells));
  const lockedCells = useMemo(() => new Set([...blockerCells, ...iceCells]), [blockerCells, iceCells]);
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

  useEffect(() => {
    setBoard(createBoard(blockerCells, initialLockedCells));
    setPhase('idle');
    setScore(0);
    setMovesLeft(levelConfig.moves);
    setBestCombo(0);
    setCollected(0);
    setCollectedBonus(0);
    setIceCleared(0);
    setSpecialCleared(0);
    setIceCells(new Set(initialIceCells));
    setSelected(null);
    setFloats([]);
    setSparks([]);
    setPoppingIds(new Set());
    setLandingIds(new Set());
    setSwapping(null);
    setHint(null);
    busyRef.current = false;
  }, [blockerCells, initialLockedCells, initialIceCells, levelConfig.moves]);

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) { window.clearTimeout(idleTimerRef.current); idleTimerRef.current = null; }
  }, []);
  const bumpActivity = useCallback(() => {
    setHint(null); clearIdleTimer();
    idleTimerRef.current = window.setTimeout(() => setHint(findAnyMove(boardRef.current, lockedCells)), 5000);
  }, [clearIdleTimer, lockedCells]);
  useEffect(() => { bumpActivity(); return clearIdleTimer; }, [bumpActivity, clearIdleTimer]);

  const addFloat = useCallback((row: number, col: number, text: string, tone: FloatText['tone']) => {
    const id = floatId++;
    setFloats((f) => [...f, { id, row, col, text, tone }]);
    window.setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 900);
  }, []);
  const addSparks = useCallback((matches: { cells: Pos[] }[]) => {
    const fresh: Spark[] = matches.flatMap((m) => m.cells.map((c) => ({ id: sparkId++, row: c.row, col: c.col })));
    setSparks((s) => [...s, ...fresh]);
    window.setTimeout(() => {
      const ids = new Set(fresh.map((s) => s.id));
      setSparks((s) => s.filter((x) => !ids.has(x.id)));
    }, 420);
  }, []);

  const resolveBoard = useCallback(async (startBoard: Board, startScore: number, startIce: Set<string>) => {
    let current = startBoard;
    const currentIce = new Set(startIce);
    let runningScore = startScore;
    let cascade = 0;
    let collectedThisMove = 0;
    let collectedBonusThisMove = 0;
    let iceThisMove = 0;
    let specialThisMove = 0;
    const collectType = levelConfig.goal?.collect?.type;
    const collectBonusType = levelConfig.goal?.collectBonus?.type;
    for (;;) {
      const matches = findMatches(current);
      if (matches.length === 0) break;
      cascade++;
      const points = pointsForStep(matches, cascade);
      runningScore += points;
      setScore(runningScore);
      setBestCombo((b) => Math.max(b, cascade));
      const clearCells = specialClearCells(matches);
      const specialCount = matches.filter((match) => match.length >= 4).length;
      specialThisMove += specialCount;
      const popIds = new Set<number>();
      for (const pos of clearCells) {
        const cell = current[pos.row][pos.col];
        if (!cell) continue;
        popIds.add(cell.id);
        if (collectType !== undefined && cell.type === collectType) collectedThisMove++;
        if (collectBonusType !== undefined && cell.type === collectBonusType) collectedBonusThisMove++;
        if (currentIce.delete(`${pos.row},${pos.col}`)) iceThisMove++;
      }
      if (iceThisMove > 0) setIceCells(new Set(currentIce));
      setPoppingIds(popIds);
      addSparks(matches);
      const anchor = matches[0].cells[Math.floor(matches[0].cells.length / 2)];
      addFloat(anchor.row, anchor.col, cascade > 1 ? `+${points}  x${cascade}` : `+${points}`, cascade > 1 ? 'cascade' : 'normal');
      if (iceThisMove > 0) addFloat(anchor.row, anchor.col, `ICE +${iceThisMove}`, 'cascade');
      await sleep(POP_MS);
      const cleared: Board = current.map((row) => row.map((cell) => (cell && popIds.has(cell.id) ? null : cell)));
      const fixedCells = new Set([...blockerCells, ...currentIce]);
      const gravity = applyGravity(cleared, fixedCells);
      setLandingIds(new Set(gravity.spawned.map((s) => s.id)));
      setPoppingIds(new Set());
      setBoard(gravity.board);
      current = gravity.board;
      await sleep(FALL_MS);
      setLandingIds(new Set());
      await sleep(60);
    }
    if (cascade > 0 && !hasValidMove(current, new Set([...blockerCells, ...currentIce]))) {
      current = shuffleBoard(current, blockerCells, new Set([...blockerCells, ...currentIce])); setBoard(current); await sleep(400);
    }
    return { score: runningScore, cascade, collected: collectedThisMove, collectedBonus: collectedBonusThisMove, iceCleared: iceThisMove, specialCleared: specialThisMove };
  }, [addFloat, addSparks, levelConfig.goal, blockerCells]);

  const tapCell = useCallback(async (row: number, col: number) => {
    if (busyRef.current || phase !== 'idle' || movesLeft <= 0) return;
    bumpActivity();
    const pos = { row, col };
    if (!selected) { setSelected(pos); return; }
    if (selected.row === row && selected.col === col) { setSelected(null); return; }
    const adjacent = Math.abs(selected.row - row) + Math.abs(selected.col - col) === 1;
    if (!adjacent) { setSelected(pos); return; }
    const a = selected, b = pos;
    if (!boardRef.current[a.row][a.col] || !boardRef.current[b.row][b.col] || iceCells.has(`${a.row},${a.col}`) || iceCells.has(`${b.row},${b.col}`)) {
      setSelected(null);
      return;
    }
    setSelected(null);
    busyRef.current = true;
    const swapped = swappedBoard(boardRef.current, a, b);
    if (!swapped) { busyRef.current = false; return; }
    if (findMatches(swapped).length === 0) {
      setSwapping({ a, b }); setBoard(swapped); await sleep(SWAP_MS);
      setSwapping({ a: b, b: a }); setBoard(board); await sleep(SWAP_MS);
      setSwapping(null); setInvalidShake((n) => n + 1); busyRef.current = false; return;
    }
    setSwapping({ a, b }); setBoard(swapped); await sleep(SWAP_MS); setSwapping(null);
    const nextMoves = movesLeft - 1;
    setMovesLeft(nextMoves);
    const result = await resolveBoard(swapped, score, iceCells);
    const nextCollected = collected + result.collected;
    const nextCollectedBonus = collectedBonus + result.collectedBonus;
    const nextIceCleared = iceCleared + result.iceCleared;
    const nextSpecialCleared = specialCleared + result.specialCleared;
    const nextBestCombo = Math.max(bestCombo, result.cascade);
    setCollected(nextCollected); setCollectedBonus(nextCollectedBonus); setIceCleared(nextIceCleared); setSpecialCleared(nextSpecialCleared);
    const goal = levelConfig.goal ?? { score: levelConfig.targetScore };
    const completed =
      (goal.score === undefined || result.score >= goal.score) &&
      (goal.collect === undefined || nextCollected >= goal.collect.count) &&
      (goal.collectBonus === undefined || nextCollectedBonus >= goal.collectBonus.count) &&
      (goal.ice === undefined || nextIceCleared >= goal.ice) &&
      (goal.cascade === undefined || nextBestCombo >= goal.cascade) &&
      (goal.special === undefined || nextSpecialCleared >= goal.special);
    if (completed) setPhase('won');
    else if (nextMoves <= 0) setPhase('lost');
    busyRef.current = false;
    bumpActivity();
  }, [selected, movesLeft, phase, score, board, resolveBoard, bumpActivity, iceCells, collected, iceCleared, specialCleared, bestCombo, levelConfig.goal, levelConfig.targetScore, collectedBonus]);

  const restart = useCallback(() => {
    busyRef.current = false;
    setBoard(createBoard(blockerCells, initialLockedCells)); setPhase('idle'); setScore(0); setMovesLeft(levelConfig.moves);
    setBestCombo(0); setCollected(0); setCollectedBonus(0); setIceCleared(0); setSpecialCleared(0); setIceCells(new Set(initialIceCells));
    setSelected(null); setFloats([]); setSparks([]); setPoppingIds(new Set()); setLandingIds(new Set()); setSwapping(null); setHint(null);
    bumpActivity();
  }, [bumpActivity, levelConfig.moves, initialIceCells, initialLockedCells, blockerCells]);

  return { board, blockerCells, phase, score, movesLeft, totalMoves: levelConfig.moves, targetScore: levelConfig.targetScore, bestCombo, collected, collectedBonus, iceCleared, specialCleared, iceCells, selected, poppingIds, landingIds, swapping, invalidShake, floats, sparks, hint, tapCell, restart };
}
