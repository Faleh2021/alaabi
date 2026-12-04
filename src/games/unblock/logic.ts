export const BOARD_SIZE = 6;
export const EXIT_ROW = 2; // 0-indexed row 2 = 3rd row

export type Orientation = 'H' | 'V';

export interface UnblockBlock {
  id: string;
  row: number;
  col: number;
  length: 2 | 3;
  orientation: Orientation;
  isTarget?: boolean;
}

export interface UnblockLevel {
  level: number;
  optimalMoves: number;
  blocks: UnblockBlock[];
}

export interface UnblockHintMove {
  blockId: string;
  delta: number;
  targetPos: number;
}

export interface BFSSolveResult {
  minMoves: number;
  nextMove: UnblockHintMove | null;
}

export function cloneBlocks(blocks: UnblockBlock[]): UnblockBlock[] {
  return blocks.map((b) => ({ ...b }));
}

export function validateBoard(blocks: UnblockBlock[]): string | null {
  const grid = new Array<string | null>(BOARD_SIZE * BOARD_SIZE).fill(null);
  let targetCount = 0;

  for (const b of blocks) {
    if (b.isTarget) {
      targetCount++;
      if (b.orientation !== 'H' || b.row !== EXIT_ROW || b.length !== 2) {
        return `Target block ${b.id} must be 2x1 horizontal on row ${EXIT_ROW}`;
      }
    }
    if (b.length !== 2 && b.length !== 3) {
      return `Block ${b.id} has invalid length ${b.length}`;
    }
    for (let k = 0; k < b.length; k++) {
      const r = b.orientation === 'H' ? b.row : b.row + k;
      const c = b.orientation === 'H' ? b.col + k : b.col;
      if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) {
        return `Block ${b.id} out of bounds at (${r},${c})`;
      }
      const idx = r * BOARD_SIZE + c;
      if (grid[idx] !== null) {
        return `Overlap at (${r},${c}) between ${grid[idx]} and ${b.id}`;
      }
      grid[idx] = b.id;
    }
  }

  if (targetCount !== 1) {
    return `Expected exactly 1 target block, found ${targetCount}`;
  }
  return null;
}

export function isUnblockWon(blocks: UnblockBlock[]): boolean {
  const target = blocks.find((b) => b.isTarget);
  if (!target) return false;
  return target.col >= BOARD_SIZE - target.length;
}

export function getBlockMoveBounds(
  blocks: UnblockBlock[],
  blockId: string
): { min: number; max: number } {
  const target = blocks.find((b) => b.id === blockId);
  if (!target) return { min: 0, max: 0 };

  const occupied = new Uint8Array(BOARD_SIZE * BOARD_SIZE);
  for (const b of blocks) {
    if (b.id === blockId) continue;
    for (let k = 0; k < b.length; k++) {
      const r = b.orientation === 'H' ? b.row : b.row + k;
      const c = b.orientation === 'H' ? b.col + k : b.col;
      occupied[r * BOARD_SIZE + c] = 1;
    }
  }

  const pos = target.orientation === 'H' ? target.col : target.row;
  let min = pos;
  while (min > 0) {
    const checkPos = min - 1;
    const r = target.orientation === 'H' ? target.row : checkPos;
    const c = target.orientation === 'H' ? checkPos : target.col;
    if (occupied[r * BOARD_SIZE + c] === 1) break;
    min--;
  }

  let max = pos;
  while (max + target.length < BOARD_SIZE) {
    const checkPos = max + target.length;
    const r = target.orientation === 'H' ? target.row : checkPos;
    const c = target.orientation === 'H' ? checkPos : target.col;
    if (occupied[r * BOARD_SIZE + c] === 1) break;
    max++;
  }

  return { min, max };
}

