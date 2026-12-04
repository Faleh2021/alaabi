import { mulberry32 } from '../waterSort/logic';

export type MahjongSuit =
  | 'bamboo'
  | 'circle'
  | 'char'
  | 'wind'
  | 'dragon'
  | 'season'
  | 'flower';

export interface MahjongFaceDef {
  faceId: string;
  suit: MahjongSuit;
  rank: number | string;
  matchGroup: string;
  labelAr: string;
}

export interface TileSlot {
  x: number; // half-tile units, tile occupies [x, x+2)
  y: number; // half-tile units, tile occupies [y, y+2)
  z: number; // layer 0..4
}

export interface MahjongTile extends TileSlot {
  id: string;
  face: MahjongFaceDef;
}

export interface MahjongLevel {
  level: number;
  layoutNameAr: string;
  tiles: MahjongTile[];
  totalPairs: number;
}

const BAMBOO_FACES: MahjongFaceDef[] = Array.from({ length: 9 }, (_, i) => ({
  faceId: `bamboo-${i + 1}`,
  suit: 'bamboo',
  rank: i + 1,
  matchGroup: `bamboo-${i + 1}`,
  labelAr: `خيزران ${i + 1}`,
}));

const CIRCLE_FACES: MahjongFaceDef[] = Array.from({ length: 9 }, (_, i) => ({
  faceId: `circle-${i + 1}`,
  suit: 'circle',
  rank: i + 1,
  matchGroup: `circle-${i + 1}`,
  labelAr: `دوائر ${i + 1}`,
}));

const CHAR_FACES: MahjongFaceDef[] = Array.from({ length: 9 }, (_, i) => ({
  faceId: `char-${i + 1}`,
  suit: 'char',
  rank: i + 1,
  matchGroup: `char-${i + 1}`,
  labelAr: `رموز ${i + 1}`,
}));

const WIND_FACES: MahjongFaceDef[] = [
  { faceId: 'wind-east', suit: 'wind', rank: '東', matchGroup: 'wind-east', labelAr: 'ريح الشرق' },
  { faceId: 'wind-south', suit: 'wind', rank: '南', matchGroup: 'wind-south', labelAr: 'ريح الجنوب' },
  { faceId: 'wind-west', suit: 'wind', rank: '西', matchGroup: 'wind-west', labelAr: 'ريح الغرب' },
  { faceId: 'wind-north', suit: 'wind', rank: '北', matchGroup: 'wind-north', labelAr: 'ريح الشمال' },
];

const DRAGON_FACES: MahjongFaceDef[] = [
  { faceId: 'dragon-red', suit: 'dragon', rank: '中', matchGroup: 'dragon-red', labelAr: 'تنين أحمر' },
  { faceId: 'dragon-green', suit: 'dragon', rank: '發', matchGroup: 'dragon-green', labelAr: 'تنين أخضر' },
  { faceId: 'dragon-white', suit: 'dragon', rank: '白', matchGroup: 'dragon-white', labelAr: 'تنين أبيض' },
];

export const SEASON_FACES: MahjongFaceDef[] = [
  { faceId: 'season-spring', suit: 'season', rank: 'ربيع', matchGroup: 'season', labelAr: 'فصل الربيع' },
  { faceId: 'season-summer', suit: 'season', rank: 'صيف', matchGroup: 'season', labelAr: 'فصل الصيف' },
  { faceId: 'season-autumn', suit: 'season', rank: 'خريف', matchGroup: 'season', labelAr: 'فصل الخريف' },
  { faceId: 'season-winter', suit: 'season', rank: 'شتاء', matchGroup: 'season', labelAr: 'فصل الشتاء' },
];

export const FLOWER_FACES: MahjongFaceDef[] = [
  { faceId: 'flower-plum', suit: 'flower', rank: 'برقوق', matchGroup: 'flower', labelAr: 'زهرة البرقوق' },
  { faceId: 'flower-orchid', suit: 'flower', rank: 'أوركيد', matchGroup: 'flower', labelAr: 'زهرة الأوركيد' },
  { faceId: 'flower-bamboo', suit: 'flower', rank: 'خيزران', matchGroup: 'flower', labelAr: 'زهرة الخيزران' },
  { faceId: 'flower-chrys', suit: 'flower', rank: 'أقحوان', matchGroup: 'flower', labelAr: 'زهرة الأقحوان' },
];

export const ALL_STANDARD_FACES: MahjongFaceDef[] = [
  ...BAMBOO_FACES,
  ...CIRCLE_FACES,
  ...CHAR_FACES,
  ...WIND_FACES,
  ...DRAGON_FACES,
];

/**
 * Checks whether a tile is free/playable:
 * 1) No remaining tile sits above it overlapping its 2x2 footprint.
 * 2) At least one horizontal side (left OR right) on the same layer is open.
 */
export function isTileFree(tile: TileSlot, remainingTiles: TileSlot[]): boolean {
  let blockedLeft = false;
  let blockedRight = false;

  for (const other of remainingTiles) {
    if (other.x === tile.x && other.y === tile.y && other.z === tile.z) continue;

    const yOverlap = Math.abs(other.y - tile.y) < 2;
    if (!yOverlap) continue;

    if (other.z > tile.z && Math.abs(other.x - tile.x) < 2) {
      return false;
    }

    if (other.z === tile.z) {
      if (other.x === tile.x - 2) blockedLeft = true;
      if (other.x === tile.x + 2) blockedRight = true;
      if (blockedLeft && blockedRight) return false;
    }
  }

  return true;
}

