import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMemoryStars,
  computeMemoryAccuracy,
  evaluateMemoryTap,
  generateMemoryMatrixLevel,
  MEMORY_SYMBOLS,
} from './logic';

test('all 30 Memory Matrix levels scale smoothly from 3x3 to 6x6 with valid unique target tiles and symbols', () => {
  for (let lvl = 1; lvl <= 30; lvl++) {
    const data = generateMemoryMatrixLevel(lvl);
    assert.equal(data.level, lvl);

    if (lvl <= 6) assert.equal(data.size, 3);
    else if (lvl <= 14) assert.equal(data.size, 4);
    else if (lvl <= 22) assert.equal(data.size, 5);
    else assert.equal(data.size, 6);

    const unique = new Set(data.targetSequence);
    assert.equal(unique.size, data.targetSequence.length);
    for (const idx of data.targetSequence) {
      assert.ok(idx >= 0 && idx < data.size * data.size);
    }

    assert.equal(data.targetSymbols.length, data.targetSequence.length);
    assert.equal(new Set(data.targetSymbols).size, data.targetSymbols.length);
    for (const sym of data.targetSymbols) {
      assert.ok(MEMORY_SYMBOLS[sym] !== undefined);
    }
  }
});

test('Memory Matrix ordered/unordered tap validation, accuracy, and stars work accurately', () => {
  const seq = [2, 5, 7];

  assert.equal(evaluateMemoryTap(5, seq, [], false), 'hit');
  assert.equal(evaluateMemoryTap(5, seq, [5], false), 'already');
  assert.equal(evaluateMemoryTap(1, seq, [], false), 'miss');

  assert.equal(evaluateMemoryTap(5, seq, [], true), 'miss');
  assert.equal(evaluateMemoryTap(2, seq, [], true), 'hit');
  assert.equal(evaluateMemoryTap(5, seq, [2], true), 'hit');

  assert.equal(computeMemoryAccuracy(4, 0), 100);
  assert.equal(computeMemoryAccuracy(3, 1), 75);

  assert.equal(calculateMemoryStars(0, 0), 3);
  assert.equal(calculateMemoryStars(1, 1), 2);
  assert.equal(calculateMemoryStars(3, 1), 1);
});
