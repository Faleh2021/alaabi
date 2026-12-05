import { mulberry32 } from '../../utils/random';

export type CrosswordDir = 'across' | 'down';

export interface CrosswordClue {
  number: number;
  dir: CrosswordDir;
  row: number;
  col: number;
  word: string;
  clueAr: string;
}

export interface CrosswordLevel {
  level: number;
  titleAr: string;
  size: number;
  solutionGrid: string[][]; // '#' for blocked cell, Arabic char for letter cell
  clues: CrosswordClue[];
}

export function getClueCells(clue: CrosswordClue): Array<{ r: number; c: number }> {
  const chars = Array.from(clue.word);
  return chars.map((_, i) => ({
    r: clue.dir === 'across' ? clue.row : clue.row + i,
    c: clue.dir === 'across' ? clue.col + i : clue.col,
  }));
}

export function isCrosswordSolved(
  userGrid: string[][],
  solutionGrid: string[][]
): boolean {
  for (let r = 0; r < solutionGrid.length; r++) {
    for (let c = 0; c < solutionGrid[r].length; c++) {
      const target = solutionGrid[r][c];
      if (target === '#') continue;
      if ((userGrid[r]?.[c] ?? '') !== target) return false;
    }
  }
  return true;
}

export function createEmptyUserGrid(solutionGrid: string[][]): string[][] {
  return solutionGrid.map((row) => row.map((cell) => (cell === '#' ? '#' : '')));
}

export function buildLetterBank(level: CrosswordLevel): string[] {
  const unique = new Set<string>();
  for (const row of level.solutionGrid) {
    for (const ch of row) {
      if (ch !== '#') unique.add(ch);
    }
  }
  const extras = 'ابتثجحخدذرزسشصضطظعغفقكلمنهويأ';
  const rand = mulberry32(0x6c078965 ^ (level.level * 2654435761));
  const targetCount = Math.max(18, Math.min(24, unique.size + 4));

  const extraChars = Array.from(extras).sort(() => rand() - 0.5);
  for (const ch of extraChars) {
    if (unique.size >= targetCount) break;
    unique.add(ch);
  }

  return Array.from(unique).sort(() => rand() - 0.5);
}

export function validateCrosswordLevel(level: CrosswordLevel): string | null {
  const { size, solutionGrid, clues } = level;
  if (solutionGrid.length !== size) return `Grid height ${solutionGrid.length} !== ${size}`;
  for (const row of solutionGrid) {
    if (row.length !== size) return `Grid row width ${row.length} !== ${size}`;
  }

  const covered = new Set<string>();
  const usedWords = new Set<string>();

  for (const clue of clues) {
    if (!clue.clueAr.trim()) return `Empty clue text for ${clue.word}`;
    if (usedWords.has(clue.word)) return `Duplicate word ${clue.word}`;
    usedWords.add(clue.word);

    const chars = Array.from(clue.word);
    for (let i = 0; i < chars.length; i++) {
      const r = clue.dir === 'across' ? clue.row : clue.row + i;
      const c = clue.dir === 'across' ? clue.col + i : clue.col;
      if (r < 0 || r >= size || c < 0 || c >= size) {
        return `Word ${clue.word} out of bounds at (${r},${c})`;
      }
      if (solutionGrid[r][c] !== chars[i]) {
        return `Mismatch at (${r},${c}): expected ${chars[i]}, got ${solutionGrid[r][c]}`;
      }
      covered.add(`${r},${c}`);
    }
  }

  // Ensure every non-blocked cell belongs to at least one clue
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (solutionGrid[r][c] !== '#' && !covered.has(`${r},${c}`)) {
        return `Uncovered letter cell at (${r},${c})`;
      }
    }
  }

  const hasAcross = clues.some((c) => c.dir === 'across');
  const hasDown = clues.some((c) => c.dir === 'down');
  if (!hasAcross || !hasDown) return 'Puzzle must have both across and down clues';

  return null;
}

export function calculateCrosswordStars(revealedLetters: number, revealedWords: number): 1 | 2 | 3 {
  const penalty = revealedLetters + revealedWords * 3;
  if (penalty === 0) return 3;
  if (penalty <= 4) return 2;
  return 1;
}
