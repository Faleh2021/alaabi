import { mulberry32 } from '../../utils/random';

export interface FlowCoord {
  r: number;
  c: number;
}

export interface FlowPair {
  colorId: string;
  labelAr: string;
  hex: string;
  a: FlowCoord;
  b: FlowCoord;
  solutionPath: FlowCoord[];
}

export interface FlowLevel {
  level: number;
  titleAr: string;
  size: number; // 5..8
  pairs: FlowPair[];
}

export const FLOW_PALETTE: Array<{ id: string; labelAr: string; hex: string }> = [
  { id: 'rose', labelAr: 'أحمر', hex: '#F43F5E' },
  { id: 'cyan', labelAr: 'سماوي', hex: '#06B6D4' },
  { id: 'amber', labelAr: 'ذهبي', hex: '#F59E0B' },
  { id: 'emerald', labelAr: 'زمردي', hex: '#10B981' },
  { id: 'violet', labelAr: 'بنفسجي', hex: '#8B5CF6' },
  { id: 'orange', labelAr: 'برتقالي', hex: '#F97316' },
  { id: 'pink', labelAr: 'وردي', hex: '#EC4899' },
  { id: 'sky', labelAr: 'أزرق', hex: '#38BDF8' },
];

export function sameCoord(a: FlowCoord, b: FlowCoord): boolean {
  return a.r === b.r && a.c === b.c;
}

export function areAdjacent(a: FlowCoord, b: FlowCoord): boolean {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
}

function buildHamiltonianPath(size: number, rand: () => number): FlowCoord[] {
  const path: FlowCoord[] = [];
  for (let r = 0; r < size; r++) {
    if (r % 2 === 0) {
      for (let c = 0; c < size; c++) path.push({ r, c });
    } else {
      for (let c = size - 1; c >= 0; c--) path.push({ r, c });
    }
  }

  const total = path.length;
  const iterations = size * size * 18;

  for (let iter = 0; iter < iterations; iter++) {
    const pickTail = rand() < 0.5;
    const end = pickTail ? path[total - 1] : path[0];
    const neighbors: FlowCoord[] = [
      { r: end.r - 1, c: end.c },
      { r: end.r + 1, c: end.c },
      { r: end.r, c: end.c - 1 },
      { r: end.r, c: end.c + 1 },
    ].filter((n) => n.r >= 0 && n.r < size && n.c >= 0 && n.c < size);

    const chosen = neighbors[Math.floor(rand() * neighbors.length)];
    const k = path.findIndex((p) => p.r === chosen.r && p.c === chosen.c);

    if (pickTail) {
      if (k === total - 2) continue;
      // Reverse path[k+1 .. total-1]
      let l = k + 1;
      let r = total - 1;
      while (l < r) {
        const tmp = path[l];
        path[l] = path[r];
        path[r] = tmp;
        l++;
        r--;
      }
    } else {
      if (k === 1) continue;
      // Reverse path[0 .. k-1]
      let l = 0;
      let r = k - 1;
      while (l < r) {
        const tmp = path[l];
        path[l] = path[r];
        path[r] = tmp;
        l++;
        r--;
      }
    }
  }

  return path;
}

export function getFlowLevelSpec(level: number): {
  size: number;
  pairCount: number;
  titleAr: string;
} {
  if (level <= 8) {
    return {
      size: 5,
      pairCount: level <= 4 ? 4 : 5,
      titleAr: 'مسارات 5×5',
    };
  }
  if (level <= 17) {
    return {
      size: 6,
      pairCount: level <= 12 ? 5 : 6,
      titleAr: 'توسّع 6×6',
    };
  }
  if (level <= 24) {
    return {
      size: 7,
      pairCount: level <= 21 ? 6 : 7,
      titleAr: 'تشابك 7×7',
    };
  }
  return {
    size: 8,
    pairCount: level <= 27 ? 7 : 8,
    titleAr: 'إتقان 8×8',
  };
}

