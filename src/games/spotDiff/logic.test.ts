import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSpotDiffStars,
  checkSpotTap,
  generateSpotDiffLevel,
  getRequiredDiffCount,
  SCENE_HEIGHT,
  SCENE_TEMPLATES,
  SCENE_WIDTH,
} from './logic';

test('all 30 Spot the Differences levels generate well-spaced, valid differences', () => {
  for (let level = 1; level <= 30; level++) {
    const data = generateSpotDiffLevel(level);
    assert.equal(data.level, level);
    assert.equal(data.diffs.length, getRequiredDiffCount(level));

    for (let i = 0; i < data.diffs.length; i++) {
      const a = data.diffs[i];
      assert.ok(a.x > 20 && a.x < SCENE_WIDTH - 20);
      assert.ok(a.y > 20 && a.y < SCENE_HEIGHT - 20);
      for (let j = i + 1; j < data.diffs.length; j++) {
        const b = data.diffs[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        assert.ok(dist >= 42, `Level ${level} spots too close (${dist}px)`);
      }
    }
  }
  assert.equal(SCENE_TEMPLATES.length, 10);
});

test('checkSpotTap detects closest unfound spot and ignores already-found spots', () => {
  const lvl1 = generateSpotDiffLevel(1);
  const first = lvl1.diffs[0];

  const hit = checkSpotTap(first.x + 5, first.y - 5, lvl1.diffs, []);
  assert.equal(hit?.id, first.id);

  const ignored = checkSpotTap(first.x, first.y, lvl1.diffs, [first.id]);
  assert.equal(ignored, null);

  const miss = checkSpotTap(5, 5, lvl1.diffs, []);
  assert.equal(miss, null);

  assert.equal(calculateSpotDiffStars(0, 0), 3);
  assert.equal(calculateSpotDiffStars(1, 1), 2);
  assert.equal(calculateSpotDiffStars(3, 1), 1);
});
