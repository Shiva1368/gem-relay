import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import BoardView from '@/components/BoardView';
import GameOver from '@/components/GameOver';
import Leaderboard from '@/components/Leaderboard';
import Gem, { GEM_STYLES } from '@/components/Gem';
import { useGemGame, MAX_MOVES, TARGET_SCORE } from '@/hooks/useGemGame';
import type { GemType } from '@/game/engine';

const GEM_LEGEND: GemType[] = [0, 1, 2, 3, 4];

function TargetRing({ progress, done }: { progress: number; done: boolean }) {
  const pct = Math.min(1, progress);
  return (
    <div className="relative h-20 w-20">
      <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#27272a" strokeWidth="4" />
        <circle
          cx="18"
          cy="18"
          r="15.5"
          fill="none"
          stroke={done ? '#4ade80' : '#f5b301'}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={`${pct * 97.4} 97.4`}
          className="transition-[stroke-dasharray] duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[10px] uppercase tracking-wider text-zinc-400">Target</span>
        <span className={`text-sm font-bold ${done ? 'text-green-400' : 'text-amber-400'}`}>
          {done ? 'Met' : `${TARGET_SCORE}`}
        </span>
      </div>
    </div>
  );
}

export default function Game() {
  const game = useGemGame();
  const [lastSavedScore, setLastSavedScore] = useState<number | null>(null);
  const [showBoard, setShowBoard] = useState(false);

  // Reveal animation on mount.
  useEffect(() => {
    const t = window.setTimeout(() => setShowBoard(true), 30);
    return () => window.clearTimeout(t);
  }, []);

  const runOver = game.phase === 'won' || game.phase === 'lost';
  const progress = game.score / TARGET_SCORE;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
      <header className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          GEM<span className="text-amber-400"> RELAY</span>
        </h1>
        <p className="mt-0.5 text-xs uppercase tracking-[0.25em] text-zinc-500">
          Match 3 · 25 moves · reach {TARGET_SCORE}
        </p>
      </header>

      {/* HUD */}
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-zinc-900/80 p-3 ring-1 ring-white/10">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-wider text-zinc-400">Score</span>
          <span className="text-2xl font-bold tabular-nums text-white">{game.score}</span>
        </div>
        <TargetRing progress={progress} done={game.score >= TARGET_SCORE} />
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase tracking-wider text-zinc-400">Moves</span>
          <span
            className={`text-2xl font-bold tabular-nums ${
              game.movesLeft <= 5 ? 'text-red-400' : 'text-white'
            }`}
          >
            {game.movesLeft}
            <span className="text-sm text-zinc-500">/{MAX_MOVES}</span>
          </span>
        </div>
      </div>

      {/* Combo + legend */}
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <div className="flex items-center gap-1.5">
          {GEM_LEGEND.map((t) => (
            <span key={t} className="h-3.5 w-3.5">
              <Gem type={t} />
            </span>
          ))}
        </div>
        {game.bestCombo > 1 && (
          <span className="rounded-full bg-amber-400/15 px-2.5 py-1 font-semibold text-amber-300">
            Best cascade x{game.bestCombo}
          </span>
        )}
      </div>

      {/* Board */}
      <div
        className={`transition-all duration-500 ${showBoard ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}
      >
        <BoardView
          board={game.board}
          selected={game.selected}
          poppingIds={game.poppingIds}
          landingIds={game.landingIds}
          swapping={game.swapping}
          invalidShake={game.invalidShake}
          floats={game.floats}
          sparks={game.sparks}
          hint={game.hint}
          disabled={runOver}
          onCellTap={game.tapCell}
        />
      </div>

      <p className="text-center text-xs text-zinc-500">
        Tap a gem, then an adjacent one to swap. Line up 3 or more. Invalid swaps cost nothing.
      </p>

      {/* Leaderboard */}
      <section className="rounded-2xl bg-zinc-900/80 p-3 ring-1 ring-white/10">
        <h2 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
          <Trophy size={14} className="text-amber-400" /> Top Scores
        </h2>
        <Leaderboard />
      </section>

      {runOver && (
        <GameOver
          key={lastSavedScore === null ? 'pending' : `done-${lastSavedScore}`}
          phase={game.phase}
          score={game.score}
          movesLeft={game.movesLeft}
          bestCombo={game.bestCombo}
          onPlayAgain={game.restart}
        />
      )}
    </div>
  );
}
