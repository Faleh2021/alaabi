import test from 'node:test';
import assert from 'node:assert/strict';
import {
  areAdjacent,
  calculateFlowStars,
  computeFlowCoverage,
  generateFlowLevel,
  isPairConnected,
} from './logic';

test('all 30 Flow Connect levels scale 5x5 to 8x8 with 100% non-overlapping full-board solution paths', () => {
  for (let lvl = 1; lvl <= 30; lvl++) {
    const data = generateFlowLevel(lvl);
    assert.equal(data.level, lvl);

    if (lvl <= 8) assert.equal(data.size, 5);
    else if (lvl <= 17) assert.equal(data.size, 6);
    else if (lvl <= 24) assert.equal(data.size, 7);
    else assert.equal(data.size, 8);

    const covered = new Set<string>();
    const pathsMap: Record<string, typeof data.pairs[0]['solutionPath']> = {};

    for (const pair of data.pairs) {
      assert.ok(pair.solutionPath.length >= 3, `Pair ${pair.colorId} on L${lvl} too short`);
      assert.equal(isPairConnected(pair.solutionPath, pair), true);
      pathsMap[pair.colorId] = pair.solutionPath;

      for (let i = 0; i < pair.solutionPath.length; i++) {
        const cur = pair.solutionPath[i];
        assert.ok(cur.r >= 0 && cur.r < data.size && cur.c >= 0 && cur.c < data.size);
        const key = `${cur.r},${cur.c}`;
        assert.equal(covered.has(key), false, `Overlap at ${key} on L${lvl}`);
        covered.add(key);

        if (i > 0) {
          assert.equal(
            areAdjacent(pair.solutionPath[i - 1], cur),
            true,
            `Non-adjacent step on L${lvl}`
          );
        }
      }
    }

    assert.equal(covered.size, data.size * data.size, `L${lvl} full coverage check`);
    const cov = computeFlowCoverage(pathsMap, data);
    assert.equal(cov.coveragePct, 100);
  }
});

test('Flow Connect star rating rewards high coverage and low hints', () => {
  assert.equal(calculateFlowStars(100, 0), 3);
  assert.equal(calculateFlowStars(95, 0), 3);
  assert.equal(calculateFlowStars(80, 1), 2);
  assert.equal(calculateFlowStars(60, 0), 2);
  assert.equal(calculateFlowStars(60, 3), 1);
});
