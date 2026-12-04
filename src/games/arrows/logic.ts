import { mulberry32 } from '../waterSort/logic';

export type ArrowDir = 'U' | 'D' | 'L' | 'R';

export interface GridCoord {
  r: number;
  c: number;
}

export interface ArrowPiece {
  id: string;
  cells: GridCoord[]; // ordered tail -> head, orthogonal steps; last step moves in `dir`
  r: number; // head row
  c: number; // head col
  dir: ArrowDir;
  colorIdx: number;
}

export interface ArrowsLevel {
  level: number;
  size: number;
  titleAr: string;
  voidCells: GridCoord[];
  obstacles: GridCoord[];
  arrows: ArrowPiece[];
}

export interface EscapeCheckResult {
  canEscape: boolean;
  blockerArrowId?: string;
  blockerPos?: GridCoord;
  collisionPoint?: GridCoord;
}

export const DIR_DELTA: Record<ArrowDir, [number, number]> = {
  U: [-1, 0],
  D: [1, 0],
  L: [0, -1],
  R: [0, 1],
};

const ALL_DIRS: ArrowDir[] = ['U', 'D', 'L', 'R'];

export function checkArrowEscape(
  arrow: ArrowPiece,
  arrows: ArrowPiece[],
  obstacles: GridCoord[],
  size: number
): EscapeCheckResult {
  const [dr, dc] = DIR_DELTA[arrow.dir];
  const obsSet = new Set(obstacles.map((o) => `${o.r},${o.c}`));
  const cellOwner = new Map<string, string>();
  for (const a of arrows) {
    if (a.id === arrow.id) continue;
    for (const cell of a.cells) {
      cellOwner.set(`${cell.r},${cell.c}`, a.id);
    }
  }

  let r = arrow.r + dr;
  let c = arrow.c + dc;
  while (r >= 0 && r < size && c >= 0 && c < size) {
    const key = `${r},${c}`;
    if (obsSet.has(key)) {
      return {
        canEscape: false,
        blockerPos: { r, c },
        collisionPoint: { r, c },
      };
    }
    const hitId = cellOwner.get(key);
    if (hitId) {
      return {
        canEscape: false,
        blockerArrowId: hitId,
        blockerPos: { r, c },
        collisionPoint: { r, c },
      };
    }
    r += dr;
    c += dc;
  }

  return { canEscape: true };
}

export function findFreeArrow(
  arrows: ArrowPiece[],
  obstacles: GridCoord[],
  size: number
): ArrowPiece | null {
  for (const a of arrows) {
    if (checkArrowEscape(a, arrows, obstacles, size).canEscape) {
      return a;
    }
  }
  return null;
}

/**
 * Exact confluent solver: removing any free path-arrow never blocks another arrow.
 * Returns escape order if 100% solvable, or null if a cycle exists.
 */
export function solveArrowsEscape(
  initialArrows: ArrowPiece[],
  obstacles: GridCoord[],
  size: number
): string[] | null {
  const remaining = [...initialArrows];
  const order: string[] = [];

  while (remaining.length > 0) {
    let foundIdx = -1;
    for (let i = 0; i < remaining.length; i++) {
      if (checkArrowEscape(remaining[i], remaining, obstacles, size).canEscape) {
        foundIdx = i;
        break;
      }
    }
    if (foundIdx === -1) return null;
    order.push(remaining[foundIdx].id);
    remaining.splice(foundIdx, 1);
  }

  return order;
}

interface BoardFormation {
  size: number;
  titleAr: string;
  voidCells: GridCoord[];
  obstacles: GridCoord[];
  minPathLen: number;
  maxPathLen: number;
}

