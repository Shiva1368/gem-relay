export interface CampaignLevel {
  id: number;
  name: string;
  region: string;
  targetScore: number;
  moves: number;
  description: string;
  accent: string;
}

export const CAMPAIGN_LEVELS: CampaignLevel[] = [
  { id: 1, name: 'First Spark', region: 'Crystal Meadow', targetScore: 1200, moves: 25, description: 'Learn the rhythm of the gems.', accent: '#fbbf24' },
  { id: 2, name: 'Tidal Path', region: 'Azure Coast', targetScore: 1500, moves: 24, description: 'Build longer matches and keep your chain alive.', accent: '#38bdf8' },
  { id: 3, name: 'Verdant Rise', region: 'Emerald Wilds', targetScore: 1800, moves: 23, description: 'Every move matters. Plan two turns ahead.', accent: '#4ade80' },
  { id: 4, name: 'Sunken Ruins', region: 'Ancient Depths', targetScore: 2100, moves: 22, description: 'Push for bigger clears and stronger cascades.', accent: '#a78bfa' },
  { id: 5, name: 'Ember Pass', region: 'Cinder Highlands', targetScore: 2400, moves: 22, description: 'A tougher score target with less room for waste.', accent: '#fb7185' },
  { id: 6, name: 'Moonlit Grove', region: 'Silverwood', targetScore: 2700, moves: 21, description: 'Use every cascade to your advantage.', accent: '#c4b5fd' },
  { id: 7, name: 'Frost Crown', region: 'Glacier Summit', targetScore: 3000, moves: 20, description: 'Precision swaps are the key to victory.', accent: '#67e8f9' },
  { id: 8, name: 'Stormbreak', region: 'Thunder Reach', targetScore: 3300, moves: 20, description: 'Keep your combo multiplier climbing.', accent: '#818cf8' },
  { id: 9, name: 'Starlight Gate', region: 'Celestial Ridge', targetScore: 3600, moves: 19, description: 'Only efficient play will open the final gate.', accent: '#f0abfc' },
  { id: 10, name: 'The Grand Relay', region: 'Heart of the Realm', targetScore: 4000, moves: 18, description: 'The ultimate test of timing, planning and cascades.', accent: '#f59e0b' },
];

export const CAMPAIGN_STORAGE_KEY = 'gem-relay-campaign-v1';

export interface CampaignProgress {
  unlockedLevel: number;
  stars: Record<number, number>;
}

export function loadCampaignProgress(): CampaignProgress {
  try {
    const raw = localStorage.getItem(CAMPAIGN_STORAGE_KEY);
    if (!raw) return { unlockedLevel: 1, stars: {} };
    const parsed = JSON.parse(raw) as Partial<CampaignProgress>;
    return {
      unlockedLevel: Math.min(10, Math.max(1, Number(parsed.unlockedLevel) || 1)),
      stars: parsed.stars && typeof parsed.stars === 'object' ? parsed.stars : {},
    };
  } catch {
    return { unlockedLevel: 1, stars: {} };
  }
}

export function saveCampaignProgress(progress: CampaignProgress): void {
  localStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(progress));
}

export function starsForRun(score: number, target: number, movesLeft: number, totalMoves: number): number {
  if (score < target) return 0;
  const efficiency = movesLeft / totalMoves;
  if (efficiency >= 0.4) return 3;
  if (efficiency >= 0.16) return 2;
  return 1;
}
