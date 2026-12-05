import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialProgress,
  getGameSummary,
  getGlobalSummary,
  parseAndMigrateProgress,
  recordLevelCompletion,
} from './storage';

test('recordLevelCompletion unlocks sequential levels and preserves best stars and moves across remaining 8 games', () => {
  let progress = createInitialProgress();
  assert.equal(Object.keys(progress).length, 8);
  assert.equal(progress.unblock.unlockedLevel, 1);
  assert.equal(progress.mahjong.unlockedLevel, 1);
  assert.equal(progress.crossword.unlockedLevel, 1);

  progress = recordLevelCompletion(progress, 'unblock', 1, 2, 14);
  assert.equal(progress.unblock.unlockedLevel, 2);
  assert.equal(progress.unblock.completedLevels[1].stars, 2);
  assert.equal(progress.unblock.completedLevels[1].bestMoves, 14);

  progress = recordLevelCompletion(progress, 'unblock', 1, 3, 10);
  assert.equal(progress.unblock.unlockedLevel, 2);
  assert.equal(progress.unblock.completedLevels[1].stars, 3);
  assert.equal(progress.unblock.completedLevels[1].bestMoves, 10);

  progress = recordLevelCompletion(progress, 'unblock', 1, 1, 22);
  assert.equal(progress.unblock.completedLevels[1].stars, 3);
  assert.equal(progress.unblock.completedLevels[1].bestMoves, 10);

  const summary = getGameSummary(progress.unblock);
  assert.equal(summary.completedCount, 1);
  assert.equal(summary.totalStars, 3);

  progress = recordLevelCompletion(progress, 'mahjong', 1, 3, 18);
  const global = getGlobalSummary(progress);
  assert.equal(global.totalCompleted, 2);
  assert.equal(global.totalStars, 6);
});

test('parseAndMigrateProgress preserves remaining games and strips removed games progress & stars', () => {
  const legacySaved = JSON.stringify({
    'water-sort': {
      unlockedLevel: 5,
      completedLevels: { 1: { stars: 3, bestMoves: 9, completedAt: 1000 } },
    },
    'arrows-escape': {
      unlockedLevel: 4,
      completedLevels: { 1: { stars: 2, bestMoves: 12, completedAt: 1000 } },
    },
    'spot-diff': {
      unlockedLevel: 3,
      completedLevels: { 1: { stars: 3, bestMoves: 0, completedAt: 1000 } },
    },
    'memory-matrix': {
      unlockedLevel: 6,
      completedLevels: { 1: { stars: 3, bestMoves: 0, completedAt: 1000 } },
    },
    unblock: {
      unlockedLevel: 3,
      completedLevels: { 1: { stars: 2, bestMoves: 15, completedAt: 1000 } },
    },
    'word-search': { unlockedLevel: 2, completedLevels: {} },
  });

  const migrated = parseAndMigrateProgress(legacySaved);
  assert.equal(Object.keys(migrated).length, 8);
  assert.equal('water-sort' in migrated, false);
  assert.equal('arrows-escape' in migrated, false);
  assert.equal('spot-diff' in migrated, false);
  assert.equal('memory-matrix' in migrated, false);

  assert.equal(migrated.unblock.unlockedLevel, 3);
  assert.equal(migrated.unblock.completedLevels[1].stars, 2);
  assert.equal(migrated['word-search'].unlockedLevel, 2);
  assert.equal(migrated.mahjong.unlockedLevel, 1);
  assert.equal(migrated.crossword.unlockedLevel, 1);
  assert.equal(migrated['word-connect'].unlockedLevel, 1);
  assert.equal(migrated.solitaire.unlockedLevel, 1);
  assert.equal(migrated.sudoku.unlockedLevel, 1);
  assert.equal(migrated['flow-connect'].unlockedLevel, 1);

  const global = getGlobalSummary(migrated);
  assert.equal(global.totalCompleted, 1);
  assert.equal(global.totalStars, 2);
});
