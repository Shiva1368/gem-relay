import assert from 'node:assert/strict';
import {
  CAMPAIGN_LEVELS,
  goalSummary,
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
