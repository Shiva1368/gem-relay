import type { GemType } from '@/game/engine';

export interface CampaignGoal {
  score?: number;
  collect?: { type: GemType; count: number };
  ice?: number;
  cascade?: number;
  special?: number;
}
export interface CampaignLevel {
  id: number; name: string; region: string; targetScore: number; moves: number;
  description: string; accent: string; goal: CampaignGoal; mechanic: string; obstacles?: number;
}
export const CAMPAIGN_LEVELS: CampaignLevel[] = [
  { id: 1, name: 'First Spark', region: 'Crystal Meadow', targetScore: 1200, moves: 25, description: 'Learn the rhythm of the gems.', accent: '#fbbf24', goal: { score: 1200 }, mechanic: 'Score attack' },
  { id: 2, name: 'Tidal Path', region: 'Azure Coast', targetScore: 0, moves: 24, description: 'The tide only answers to blue.', accent: '#38bdf8', goal: { collect: { type: 1, count: 18 } }, mechanic: 'Collect 18 Tide gems' },
  { id: 3, name: 'Verdant Rise', region: 'Emerald Wilds', targetScore: 0, moves: 24, description: 'Crack the frozen seals hidden beneath the gems.', accent: '#4ade80', goal: { ice: 8 }, mechanic: 'Break 8 ice seals' },
  { id: 4, name: 'Sunken Ruins', region: 'Ancient Depths', targetScore: 0, moves: 23, description: 'One match is never enough. Trigger a chain reaction.', accent: '#a78bfa', goal: { cascade: 2, special: 1 }, mechanic: 'Chain reaction + crystal burst' },
  { id: 5, name: 'Ember Pass', region: 'Cinder Highlands', targetScore: 1700, moves: 23, description: 'Feed the forge with ember gems while chasing a score target.', accent: '#fb7185', goal: { score: 1700, collect: { type: 0, count: 14 } }, mechanic: 'Score + collect Ember' },
  { id: 6, name: 'Moonlit Grove', region: 'Silverwood', targetScore: 0, moves: 22, description: 'Clear the moon-ice and gather the grove’s living light.', accent: '#c4b5fd', goal: { ice: 12, collect: { type: 2, count: 12 } }, mechanic: 'Break ice + collect Leaf', obstacles: 4 },
  { id: 7, name: 'Frost Crown', region: 'Glacier Summit', targetScore: 0, moves: 22, description: 'Build a three-step cascade and collect the golden suns.', accent: '#67e8f9', goal: { cascade: 3, collect: { type: 3, count: 15 }, special: 1 }, mechanic: 'x3 cascade + collect Sun' },
  { id: 8, name: 'Stormbreak', region: 'Thunder Reach', targetScore: 0, moves: 21, description: 'The storm has sealed the board. Break the ice and gather Bloom gems.', accent: '#818cf8', goal: { ice: 15, collect: { type: 4, count: 16 } }, mechanic: 'Break ice + collect Bloom', obstacles: 6 },
  { id: 9, name: 'Starlight Gate', region: 'Celestial Ridge', targetScore: 2300, moves: 21, description: 'Gather the Tides while keeping your score above the gate threshold.', accent: '#f0abfc', goal: { score: 2300, collect: { type: 1, count: 20 }, special: 2 }, mechanic: 'Score + collect Tide' },
  { id: 10, name: 'The Grand Relay', region: 'Heart of the Realm', targetScore: 3000, moves: 22, description: 'The final trial combines every skill: score, ice, color collection and cascades.', accent: '#f59e0b', goal: { score: 3000, collect: { type: 0, count: 20 }, ice: 16, cascade: 3, special: 3 }, mechanic: 'Final multi-objective trial', obstacles: 8 },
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
  if (level.goal.ice) parts.push(`Break ${level.goal.ice} ice seals`);
  if (level.goal.cascade) parts.push(`Reach x${level.goal.cascade} cascade`);
  if (level.goal.special) parts.push(`Trigger ${level.goal.special} crystal bursts`);
  return parts.join(' + ');
}
