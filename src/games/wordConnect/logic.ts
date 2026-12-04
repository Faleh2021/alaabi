export type WordConnectDir = 'across' | 'down';

export interface WordConnectSlot {
  word: string;
  dir: WordConnectDir;
  row: number;
  col: number;
}

export interface WordConnectLevel {
  level: number;
  titleAr: string;
  letters: string[];
  rows: number;
  cols: number;
  words: WordConnectSlot[];
  bonusWords: string[];
}

export function getWordConnectCells(
  slot: WordConnectSlot
): Array<{ r: number; c: number; ch: string }> {
  const chars = Array.from(slot.word);
  return chars.map((ch, i) => ({
    r: slot.dir === 'across' ? slot.row : slot.row + i,
    c: slot.dir === 'across' ? slot.col + i : slot.col,
    ch,
  }));
}

export function canFormFromLetters(word: string, letters: string[]): boolean {
  const pool = new Map<string, number>();
  for (const ch of letters) {
    pool.set(ch, (pool.get(ch) ?? 0) + 1);
  }
  for (const ch of Array.from(word)) {
    const left = pool.get(ch) ?? 0;
    if (left <= 0) return false;
    pool.set(ch, left - 1);
  }
  return true;
}

export function buildGridCellMap(level: WordConnectLevel): Map<string, string> {
  const map = new Map<string, string>();
  for (const slot of level.words) {
    for (const cell of getWordConnectCells(slot)) {
      map.set(`${cell.r},${cell.c}`, cell.ch);
    }
  }
  return map;
}

export function validateWordConnectLevel(level: WordConnectLevel): string | null {
  if (level.letters.length < 4 || level.letters.length > 7) {
    return `Level ${level.level}: invalid letter count ${level.letters.length}`;
  }
  if (level.words.length < 2) {
    return `Level ${level.level}: expected >= 2 words`;
  }

  const seenWords = new Set<string>();
  const grid = new Map<string, string>();

  for (const slot of level.words) {
    if (seenWords.has(slot.word)) {
      return `Level ${level.level}: duplicate word ${slot.word}`;
    }
    seenWords.add(slot.word);

    if (!canFormFromLetters(slot.word, level.letters)) {
      return `Level ${level.level}: word "${slot.word}" cannot be formed from wheel [${level.letters.join(',')}]`;
    }

    const cells = getWordConnectCells(slot);
    for (const cell of cells) {
      if (cell.r < 0 || cell.r >= level.rows || cell.c < 0 || cell.c >= level.cols) {
        return `Level ${level.level}: word "${slot.word}" out of bounds at (${cell.r},${cell.c})`;
      }
      const key = `${cell.r},${cell.c}`;
      const prev = grid.get(key);
      if (prev !== undefined && prev !== cell.ch) {
        return `Level ${level.level}: grid conflict at (${cell.r},${cell.c}): ${prev} vs ${cell.ch}`;
      }
      grid.set(key, cell.ch);
    }
  }

  for (const bw of level.bonusWords) {
    if (seenWords.has(bw)) {
      return `Level ${level.level}: bonus word "${bw}" duplicates target word`;
    }
    if (!canFormFromLetters(bw, level.letters)) {
      return `Level ${level.level}: bonus word "${bw}" cannot be formed from wheel`;
    }
  }

  return null;
}

export function evaluateSubmittedWord(
  word: string,
  level: WordConnectLevel,
  foundWords: string[],
  bonusFound: string[],
  extraLexicon?: ReadonlySet<string>
): { status: 'target' | 'bonus' | 'already' | 'invalid'; word: string } {
  if (Array.from(word).length < 2) {
    return { status: 'invalid', word };
  }

  const isTarget = level.words.some((w) => w.word === word);
  if (isTarget) {
    if (foundWords.includes(word)) return { status: 'already', word };
    return { status: 'target', word };
  }

  const isBonus =
    level.bonusWords.includes(word) ||
    (extraLexicon ? extraLexicon.has(word) && canFormFromLetters(word, level.letters) : false);

  if (isBonus) {
    if (bonusFound.includes(word)) return { status: 'already', word };
    return { status: 'bonus', word };
  }

  return { status: 'invalid', word };
}

export function calculateWordConnectStars(hintsUsed: number, bonusCount: number): 1 | 2 | 3 {
  const effectiveHints = Math.max(0, hintsUsed - (bonusCount >= 2 ? 1 : 0));
  if (effectiveHints === 0) return 3;
  if (effectiveHints <= 2) return 2;
  return 1;
}
