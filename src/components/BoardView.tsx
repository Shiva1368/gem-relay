import { BOARD_SIZE, type Board, type Pos } from '@/game/engine';
import Gem from '@/components/Gem';
import type { FloatText, HintPair, Spark } from '@/hooks/useGemGame';

interface BoardViewProps {
  board: Board;
  selected: Pos | null;
  poppingIds: Set<number>;
  landingIds: Set<number>;
  swapping: { a: Pos; b: Pos } | null;
  invalidShake: number;
  floats: FloatText[];
  sparks: Spark[];
  hint: HintPair | null;
  disabled: boolean;
  onCellTap: (row: number, col: number) => void;
}

export default function BoardView({
  board,
  selected,
  poppingIds,
  landingIds,
  swapping,
  invalidShake,
  floats,
  sparks,
  hint,
  disabled,
  onCellTap,
}: BoardViewProps) {
  const swapFrom = swapping?.a ?? null;
  const swapTo = swapping?.b ?? null;

  const swapOffsetFor = (row: number, col: number): string | null => {
    if (!swapFrom || !swapTo) return null;
    if (row === swapFrom.row && col === swapFrom.col) {
      return `translate(${(swapTo.col - swapFrom.col) * 100}%, ${(swapTo.row - swapFrom.row) * 100}%)`;
    }
    if (row === swapTo.row && col === swapTo.col) {
      return `translate(${(swapFrom.col - swapTo.col) * 100}%, ${(swapFrom.row - swapTo.row) * 100}%)`;
    }
    return null;
  };

  const hintCells = new Set<string>();
  if (hint) {
    hintCells.add(`${hint.a.row},${hint.a.col}`);
    hintCells.add(`${hint.b.row},${hint.b.col}`);
  }

  return (
    <div key={invalidShake} className={`relative ${invalidShake > 0 ? 'board-shake' : ''}`}>
      <div
        className="grid gap-1.5 sm:gap-2 rounded-3xl bg-zinc-900/80 p-2 sm:p-3 ring-1 ring-white/10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)]"
        style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, minmax(0, 1fr))` }}
      >
        {board.map((row, r) =>
          row.map((cell, c) => {
            const isSelected = !!selected && selected.row === r && selected.col === c;
            const isHint = hintCells.has(`${r},${c}`);
            const popping = !!cell && poppingIds.has(cell.id);
            const landing = !!cell && landingIds.has(cell.id);
            const offset = swapOffsetFor(r, c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                aria-label={`gem row ${r + 1} column ${c + 1}`}
                disabled={disabled}
                onClick={() => onCellTap(r, c)}
                className="relative aspect-square rounded-[22%] bg-zinc-800/60 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/50 enabled:hover:bg-zinc-700/60"
              >
                {cell && (
                  <div
                    className="absolute inset-0 transition-transform duration-[180ms] ease-in-out"
                    style={offset ? { transform: offset, zIndex: 10 } : undefined}
                  >
                    <Gem
                      type={cell.type}
                      selected={isSelected}
                      hint={isHint && !isSelected}
                      popping={popping}
                      landing={landing}
                    />
                  </div>
                )}
                {sparks.some((s) => s.row === r && s.col === c) && (
                  <span
                    className="pointer-events-none absolute inset-0 rounded-[22%]"
                    style={{
                      boxShadow: '0 0 18px 8px rgba(255,255,255,0.55)',
                      animation: 'gem-pop 260ms ease-in forwards',
                    }}
                  />
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Floating score popups */}
      <div className="pointer-events-none absolute inset-0 overflow-visible">
        {floats.map((f) => (
          <div
            key={f.id}
            className="score-float absolute flex items-center justify-center"
            style={{
              left: `${((f.col + 0.5) / BOARD_SIZE) * 100}%`,
              top: `${((f.row + 0.5) / BOARD_SIZE) * 100}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <span
              className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold sm:text-sm ${
                f.tone === 'cascade'
                  ? 'bg-amber-400 text-amber-950'
                  : 'bg-white text-zinc-900'
              } shadow-lg`}
            >
              {f.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
