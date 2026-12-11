import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import Leaderboard from '@/components/Leaderboard';
import { Trophy, Skull, Star } from 'lucide-react';
import type { Phase } from '@/hooks/useGemGame';

interface GameOverProps {
  phase: Phase;
  score: number;
  movesLeft: number;
  bestCombo: number;
  targetScore: number;
  level: number;
  earnedStars: number;
  onPlayAgain: () => void;
  onNextLevel?: () => void;
  onBackToMap: () => void;
}

export default function GameOver({ phase, score, movesLeft, bestCombo, targetScore, level, earnedStars, onPlayAgain, onNextLevel, onBackToMap }: GameOverProps) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const won = phase === 'won';

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a name first.');
      return;
    }
    setSaving(true);
    setError(null);
    const { error: err } = await supabase.from('gem_relay_scores').insert({
      player_name: trimmed.slice(0, 16),
      score,
      moves_left: movesLeft,
      won,
      max_cascade: bestCombo,
    });
    if (err) {
      setError('Could not save your score. Try again.');
      setSaving(false);
      return;
    }
    setSaved(true);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="overlay-in w-full max-w-sm rounded-3xl bg-zinc-900 p-6 ring-1 ring-white/10 shadow-2xl">
        <div className="text-center">
          <span
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
              won ? 'bg-green-400/15 text-green-400' : 'bg-red-400/15 text-red-400'
            }`}
          >
            {won ? <Trophy size={36} /> : <Skull size={36} />}
          </span>
          <h2 className={`mt-2 text-2xl font-extrabold ${won ? 'text-green-400' : 'text-red-400'}`}>
            {won ? 'Realm Restored!' : 'Out of Moves'}
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            {won
              ? movesLeft > 0
                ? `You beat the ${targetScore.toLocaleString()} target with ${movesLeft} move${movesLeft === 1 ? '' : 's'} to spare.`
                : `You beat the ${targetScore.toLocaleString()} target on your final move.`
              : `You needed ${Math.max(0, targetScore - score).toLocaleString()} more points.`}
          </p>
        </div>

        <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-zinc-800/70 p-2.5">
            <dt className="text-[10px] uppercase tracking-wider text-zinc-400">Score</dt>
            <dd className="text-lg font-bold tabular-nums">{score}</dd>
          </div>
          <div className="rounded-xl bg-zinc-800/70 p-2.5">
            <dt className="text-[10px] uppercase tracking-wider text-zinc-400">Moves</dt>
            <dd className="text-lg font-bold tabular-nums">{movesLeft}</dd>
          </div>
          <div className="rounded-xl bg-zinc-800/70 p-2.5">
            <dt className="text-[10px] uppercase tracking-wider text-zinc-400">Cascade</dt>
            <dd className="text-lg font-bold tabular-nums">x{bestCombo || 1}</dd>
          </div>
        </dl>

        {!saved ? (
          <div className="mt-5">
            <div className="flex gap-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={16}
                placeholder="Your name"
                className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm outline-none placeholder:text-zinc-500 focus:border-amber-400"
              />
              <button
                onClick={submit}
                disabled={saving}
                className="rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
            {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
          </div>
        ) : (
          <p className="mt-5 rounded-xl bg-green-400/10 px-3 py-2.5 text-center text-sm font-semibold text-green-400">
            Saved to the leaderboard!
          </p>
        )}

        {saved && (
          <div className="mt-4 max-h-44 overflow-y-auto rounded-xl bg-zinc-800/50 p-1">
            <Leaderboard compact />
          </div>
        )}

        {won && <div className="mt-4 flex items-center justify-center gap-1 text-amber-300">{[1,2,3].map((n) => <Star key={n} size={17} fill={n <= earnedStars ? 'currentColor' : 'none'} className={n <= earnedStars ? 'opacity-100' : 'opacity-25'} />)}<span className="ml-1 text-xs font-bold">LEVEL {level} COMPLETE</span></div>}

        {onNextLevel && <button onClick={onNextLevel} className="mt-5 w-full rounded-xl bg-gradient-to-r from-amber-300 to-yellow-500 py-3 text-sm font-extrabold text-zinc-950 transition hover:brightness-110">Continue to Level {level + 1}</button>}
        <button onClick={onBackToMap} className="mt-3 w-full rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-bold text-zinc-300 transition hover:bg-white/10">Back to World Map</button>
        <button
          onClick={onPlayAgain}
          className="mt-5 w-full rounded-xl bg-white py-3 text-sm font-extrabold text-zinc-950 transition hover:bg-zinc-200"
        >
          Play Again
        </button>
      </div>
    </div>
  );
}
