export const TUBE_CAPACITY = 4;

export interface WaterColorDef {
  id: string;
  nameAr: string;
  hex: string;
  lightHex: string;
}

export const WATER_COLORS: WaterColorDef[] = [
  { id: 'emerald', nameAr: 'زمردي', hex: '#10B981', lightHex: '#34D399' },
  { id: 'cyan', nameAr: 'سماوي', hex: '#06B6D4', lightHex: '#22D3EE' },
  { id: 'amber', nameAr: 'كهرماني', hex: '#F59E0B', lightHex: '#FBBF24' },
  { id: 'crimson', nameAr: 'ياقوتي', hex: '#EF4444', lightHex: '#F87171' },
  { id: 'violet', nameAr: 'بنفسجي', hex: '#8B5CF6', lightHex: '#A78BFA' },
  { id: 'orange', nameAr: 'برتقالي', hex: '#F97316', lightHex: '#FB923C' },
  { id: 'indigo', nameAr: 'نيلي', hex: '#3B82F6', lightHex: '#60A5FA' },
  { id: 'pink', nameAr: 'وردي', hex: '#EC4899', lightHex: '#F472B6' },
  { id: 'lime', nameAr: 'ليموني', hex: '#84CC16', lightHex: '#A3E635' },
];

export type Tube = string[]; // bottom [0] -> top [length - 1]

export interface WaterSortLevel {
  level: number;
  colorCount: number;
  tubes: Tube[];
  parMoves: number;
}