export function canMatchTiles(a: MahjongTile, b: MahjongTile): boolean {
  if (a.id === b.id) return false;
  return a.face.matchGroup === b.face.matchGroup;
}

export function findFreeMatchingPair(tiles: MahjongTile[]): [MahjongTile, MahjongTile] | null {
  const freeTiles = tiles.filter((t) => isTileFree(t, tiles));
  for (let i = 0; i < freeTiles.length; i++) {
    for (let j = i + 1; j < freeTiles.length; j++) {
      if (canMatchTiles(freeTiles[i], freeTiles[j])) {
        return [freeTiles[i], freeTiles[j]];
      }
    }
  }
  return null;
}

function addRect(
  slots: TileSlot[],
  startX: number,
  startY: number,
  cols: number,
  rows: number,
  z: number
) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      slots.push({ x: startX + c * 2, y: startY + r * 2, z });
    }
  }
}

function addMask(slots: TileSlot[], mask: number[][], z: number, offsetX = 0, offsetY = 0) {
  for (let r = 0; r < mask.length; r++) {
    for (let c = 0; c < mask[r].length; c++) {
      if (mask[r][c]) {
        slots.push({ x: offsetX + c * 2, y: offsetY + r * 2, z });
      }
    }
  }
}

function finalizeSlots(slots: TileSlot[]): TileSlot[] {
  const result: TileSlot[] = [];
  for (const s of slots) {
    const conflicts = result.some(
      (e) => e.z === s.z && Math.abs(e.x - s.x) < 2 && Math.abs(e.y - s.y) < 2
    );
    if (!conflicts) {
      result.push(s);
    }
  }
  if (result.length % 2 === 1) {
    // Prefer trimming a low edge tile so upper crowns remain symmetric
    const z0Idx = result.findIndex((s) => s.z === 0);
    if (z0Idx !== -1) result.splice(z0Idx, 1);
    else result.pop();
  }
  return result;
}

/**
 * Ensures a formation reaches at least `targetPairs * 2` slots cleanly by adding
 * symmetric base-skirt or upper-tier terrace pairs without ruining the silhouette.
 */
function ensureMinTiles(slots: TileSlot[], minTiles: number): TileSlot[] {
  const clean = finalizeSlots(slots);
  if (clean.length >= minTiles) return clean;
  // Stack symmetrical interior pairs at higher z over existing lower-layer tiles
  const out = [...clean];
  let safety = 0;
  while (out.length < minTiles && safety < 200) {
    safety++;
    // Find highest z tiles that don't yet have a tile directly above them, preferring inner tiles
    const topTiles = out
      .filter((t) => !out.some((u) => u.z > t.z && Math.abs(u.x - t.x) < 2 && Math.abs(u.y - t.y) < 2))
      .sort((a, b) => a.z - b.z);
    if (topTiles.length < 2) break;
    const a = topTiles[0];
    const b = topTiles.find((t) => t !== a && t.z === a.z && Math.abs(t.x - a.x) >= 2) ?? topTiles[1];
    out.push({ x: a.x, y: a.y, z: Math.min(4, a.z + 1) });
    out.push({ x: b.x, y: b.y, z: Math.min(4, b.z + 1) });
  }
  return finalizeSlots(out);
}