function getFormation(level: number): BoardFormation {
  if (level <= 4) {
    const titles = ['مسارات البداية', 'انعطافات سهلة', 'تقاطع متوازن', 'بوابة الحرية'];
    return {
      size: 5,
      titleAr: titles[level - 1],
      voidCells: [],
      obstacles: [],
      minPathLen: 2,
      maxPathLen: 3,
    };
  }

  if (level <= 10) {
    const idx = level - 5;
    if (idx % 3 === 0) {
      // Corner notches (shaped octagon on 5x5)
      return {
        size: 5,
        titleAr: 'مثمن المسارات',
        voidCells: [
          { r: 0, c: 0 },
          { r: 0, c: 4 },
          { r: 4, c: 0 },
          { r: 4, c: 4 },
        ],
        obstacles: [],
        minPathLen: 2,
        maxPathLen: 4,
      };
    }
    if (idx % 3 === 1) {
      // Center pillar on 6x6
      return {
        size: 6,
        titleAr: 'قلب المتاهة',
        voidCells: [],
        obstacles: [
          { r: 2, c: 2 },
          { r: 3, c: 3 },
        ],
        minPathLen: 2,
        maxPathLen: 4,
      };
    }
    return {
      size: 6,
      titleAr: 'أجنحة متقابلة',
      voidCells: [
        { r: 0, c: 0 },
        { r: 0, c: 5 },
        { r: 5, c: 0 },
        { r: 5, c: 5 },
      ],
      obstacles: [],
      minPathLen: 2,
      maxPathLen: 4,
    };
  }

  if (level <= 20) {
    const idx = (level - 11) % 5;
    if (idx === 0) {
      return {
        size: 6,
        titleAr: 'عقدة الأسهم',
        voidCells: [],
        obstacles: [
          { r: 1, c: 1 },
          { r: 4, c: 4 },
        ],
        minPathLen: 3,
        maxPathLen: 5,
      };
    }
    if (idx === 1) {
      // Diamond silhouette on 7x7
      return {
        size: 7,
        titleAr: 'التشكيل الماسي',
        voidCells: [
          { r: 0, c: 0 }, { r: 0, c: 1 }, { r: 1, c: 0 },
          { r: 0, c: 5 }, { r: 0, c: 6 }, { r: 1, c: 6 },
          { r: 5, c: 0 }, { r: 6, c: 0 }, { r: 6, c: 1 },
          { r: 5, c: 6 }, { r: 6, c: 5 }, { r: 6, c: 6 },
        ],
        obstacles: [],
        minPathLen: 3,
        maxPathLen: 5,
      };
    }
    if (idx === 2) {
      return {
        size: 7,
        titleAr: 'الممر المتشابك',
        voidCells: [],
        obstacles: [
          { r: 2, c: 2 },
          { r: 4, c: 4 },
        ],
        minPathLen: 3,
        maxPathLen: 5,
      };
    }
    if (idx === 3) {
      return {
        size: 7,
        titleAr: 'صليب الانطلاق',
        voidCells: [
          { r: 0, c: 0 }, { r: 0, c: 6 },
          { r: 6, c: 0 }, { r: 6, c: 6 },
        ],
        obstacles: [{ r: 3, c: 3 }],
        minPathLen: 3,
        maxPathLen: 5,
      };
    }
    return {
      size: 7,
      titleAr: 'الشبكة الحلزونية',
      voidCells: [],
      obstacles: [
        { r: 1, c: 3 },
        { r: 5, c: 3 },
      ],
      minPathLen: 3,
      maxPathLen: 5,
    };
  }

  // Levels 21-30: 7x7 and 8x8 dense multi-turn interlocking patterns
  const idx = (level - 21) % 5;
  if (idx === 0) {
    return {
      size: 7,
      titleAr: 'قلعة المسارات',
      voidCells: [
        { r: 0, c: 0 }, { r: 0, c: 6 },
        { r: 6, c: 0 }, { r: 6, c: 6 },
      ],
      obstacles: [
        { r: 2, c: 3 },
        { r: 4, c: 3 },
      ],
      minPathLen: 3,
      maxPathLen: 6,
    };
  }
  if (idx === 1) {
    return {
      size: 8,
      titleAr: 'المتاهة الكبرى',
      voidCells: [],
      obstacles: [
        { r: 3, c: 3 },
        { r: 4, c: 4 },
      ],
      minPathLen: 3,
      maxPathLen: 6,
    };
  }
  if (idx === 2) {
    return {
      size: 8,
      titleAr: 'التاج المتشابك',
      voidCells: [
        { r: 0, c: 0 }, { r: 0, c: 1 }, { r: 1, c: 0 },
        { r: 0, c: 6 }, { r: 0, c: 7 }, { r: 1, c: 7 },
        { r: 6, c: 0 }, { r: 7, c: 0 }, { r: 7, c: 1 },
        { r: 6, c: 7 }, { r: 7, c: 6 }, { r: 7, c: 7 },
      ],
      obstacles: [],
      minPathLen: 3,
      maxPathLen: 6,
    };
  }
  if (idx === 3) {
    return {
      size: 8,
      titleAr: 'عقدة المحور',
      voidCells: [],
      obstacles: [
        { r: 2, c: 2 },
        { r: 2, c: 5 },
        { r: 5, c: 2 },
        { r: 5, c: 5 },
      ],
      minPathLen: 3,
      maxPathLen: 6,
    };
  }
  return {
    size: 8,
    titleAr: 'القمة النهائية',
    voidCells: [
      { r: 0, c: 0 }, { r: 0, c: 7 },
      { r: 7, c: 0 }, { r: 7, c: 7 },
    ],
    obstacles: [
      { r: 3, c: 4 },
      { r: 4, c: 3 },
    ],
    minPathLen: 4,
    maxPathLen: 6,
  };
}

