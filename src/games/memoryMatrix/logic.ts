import { mulberry32 } from '../waterSort/logic';

export type MemorySymbolId =
  | 'star'
  | 'crescent'
  | 'diamond'
  | 'hexagon'
  | 'triangle'
  | 'ring'
  | 'compass'
  | 'leaf'
  | 'bolt'
  | 'anchor'
  | 'crown'
  | 'hourglass'
  | 'key'
  | 'wave'
  | 'cross'
  | 'target';

export interface MemorySymbolDef {
  id: MemorySymbolId;
  labelAr: string;
  colorClass: string;
  glowClass: string;
}

export const MEMORY_SYMBOLS: Record<MemorySymbolId, MemorySymbolDef> = {
  star: { id: 'star', labelAr: 'نجمة', colorClass: 'text-amber-300', glowClass: 'border-amber-400/75 bg-amber-500/18' },
  crescent: { id: 'crescent', labelAr: 'هلال', colorClass: 'text-sky-300', glowClass: 'border-sky-400/75 bg-sky-500/18' },
  diamond: { id: 'diamond', labelAr: 'معين', colorClass: 'text-cyan-300', glowClass: 'border-cyan-400/75 bg-cyan-500/18' },
  hexagon: { id: 'hexagon', labelAr: 'سداسي', colorClass: 'text-violet-300', glowClass: 'border-violet-400/75 bg-violet-500/18' },
  triangle: { id: 'triangle', labelAr: 'مثلث', colorClass: 'text-rose-300', glowClass: 'border-rose-400/75 bg-rose-500/18' },
  ring: { id: 'ring', labelAr: 'حلقة', colorClass: 'text-emerald-300', glowClass: 'border-emerald-400/75 bg-emerald-500/18' },
  compass: { id: 'compass', labelAr: 'بوصلة', colorClass: 'text-teal-300', glowClass: 'border-teal-400/75 bg-teal-500/18' },
  leaf: { id: 'leaf', labelAr: 'ورقة', colorClass: 'text-lime-300', glowClass: 'border-lime-400/75 bg-lime-500/18' },
  bolt: { id: 'bolt', labelAr: 'صاعقة', colorClass: 'text-yellow-300', glowClass: 'border-yellow-400/75 bg-yellow-500/18' },
  anchor: { id: 'anchor', labelAr: 'مرساة', colorClass: 'text-indigo-300', glowClass: 'border-indigo-400/75 bg-indigo-500/18' },
  crown: { id: 'crown', labelAr: 'تاج', colorClass: 'text-orange-300', glowClass: 'border-orange-400/75 bg-orange-500/18' },
  hourglass: { id: 'hourglass', labelAr: 'ساعة رملية', colorClass: 'text-fuchsia-300', glowClass: 'border-fuchsia-400/75 bg-fuchsia-500/18' },
  key: { id: 'key', labelAr: 'مفتاح', colorClass: 'text-amber-200', glowClass: 'border-amber-300/75 bg-amber-400/18' },
  wave: { id: 'wave', labelAr: 'موجة', colorClass: 'text-cyan-200', glowClass: 'border-cyan-300/75 bg-cyan-400/18' },
  cross: { id: 'cross', labelAr: 'علامة', colorClass: 'text-pink-300', glowClass: 'border-pink-400/75 bg-pink-500/18' },
  target: { id: 'target', labelAr: 'هدف', colorClass: 'text-emerald-200', glowClass: 'border-emerald-300/75 bg-emerald-400/18' },
};

const SYMBOL_IDS = Object.keys(MEMORY_SYMBOLS) as MemorySymbolId[];

export interface MemoryMatrixLevel {
  level: number;
  titleAr: string;
  size: number; // 3..6
  targetSequence: number[]; // cell indices 0..(size*size - 1)
  targetSymbols: MemorySymbolId[]; // distinct custom SVG symbol aligned 1:1 with targetSequence
  ordered: boolean; // whether recall must follow sequential order
  memorizeMs: number;
  maxReplays: number;
}

export function getMemoryMatrixSpec(level: number): {
  size: number;
  targetCount: number;
  ordered: boolean;
  memorizeMs: number;
  titleAr: string;
} {
  if (level <= 6) {
    return {
      size: 3,
      targetCount: level <= 3 ? 3 : 4,
      ordered: level >= 5,
      memorizeMs: level >= 5 ? 2300 : 1900,
      titleAr: level >= 5 ? 'تسلسل 3×3' : 'تمهيدي 3×3',
    };
  }
  if (level <= 14) {
    const idx = level - 7;
    const ordered = level >= 11 && level % 2 === 1;
    return {
      size: 4,
      targetCount: 4 + Math.floor(idx / 3), // 4..6
      ordered,
      memorizeMs: ordered ? 2600 : 2200,
      titleAr: ordered ? 'تسلسل 4×4' : 'ذاكرة 4×4',
    };
  }
  if (level <= 22) {
    const idx = level - 15;
    const ordered = level >= 19;
    return {
      size: 5,
      targetCount: 6 + Math.floor(idx / 3), // 6..8
      ordered,
      memorizeMs: ordered ? 3000 : 2500,
      titleAr: ordered ? 'تسلسل 5×5' : 'تركيز 5×5',
    };
  }
  const idx = level - 23;
  const ordered = level >= 25;
  return {
    size: 6,
    targetCount: 7 + Math.min(3, Math.floor(idx / 2)), // 7..10
    ordered,
    memorizeMs: ordered ? 3400 : 2900,
    titleAr: ordered ? 'إتقان التسلسل 6×6' : 'تحدي 6×6',
  };
}

export function generateMemoryMatrixLevel(level: number): MemoryMatrixLevel {
  const clamped = Math.max(1, Math.min(30, level));
  const spec = getMemoryMatrixSpec(clamped);
  const rand = mulberry32(0x3c6ef372 ^ (clamped * 2654435761));

  const pool = Array.from({ length: spec.size * spec.size }, (_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const symbolPool = [...SYMBOL_IDS];
  for (let i = symbolPool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [symbolPool[i], symbolPool[j]] = [symbolPool[j], symbolPool[i]];
  }

  return {
    level: clamped,
    titleAr: spec.titleAr,
    size: spec.size,
    targetSequence: pool.slice(0, spec.targetCount),
    targetSymbols: symbolPool.slice(0, spec.targetCount),
    ordered: spec.ordered,
    memorizeMs: spec.memorizeMs,
    maxReplays: 2,
  };
}

export function evaluateMemoryTap(
  cellIdx: number,
  targetSequence: number[],
  foundIndices: number[],
  ordered: boolean
): 'hit' | 'miss' | 'already' {
  if (foundIndices.includes(cellIdx)) return 'already';
  if (ordered) {
    const expected = targetSequence[foundIndices.length];
    return cellIdx === expected ? 'hit' : 'miss';
  }
  return targetSequence.includes(cellIdx) ? 'hit' : 'miss';
}

export function computeMemoryAccuracy(hits: number, mistakes: number): number {
  const total = hits + mistakes;
  if (total === 0) return 100;
  return Math.round((hits / total) * 100);
}

export function calculateMemoryStars(mistakes: number, replaysUsed: number): 1 | 2 | 3 {
  const penalty = mistakes + replaysUsed * 2;
  if (penalty <= 1) return 3;
  if (penalty <= 4) return 2;
  return 1;
}