/* 1. Stepped Pyramid (Warm-up -> 4-tier -> 5-tier Summit) */
function makeSculptedPyramidSlots(tier: 1 | 2 | 3): TileSlot[] {
  const slots: TileSlot[] = [];
  if (tier === 1) {
    // 19 pairs (38 tiles), 3 layers
    addMask(slots, [
      [0, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 0],
    ], 0);
    addRect(slots, 2, 2, 4, 3, 1);
    addRect(slots, 4, 3, 2, 2, 2);
  } else if (tier === 2) {
    // 43 pairs (86 tiles), 4 layers
    addMask(slots, [
      [0, 1, 1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 1, 0],
    ], 0);
    addRect(slots, 2, 2, 6, 4, 1);
    addRect(slots, 4, 4, 4, 2, 2);
    addRect(slots, 6, 4, 2, 2, 3);
    slots.push({ x: 7, y: 5, z: 4 });
  } else {
    // Master Summit: 62 pairs (124 tiles), 5 layers
    addMask(slots, [
      [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
    ], 0);
    addRect(slots, 2, 2, 8, 5, 1);
    addRect(slots, 4, 4, 6, 3, 2);
    addRect(slots, 6, 5, 4, 2, 3);
    addRect(slots, 8, 5, 2, 2, 4);
  }
  return finalizeSlots(slots);
}

/* 2. Sculpted Heart */
function makeHeartSlots(tier: 1 | 2): TileSlot[] {
  const slots: TileSlot[] = [];
  if (tier === 1) {
    // ~20 pairs (40 tiles), 3 layers
    addMask(slots, [
      [0, 1, 1, 0, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 0, 0, 0],
    ], 0);
    addRect(slots, 2, 2, 2, 2, 1);
    addRect(slots, 8, 2, 2, 2, 1);
    slots.push({ x: 5, y: 4, z: 1 }, { x: 7, y: 4, z: 1 });
    slots.push({ x: 3, y: 3, z: 2 }, { x: 9, y: 3, z: 2 });
  } else {
    // ~37 pairs (74 tiles), 4 layers
    addMask(slots, [
      [0, 1, 1, 1, 0, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 1, 0, 0, 0, 0],
    ], 0);
    addRect(slots, 2, 2, 3, 2, 1);
    addRect(slots, 10, 2, 3, 2, 1);
    addRect(slots, 6, 4, 3, 3, 1);
    addRect(slots, 3, 3, 2, 2, 2);
    addRect(slots, 11, 3, 2, 2, 2);
    addRect(slots, 7, 5, 2, 2, 2);
    slots.push({ x: 8, y: 6, z: 3 }, { x: 4, y: 4, z: 3 }, { x: 12, y: 4, z: 3 });
  }
  return finalizeSlots(slots);
}

/* 3. Sculpted Cross (Open Corners) */
function makeCrossSlots(tier: 1 | 2): TileSlot[] {
  const slots: TileSlot[] = [];
  if (tier === 1) {
    // ~21 pairs (42 tiles), 3 layers
    addRect(slots, 0, 4, 8, 2, 0);
    addRect(slots, 6, 0, 2, 6, 0);
    addRect(slots, 2, 4, 6, 2, 1);
    addRect(slots, 6, 2, 2, 4, 1);
    addRect(slots, 6, 4, 2, 2, 2);
    slots.push({ x: 7, y: 5, z: 3 });
  } else {
    // ~40 pairs (80 tiles), 4 layers
    addRect(slots, 0, 4, 10, 3, 0);
    addRect(slots, 8, 0, 2, 7, 0);
    addRect(slots, 2, 4, 8, 3, 1);
    addRect(slots, 8, 2, 2, 5, 1);
    addRect(slots, 4, 5, 6, 2, 2);
    addRect(slots, 8, 4, 2, 3, 2);
    addRect(slots, 8, 5, 2, 2, 3);
  }
  return finalizeSlots(slots);
}

/* 4. Sculpted Hourglass */
function makeHourglassSlots(tier: 1 | 2): TileSlot[] {
  const slots: TileSlot[] = [];
  if (tier === 1) {
    // ~22 pairs (44 tiles), 3 layers
    addMask(slots, [
      [1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1],
    ], 0);
    addRect(slots, 2, 0, 5, 1, 1);
    addRect(slots, 2, 10, 5, 1, 1);
    addRect(slots, 4, 4, 3, 2, 1);
    slots.push({ x: 6, y: 5, z: 2 }, { x: 6, y: 5, z: 3 });
  } else {
    // ~41 pairs (82 tiles), 4 layers
    addMask(slots, [
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 1, 1, 0, 0],
      [0, 0, 1, 1, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
    ], 0);
    addRect(slots, 2, 0, 7, 2, 1);
    addRect(slots, 2, 12, 7, 2, 1);
    addRect(slots, 6, 6, 3, 2, 1);
    addRect(slots, 4, 2, 5, 1, 2);
    addRect(slots, 4, 12, 5, 1, 2);
    addRect(slots, 7, 7, 2, 1, 2);
    slots.push({ x: 8, y: 7, z: 3 });
  }
  return finalizeSlots(slots);
}

/* 5. Hash / Lattice Frame (#) with 5 open emerald pockets */
function makeHashFrameSlots(tier: 1 | 2 | 3): TileSlot[] {
  const slots: TileSlot[] = [];
  const size = tier === 1 ? 7 : tier === 2 ? 8 : 9;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const onRow = r === 1 || r === size - 2;
      const onCol = c === 1 || c === size - 2;
      if (onRow || onCol) {
        slots.push({ x: c * 2, y: r * 2, z: 0 });
      }
    }
  }
  const inter = [1, size - 2];
  // Elevate beams & intersections up to z=1..4
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const onRow = r === 1 || r === size - 2;
      const onCol = c === 1 || c === size - 2;
      if ((onRow || onCol) && r > 0 && r < size - 1 && c > 0 && c < size - 1) {
        slots.push({ x: c * 2, y: r * 2, z: 1 });
      }
    }
  }
  for (const r of inter) {
    for (const c of inter) {
      slots.push({ x: c * 2, y: r * 2, z: 2 });
      if (tier >= 2) slots.push({ x: c * 2, y: r * 2, z: 3 });
      if (tier >= 3) slots.push({ x: c * 2, y: r * 2, z: 4 });
    }
  }
  if (tier >= 2) {
    // Extra elevated beam steps
    for (let k = 2; k <= size - 3; k++) {
      slots.push({ x: k * 2, y: 2, z: 2 }, { x: k * 2, y: (size - 2) * 2, z: 2 });
    }
  }
  if (tier >= 3) {
    for (let k = 2; k <= size - 3; k++) {
      slots.push({ x: 2, y: k * 2, z: 2 }, { x: (size - 2) * 2, y: k * 2, z: 2 });
      slots.push({ x: k * 2, y: 2, z: 3 }, { x: k * 2, y: (size - 2) * 2, z: 3 });
    }
  }
  return finalizeSlots(slots);
}