export function generateFlowLevel(level: number): FlowLevel {
  const clamped = Math.max(1, Math.min(30, level));
  const spec = getFlowLevelSpec(clamped);
  const totalCells = spec.size * spec.size;

  for (let attempt = 0; attempt < 40; attempt++) {
    const rand = mulberry32(0x71e2a9 ^ ((clamped + attempt * 97) * 2654435761));
    const fullPath = buildHamiltonianPath(spec.size, rand);

    // Partition totalCells into pairCount segments, each >= 3 cells
    const minLen = 3;
    const leftover = totalCells - spec.pairCount * minLen;
    const weights = Array.from({ length: spec.pairCount }, () => 0.25 + rand());
    const wSum = weights.reduce((s, x) => s + x, 0);
    const lengths = weights.map((w) => minLen + Math.floor((w / wSum) * leftover));
    let rem = totalCells - lengths.reduce((s, x) => s + x, 0);
    let idx = 0;
    while (rem > 0) {
      lengths[idx % spec.pairCount] += 1;
      rem -= 1;
      idx += 1;
    }

    const segments: FlowCoord[][] = [];
    let cursor = 0;
    let hasTrivialAdjacent = false;
    for (const len of lengths) {
      const seg = fullPath.slice(cursor, cursor + len);
      cursor += len;
      const a = seg[0];
      const b = seg[seg.length - 1];
      if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) <= 1) {
        hasTrivialAdjacent = true;
      }
      segments.push(seg);
    }

    if (hasTrivialAdjacent && attempt < 35) continue;

    const pairs: FlowPair[] = segments.map((seg, i) => {
      const pal = FLOW_PALETTE[i % FLOW_PALETTE.length];
      return {
        colorId: pal.id,
        labelAr: pal.labelAr,
        hex: pal.hex,
        a: seg[0],
        b: seg[seg.length - 1],
        solutionPath: seg,
      };
    });

    return {
      level: clamped,
      titleAr: spec.titleAr,
      size: spec.size,
      pairs,
    };
  }

  // Guaranteed fallback using the last partition if needed
  const rand = mulberry32(0x71e2a9 ^ (clamped * 2654435761));
  const fullPath = buildHamiltonianPath(spec.size, rand);
  const baseLen = Math.floor(totalCells / spec.pairCount);
  let cursor = 0;
  const pairs: FlowPair[] = Array.from({ length: spec.pairCount }, (_, i) => {
    const len = i === spec.pairCount - 1 ? totalCells - cursor : baseLen;
    const seg = fullPath.slice(cursor, cursor + len);
    cursor += len;
    const pal = FLOW_PALETTE[i % FLOW_PALETTE.length];
    return {
      colorId: pal.id,
      labelAr: pal.labelAr,
      hex: pal.hex,
      a: seg[0],
      b: seg[seg.length - 1],
      solutionPath: seg,
    };
  });

  return {
    level: clamped,
    titleAr: spec.titleAr,
    size: spec.size,
    pairs,
  };
}

export function isPairConnected(path: FlowCoord[] | undefined, pair: FlowPair): boolean {
  if (!path || path.length < 2) return false;
  const start = path[0];
  const end = path[path.length - 1];
  return (
    (sameCoord(start, pair.a) && sameCoord(end, pair.b)) ||
    (sameCoord(start, pair.b) && sameCoord(end, pair.a))
  );
}

export function computeFlowCoverage(
  paths: Record<string, FlowCoord[]>,
  levelData: FlowLevel
): { filledCells: number; totalCells: number; coveragePct: number } {
  const occupied = new Set<string>();
  for (const pair of levelData.pairs) {
    occupied.add(`${pair.a.r},${pair.a.c}`);
    occupied.add(`${pair.b.r},${pair.b.c}`);
    const p = paths[pair.colorId] ?? [];
    for (const c of p) {
      occupied.add(`${c.r},${c.c}`);
    }
  }
  const totalCells = levelData.size * levelData.size;
  const filledCells = occupied.size;
  return {
    filledCells,
    totalCells,
    coveragePct: Math.round((filledCells / totalCells) * 100),
  };
}

export function calculateFlowStars(
  coveragePct: number,
  hintsUsed: number
): 1 | 2 | 3 {
  if (coveragePct >= 92 && hintsUsed === 0) return 3;
  if (coveragePct >= 75 && hintsUsed <= 2) return 2;
  if (hintsUsed === 0) return 2;
  return 1;
}
