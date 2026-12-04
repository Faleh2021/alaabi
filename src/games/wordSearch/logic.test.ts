import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateWordSearchLevel,
  getCellsOnLine,
  matchSelectedWord,
  WORD_SEARCH_LEVELS,
} from './logic';

test('all 30 Word Search levels generate valid grids with every target word intact', () => {
  assert.equal(WORD_SEARCH_LEVELS.length, 30);

  for (let level = 1; level <= 30; level++) {
    const generated = generateWordSearchLevel(level);
    assert.equal(generated.grid.length, generated.gridSize);
    for (const row of generated.grid) {
      assert.equal(row.length, generated.gridSize);
    }

    if (level <= 10) {
      assert.equal(generated.gridSize, 6);
      assert.equal(generated.allowDiagonals, false);
      assert.equal(generated.words.length, 5);
    } else if (level <= 20) {
      assert.equal(generated.gridSize, 8);
      assert.equal(generated.allowDiagonals, true);
    } else {
      assert.equal(generated.gridSize, 9);
      assert.equal(generated.allowDiagonals, true);
      assert.equal(generated.words.length, 10);
    }

    assert.equal(generated.placements.length, generated.words.length);

    for (const p of generated.placements) {
      const extracted = p.cells.map(({ r, c }) => generated.grid[r][c]).join('');
      assert.equal(
        extracted,
        p.word,
        `Level ${level} word "${p.word}" mismatch in grid: "${extracted}"`
      );

      // Verify straight line direction
      if (p.cells.length >= 2) {
        const dr = p.cells[1].r - p.cells[0].r;
        const dc = p.cells[1].c - p.cells[0].c;
        if (!generated.allowDiagonals) {
          assert.ok(dr === 0 || dc === 0, `Level ${level} should not have diagonals`);
        }
        for (let k = 1; k < p.cells.length; k++) {
          assert.equal(p.cells[k].r - p.cells[k - 1].r, dr);
          assert.equal(p.cells[k].c - p.cells[k - 1].c, dc);
        }
      }

      // Verify matchSelectedWord matches forward and reversed selections
      const matched = matchSelectedWord(generated.grid, p.cells, [p.word]);
      assert.equal(matched, p.word);
      const revMatched = matchSelectedWord(generated.grid, [...p.cells].reverse(), [p.word]);
      assert.equal(revMatched, p.word);
    }
  }
});

test('getCellsOnLine snaps cleanly to straight lines and diagonals', () => {
  const horiz = getCellsOnLine({ r: 2, c: 1 }, { r: 2, c: 4 }, 6, true);
  assert.deepEqual(horiz, [
    { r: 2, c: 1 },
    { r: 2, c: 2 },
    { r: 2, c: 3 },
    { r: 2, c: 4 },
  ]);

  const diag = getCellsOnLine({ r: 0, c: 0 }, { r: 3, c: 3 }, 6, true);
  assert.deepEqual(diag, [
    { r: 0, c: 0 },
    { r: 1, c: 1 },
    { r: 2, c: 2 },
    { r: 3, c: 3 },
  ]);
});
