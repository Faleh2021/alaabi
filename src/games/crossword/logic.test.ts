import test from 'node:test';
import assert from 'node:assert/strict';
import { CROSSWORD_LEVELS } from './levels';
import {
  buildLetterBank,
  calculateCrosswordStars,
  createEmptyUserGrid,
  getClueCells,
  isCrosswordSolved,
  validateCrosswordLevel,
} from './logic';

test('all 30 crossword levels pass structural and intersection validation', () => {
  assert.equal(CROSSWORD_LEVELS.length, 30);

  for (let i = 0; i < CROSSWORD_LEVELS.length; i++) {
    const lvl = CROSSWORD_LEVELS[i];
    assert.equal(lvl.level, i + 1, `Expected level number ${i + 1}`);

    const err = validateCrosswordLevel(lvl);
    assert.equal(err, null, `Crossword level ${lvl.level} validation error: ${err}`);

    if (lvl.level <= 10) {
      assert.equal(lvl.size, 6, `Level ${lvl.level} should be 6x6`);
    } else if (lvl.level <= 20) {
      assert.equal(lvl.size, 7, `Level ${lvl.level} should be 7x7`);
    } else if (lvl.level <= 26) {
      assert.equal(lvl.size, 8, `Level ${lvl.level} should be 8x8`);
    } else {
      assert.equal(lvl.size, 9, `Level ${lvl.level} should be 9x9`);
    }

    // Verify every clue has at least one intersection or valid cells
    assert.ok(lvl.clues.length >= 4, `Level ${lvl.level} should have at least 4 clues`);
    for (const clue of lvl.clues) {
      const cells = getClueCells(clue);
      assert.equal(cells.length, Array.from(clue.word).length);
    }
  }
});

test('crossword letter bank, empty grid, win check, and stars calculation work properly', () => {
  const lvl1 = CROSSWORD_LEVELS[0];
  const bank = buildLetterBank(lvl1);
  assert.ok(bank.length >= 18 && bank.length <= 24);

  for (const row of lvl1.solutionGrid) {
    for (const ch of row) {
      if (ch !== '#') {
        assert.ok(bank.includes(ch), `Letter bank missing character "${ch}"`);
      }
    }
  }

  const empty = createEmptyUserGrid(lvl1.solutionGrid);
  assert.equal(isCrosswordSolved(empty, lvl1.solutionGrid), false);
  assert.equal(isCrosswordSolved(lvl1.solutionGrid, lvl1.solutionGrid), true);

  assert.equal(calculateCrosswordStars(0, 0), 3);
  assert.equal(calculateCrosswordStars(2, 0), 2);
  assert.equal(calculateCrosswordStars(1, 1), 2);
  assert.equal(calculateCrosswordStars(2, 1), 1);
});
