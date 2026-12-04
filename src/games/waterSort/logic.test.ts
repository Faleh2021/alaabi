import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPour,
  canPour,
  generateWaterSortLevel,
  isTubeSolved,
  isWaterSortWon,
  solveWaterSort,
  TUBE_CAPACITY,
} from './logic';

test('canPour and applyPour enforce Water Sort matching and capacity rules', () => {
  const tubes = [
    ['emerald', 'cyan', 'cyan', 'cyan'],
    ['emerald', 'emerald', 'emerald'],
    ['cyan'],
    [],
  ];

  assert.equal(canPour(tubes, 0, 2), true);
  assert.equal(canPour(tubes, 0, 1), false);
  assert.equal(canPour(tubes, 1, 3), false); // mono tube into empty is disallowed

  const res = applyPour(tubes, 0, 2);
  assert.ok(res);
  assert.equal(res.pouredCount, 3);
  assert.deepEqual(res.nextTubes[0], ['emerald']);
  assert.deepEqual(res.nextTubes[2], ['cyan', 'cyan', 'cyan', 'cyan']);
  assert.equal(isTubeSolved(res.nextTubes[2]), true);
});

test('all 30 generated Water Sort levels are valid, non-solved, and 100% solvable', () => {
  for (let level = 1; level <= 30; level++) {
    const data = generateWaterSortLevel(level);
    assert.equal(data.level, level);
    assert.equal(data.tubes.length, data.colorCount + 2);
    assert.equal(isWaterSortWon(data.tubes), false, `Level ${level} should not start solved`);

    // Check color conservation: each color appears exactly 4 times
    const counts = new Map<string, number>();
    for (const tube of data.tubes) {
      assert.ok(tube.length <= TUBE_CAPACITY);
      for (const c of tube) {
        counts.set(c, (counts.get(c) ?? 0) + 1);
      }
    }
    assert.equal(counts.size, data.colorCount, `Level ${level} color count mismatch`);
    for (const [color, count] of counts.entries()) {
      assert.equal(count, 4, `Level ${level} color ${color} count ${count} !== 4`);
    }

    // Verify 2 empty tubes at start
    const emptyCount = data.tubes.filter((t) => t.length === 0).length;
    assert.equal(emptyCount, 2, `Level ${level} should start with 2 empty tubes`);

    // Prove mathematical solvability
    const solutionMoves = solveWaterSort(data.tubes, 120000);
    assert.ok(
      solutionMoves !== null && solutionMoves > 0,
      `Level ${level} could not be solved within state budget`
    );
  }
});
