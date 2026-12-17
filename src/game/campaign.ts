import type { GemType } from '@/game/engine';

export interface CampaignGoal {
  score?: number;
  collect?: { type: GemType; count: number };
  collectBonus?: { type: GemType; count: number };
  ice?: number;
  cascade?: number;
  special?: number;
}
export type ObstaclePattern = 'corners' | 'cross' | 'pillars' | 'zigzag' | 'ring' | 'staircase' | 'lanes' | 'diamond' | 'fortress';
export interface CampaignLevel {
  id: number; name: string; region: string; targetScore: number; moves: number;
  description: string; accent: string; goal: CampaignGoal; mechanic: string;
  obstacles?: number; obstaclePattern?: ObstaclePattern;
}
export const CAMPAIGN_LEVELS: CampaignLevel[] = [
  { id: 1, name: 'First Spark', region: 'Crystal Meadow', targetScore: 1100, moves: 26, description: 'Warm up with quick matches and collect your first sparks.', accent: '#ffbd59', goal: { score: 1100, collect: { type: 0, count: 8 } }, mechanic: 'Score + Ember collection' },
  { id: 2, name: 'Tidal Path', region: 'Azure Coast', targetScore: 0, moves: 24, description: 'Navigate the reef, collect Tide gems and create a crystal burst.', accent: '#38c9f5', goal: { collect: { type: 1, count: 16 }, special: 1 }, mechanic: 'Tide collection + crystal burst', obstacles: 4, obstaclePattern: 'cross' },
  { id: 3, name: 'Verdant Rise', region: 'Emerald Wilds', targetScore: 900, moves: 23, description: 'Crack the frozen seals before the forest light fades.', accent: '#65e69a', goal: { score: 900, ice: 8 }, mechanic: 'Ice seals + score attack', obstacles: 4, obstaclePattern: 'corners' },
  { id: 4, name: 'Sunken Ruins', region: 'Ancient Depths', targetScore: 0, moves: 22, description: 'The ruins awaken only after a chain reaction and a crystal burst.', accent: '#b59aff', goal: { cascade: 2, special: 1, collect: { type: 2, count: 10 }, collectBonus: { type: 3, count: 7 } }, mechanic: 'Cascade + Leaf collection + burst', obstacles: 4, obstaclePattern: 'pillars' },
  { id: 5, name: 'Ember Pass', region: 'Cinder Highlands', targetScore: 1550, moves: 22, description: 'Feed the forge, break the frost and keep your score climbing.', accent: '#ff806f', goal: { score: 1550, collect: { type: 0, count: 14 }, ice: 5 }, mechanic: 'Score + Ember + ice', obstacles: 4, obstaclePattern: 'zigzag' },
  { id: 6, name: 'Moonlit Grove', region: 'Silverwood', targetScore: 0, moves: 22, description: 'Clear the moon-ice while navigating narrow stone passages.', accent: '#c4b5fd', goal: { ice: 10, collect: { type: 2, count: 10 }, special: 1 }, mechanic: 'Moon-ice + Leaf harvest + crystal burst', obstacles: 8, obstaclePattern: 'ring' },
  { id: 7, name: 'Frost Crown', region: 'Glacier Summit', targetScore: 0, moves: 20, description: 'Build a three-step cascade, trigger two bursts and gather Suns.', accent: '#67e8f9', goal: { cascade: 3, collect: { type: 3, count: 14 }, special: 2 }, mechanic: 'x3 cascade + Sun collection + bursts', obstacles: 6, obstaclePattern: 'staircase' },
  { id: 8, name: 'Stormbreak', region: 'Thunder Reach', targetScore: 0, moves: 20, description: 'Break the storm seals, collect Bloom gems and blast through the rocks.', accent: '#8b9cff', goal: { ice: 12, collect: { type: 4, count: 15 }, collectBonus: { type: 1, count: 10 }, special: 2 }, mechanic: 'Ice + Bloom + crystal bursts', obstacles: 6, obstaclePattern: 'lanes' },
  { id: 9, name: 'Starlight Gate', region: 'Celestial Ridge', targetScore: 2200, moves: 19, description: 'A tight route: score high, gather Tides and chain your matches.', accent: '#f0a8fa', goal: { score: 2200, collect: { type: 1, count: 18 }, cascade: 2, special: 2 }, mechanic: 'Score + Tide + cascade + bursts', obstacles: 8, obstaclePattern: 'diamond' },
  { id: 10, name: 'The Grand Relay', region: 'Heart of the Realm', targetScore: 2900, moves: 20, description: 'The final trial combines every skill across a shifting field of stone and ice.', accent: '#ffc45c', goal: { score: 2900, collect: { type: 0, count: 18 }, collectBonus: { type: 4, count: 12 }, ice: 14, cascade: 3, special: 3 }, mechanic: 'Ultimate multi-objective trial', obstacles: 8, obstaclePattern: 'fortress' },
];
export const CAMPAIGN_STORAGE_KEY = 'gem-relay-campaign-v1';
export interface CampaignProgress { unlockedLevel: number; stars: Record<number, number>; }
export function loadCampaignProgress(): CampaignProgress {
  try {
    const raw = localStorage.getItem(CAMPAIGN_STORAGE_KEY);
    if (!raw) return { unlockedLevel: 1, stars: {} };
    const parsed = JSON.parse(raw) as Partial<CampaignProgress>;
    return { unlockedLevel: Math.min(10, Math.max(1, Number(parsed.unlockedLevel) || 1)), stars: parsed.stars && typeof parsed.stars === 'object' ? parsed.stars : {} };
  } catch { return { unlockedLevel: 1, stars: {} }; }
}
export function saveCampaignProgress(progress: CampaignProgress): void {
  localStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(progress));
}
export function starsForRun(score: number, target: number, movesLeft: number, totalMoves: number): number {
  if (target > 0 && score < target) return 0;
  const efficiency = movesLeft / totalMoves;
  if (efficiency >= 0.4) return 3;
  if (efficiency >= 0.16) return 2;
  return 1;
}
export function goalSummary(level: CampaignLevel): string {
  const parts: string[] = [];
  if (level.goal.score) parts.push(`Score ${level.goal.score.toLocaleString()}`);
  if (level.goal.collect) parts.push(`Collect ${level.goal.collect.count} ${['Ember', 'Tide', 'Leaf', 'Sun', 'Bloom'][level.goal.collect.type]}`);
  if (level.goal.collectBonus) parts.push(`Also collect ${level.goal.collectBonus.count} ${['Ember', 'Tide', 'Leaf', 'Sun', 'Bloom'][level.goal.collectBonus.type]}`);
  if (level.goal.ice) parts.push(`Break ${level.goal.ice} ice seals`);
  if (level.goal.cascade) parts.push(`Reach x${level.goal.cascade} cascade`);
  if (level.goal.special) parts.push(`Trigger ${level.goal.special} crystal bursts`);
  return parts.join(' + ');
}


export interface CampaignGoalProgress {
  score: number;
  collected: number;
  collectedBonus: number;
  iceCleared: number;
  bestCascade: number;
  specialCleared: number;
}

/** Pure objective evaluator shared by gameplay and automated tests. */
export function isGoalComplete(goal: CampaignGoal, progress: CampaignGoalProgress): boolean {
  return (
    (goal.score === undefined || progress.score >= goal.score) &&
    (goal.collect === undefined || progress.collected >= goal.collect.count) &&
    (goal.collectBonus === undefined || progress.collectedBonus >= goal.collectBonus.count) &&
    (goal.ice === undefined || progress.iceCleared >= goal.ice) &&
    (goal.cascade === undefined || progress.bestCascade >= goal.cascade) &&
    (goal.special === undefined || progress.specialCleared >= goal.special)
  );
}