/* 6. Twin Towers with Open Canyon */
function makeTwinTowersSlots(tier: 1 | 2): TileSlot[] {
  const slots: TileSlot[] = [];
  if (tier === 1) {
    // ~24 pairs (48 tiles), 3 layers
    addRect(slots, 0, 0, 3, 5, 0);
    addRect(slots, 10, 0, 3, 5, 0);
    slots.push({ x: 6, y: 4, z: 0 }, { x: 8, y: 4, z: 0 });
    addRect(slots, 0, 1, 2, 3, 1);
    addRect(slots, 11, 1, 2, 3, 1);
    addRect(slots, 1, 2, 2, 2, 2);
    addRect(slots, 11, 2, 2, 2, 2);
  } else {
    // ~50 pairs (100 tiles), 5 layers z=0..4
    addRect(slots, 0, 0, 4, 6, 0);
    addRect(slots, 12, 0, 4, 6, 0);
    addRect(slots, 8, 4, 2, 2, 0);
    addRect(slots, 1, 1, 3, 4, 1);
    addRect(slots, 13, 1, 3, 4, 1);
    addRect(slots, 8, 4, 2, 1, 1);
    addRect(slots, 2, 2, 2, 3, 2);
    addRect(slots, 14, 2, 2, 3, 2);
    addRect(slots, 2, 3, 2, 2, 3);
    addRect(slots, 14, 3, 2, 2, 3);
    slots.push({ x: 3, y: 4, z: 4 }, { x: 15, y: 4, z: 4 });
  }
  return finalizeSlots(slots);
}

/* 7. Faceted Diamond */
function makeDiamondSlots(tier: 1 | 2): TileSlot[] {
  const slots: TileSlot[] = [];
  if (tier === 1) {
    // ~25 pairs (50 tiles), 3 layers
    addMask(slots, [
      [0, 0, 0, 1, 0, 0, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 0],
      [1, 1, 1, 0, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 0, 0, 0],
    ], 0);
    addRect(slots, 4, 2, 3, 2, 1);
    addRect(slots, 4, 8, 3, 2, 1);
    addRect(slots, 2, 4, 2, 3, 1);
    addRect(slots, 10, 4, 2, 3, 1);
    slots.push({ x: 6, y: 4, z: 2 }, { x: 6, y: 8, z: 2 }, { x: 4, y: 6, z: 2 }, { x: 8, y: 6, z: 2 });
  } else {
    // ~44 pairs (88 tiles), 4 layers
    addMask(slots, [
      [0, 0, 0, 0, 1, 0, 0, 0, 0],
      [0, 0, 0, 1, 1, 1, 0, 0, 0],
      [0, 0, 1, 1, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 0, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 1, 0, 0, 0, 0],
    ], 0);
    addRect(slots, 4, 4, 5, 4, 1);
    addRect(slots, 6, 6, 3, 2, 2);
    slots.push({ x: 8, y: 7, z: 3 }, { x: 8, y: 9, z: 3 });
  }
  return finalizeSlots(slots);
}

/* 8. Arched Bridge */
function makeBridgeSlots(tier: 1 | 2): TileSlot[] {
  const slots: TileSlot[] = [];
  if (tier === 1) {
    // ~26 pairs (52 tiles), 3 layers
    addRect(slots, 0, 2, 8, 2, 0);
    addRect(slots, 0, 0, 2, 1, 0);
    addRect(slots, 12, 0, 2, 1, 0);
    addRect(slots, 0, 6, 2, 2, 0);
    addRect(slots, 12, 6, 2, 2, 0);
    addRect(slots, 2, 2, 6, 2, 1);
    addRect(slots, 4, 2, 4, 2, 2);
    slots.push({ x: 6, y: 3, z: 3 }, { x: 8, y: 3, z: 3 });
  } else {
    // ~46 pairs (92 tiles), 4 layers
    addRect(slots, 0, 2, 10, 3, 0);
    addRect(slots, 0, 0, 2, 1, 0);
    addRect(slots, 16, 0, 2, 1, 0);
    addRect(slots, 0, 8, 2, 2, 0);
    addRect(slots, 16, 8, 2, 2, 0);
    addRect(slots, 2, 2, 8, 3, 1);
    addRect(slots, 4, 3, 6, 2, 2);
    addRect(slots, 6, 3, 4, 2, 3);
    slots.push({ x: 8, y: 4, z: 4 }, { x: 10, y: 4, z: 4 });
  }
  return finalizeSlots(slots);
}

/* 9. Royal Crown */
function makeCrownSlots(tier: 1 | 2): TileSlot[] {
  const slots: TileSlot[] = [];
  if (tier === 1) {
    // ~27 pairs (54 tiles), 3 layers
    addRect(slots, 0, 4, 7, 3, 0);
    addRect(slots, 0, 0, 2, 2, 0);
    addRect(slots, 5, 0, 2, 2, 0);
    addRect(slots, 10, 0, 2, 2, 0);
    addRect(slots, 2, 4, 5, 3, 1);
    slots.push({ x: 0, y: 0, z: 1 }, { x: 6, y: 0, z: 1 }, { x: 12, y: 0, z: 1 });
    addRect(slots, 4, 5, 3, 2, 2);
    slots.push({ x: 6, y: 6, z: 3 });
  } else {
    // ~52 pairs (104 tiles), 4 layers
    addRect(slots, 0, 4, 9, 4, 0);
    addRect(slots, 0, 0, 2, 2, 0);
    addRect(slots, 7, 0, 2, 2, 0);
    addRect(slots, 14, 0, 2, 2, 0);
    addRect(slots, 2, 4, 7, 4, 1);
    addRect(slots, 0, 0, 1, 2, 1);
    addRect(slots, 8, 0, 1, 2, 1);
    addRect(slots, 16, 0, 1, 2, 1);
    addRect(slots, 4, 5, 5, 3, 2);
    addRect(slots, 6, 6, 3, 2, 3);
    slots.push({ x: 8, y: 7, z: 4 });
  }
  return finalizeSlots(slots);
}

