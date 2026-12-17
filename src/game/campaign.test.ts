import assert from 'node:assert/strict';
import {
  CAMPAIGN_LEVELS,
  goalSummary,
  isGoalComplete,
  starsForRun,
} from './campaign';

assert.equal(CAMPAIGN_LEVELS.length, 10, 'campaign must contain ten levels');
assert.deepEqual(
  CAMPAIGN_LEVELS.map((level) => level.id),
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  'level ids must be sequential',
);

const gemTypes = new Set<number>();
for (const level of CAMPAIGN_LEVELS) {
  assert.ok(level.name.trim(), `level ${level.id} needs a name`);
  assert.ok(level.region.trim(), `level ${level.id} needs a region`);
  assert.ok(level.moves > 0, `level ${level.id} needs a positive move budget`);
  assert.ok(level.goal && Object.keys(level.goal).length > 0, `level ${level.id} needs an objective`);
  if (level.goal.collect) gemTypes.add(level.goal.collect.type);
  if (level.goal.collectBonus) gemTypes.add(level.goal.collectBonus.type);
  assert.ok(goalSummary(level).length > 0, `level ${level.id} needs a readable objective summary`);
}
assert.deepEqual([...gemTypes].sort(), [0, 1, 2, 3, 4], 'campaign should use all five gem types');

assert.equal(starsForRun(999, 1000, 10, 20), 0, 'score-gated level should fail below target');
assert.equal(starsForRun(1000, 1000, 8, 20), 3, '40% move efficiency earns three stars');
assert.equal(starsForRun(1000, 1000, 4, 20), 2, '20% move efficiency earns two stars');
assert.equal(starsForRun(1000, 1000, 1, 20), 1, 'positive completion earns at least one star');
assert.equal(starsForRun(1000, 0, 0, 20), 1, 'non-score objective can complete with no score target');

console.log('Campaign tests passed.');

const emptyProgress = {
  score: 0, collected: 0, collectedBonus: 0,
  iceCleared: 0, bestCascade: 0, specialCleared: 0,
};
assert.equal(isGoalComplete({ score: 500 }, { ...emptyProgress, score: 500 }), true);
assert.equal(isGoalComplete({ collect: { type: 0, count: 5 } }, { ...emptyProgress, collected: 4 }), false);
assert.equal(isGoalComplete({ collect: { type: 0, count: 5 } }, { ...emptyProgress, collected: 5 }), true);
assert.equal(isGoalComplete({ collectBonus: { type: 4, count: 3 } }, { ...emptyProgress, collectedBonus: 3 }), true);
assert.equal(isGoalComplete({ ice: 4 }, { ...emptyProgress, iceCleared: 3 }), false);
assert.equal(isGoalComplete({ cascade: 3 }, { ...emptyProgress, bestCascade: 3 }), true);
assert.equal(isGoalComplete({ special: 2 }, { ...emptyProgress, specialCleared: 2 }), true);
assert.equal(
  isGoalComplete(
    { score: 1000, collect: { type: 0, count: 8 }, ice: 4, cascade: 2, special: 1 },
    { score: 1000, collected: 8, collectedBonus: 0, iceCleared: 4, bestCascade: 2, specialCleared: 1 },
  ),
  true,
  'combined objectives complete only when every condition is met',
);
assert.equal(
  isGoalComplete(
    { score: 1000, collect: { type: 0, count: 8 }, ice: 4, cascade: 2, special: 1 },
    { score: 1000, collected: 8, collectedBonus: 0, iceCleared: 4, bestCascade: 1, specialCleared: 1 },
  ),
  false,
  'combined objective fails when any one condition is unmet',
);