export function moveBlockTo(
  blocks: UnblockBlock[],
  blockId: string,
  newPos: number
): UnblockBlock[] | null {
  const { min, max } = getBlockMoveBounds(blocks, blockId);
  const clamped = Math.max(min, Math.min(max, Math.round(newPos)));
  const block = blocks.find((b) => b.id === blockId);
  if (!block) return null;
  const currentPos = block.orientation === 'H' ? block.col : block.row;
  if (clamped === currentPos) return null;

  return blocks.map((b) => {
    if (b.id !== blockId) return b;
    return b.orientation === 'H' ? { ...b, col: clamped } : { ...b, row: clamped };
  });
}

export function calculateUnblockStars(moves: number, optimalMoves: number): 1 | 2 | 3 {
  if (moves <= optimalMoves + 1) return 3;
  if (moves <= optimalMoves + Math.max(4, Math.ceil(optimalMoves * 0.4))) return 2;
  return 1;
}

/**
 * Exact Breadth-First Search (BFS) solver for 6x6 Unblock boards.
 * Finds true minimum move count and optimal next move from any state.
 */
export function solveUnblockBFS(blocks: UnblockBlock[], maxStates = 60000): BFSSolveResult | null {
  const targetIdx = blocks.findIndex((b) => b.isTarget);
  if (targetIdx === -1) return null;

  const n = blocks.length;
  const initPos = blocks.map((b) => (b.orientation === 'H' ? b.col : b.row));

  if (initPos[targetIdx] >= BOARD_SIZE - blocks[targetIdx].length) {
    return { minMoves: 0, nextMove: null };
  }

  const encode = (pos: number[]) => pos.join(',');
  const visited = new Set<string>([encode(initPos)]);

  interface Node {
    pos: number[];
    moves: number;
    firstMove: UnblockHintMove | null;
  }

  const queue: Node[] = [{ pos: initPos, moves: 0, firstMove: null }];
  let head = 0;

  const grid = new Int8Array(BOARD_SIZE * BOARD_SIZE);

  while (head < queue.length && visited.size < maxStates) {
    const node = queue[head++];
    const { pos, moves, firstMove } = node;

    grid.fill(-1);
    for (let i = 0; i < n; i++) {
      const b = blocks[i];
      const p = pos[i];
      if (b.orientation === 'H') {
        const rowOffset = b.row * BOARD_SIZE;
        for (let k = 0; k < b.length; k++) grid[rowOffset + p + k] = i;
      } else {
        for (let k = 0; k < b.length; k++) grid[(p + k) * BOARD_SIZE + b.col] = i;
      }
    }

    for (let i = 0; i < n; i++) {
      const b = blocks[i];
      const p = pos[i];

      // Try sliding backward (-1, -2, ...)
      for (let np = p - 1; np >= 0; np--) {
        const checkIdx =
          b.orientation === 'H' ? b.row * BOARD_SIZE + np : np * BOARD_SIZE + b.col;
        if (grid[checkIdx] !== -1) break;

        const nextPos = pos.slice();
        nextPos[i] = np;
        const key = encode(nextPos);
        if (!visited.has(key)) {
          visited.add(key);
          const step: UnblockHintMove = firstMove ?? {
            blockId: b.id,
            delta: np - p,
            targetPos: np,
          };
          queue.push({ pos: nextPos, moves: moves + 1, firstMove: step });
        }
      }

      // Try sliding forward (+1, +2, ...)
      for (let np = p + 1; np + b.length <= BOARD_SIZE; np++) {
        const edge = np + b.length - 1;
        const checkIdx =
          b.orientation === 'H' ? b.row * BOARD_SIZE + edge : edge * BOARD_SIZE + b.col;
        if (grid[checkIdx] !== -1) break;

        const nextPos = pos.slice();
        nextPos[i] = np;
        const step: UnblockHintMove = firstMove ?? {
          blockId: b.id,
          delta: np - p,
          targetPos: np,
        };

        if (i === targetIdx && np >= BOARD_SIZE - b.length) {
          return {
            minMoves: moves + 1,
            nextMove: step,
          };
        }

        const key = encode(nextPos);
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({ pos: nextPos, moves: moves + 1, firstMove: step });
        }
      }
    }
  }

  return null;
}