function getExitRayKeys(r: number, c: number, dir: ArrowDir, size: number): string[] {
  const [dr, dc] = DIR_DELTA[dir];
  const keys: string[] = [];
  let nr = r + dr;
  let nc = c + dc;
  while (nr >= 0 && nr < size && nc >= 0 && nc < size) {
    keys.push(`${nr},${nc}`);
    nr += dr;
    nc += dc;
  }
  return keys;
}

export function generateArrowsLevel(levelNumber: number): ArrowsLevel {
  const clamped = Math.max(1, Math.min(30, Math.floor(levelNumber)));
  const form = getFormation(clamped);
  const { size, titleAr, voidCells, obstacles, minPathLen, maxPathLen } = form;

  const blockedStaticSet = new Set<string>([
    ...voidCells.map((v) => `${v.r},${v.c}`),
    ...obstacles.map((o) => `${o.r},${o.c}`),
  ]);
  const obsSet = new Set<string>(obstacles.map((o) => `${o.r},${o.c}`));

  const activeCells: GridCoord[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!blockedStaticSet.has(`${r},${c}`)) {
        activeCells.push({ r, c });
      }
    }
  }

  let bestArrows: ArrowPiece[] = [];
  const rand = mulberry32(0x4a7f2b19 ^ (clamped * 2654435761));

  // Reverse-order constructive generation:
  // Placing P_n first, then P_{n-1}, ..., P_1 guarantees P_k's exit ray has zero collisions with {P_{k+1}..P_n}
  // while preferring P_k's body to bend across {P_{k+1}..P_n}'s exit rays to create interlocking dependencies.
  for (let attempt = 0; attempt < 8; attempt++) {
    const occupied = new Set<string>();
    const existingExitRayWeight = new Map<string, number>();
    const placedReverse: ArrowPiece[] = [];

    for (let step = 0; step < 60; step++) {
      const freeHeadCells = activeCells.filter((cell) => !occupied.has(`${cell.r},${cell.c}`));
      if (freeHeadCells.length < 2) break;

      const shuffledHeads = [...freeHeadCells].sort(() => rand() - 0.5);
      let builtPiece: ArrowPiece | null = null;
      let bestScore = -Infinity;

      const sampleHeads = shuffledHeads.slice(0, Math.min(18, shuffledHeads.length));
      for (const head of sampleHeads) {
        const dirs = [...ALL_DIRS].sort(() => rand() - 0.5);
        for (const dir of dirs) {
          const [dr, dc] = DIR_DELTA[dir];
          // Step backward from head to form neck cell so arrowhead flows seamlessly out of path
          const neckR = head.r - dr;
          const neckC = head.c - dc;
          if (neckR < 0 || neckR >= size || neckC < 0 || neckC >= size) continue;
          const neckKey = `${neckR},${neckC}`;
          const headKey = `${head.r},${head.c}`;
          if (blockedStaticSet.has(neckKey) || occupied.has(neckKey)) continue;

          // Ensure exit ray from head has zero placed arrows & zero static obstacles
          const rayKeys = getExitRayKeys(head.r, head.c, dir, size);
          const raySet = new Set(rayKeys);
          let rayBlocked = false;
          for (const rk of rayKeys) {
            if (obsSet.has(rk) || occupied.has(rk)) {
              rayBlocked = true;
              break;
            }
          }
          if (rayBlocked) continue;

          // Grow tail backward from neck up to targetLen with turns & interlocking preference
          const targetLen =
            minPathLen + Math.floor(rand() * (maxPathLen - minPathLen + 1));
          const revCells: GridCoord[] = [head, { r: neckR, c: neckC }];
          const selfSet = new Set<string>([headKey, neckKey]);

          let prevDirDr = -dr;
          let prevDirDc = -dc;

          while (revCells.length < targetLen) {
            const tail = revCells[revCells.length - 1];
            const neighborOpts: Array<{ r: number; c: number; score: number; dr: number; dc: number }> = [];

            for (const d of ALL_DIRS) {
              const [ndr, ndc] = DIR_DELTA[d];
              const nr = tail.r + ndr;
              const nc = tail.c + ndc;
              if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
              const nKey = `${nr},${nc}`;
              if (blockedStaticSet.has(nKey) || occupied.has(nKey) || selfSet.has(nKey)) continue;
              if (raySet.has(nKey)) continue; // never wrap across own forward exit trajectory

              const isTurn = ndr !== prevDirDr || ndc !== prevDirDc;
              const blocksOthers = existingExitRayWeight.get(nKey) ?? 0;
              const nScore =
                (isTurn ? 2.2 : 0.6) +
                blocksOthers * 2.5 +
                rand() * 0.9;
              neighborOpts.push({ r: nr, c: nc, score: nScore, dr: ndr, dc: ndc });
            }

            if (neighborOpts.length === 0) break;
            neighborOpts.sort((a, b) => b.score - a.score);
            const chosen = neighborOpts[0];
            revCells.push({ r: chosen.r, c: chosen.c });
            selfSet.add(`${chosen.r},${chosen.c}`);
            prevDirDr = chosen.dr;
            prevDirDc = chosen.dc;
          }

          if (revCells.length < minPathLen && placedReverse.length > 3) continue;

          const cells = [...revCells].reverse();
          let turns = 0;
          for (let i = 2; i < cells.length; i++) {
            const dr1 = cells[i - 1].r - cells[i - 2].r;
            const dc1 = cells[i - 1].c - cells[i - 2].c;
            const dr2 = cells[i].r - cells[i - 1].r;
            const dc2 = cells[i].c - cells[i - 1].c;
            if (dr1 !== dr2 || dc1 !== dc2) turns++;
          }

          let blockedRaysSum = 0;
          for (const c of cells) {
            blockedRaysSum += existingExitRayWeight.get(`${c.r},${c.c}`) ?? 0;
          }

          const score =
            cells.length * 1.4 +
            turns * 2.4 +
            blockedRaysSum * 3.0 +
            rand() * 0.8;

          if (score > bestScore) {
            bestScore = score;
            builtPiece = {
              id: `ap-${clamped}-${placedReverse.length}`,
              cells,
              r: head.r,
              c: head.c,
              dir,
              colorIdx: placedReverse.length % 6,
            };
          }
        }
      }

      if (!builtPiece) break;

      placedReverse.push(builtPiece);
      for (const cell of builtPiece.cells) {
        occupied.add(`${cell.r},${cell.c}`);
      }
      for (const rk of getExitRayKeys(builtPiece.r, builtPiece.c, builtPiece.dir, size)) {
        existingExitRayWeight.set(rk, (existingExitRayWeight.get(rk) ?? 0) + 1);
      }
    }

    const totalCellsUsed = placedReverse.reduce((acc, p) => acc + p.cells.length, 0);
    const bestCellsUsed = bestArrows.reduce((acc, p) => acc + p.cells.length, 0);
    if (
      placedReverse.length > bestArrows.length ||
      (placedReverse.length === bestArrows.length && totalCellsUsed > bestCellsUsed)
    ) {
      bestArrows = placedReverse;
    }

    if (totalCellsUsed >= activeCells.length * 0.85) break;
  }

  // Re-order naturally (escape-first -> escape-last) with clean sequential IDs & color indices
  const finalArrows = [...bestArrows].reverse().map((p, idx) => ({
    ...p,
    id: `a-${idx + 1}`,
    colorIdx: idx % 6,
  }));

  return {
    level: clamped,
    size,
    titleAr,
    voidCells,
    obstacles,
    arrows: finalArrows,
  };
}

export function calculateArrowsStars(mistakes: number, hintsUsed: number): 1 | 2 | 3 {
  const penalty = mistakes + hintsUsed * 2;
  if (penalty === 0) return 3;
  if (penalty <= 3) return 2;
  return 1;
}