/* 10. Flowing Wave */
function makeWaveSlots(tier: 1 | 2): TileSlot[] {
  const slots: TileSlot[] = [];
  const cols = tier === 1 ? 8 : 10;
  const rowsPerCol = tier === 1 ? 4 : 5;
  for (let c = 0; c < cols; c++) {
    const baseRow = Math.round(1 + Math.sin((c / (cols - 1)) * Math.PI) * 1.5);
    for (let r = baseRow; r < baseRow + rowsPerCol; r++) {
      slots.push({ x: c * 2, y: r * 2, z: 0 });
    }
    if (c >= 1 && c <= cols - 2) {
      for (let r = baseRow + 1; r < baseRow + rowsPerCol - 1; r++) {
        slots.push({ x: c * 2, y: r * 2, z: 1 });
      }
    }
    if (c >= 2 && c <= cols - 3) {
      slots.push({ x: c * 2, y: (baseRow + 1) * 2, z: 2 });
      if (tier >= 2) slots.push({ x: c * 2, y: (baseRow + 2) * 2, z: 2 });
    }
    if (tier >= 2 && c >= 3 && c <= cols - 4) {
      slots.push({ x: c * 2, y: (baseRow + 2) * 2, z: 3 });
    }
  }
  if (tier >= 2) slots.push({ x: 8, y: 8, z: 4 }, { x: 10, y: 8, z: 4 });
  return finalizeSlots(slots);
}

/* 11. Twin Peaks */
function makeTwinPeaksSlots(tier: 1 | 2): TileSlot[] {
  const slots: TileSlot[] = [];
  if (tier === 1) {
    // ~30 pairs (60 tiles), 4 layers
    addRect(slots, 0, 0, 4, 5, 0);
    addRect(slots, 10, 0, 4, 5, 0);
    slots.push({ x: 8, y: 4, z: 0 });
    addRect(slots, 1, 1, 3, 3, 1);
    addRect(slots, 11, 1, 3, 3, 1);
    addRect(slots, 2, 2, 2, 2, 2);
    addRect(slots, 12, 2, 2, 2, 2);
    slots.push({ x: 3, y: 3, z: 3 }, { x: 13, y: 3, z: 3 });
  } else {
    // ~58 pairs (116 tiles), 5 layers z=0..4
    addRect(slots, 0, 0, 4, 7, 0);
    addRect(slots, 12, 0, 4, 7, 0);
    addRect(slots, 8, 6, 2, 2, 0);
    addRect(slots, 1, 1, 3, 5, 1);
    addRect(slots, 13, 1, 3, 5, 1);
    addRect(slots, 2, 2, 2, 4, 2);
    addRect(slots, 14, 2, 2, 4, 2);
    addRect(slots, 2, 4, 2, 2, 3);
    addRect(slots, 14, 4, 2, 2, 3);
    slots.push({ x: 3, y: 5, z: 4 }, { x: 15, y: 5, z: 4 });
  }
  return finalizeSlots(slots);
}

/* 12. Lotus Butterfly */
function makeButterflySlots(tier: 1 | 2): TileSlot[] {
  const slots: TileSlot[] = [];
  if (tier === 1) {
    // ~32 pairs (64 tiles), 4 layers
    addRect(slots, 0, 0, 3, 6, 0);
    addRect(slots, 10, 0, 3, 6, 0);
    addRect(slots, 6, 2, 2, 4, 0);
    addRect(slots, 1, 1, 2, 4, 1);
    addRect(slots, 11, 1, 2, 4, 1);
    addRect(slots, 6, 3, 2, 2, 1);
    slots.push({ x: 2, y: 4, z: 2 }, { x: 12, y: 4, z: 2 }, { x: 7, y: 4, z: 2 });
    slots.push({ x: 2, y: 4, z: 3 }, { x: 12, y: 4, z: 3 });
  } else {
    // ~60 pairs (120 tiles), 4-5 layers
    addRect(slots, 0, 0, 4, 7, 0);
    addRect(slots, 12, 0, 4, 7, 0);
    addRect(slots, 8, 2, 2, 5, 0);
    addRect(slots, 1, 1, 3, 5, 1);
    addRect(slots, 13, 1, 3, 5, 1);
    addRect(slots, 8, 3, 2, 3, 1);
    addRect(slots, 2, 2, 2, 4, 2);
    addRect(slots, 14, 2, 2, 4, 2);
    addRect(slots, 8, 4, 2, 2, 2);
    slots.push({ x: 3, y: 5, z: 3 }, { x: 15, y: 5, z: 3 }, { x: 9, y: 5, z: 3 });
    slots.push({ x: 9, y: 5, z: 4 });
  }
  return finalizeSlots(slots);
}