export function getColorDef(colorId: string): WaterColorDef {
  return WATER_COLORS.find((c) => c.id === colorId) ?? WATER_COLORS[0];
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTopRunCount(tube: Tube): number {
  if (tube.length === 0) return 0;
  const top = tube[tube.length - 1];
  let count = 1;
  for (let i = tube.length - 2; i >= 0; i--) {
    if (tube[i] === top) count++;
    else break;
  }
  return count;
}

export function canPour(tubes: Tube[], fromIdx: number, toIdx: number): boolean {
  if (fromIdx === toIdx) return false;
  if (fromIdx < 0 || fromIdx >= tubes.length || toIdx < 0 || toIdx >= tubes.length) return false;
  const src = tubes[fromIdx];
  const dst = tubes[toIdx];
  if (src.length === 0) return false;
  if (dst.length >= TUBE_CAPACITY) return false;
  if (dst.length === 0) {
    // Avoid pointless move of pouring a monochromatic tube into an empty tube
    if (getTopRunCount(src) === src.length) return false;
    return true;
  }
  return src[src.length - 1] === dst[dst.length - 1];
}

export function applyPour(
  tubes: Tube[],
  fromIdx: number,
  toIdx: number
): { nextTubes: Tube[]; pouredCount: number; color: string } | null {
  if (!canPour(tubes, fromIdx, toIdx)) return null;
  const src = tubes[fromIdx];
  const dst = tubes[toIdx];
  const color = src[src.length - 1];
  const runCount = getTopRunCount(src);
  const availableSpace = TUBE_CAPACITY - dst.length;
  const pouredCount = Math.min(runCount, availableSpace);

  const nextTubes = tubes.map((t, idx) => {
    if (idx === fromIdx) return t.slice(0, t.length - pouredCount);
    if (idx === toIdx) return [...t, ...Array(pouredCount).fill(color)];
    return [...t];
  });

  return { nextTubes, pouredCount, color };
}

export function isTubeSolved(tube: Tube): boolean {
  if (tube.length === 0) return true;
  if (tube.length !== TUBE_CAPACITY) return false;
  const first = tube[0];
  return tube.every((c) => c === first);
}

export function isWaterSortWon(tubes: Tube[]): boolean {
  return tubes.every(isTubeSolved);
}

export function calculateWaterSortStars(moves: number, parMoves: number): 1 | 2 | 3 {
  if (moves <= parMoves + 3) return 3;
  if (moves <= parMoves + 9) return 2;
  return 1;
}

function getLevelConfig(level: number): { colorCount: number; cycles: number } {
  if (level <= 5) return { colorCount: 3, cycles: 5 + level * 2 };
  if (level <= 10) return { colorCount: 4, cycles: 10 + (level - 5) * 2 };
  if (level <= 15) return { colorCount: 5, cycles: 14 + (level - 10) * 3 };
  if (level <= 20) return { colorCount: 6, cycles: 18 + (level - 15) * 3 };
  if (level <= 25) return { colorCount: 7, cycles: 22 + (level - 20) * 3 };
  if (level <= 27) return { colorCount: 8, cycles: 26 + (level - 25) * 4 };
  return { colorCount: 9, cycles: 32 + (level - 27) * 4 };
}

/**
 * Generates a deterministic, 100% mathematically solvable Water Sort level
 * using cycle-closed exact-invertible reverse moves from a solved state.
 */
export function generateWaterSortLevel(levelNumber: number): WaterSortLevel {
  const clamped = Math.max(1, Math.min(30, Math.floor(levelNumber)));
  const { colorCount, cycles } = getLevelConfig(clamped);
  const rand = mulberry32(0x9e3779b9 ^ (clamped * 2654435761));

  const colors = WATER_COLORS.slice(0, colorCount).map((c) => c.id);
  const tubes: Tube[] = [
    ...colors.map((c) => [c, c, c, c]),
    [],
    [],
  ];

  const bufferIdx = colorCount; // scratch tube C
  let reverseMovesCount = 0;

  for (let cycle = 0; cycle < cycles; cycle++) {
    // Pick a source tube whose top run >= 2 (or mono tube) so removing 1 leaves matching color on top
    const candidates: number[] = [];
    for (let i = 0; i < colorCount; i++) {
      const run = getTopRunCount(tubes[i]);
      if (run >= 2 || (tubes[i].length > 0 && run === tubes[i].length)) {
        candidates.push(i);
      }
    }
    if (candidates.length === 0) break;

    const startIdx = candidates[Math.floor(rand() * candidates.length)];
    const heldColor = tubes[startIdx].pop()!;
    tubes[bufferIdx].push(heldColor);
    reverseMovesCount++;

    let openIdx = startIdx;
    const chainLen = 2 + Math.floor(rand() * 4);

    for (let step = 0; step < chainLen; step++) {
      const openTop = tubes[openIdx][tubes[openIdx].length - 1]; // defined since length was 4 -> 3
      const nextCandidates: number[] = [];
      for (let i = 0; i < colorCount; i++) {
        if (i === openIdx) continue;
        const t = tubes[i];
        if (t.length === 0) continue;
        const top = t[t.length - 1];
        if (top === openTop) continue; // forward move openIdx -> i requires matching top
        const run = getTopRunCount(t);
        if (run >= 2 || run === t.length) {
          nextCandidates.push(i);
        }
      }
      if (nextCandidates.length === 0) break;
      const pick = nextCandidates[Math.floor(rand() * nextCandidates.length)];
      const moved = tubes[pick].pop()!;
      tubes[openIdx].push(moved);
      openIdx = pick;
      reverseMovesCount++;
    }

    // Close the loop: move heldColor from bufferIdx into openIdx if top(openIdx) !== heldColor
    const openTop = tubes[openIdx][tubes[openIdx].length - 1];
    if (openTop !== heldColor) {
      tubes[openIdx].push(tubes[bufferIdx].pop()!);
      reverseMovesCount++;
    } else {
      // Find one intermediate tube whose top !== openTop and top !== heldColor (or do one more hop)
      const bridgeCandidates: number[] = [];
      for (let i = 0; i < colorCount; i++) {
        if (i === openIdx) continue;
        const t = tubes[i];
        const top = t[t.length - 1];
        if (top !== openTop && top !== heldColor) {
          const run = getTopRunCount(t);
          if (run >= 2 || run === t.length) bridgeCandidates.push(i);
        }
      }
      if (bridgeCandidates.length > 0) {
        const bridge = bridgeCandidates[Math.floor(rand() * bridgeCandidates.length)];
        tubes[openIdx].push(tubes[bridge].pop()!);
        tubes[bridge].push(tubes[bufferIdx].pop()!);
        reverseMovesCount += 2;
      } else {
        // Fallback: undo the single step back to startIdx? Wait: openIdx might differ, so search valid target
        // If no bridge exists, openTop === heldColor means we can always try another hop where top !== openTop
        const anyHop: number[] = [];
        for (let i = 0; i < colorCount; i++) {
          if (i === openIdx) continue;
          const t = tubes[i];
          const top = t[t.length - 1];
          const run = getTopRunCount(t);
          if (top !== openTop && (run >= 2 || run === t.length)) anyHop.push(i);
        }
        if (anyHop.length > 0) {
          const h = anyHop[Math.floor(rand() * anyHop.length)];
          tubes[openIdx].push(tubes[h].pop()!);
          // Now top of h is still top (different from openTop=heldColor!)
          tubes[h].push(tubes[bufferIdx].pop()!);
          reverseMovesCount += 2;
        } else {
          // Cleanly restore by reversing is unnecessary if we put back when openIdx === startIdx
          // If openIdx === startIdx and all tops === heldColor (impossible unless solved with 1 color)
          tubes[openIdx].push(tubes[bufferIdx].pop()!);
        }
      }
    }
  }

  // Ensure no tube remains completely monochromatic (4 same colors) if possible
  for (let pass = 0; pass < 6; pass++) {
    const monoIdx = tubes.slice(0, colorCount).findIndex((t) => t.length === 4 && isTubeSolved(t));
    if (monoIdx === -1) break;
    const monoColor = tubes[monoIdx][0];
    const otherIdx = tubes.slice(0, colorCount).findIndex(
      (t, idx) => idx !== monoIdx && t.length === 4 && t[t.length - 1] !== monoColor && getTopRunCount(t) >= 2
    );
    if (otherIdx === -1) break;
    // Swap 1 top block cleanly via bufferIdx:
    // monoIdx -> bufferIdx (1 monoColor)
    // otherIdx -> monoIdx (1 otherTop, since monoIdx top is monoColor !== otherTop)
    // bufferIdx -> otherIdx (1 monoColor, since otherIdx top is otherTop !== monoColor)
    tubes[bufferIdx].push(tubes[monoIdx].pop()!);
    tubes[monoIdx].push(tubes[otherIdx].pop()!);
    tubes[otherIdx].push(tubes[bufferIdx].pop()!);
    reverseMovesCount += 3;
  }

  // Par moves estimation (tighter than reverse moves since multi-layer pours merge moves)
  const parMoves = Math.max(colorCount * 2 + 2, Math.round(reverseMovesCount * 0.65));

  return {
    level: clamped,
    colorCount,
    tubes,
    parMoves,
  };
}

/**
 * Bounded BFS/DFS solver used in automated verification tests to confirm solvability.
 */
export function solveWaterSort(initialTubes: Tube[], maxStates = 80000): number | null {
  const startKey = canonicalKey(initialTubes);
  if (isWaterSortWon(initialTubes)) return 0;

  const visited = new Set<string>([startKey]);
  // Priority queue / DFS stack biased toward pours that match colors or complete tubes
  const stack: Array<{ tubes: Tube[]; moves: number }> = [{ tubes: initialTubes, moves: 0 }];

  let explored = 0;
  while (stack.length > 0 && explored < maxStates) {
    const current = stack.pop()!;
    explored++;

    const candidates: Array<{ next: Tube[]; score: number }> = [];
    for (let i = 0; i < current.tubes.length; i++) {
      if (current.tubes[i].length === 0 || isTubeSolved(current.tubes[i])) continue;
      let usedEmpty = false;
      for (let j = 0; j < current.tubes.length; j++) {
        if (i === j) continue;
        if (current.tubes[j].length === 0) {
          if (usedEmpty) continue;
          usedEmpty = true;
        }
        const res = applyPour(current.tubes, i, j);
        if (!res) continue;
        if (isWaterSortWon(res.nextTubes)) return current.moves + 1;
        const key = canonicalKey(res.nextTubes);
        if (visited.has(key)) continue;
        visited.add(key);

        let score = res.pouredCount;
        if (current.tubes[j].length > 0) score += 5;
        if (isTubeSolved(res.nextTubes[j])) score += 10;
        candidates.push({ next: res.nextTubes, score });
      }
    }

    candidates.sort((a, b) => a.score - b.score);
    for (const c of candidates) {
      stack.push({ tubes: c.next, moves: current.moves + 1 });
    }
  }

  return null;
}

function canonicalKey(tubes: Tube[]): string {
  return tubes.map((t) => t.join(',')).sort().join('|');
}
