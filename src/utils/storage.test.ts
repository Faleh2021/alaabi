import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialProgress,
  getGameSummary,
  getGlobalSummary,
  parseAndMigrateProgress,
  recordLevelCompletion,
} from './storage';

test('recordLevelCompletion unlocks sequential levels and preserves best stars and moves', () => {
  let progress = createInitialProgress();
  assert.equal(progress['water-sort'].unlockedLevel, 1);
  assert.equal(progress.mahjong.unlockedLevel, 1);
  assert.equal(progress['arrows-escape'].unlockedLevel, 1);
  assert.equal(progress.crossword.unlockedLevel, 1);

  progress = recordLevelCompletion(progress, 'water-sort', 1, 2, 14);
  assert.equal(progress['water-sort'].unlockedLevel, 2);
  assert.equal(progress['water-sort'].completedLevels[1].stars, 2);
  assert.equal(progress['water-sort'].completedLevels[1].bestMoves, 14);

  progress = recordLevelCompletion(progress, 'water-sort', 1, 3, 10);
  assert.equal(progress['water-sort'].unlockedLevel, 2);
  assert.equal(progress['water-sort'].completedLevels[1].stars, 3);
  assert.equal(progress['water-sort'].completedLevels[1].bestMoves, 10);

  progress = recordLevelCompletion(progress, 'water-sort', 1, 1, 22);
  assert.equal(progress['water-sort'].completedLevels[1].stars, 3);
  assert.equal(progress['water-sort'].completedLevels[1].bestMoves, 10);

  const summary = getGameSummary(progress['water-sort']);
  assert.equal(summary.completedCount, 1);
  assert.equal(summary.totalStars, 3);

  progress = recordLevelCompletion(progress, 'mahjong', 1, 3, 18);
  const global = getGlobalSummary(progress);
  assert.equal(global.totalCompleted, 2);
  assert.equal(global.totalStars, 6);
});

test('parseAndMigrateProgress preserves existing Phase 1 localStorage progress when upgrading to Phase 2', () => {
  const phase1Saved = JSON.stringify({
    'water-sort': {
      unlockedLevel: 5,
      completedLevels: {
        1: { stars: 3, bestMoves: 9, completedAt: 1000 },
      },
    },
    unblock: { unlockedLevel: 3, completedLevels: {} },
    'word-search': { unlockedLevel: 2, completedLevels: {} },
  });

  const migrated = parseAndMigrateProgress(phase1Saved);
  assert.equal(migrated['water-sort'].unlockedLevel, 5);
  assert.equal(migrated['water-sort'].completedLevels[1].stars, 3);
  assert.equal(migrated.unblock.unlockedLevel, 3);
  assert.equal(migrated['word-search'].unlockedLevel, 2);
  assert.equal(migrated.mahjong.unlockedLevel, 1);
  assert.equal(migrated['arrows-escape'].unlockedLevel, 1);
  assert.equal(migrated.crossword.unlockedLevel, 1);
  assert.equal(migrated['word-connect'].unlockedLevel, 1);
  assert.equal(migrated['spot-diff'].unlockedLevel, 1);
  assert.equal(migrated.solitaire.unlockedLevel, 1);
  assert.equal(migrated.sudoku.unlockedLevel, 1);
  assert.equal(migrated['flow-connect'].unlockedLevel, 1);
  assert.equal(migrated['memory-matrix'].unlockedLevel, 1);
});
