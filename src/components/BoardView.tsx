import { BOARD_SIZE, type Board, type Pos } from '@/game/engine';
import Gem from '@/components/Gem';
import type { FloatText, HintPair, Spark } from '@/hooks/useGemGame';
interface BoardViewProps {
  board: Board; iceCells: Set<string>; blockerCells: Set<string>; selected: Pos | null; poppingIds: Set<number>; landingIds: Set<number>;
  swapping: { a: Pos; b: Pos } | null; invalidShake: number; floats: FloatText[]; sparks: Spark[];
  hint: HintPair | null; disabled: boolean; onCellTap: (row: number, col: number) => void;
}
export default function BoardView({ board, iceCells, blockerCells, selected, poppingIds, landingIds, swapping, invalidShake, floats, sparks, hint, disabled, onCellTap }: BoardViewProps) {
  const swapFrom = swapping?.a ?? null, swapTo = swapping?.b ?? null;
  const swapOffsetFor = (row: number, col: number): string | null => {
    if (!swapFrom || !swapTo) return null;
    if (row === swapFrom.row && col === swapFrom.col) return `translate(${(swapTo.col - swapFrom.col) * 100}%, ${(swapTo.row - swapFrom.row) * 100}%)`;
    if (row === swapTo.row && col === swapTo.col) return `translate(${(swapFrom.col - swapTo.col) * 100}%, ${(swapFrom.row - swapTo.row) * 100}%)`;
    return null;
  };
  const hintCells = new Set<string>();
  if (hint) { hintCells.add(`${hint.a.row},${hint.a.col}`); hintCells.add(`${hint.b.row},${hint.b.col}`); }
  return (
    <div key={invalidShake} className={`relative ${invalidShake > 0 ? 'board-shake' : ''}`}>
      <div className="crystal-board grid gap-1 sm:gap-1.5 rounded-[1.65rem] border border-cyan-100/15 bg-[#111827]/95 p-2.5 shadow-[0_24px_70px_-20px_rgba(0,0,0,.9),inset_0_1px_0_rgba(255,255,255,.08)] sm:p-3" style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, minmax(0, 1fr))` }}>
        {board.map((row, r) => row.map((cell, c) => {
          const key = `${r},${c}`, isSelected = !!selected && selected.row === r && selected.col === c;
          const isHint = hintCells.has(key), popping = !!cell && poppingIds.has(cell.id), landing = !!cell && landingIds.has(cell.id);
          const offset = swapOffsetFor(r, c), icy = iceCells.has(key), blocked = blockerCells.has(key);
          return (
            <button key={`${r}-${c}`} type="button" aria-label={`gem row ${r + 1} column ${c + 1}${icy ? ', ice seal' : ''}`} disabled={disabled || blocked} onClick={() => onCellTap(r, c)} aria-label={blocked ? `stone obstacle row ${r + 1} column ${c + 1}` : undefined} className={`relative aspect-square overflow-hidden rounded-[21%] border outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-amber-200/80 ${blocked ? 'border-slate-400/40 bg-gradient-to-br from-slate-500/60 to-slate-900 shadow-[inset_0_2px_8px_rgba(255,255,255,.15)]' : icy ? 'border-cyan-100/80 bg-cyan-200/20 shadow-[inset_0_0_15px_rgba(125,211,252,.35)]' : 'border-white/[0.07] bg-gradient-to-br from-white/[0.09] to-white/[0.015] hover:border-white/20'}`}>
              {blocked && <span className="pointer-events-none absolute inset-[13%] z-10 flex items-center justify-center rounded-[28%] border border-slate-300/30 bg-slate-400/15 text-base text-slate-200/80 shadow-inner">◆</span>}
              {cell && <div className="absolute inset-0 transition-transform duration-[180ms] ease-in-out" style={offset ? { transform: offset, zIndex: 10 } : undefined}><Gem type={cell.type} selected={isSelected} hint={isHint && !isSelected} popping={popping} landing={landing}/></div>}
              {icy && <span className="pointer-events-none absolute inset-0 z-20 rounded-[24%] border-2 border-cyan-100/45 bg-cyan-100/15"><span className="absolute right-[10%] top-[7%] text-[10px] drop-shadow sm:text-xs">❄</span></span>}
              {sparks.some((s) => s.row === r && s.col === c) && <span className="pointer-events-none absolute inset-0 z-30 rounded-[24%]" style={{boxShadow:'0 0 18px 8px rgba(255,255,255,.7)',animation:'gem-pop 260ms ease-in forwards'}}/>}
            </button>
          );
        }))}
      </div>
      <div className="pointer-events-none absolute inset-0 overflow-visible">
        {floats.map((f) => <div key={f.id} className="score-float absolute z-40 flex items-center justify-center" style={{left:`${((f.col + .5) / BOARD_SIZE) * 100}%`,top:`${((f.row + .5) / BOARD_SIZE) * 100}%`,transform:'translate(-50%,-50%)'}}><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-black shadow-xl sm:text-sm ${f.tone === 'cascade' ? 'bg-amber-300 text-amber-950' : 'bg-white text-zinc-900'}`}>{f.text}</span></div>)}
      </div>
    </div>
  );
}