/* 13. Hollow Fortress */
function makeFortressSlots(tier: 1 | 2): TileSlot[] {
  const slots: TileSlot[] = [];
  const cols = tier === 1 ? 7 : 9;
  const rows = tier === 1 ? 6 : 7;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const inCourtyard = r >= 2 && r <= rows - 3 && c >= 2 && c <= cols - 3;
      if (inCourtyard) continue;
      slots.push({ x: c * 2, y: r * 2, z: 0 });
    }
  }
  const corners: Array<[number, number]> = [
    [0, 0],
    [(cols - 2) * 2, 0],
    [0, (rows - 2) * 2],
    [(cols - 2) * 2, (rows - 2) * 2],
  ];
  for (const [bx, by] of corners) {
    addRect(slots, bx, by, 2, 2, 1);
    slots.push({ x: bx + 1, y: by + 1, z: 2 });
    slots.push({ x: bx + 1, y: by + 1, z: 3 });
  }
  // Wall battlements
  for (let c = 2; c <= cols - 3; c++) {
    slots.push({ x: c * 2, y: 0, z: 1 }, { x: c * 2, y: (rows - 1) * 2, z: 1 });
  }
  if (tier === 2) {
    for (let r = 2; r <= rows - 3; r++) {
      slots.push({ x: 0, y: r * 2, z: 1 }, { x: (cols - 1) * 2, y: r * 2, z: 1 });
    }
    slots.push({ x: 1, y: 1, z: 4 }, { x: (cols - 2) * 2 + 1, y: 1, z: 4 });
  }
  return finalizeSlots(slots);
}

/* 14. Classic Turtle (4-5 tiers) */
function makeTurtleSlots(full: boolean): TileSlot[] {
  const slots: TileSlot[] = [];
  for (let r = 0; r < 6; r++) {
    for (let c = 1; c < 9; c++) {
      const isCorner = (r === 0 || r === 5) && (c === 1 || c === 8);
      if (isCorner) continue;
      slots.push({ x: c * 2, y: r * 2, z: 0 });
    }
  }
  slots.push({ x: 0, y: 4, z: 0 }, { x: 0, y: 6, z: 0 });
  slots.push({ x: 18, y: 4, z: 0 }, { x: 18, y: 6, z: 0 });
  addRect(slots, 4, 2, 6, 4, 1);
  addRect(slots, 6, 3, 4, 2, 2);
  addRect(slots, 8, 3, 2, 2, 3);
  if (full) {
    // Extra shell wing & peak z=4
    slots.push({ x: 9, y: 4, z: 4 });
    addRect(slots, 5, 1, 5, 1, 1);
    addRect(slots, 5, 9, 5, 1, 1);
  }
  return finalizeSlots(slots);
}

function getLayoutForLevel(level: number): { nameAr: string; slots: TileSlot[] } {
  const layouts: Array<{ nameAr: string; minPairs: number; slots: TileSlot[] }> = [
    // 1-10: Progressive warm-up (~18-28 pairs, 2-3 layers)
    { nameAr: 'الهرم المتدرج', minPairs: 18, slots: makeSculptedPyramidSlots(1) },
    { nameAr: 'قلب اليشم', minPairs: 20, slots: makeHeartSlots(1) },
    { nameAr: 'الصليب المتدرج', minPairs: 21, slots: makeCrossSlots(1) },
    { nameAr: 'الساعة الرملية', minPairs: 22, slots: makeHourglassSlots(1) },
    { nameAr: 'إطار الشبكة', minPairs: 23, slots: makeHashFrameSlots(1) },
    { nameAr: 'البرجان التوأم', minPairs: 24, slots: makeTwinTowersSlots(1) },
    { nameAr: 'المعينة المتزنة', minPairs: 25, slots: makeDiamondSlots(1) },
    { nameAr: 'الجسر المعلق', minPairs: 26, slots: makeBridgeSlots(1) },
    { nameAr: 'التاج الصغير', minPairs: 27, slots: makeCrownSlots(1) },
    { nameAr: 'الموجة الصاعدة', minPairs: 28, slots: makeWaveSlots(1) },
    // 11-20: Intermediate-to-challenging (~30-44 pairs, 3-4 layers)
    { nameAr: 'التلال المتقابلة', minPairs: 30, slots: makeTwinPeaksSlots(1) },
    { nameAr: 'الفراشة المتناظرة', minPairs: 32, slots: makeButterflySlots(1) },
    { nameAr: 'قلعة اليشم', minPairs: 34, slots: makeFortressSlots(1) },
    { nameAr: 'السلحفاة الهادئة', minPairs: 36, slots: makeTurtleSlots(false) },
    { nameAr: 'القلب الملكي', minPairs: 37, slots: makeHeartSlots(2) },
    { nameAr: 'الشبكة الكبرى', minPairs: 38, slots: makeHashFrameSlots(2) },
    { nameAr: 'الصليب الملكي', minPairs: 40, slots: makeCrossSlots(2) },
    { nameAr: 'الساعة الرملية الكبرى', minPairs: 41, slots: makeHourglassSlots(2) },
    { nameAr: 'الهرم الرباعي', minPairs: 43, slots: makeSculptedPyramidSlots(2) },
    { nameAr: 'الماس المتلألئ', minPairs: 44, slots: makeDiamondSlots(2) },
    // 21-30: Flagship master layouts (~46-64 pairs, 4-5 layers)
    { nameAr: 'الجسر الكبير', minPairs: 46, slots: makeBridgeSlots(2) },
    { nameAr: 'السلحفاة الكلاسيكية', minPairs: 48, slots: makeTurtleSlots(true) },
    { nameAr: 'الأبراج الشاهقة', minPairs: 50, slots: makeTwinTowersSlots(2) },
    { nameAr: 'تاج الإمبراطور', minPairs: 52, slots: makeCrownSlots(2) },
    { nameAr: 'الموجة العاتية', minPairs: 54, slots: makeWaveSlots(2) },
    { nameAr: 'بوابة التنين', minPairs: 56, slots: makeFortressSlots(2) },
    { nameAr: 'القمة التوأم الكبرى', minPairs: 58, slots: makeTwinPeaksSlots(2) },
    { nameAr: 'جناحا اللوتس', minPairs: 60, slots: makeButterflySlots(2) },
    { nameAr: 'معبد اليشم', minPairs: 62, slots: makeHashFrameSlots(3) },
    { nameAr: 'قمة الماجونغ', minPairs: 64, slots: makeSculptedPyramidSlots(3) },
  ];

  const entry = layouts[Math.max(0, Math.min(29, level - 1))];
  return {
    nameAr: entry.nameAr,
    slots: ensureMinTiles(entry.slots, entry.minPairs * 2),
  };
}

