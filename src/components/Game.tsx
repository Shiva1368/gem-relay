import { useEffect, useState } from 'react';
import { Lock, Map, Play, Star, Trophy } from 'lucide-react';
import BoardView from '@/components/BoardView';
import GameOver from '@/components/GameOver';
import Leaderboard from '@/components/Leaderboard';
import Gem from '@/components/Gem';
import { useGemGame } from '@/hooks/useGemGame';
import { CAMPAIGN_LEVELS, loadCampaignProgress, saveCampaignProgress, starsForRun, type CampaignProgress } from '@/game/campaign';
import type { GemType } from '@/game/engine';

const GEM_LEGEND: GemType[] = [0, 1, 2, 3, 4];

function LevelMap({ progress, selected, onSelect, onPlay }: {
  progress: CampaignProgress;
  selected: number;
  onSelect: (id: number) => void;
  onPlay: () => void;
}) {
  const totalStars = Object.values(progress.stars).reduce((sum, stars) => sum + stars, 0);
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-7 sm:px-6">
      <header className="text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/30 bg-amber-300/10 text-amber-300 shadow-lg shadow-amber-500/10">
          <Map size={27} />
        </div>
        <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-amber-300/80">A journey of ten realms</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">GEM<span className="text-amber-400"> RELAY</span></h1>
        <p className="mt-2 text-sm text-zinc-400">Match, cascade, and restore the light.</p>
      </header>

      <section className="mt-7 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center justify-between">
          <div><p className="text-xs text-zinc-400">Campaign progress</p><p className="mt-1 text-xl font-bold">{Math.min(10, progress.unlockedLevel)} <span className="text-sm font-medium text-zinc-500">/ 10 realms unlocked</span></p></div>
          <div className="flex items-center gap-1.5 rounded-xl bg-amber-300/10 px-3 py-2 text-amber-300"><Star size={16} fill="currentColor"/><b>{totalStars}</b><span className="text-xs text-amber-100/60">/ 30</span></div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800"><div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-200 transition-all" style={{width: `${(progress.unlockedLevel / 10) * 100}%`}}/></div>
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">Choose your realm</h2><span className="text-xs text-zinc-600">10 LEVELS</span></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {CAMPAIGN_LEVELS.map((level) => {
            const unlocked = level.id <= progress.unlockedLevel;
            const active = selected === level.id;
            const stars = progress.stars[level.id] ?? 0;
            return <button key={level.id} type="button" disabled={!unlocked} onClick={() => onSelect(level.id)} className={`relative min-h-28 rounded-2xl border p-3 text-left transition-all ${active ? 'border-amber-300 bg-amber-300/10 shadow-lg shadow-amber-500/10' : unlocked ? 'border-white/10 bg-zinc-900/80 hover:border-white/25' : 'border-white/5 bg-zinc-950/60 opacity-45'}`}>
              <div className="flex items-center justify-between"><span className="text-[10px] font-bold tracking-widest text-zinc-500">LEVEL {String(level.id).padStart(2,'0')}</span>{unlocked ? <span className="text-xs" style={{color:level.accent}}>◆</span> : <Lock size={13} className="text-zinc-600"/>}</div>
              <p className="mt-2 text-sm font-bold leading-tight text-white">{level.name}</p>
              <p className="mt-1 text-[10px] text-zinc-500">{level.region}</p>
              <div className="mt-2 flex gap-0.5">{[1,2,3].map(n=><Star key={n} size={11} className={n<=stars?'text-amber-300':'text-zinc-700'} fill={n<=stars?'currentColor':'none'}/>)}</div>
              {active && <span className="absolute -right-1.5 -top-1.5 rounded-full bg-amber-300 px-2 py-0.5 text-[9px] font-black uppercase text-zinc-950">Selected</span>}
            </button>;
          })}
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-950 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.25em] text-amber-300">Selected mission</p><h2 className="mt-1 text-2xl font-black">{CAMPAIGN_LEVELS[selected-1].name}</h2><p className="mt-1 text-xs text-zinc-400">{CAMPAIGN_LEVELS[selected-1].description}</p></div>
          <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-right"><p className="text-[10px] uppercase text-zinc-500">Best stars</p><p className="text-lg font-black text-amber-300">{progress.stars[selected] ?? 0}<span className="text-xs text-zinc-600">/3</span></p></div>
        </div>
        <div className="mt-4 flex items-center gap-5 text-xs"><span><b className="text-white">{CAMPAIGN_LEVELS[selected-1].targetScore.toLocaleString()}</b><span className="ml-1 text-zinc-500">target points</span></span><span><b className="text-white">{CAMPAIGN_LEVELS[selected-1].moves}</b><span className="ml-1 text-zinc-500">moves</span></span></div>
        <button onClick={onPlay} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-500 py-3 font-extrabold text-zinc-950 shadow-lg shadow-amber-500/10 transition hover:brightness-110"><Play size={17} fill="currentColor"/> {progress.stars[selected] ? 'Play Again' : 'Start Level'} {selected}</button>
      </section>
      <section className="mt-5 rounded-2xl border border-white/10 bg-zinc-900/70 p-3"><h2 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400"><Trophy size={14} className="text-amber-400"/> Global leaderboard</h2><Leaderboard/></section>
      <p className="mt-5 text-center text-[10px] text-zinc-600">GEM RELAY · MATCH-3 CAMPAIGN</p>
    </main>
  );
}

