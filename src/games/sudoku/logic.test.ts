import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSudokuStars,
  countSudokuSolutions,
  generateSudokuLevel,
  getSudokuConflicts,
  isSudokuSolved,
} from './logic';

test('all 30 Sudoku levels scale 4x4 -> 6x6 -> 9x9 and have unique valid solutions', () => {
  for (let lvl = 1; lvl <= 30; lvl++) {
    const data = generateSudokuLevel(lvl);
    assert.equal(data.level, lvl);

    if (lvl <= 8) {
      assert.equal(data.size, 4);
    } else if (lvl <= 18) {
      assert.equal(data.size, 6);
    } else {
      assert.equal(data.size, 9);
    }

    assert.equal(
      getSudokuConflicts(data.solution, data.size, data.boxRows, data.boxCols).size,
      0,
      `Sudoku level ${lvl} solution has conflicts`
    );

    assert.equal(
      countSudokuSolutions(data.puzzle, data.size, data.boxRows, data.boxCols, 2),
      1,
      `Sudoku level ${lvl} puzzle does not have a unique solution`
    );

    assert.equal(isSudokuSolved(data.puzzle, data.solution), false);
    assert.equal(isSudokuSolved(data.solution, data.solution), true);
  }
});

test('Sudoku conflict detection and stars calculation work accurately', () => {
  const board = [
    [1, 1, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  const conflicts = getSudokuConflicts(board, 4, 2, 2);
  assert.equal(conflicts.has('0,0'), true);
  assert.equal(conflicts.has('0,1'), true);
  assert.equal(conflicts.size, 2);

  assert.equal(calculateSudokuStars(0, 0), 3);
  assert.equal(calculateSudokuStars(1, 1), 2);
  assert.equal(calculateSudokuStars(3, 2), 1);
});