/**
 * Reverse-play solvable construction with spatial separation so pairs
 * interlock thoughtfully across different layers and sides.
 */
function assignSolvablePairs(
  slots: TileSlot[],
  pairFaces: Array<[MahjongFaceDef, MahjongFaceDef]>,
  seed: number
): MahjongTile[] {
  const total = slots.length;
  if (total % 2 !== 0 || pairFaces.length * 2 !== total) {
    throw new Error(`Invalid Mahjong pair count: ${total} slots vs ${pairFaces.length} pairs`);
  }

  for (let attempt = 0; attempt < 40; attempt++) {
    const rand = mulberry32(seed ^ (attempt * 2654435761));
    const remaining = slots.map((s, idx) => ({ ...s, origIdx: idx }));
    const assigned: MahjongTile[] = [];
    const shuffledPairs = [...pairFaces].sort(() => rand() - 0.5);

    let stuck = false;
    for (let p = 0; p < shuffledPairs.length; p++) {
      const freeIndices: number[] = [];
      for (let i = 0; i < remaining.length; i++) {
        if (isTileFree(remaining[i], remaining)) {
          freeIndices.push(i);
        }
      }

      if (freeIndices.length < 2) {
        stuck = true;
        break;
      }

      freeIndices.sort((ia, ib) => {
        const dz = remaining[ib].z - remaining[ia].z;
        if (dz !== 0 && rand() < 0.72) return dz;
        return rand() - 0.5;
      });

      const idxA = freeIndices[0];
      const slotA = remaining[idxA];

      // Favor pairing with a spatially distant slot (different side or z-level) for strategic challenge
      const pickPool = freeIndices.slice(1).sort((ia, ib) => {
        const sa = remaining[ia];
        const sb = remaining[ib];
        const distA = Math.abs(sa.x - slotA.x) + Math.abs(sa.y - slotA.y);
        const distB = Math.abs(sb.x - slotA.x) + Math.abs(sb.y - slotA.y);
        return distB - distA;
      });
      const idxB = pickPool[Math.floor(rand() * Math.min(pickPool.length, 4))];

      const slotB = remaining[idxB];
      const [faceA, faceB] = shuffledPairs[p];

      assigned.push(
        { id: `t-${slotA.origIdx}`, x: slotA.x, y: slotA.y, z: slotA.z, face: faceA },
        { id: `t-${slotB.origIdx}`, x: slotB.x, y: slotB.y, z: slotB.z, face: faceB }
      );

      const hi = Math.max(idxA, idxB);
      const lo = Math.min(idxA, idxB);
      remaining.splice(hi, 1);
      remaining.splice(lo, 1);
    }

    if (!stuck) {
      assigned.sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
      if (solveMahjongBoard(assigned, 8000)) {
        return assigned;
      }
    }
  }

  throw new Error('Could not construct solvable Mahjong board for layout');
}

function buildPairFacesForLevel(
  pairCount: number,
  level: number,
  rand: () => number
): Array<[MahjongFaceDef, MahjongFaceDef]> {
  const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => rand() - 0.5);

  const dragons = shuffle(DRAGON_FACES);
  const winds = shuffle(WIND_FACES);
  const chars = shuffle(CHAR_FACES);
  const bamboos = shuffle(BAMBOO_FACES);
  const circles = shuffle(CIRCLE_FACES);
  const seasons = shuffle(SEASON_FACES);
  const flowers = shuffle(FLOWER_FACES);

  const pairs: Array<[MahjongFaceDef, MahjongFaceDef]> = [];

  if (pairs.length < pairCount) {
    pairs.push([seasons[0], seasons[1]]);
  }
  if (level >= 2 && pairs.length < pairCount) {
    pairs.push([flowers[0], flowers[1]]);
  }
  if (level >= 8 && pairs.length + 2 <= pairCount) {
    pairs.push([seasons[2], seasons[3]]);
    pairs.push([flowers[2], flowers[3]]);
  }

  const queues = [dragons, chars, winds, bamboos, circles];
  let round = 0;
  while (pairs.length < pairCount && round < 10) {
    for (const q of queues) {
      if (pairs.length >= pairCount) break;
      if (round < q.length) {
        const face = q[round];
        pairs.push([face, face]);
      }
    }
    round++;
  }

  // Second wave of standard faces cleanly cycled for 36-64 pair master boards
  const fullPool = shuffle(ALL_STANDARD_FACES);
  let extraIdx = 0;
  while (pairs.length < pairCount) {
    const face = fullPool[extraIdx % fullPool.length];
    pairs.push([face, face]);
    extraIdx++;
  }

  return pairs;
}

