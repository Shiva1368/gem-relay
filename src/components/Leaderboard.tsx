import { useEffect, useState } from 'react';
import { supabase, type ScoreRow } from '@/lib/supabase';
import { Trophy } from 'lucide-react';

interface LeaderboardProps {
  compact?: boolean;
}

export default function Leaderboard({ compact = false }: LeaderboardProps) {
  const [rows, setRows] = useState<ScoreRow[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setRows([]);
      return;
    }

    let cancelled = false;
    const load = async () => {
      try {
        const { data, error: err } = await client
          .from('gem_relay_scores')
          .select('id, player_name, score, moves_left, won, max_cascade, created_at')
          .order('score', { ascending: false })
          .limit(compact ? 5 : 10);
        if (cancelled) return;
        if (err) {
          setError(true);
          setRows([]);
          return;
        }
        setRows(data ?? []);
      } catch {
        if (!cancelled) {
          setError(true);
          setRows([]);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [compact]);

  if (!supabase) {
    return (
      <p className="px-3 py-4 text-center text-sm text-zinc-500">
        Online leaderboard is not configured for this deployment. Your campaign progress is saved on this device.
      </p>
    );
  }

  if (error) {
    return (
      <p className="px-3 py-4 text-center text-sm text-zinc-500">
        Leaderboard unavailable right now.
      </p>
    );
  }

  if (rows === null) {
    return (
      <div className="space-y-2 px-1 py-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-10 animate-pulse rounded-lg bg-zinc-800/70" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <p className="px-3 py-4 text-center text-sm text-zinc-500">
        No scores yet. Be the first!
      </p>
    );
  }

  return (
    <ol className={compact ? 'space-y-1' : 'space-y-1.5'}>
      {rows.map((row, i) => (
        <li
          key={row.id}
          className={`flex items-center gap-3 rounded-lg px-3 py-2 ${
            compact ? 'text-sm' : 'bg-zinc-800/60 text-base'
          }`}
        >
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              i === 0
                ? 'bg-amber-400 text-zinc-950'
                : i === 1
                  ? 'bg-zinc-300 text-zinc-900'
                  : i === 2
                    ? 'bg-amber-700 text-amber-100'
                    : 'bg-zinc-700 text-zinc-300'
            }`}
          >
            {i === 0 ? <Trophy size={12} strokeWidth={2.5} /> : i + 1}
          </span>
          <span className="min-w-0 flex-1 truncate font-semibold text-white">
            {row.player_name}
          </span>
          {row.won && (
            <span className="shrink-0 rounded-full bg-green-400/15 px-2 py-0.5 text-[10px] font-bold text-green-400">
              WON
            </span>
          )}
          {row.max_cascade > 1 && (
            <span className="shrink-0 text-[10px] font-bold text-amber-300">x{row.max_cascade}</span>
          )}
          <span className="shrink-0 font-bold tabular-nums text-amber-400">{row.score}</span>
        </li>
      ))}
    </ol>
  );
}
