import { mulberry32 } from '../../utils/random';

export interface SudokuLevel {
  level: number;
  titleAr: string;
  size: 4 | 6 | 9;
  boxRows: number;
  boxCols: number;
  puzzle: number[][]; // 0 for empty cell
  solution: number[][];
}

function shuffleWithRng<T>(arr: T[], rand: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateSolvedBoard(
  size: 4 | 6 | 9,
  boxRows: number,
  boxCols: number,
  rand: () => number
): number[][] {
  const digits = shuffleWithRng(
    Array.from({ length: size }, (_, i) => i + 1),
    rand
  );
  const bandCount = size / boxRows;
  const stackCount = size / boxCols;

  const rowBands = shuffleWithRng(
    Array.from({ length: bandCount }, (_, i) => i),
    rand
  );
  const colStacks = shuffleWithRng(
    Array.from({ length: stackCount }, (_, i) => i),
    rand
  );

  const rowOrder: number[] = [];
  for (const b of rowBands) {
    const inner = shuffleWithRng(
      Array.from({ length: boxRows }, (_, i) => b * boxRows + i),
      rand
    );
    rowOrder.push(...inner);
  }

  const colOrder: number[] = [];
  for (const s of colStacks) {
    const inner = shuffleWithRng(
      Array.from({ length: boxCols }, (_, i) => s * boxCols + i),
      rand
    );
    colOrder.push(...inner);
  }

  const board: number[][] = Array.from({ length: size }, () => Array(size).fill(0));
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const rr = rowOrder[r];
      const cc = colOrder[c];
      const valIdx = (Math.floor(rr / boxRows) + (rr % boxRows) * boxCols + cc) % size;
      board[r][c] = digits[valIdx];
    }
  }
  return board;
}

export function countSudokuSolutions(
  grid: number[][],
  size: number,
  boxRows: number,
  boxCols: number,
  limit = 2
): number {
  const board = grid.map((row) => [...row]);
  const fullMask = (1 << size) - 1;
  const rowMask = new Array(size).fill(0);
  const colMask = new Array(size).fill(0);
  const boxMask = new Array(size).fill(0);
  const stackCount = size / boxCols;

  const empties: Array<{ r: number; c: number; b: number }> = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const b = Math.floor(r / boxRows) * stackCount + Math.floor(c / boxCols);
      const val = board[r][c];
      if (val === 0) {
        empties.push({ r, c, b });
      } else {
        const bit = 1 << (val - 1);
        if ((rowMask[r] & bit) || (colMask[c] & bit) || (boxMask[b] & bit)) {
          return 0;
        }
        rowMask[r] |= bit;
        colMask[c] |= bit;
        boxMask[b] |= bit;
      }
    }
  }

  let solutions = 0;

  function dfs(filledCount: number) {
    if (solutions >= limit) return;
    if (filledCount === empties.length) {
      solutions += 1;
      return;
    }

    // MRV selection among remaining empties
    let bestIdx = -1;
    let bestAvail = 0;
    let bestCount = size + 1;

    for (let i = filledCount; i < empties.length; i++) {
      const { r, c, b } = empties[i];
      const used = rowMask[r] | colMask[c] | boxMask[b];
      const avail = fullMask & ~used;
      // Popcount
      let cnt = 0;
      let tmp = avail;
      while (tmp) {
        tmp &= tmp - 1;
        cnt++;
      }
      if (cnt === 0) return;
      if (cnt < bestCount) {
        bestCount = cnt;
        bestIdx = i;
        bestAvail = avail;
        if (cnt === 1) break;
      }
    }

    const swapTmp = empties[filledCount];
    empties[filledCount] = empties[bestIdx];
    empties[bestIdx] = swapTmp;

    const { r, c, b } = empties[filledCount];
    let avail = bestAvail;
    while (avail && solutions < limit) {
      const bit = avail & -avail;
      avail ^= bit;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;
      dfs(filledCount + 1);
      rowMask[r] ^= bit;
      colMask[c] ^= bit;
      boxMask[b] ^= bit;
    }

    // Restore swap order
    empties[bestIdx] = empties[filledCount];
    empties[filledCount] = swapTmp;
  }

  dfs(0);
  return solutions;
}