export function generateMahjongLevel(levelNumber: number): MahjongLevel {
  const clamped = Math.max(1, Math.min(30, Math.floor(levelNumber)));
  const { nameAr, slots } = getLayoutForLevel(clamped);
  const rand = mulberry32(0x7f4a7c15 ^ (clamped * 2654435761));
  const totalPairs = slots.length / 2;
  const pairFaces = buildPairFacesForLevel(totalPairs, clamped, rand);
  const tiles = assignSolvablePairs(slots, pairFaces, 0x1337beef ^ (clamped * 7919));

  return {
    level: clamped,
    layoutNameAr: nameAr,
    tiles,
    totalPairs,
  };
}

export function shuffleRemainingMahjongTiles(
  remainingTiles: MahjongTile[],
  seed = Date.now()
): MahjongTile[] {
  if (remainingTiles.length === 0) return [];
  const unpaired = [...remainingTiles];
  const pairs: Array<[MahjongFaceDef, MahjongFaceDef]> = [];

  while (unpaired.length >= 2) {
    const first = unpaired.shift()!;
    const matchIdx = unpaired.findIndex((t) => t.face.matchGroup === first.face.matchGroup);
    if (matchIdx === -1) {
      throw new Error('Cannot shuffle Mahjong tiles with unpaired face');
    }
    const second = unpaired.splice(matchIdx, 1)[0];
    pairs.push([first.face, second.face]);
  }

  const slots: TileSlot[] = remainingTiles.map(({ x, y, z }) => ({ x, y, z }));
  return assignSolvablePairs(slots, pairs, seed);
}

/**
 * Memoized DFS solver with safe-pair dominance reduction and unlock-potential
 * scoring used to guarantee clean, fair solvability across all 30 levels.
 */
export function solveMahjongBoard(initialTiles: MahjongTile[], maxNodes = 25000): boolean {
  const visited = new Set<string>();
  let nodes = 0;

  function unlockPotential(tile: MahjongTile, remaining: MahjongTile[]): number {
    let u = 0;
    for (const o of remaining) {
      if (o.id === tile.id) continue;
      if (Math.abs(o.y - tile.y) < 2) {
        if (o.z < tile.z && Math.abs(o.x - tile.x) < 2) u += 2;
        else if (o.z === tile.z && Math.abs(o.x - tile.x) === 2) u += 1;
      }
    }
    return u;
  }

  function dfs(remaining: MahjongTile[]): boolean {
    if (remaining.length === 0) return true;
    if (nodes++ > maxNodes) return false;

    const key = remaining.map((t) => t.id).sort().join(',');
    if (visited.has(key)) return false;
    visited.add(key);

    const totalCounts = new Map<string, number>();
    for (const t of remaining) {
      totalCounts.set(t.face.matchGroup, (totalCounts.get(t.face.matchGroup) ?? 0) + 1);
    }

    const freeTiles = remaining.filter((t) => isTileFree(t, remaining));
    const freeCounts = new Map<string, number>();
    for (const t of freeTiles) {
      freeCounts.set(t.face.matchGroup, (freeCounts.get(t.face.matchGroup) ?? 0) + 1);
    }

    // Safe dominance rule: remove guaranteed-safe 2-tile or 4-tile open groups immediately
    for (const [group, total] of totalCounts.entries()) {
      if (total === 2 && (freeCounts.get(group) ?? 0) === 2) {
        const next = remaining.filter((t) => t.face.matchGroup !== group);
        return dfs(next);
      }
      if (total === 4 && (freeCounts.get(group) ?? 0) === 4) {
        const next = remaining.filter((t) => t.face.matchGroup !== group);
        return dfs(next);
      }
    }

    const pairs: Array<{ a: MahjongTile; b: MahjongTile; score: number }> = [];
    for (let i = 0; i < freeTiles.length; i++) {
      for (let j = i + 1; j < freeTiles.length; j++) {
        if (canMatchTiles(freeTiles[i], freeTiles[j])) {
          const group = freeTiles[i].face.matchGroup;
          const total = totalCounts.get(group) ?? 2;
          const safeBonus = total === 2 ? 250 : 0;
          const unlock =
            unlockPotential(freeTiles[i], remaining) + unlockPotential(freeTiles[j], remaining);
          const score = safeBonus + (freeTiles[i].z + freeTiles[j].z) * 10 + unlock * 6;
          pairs.push({ a: freeTiles[i], b: freeTiles[j], score });
        }
      }
    }

    pairs.sort((p1, p2) => p2.score - p1.score);

    for (const { a, b } of pairs) {
      const next = remaining.filter((t) => t.id !== a.id && t.id !== b.id);
      if (dfs(next)) return true;
    }

    return false;
  }

  return dfs(initialTiles);
}

export function calculateMahjongStars(hintsUsed: number, shufflesUsed: number): 1 | 2 | 3 {
  const penalty = hintsUsed + shufflesUsed * 2;
  if (penalty === 0) return 3;
  if (penalty <= 3) return 2;
  return 1;
}