export default function Game() {
  const [progress, setProgress] = useState<CampaignProgress>(() => loadCampaignProgress());
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [screen, setScreen] = useState<'map' | 'game'>('map');
  const level = CAMPAIGN_LEVELS[selectedLevel - 1];
  const game = useGemGame({ targetScore: level.targetScore, moves: level.moves });
  const runOver = game.phase === 'won' || game.phase === 'lost';
  const scoreProgress = Math.min(1, game.score / level.targetScore);
  const [showBoard, setShowBoard] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setShowBoard(true), 30);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (screen !== 'game' || game.phase !== 'won') return;
    const earned = starsForRun(game.score, level.targetScore, game.movesLeft, level.moves);
    setProgress((current) => {
      const next: CampaignProgress = {
        unlockedLevel: Math.min(10, Math.max(current.unlockedLevel, selectedLevel + 1)),
        stars: { ...current.stars, [selectedLevel]: Math.max(current.stars[selectedLevel] ?? 0, earned) },
      };
      saveCampaignProgress(next);
      return next;
    });
  }, [screen, game.phase, game.score, game.movesLeft, level, selectedLevel]);

  const startLevel = () => {
    game.restart();
    setShowBoard(false);
    window.setTimeout(() => setShowBoard(true), 50);
    setScreen('game');
  };

  if (screen === 'map') {
    return <div className="min-h-screen bg-[#09090d] bg-[radial-gradient(ellipse_at_top,#292016_0%,#09090d_58%)] text-white"><LevelMap progress={progress} selected={selectedLevel} onSelect={setSelectedLevel} onPlay={startLevel}/></div>;
  }

  return (
    <div className="min-h-screen bg-[#09090d] bg-[radial-gradient(ellipse_at_top,#292016_0%,#09090d_58%)] text-white">
      <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-5">
        <header className="flex items-center justify-between">
          <button onClick={() => setScreen('map')} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/10">← World map</button>
          <div className="text-right"><p className="text-[9px] font-bold uppercase tracking-[0.25em] text-amber-300">Level {selectedLevel} / 10</p><h1 className="text-xl font-black">GEM<span className="text-amber-400"> RELAY</span></h1></div>
        </header>
        <div className="rounded-2xl border border-white/10 bg-zinc-900/80 p-3">
          <div className="flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-wider text-zinc-500">{level.region}</p><p className="text-lg font-extrabold">{level.name}</p></div><div className="text-right"><p className="text-[10px] uppercase text-zinc-500">Target</p><p className="text-xl font-black text-amber-300">{level.targetScore.toLocaleString()}</p></div></div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-800"><div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-200 transition-all" style={{width:`${scoreProgress*100}%`}}/></div>
          <div className="mt-2 flex justify-between text-[10px] text-zinc-500"><span>{game.score.toLocaleString()} points</span><span>{Math.round(scoreProgress*100)}%</span></div>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-zinc-900/80 p-3">
          <div><span className="text-[10px] uppercase tracking-wider text-zinc-500">Score</span><p className="text-2xl font-black tabular-nums">{game.score.toLocaleString()}</p></div>
          <div className="text-center"><span className="text-[10px] uppercase tracking-wider text-zinc-500">Moves left</span><p className={`text-2xl font-black tabular-nums ${game.movesLeft<=4?'text-rose-400':'text-white'}`}>{game.movesLeft}<span className="text-sm text-zinc-600">/{level.moves}</span></p></div>
          <div className="text-right"><span className="text-[10px] uppercase tracking-wider text-zinc-500">Best chain</span><p className="text-2xl font-black text-amber-300">×{game.bestCombo || 1}</p></div>
        </div>
        <div className="flex items-center justify-between px-1 text-xs text-zinc-500"><div className="flex items-center gap-1.5">{GEM_LEGEND.map(t=><span key={t} className="h-4 w-4"><Gem type={t}/></span>)}</div><span>Match 3 or more gems</span></div>
        <div className={`transition-all duration-500 ${showBoard?'translate-y-0 opacity-100':'translate-y-3 opacity-0'}`}>
          <BoardView board={game.board} selected={game.selected} poppingIds={game.poppingIds} landingIds={game.landingIds} swapping={game.swapping} invalidShake={game.invalidShake} floats={game.floats} sparks={game.sparks} hint={game.hint} disabled={runOver} onCellTap={game.tapCell}/>
        </div>
        <p className="text-center text-[11px] text-zinc-600">Swap adjacent gems · Match lines · Trigger cascades</p>
        {runOver && <GameOver key={`${selectedLevel}-${game.phase}-${game.score}`} phase={game.phase} score={game.score} movesLeft={game.movesLeft} bestCombo={game.bestCombo} targetScore={level.targetScore} level={selectedLevel} earnedStars={starsForRun(game.score, level.targetScore, game.movesLeft, level.moves)} onPlayAgain={game.restart} onNextLevel={selectedLevel<10 && game.phase==='won' ? () => {setSelectedLevel(selectedLevel+1);setScreen('map');} : undefined} onBackToMap={() => setScreen('map')}/>}
      </div>
    </div>
  );
}