export function getSudokuLevelSpec(level: number): {
  size: 4 | 6 | 9;
  boxRows: number;
  boxCols: number;
  targetGivens: number;
  titleAr: string;
} {
  if (level <= 8) {
    const givens = Math.max(6, 10 - Math.floor((level - 1) / 2));
    return {
      size: 4,
      boxRows: 2,
      boxCols: 2,
      targetGivens: givens,
      titleAr: 'تمهيدي 4×4',
    };
  }
  if (level <= 18) {
    const idx = level - 9;
    const givens = Math.max(14, 21 - Math.floor((idx * 7) / 9));
    return {
      size: 6,
      boxRows: 2,
      boxCols: 3,
      targetGivens: givens,
      titleAr: 'متوسط 6×6',
    };
  }
  const idx = level - 19;
  const givens = Math.max(30, 44 - Math.floor((idx * 14) / 11));
  return {
    size: 9,
    boxRows: 3,
    boxCols: 3,
    targetGivens: givens,
    titleAr: level <= 24 ? 'كلاسيكي 9×9' : 'تحدي الخبراء 9×9',
  };
}

export function generateSudokuLevel(level: number): SudokuLevel {
  const clamped = Math.max(1, Math.min(30, level));
  const spec = getSudokuLevelSpec(clamped);
  const rand = mulberry32(0x9e3779b9 ^ (clamped * 2654435761));

  const solution = generateSolvedBoard(spec.size, spec.boxRows, spec.boxCols, rand);
  const puzzle = solution.map((row) => [...row]);

  const coords: Array<[number, number]> = [];
  for (let r = 0; r < spec.size; r++) {
    for (let c = 0; c < spec.size; c++) {
      coords.push([r, c]);
    }
  }
  const order = shuffleWithRng(coords, rand);

  let currentGivens = spec.size * spec.size;
  for (const [r, c] of order) {
    if (currentGivens <= spec.targetGivens) break;
    const backup = puzzle[r][c];
    puzzle[r][c] = 0;
    if (countSudokuSolutions(puzzle, spec.size, spec.boxRows, spec.boxCols, 2) !== 1) {
      puzzle[r][c] = backup;
    } else {
      currentGivens -= 1;
    }
  }

  return {
    level: clamped,
    titleAr: spec.titleAr,
    size: spec.size,
    boxRows: spec.boxRows,
    boxCols: spec.boxCols,
    puzzle,
    solution,
  };
}

export function getSudokuConflicts(
  grid: number[][],
  size: number,
  boxRows: number,
  boxCols: number
): Set<string> {
  const conflicts = new Set<string>();

  // Rows
  for (let r = 0; r < size; r++) {
    const seen = new Map<number, number[]>();
    for (let c = 0; c < size; c++) {
      const val = grid[r][c];
      if (val === 0) continue;
      const list = seen.get(val) ?? [];
      list.push(c);
      seen.set(val, list);
    }
    for (const cols of seen.values()) {
      if (cols.length > 1) {
        for (const c of cols) conflicts.add(`${r},${c}`);
      }
    }
  }

  // Columns
  for (let c = 0; c < size; c++) {
    const seen = new Map<number, number[]>();
    for (let r = 0; r < size; r++) {
      const val = grid[r][c];
      if (val === 0) continue;
      const list = seen.get(val) ?? [];
      list.push(r);
      seen.set(val, list);
    }
    for (const rows of seen.values()) {
      if (rows.length > 1) {
        for (const r of rows) conflicts.add(`${r},${c}`);
      }
    }
  }

  // Boxes
  for (let br = 0; br < size; br += boxRows) {
    for (let bc = 0; bc < size; bc += boxCols) {
      const seen = new Map<number, Array<[number, number]>>();
      for (let dr = 0; dr < boxRows; dr++) {
        for (let dc = 0; dc < boxCols; dc++) {
          const r = br + dr;
          const c = bc + dc;
          const val = grid[r][c];
          if (val === 0) continue;
          const list = seen.get(val) ?? [];
          list.push([r, c]);
          seen.set(val, list);
        }
      }
      for (const cells of seen.values()) {
        if (cells.length > 1) {
          for (const [r, c] of cells) conflicts.add(`${r},${c}`);
        }
      }
    }
  }

  return conflicts;
}

export function isSudokuSolved(grid: number[][], solution: number[][]): boolean {
  for (let r = 0; r < solution.length; r++) {
    for (let c = 0; c < solution[r].length; c++) {
      if (grid[r]?.[c] !== solution[r][c]) return false;
    }
  }
  return true;
}

export function calculateSudokuStars(mistakes: number, hintsUsed: number): 1 | 2 | 3 {
  const penalty = mistakes + hintsUsed * 2;
  if (penalty <= 1) return 3;
  if (penalty <= 4) return 2;
  return 1;
}
