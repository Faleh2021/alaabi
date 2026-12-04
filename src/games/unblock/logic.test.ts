import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getBlockMoveBounds,
  isUnblockWon,
  moveBlockTo,
  solveUnblockBFS,
  validateBoard,
} from './logic';
import { UNBLOCK_LEVELS } from './levels';

test('UNBLOCK_LEVELS contains 30 valid, progressively ordered, BFS-verified boards', () => {
  assert.equal(UNBLOCK_LEVELS.length, 30);

  let prevOptimal = 0;
  for (let i = 0; i < UNBLOCK_LEVELS.length; i++) {
    const lvl = UNBLOCK_LEVELS[i];
    assert.equal(lvl.level, i + 1);
    const err = validateBoard(lvl.blocks);
    assert.equal(err, null, `Level ${lvl.level} invalid: ${err}`);
    assert.equal(isUnblockWon(lvl.blocks), false, `Level ${lvl.level} starts already solved`);

    const bfs = solveUnblockBFS(lvl.blocks, 25000);
    assert.ok(bfs !== null, `Level ${lvl.level} has no BFS solution`);
    assert.equal(
      bfs.minMoves,
      lvl.optimalMoves,
      `Level ${lvl.level} optimalMoves mismatch: expected ${lvl.optimalMoves}, got ${bfs.minMoves}`
    );
    assert.ok(
      lvl.optimalMoves >= prevOptimal,
      `Level ${lvl.level} optimalMoves (${lvl.optimalMoves}) < previous (${prevOptimal})`
    );
    assert.ok(bfs.nextMove !== null, `Level ${lvl.level} missing nextMove hint`);
    prevOptimal = lvl.optimalMoves;
  }

  assert.ok(UNBLOCK_LEVELS[0].optimalMoves <= 8, 'Early levels should start around 5-8 moves');
  assert.ok(UNBLOCK_LEVELS[29].optimalMoves >= 20, 'Advanced levels should reach 20+ moves');
});

test('following BFS hints step-by-step solves Level 1 in exact optimalMoves', () => {
  const lvl = UNBLOCK_LEVELS[0];
  let state = lvl.blocks;
  let steps = 0;

  while (!isUnblockWon(state) && steps < 30) {
    const res = solveUnblockBFS(state);
    assert.ok(res && res.nextMove);
    const moved = moveBlockTo(state, res.nextMove.blockId, res.nextMove.targetPos);
    assert.ok(moved);
    state = moved;
    steps++;
  }

  assert.equal(isUnblockWon(state), true);
  assert.equal(steps, lvl.optimalMoves);
});

test('getBlockMoveBounds respects collisions and board edges', () => {
  const lvl = UNBLOCK_LEVELS[0];
  const target = lvl.blocks.find((b) => b.isTarget)!;
  const bounds = getBlockMoveBounds(lvl.blocks, target.id);
  assert.ok(bounds.min >= 0 && bounds.max <= 4);
  assert.ok(bounds.min <= target.col && target.col <= bounds.max);
});
