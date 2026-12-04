import { mulberry32 } from '../waterSort/logic';

export interface WordSearchCell {
  r: number;
  c: number;
}

export interface PlacedWord {
  word: string;
  cells: WordSearchCell[];
}

export interface WordSearchLevelConfig {
  level: number;
  categoryAr: string;
  gridSize: number;
  allowDiagonals: boolean;
  words: string[];
}

export interface GeneratedWordSearchLevel extends WordSearchLevelConfig {
  grid: string[][];
  placements: PlacedWord[];
}

export const WORD_HIGHLIGHT_PALETTE = [
  { bg: 'rgba(16, 185, 129, 0.28)', border: '#10B981', text: '#6EE7B7' },
  { bg: 'rgba(6, 182, 212, 0.28)', border: '#06B6D4', text: '#67E8F9' },
  { bg: 'rgba(245, 158, 11, 0.28)', border: '#F59E0B', text: '#FCD34D' },
  { bg: 'rgba(244, 63, 94, 0.28)', border: '#F43F5E', text: '#FDA4AF' },
  { bg: 'rgba(139, 92, 246, 0.28)', border: '#8B5CF6', text: '#C4B5FD' },
  { bg: 'rgba(14, 165, 233, 0.28)', border: '#0EA5E9', text: '#7DD3FC' },
  { bg: 'rgba(132, 204, 22, 0.28)', border: '#84CC16', text: '#BEF264' },
  { bg: 'rgba(249, 115, 22, 0.28)', border: '#F97316', text: '#FDBA74' },
  { bg: 'rgba(236, 72, 153, 0.28)', border: '#EC4899', text: '#F9A8D4' },
  { bg: 'rgba(20, 184, 166, 0.28)', border: '#14B8A6', text: '#5EEAD4' },
];

const ARABIC_FILLER_LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');

export const WORD_SEARCH_LEVELS: WordSearchLevelConfig[] = [
  // Levels 1-10: 6x6, 5 words, Horizontal & Vertical only
  { level: 1, categoryAr: 'فروسية', gridSize: 6, allowDiagonals: false, words: ['حصان', 'سرج', 'لجام', 'فارس', 'مضمار'] },
  { level: 2, categoryAr: 'مهن صحية', gridSize: 6, allowDiagonals: false, words: ['طبيب', 'ممرض', 'صيدلي', 'جراح', 'مسعف'] },
  { level: 3, categoryAr: 'أنواع الساعات', gridSize: 6, allowDiagonals: false, words: ['رملية', 'شمسية', 'رقمية', 'حائط', 'معصم'] },
  { level: 4, categoryAr: 'دول عربية', gridSize: 6, allowDiagonals: false, words: ['مصر', 'المغرب', 'الأردن', 'عمان', 'قطر'] },
  { level: 5, categoryAr: 'فلك وفضاء', gridSize: 6, allowDiagonals: false, words: ['كوكب', 'مجرة', 'نجم', 'قمر', 'مدار'] },
  { level: 6, categoryAr: 'حيوانات برية', gridSize: 6, allowDiagonals: false, words: ['أسد', 'غزال', 'نمر', 'ذئب', 'فهد'] },
  { level: 7, categoryAr: 'فواكه', gridSize: 6, allowDiagonals: false, words: ['تفاح', 'رمان', 'عنب', 'موز', 'تين'] },
  { level: 8, categoryAr: 'معادن وأحجار', gridSize: 6, allowDiagonals: false, words: ['ذهب', 'فضة', 'ألماس', 'ياقوت', 'زمرد'] },
  { level: 9, categoryAr: 'بحار ومحيطات', gridSize: 6, allowDiagonals: false, words: ['مرجان', 'موجة', 'جزيرة', 'ميناء', 'شراع'] },
  { level: 10, categoryAr: 'طقس ومناخ', gridSize: 6, allowDiagonals: false, words: ['مطر', 'غيم', 'رعد', 'نسيم', 'ضباب'] },

  // Levels 11-20: 8x8, 7-8 words, adding Diagonals
  { level: 11, categoryAr: 'علوم الفيزياء', gridSize: 8, allowDiagonals: true, words: ['ذرة', 'طاقة', 'جاذبية', 'مغناطيس', 'ضوء', 'موجة', 'كتلة'] },
  { level: 12, categoryAr: 'تقنية وبرمجة', gridSize: 8, allowDiagonals: true, words: ['حاسوب', 'شاشة', 'شبكة', 'بيانات', 'خوارزمية', 'تطبيق', 'ذاكرة'] },
  { level: 13, categoryAr: 'رياضة أولمبية', gridSize: 8, allowDiagonals: true, words: ['سباحة', 'جمباز', 'مبارزة', 'رماية', 'عدو', 'قفز', 'تجديف'] },
  { level: 14, categoryAr: 'مدن تاريخية', gridSize: 8, allowDiagonals: true, words: ['بغداد', 'دمشق', 'قرطبة', 'القدس', 'القاهرة', 'فاس', 'صنعاء'] },
  { level: 15, categoryAr: 'أدوات موسيقية', gridSize: 8, allowDiagonals: true, words: ['عود', 'ناي', 'قانون', 'كمان', 'طبلة', 'دف', 'رباب'] },
  { level: 16, categoryAr: 'نباتات وأشجار', gridSize: 8, allowDiagonals: true, words: ['نخيل', 'زيتون', 'أرز', 'ياسمين', 'ريحان', 'صنوبر', 'سدر', 'توت'] },
  { level: 17, categoryAr: 'فنون وحرف', gridSize: 8, allowDiagonals: true, words: ['خط', 'نقش', 'خزف', 'نسيج', 'نحت', 'فسيفساء', 'زخرفة', 'رسم'] },
  { level: 18, categoryAr: 'مأكولات عربية', gridSize: 8, allowDiagonals: true, words: ['كبسة', 'منسف', 'كنافة', 'فلافل', 'حمص', 'مقلوبة', 'تبولة', 'ثريد'] },
  { level: 19, categoryAr: 'جسم الإنسان', gridSize: 8, allowDiagonals: true, words: ['قلب', 'رئة', 'دماغ', 'كبد', 'معدة', 'شريان', 'عمود', 'عين'] },
  { level: 20, categoryAr: 'مهن هندسية', gridSize: 8, allowDiagonals: true, words: ['معماري', 'مدني', 'كهرباء', 'مساحة', 'تصميم', 'إنشاء', 'ميكانيك', 'طرق'] },

  // Levels 21-30: 9x9, 10 words, all directions
  { level: 21, categoryAr: 'أدب وشعر', gridSize: 9, allowDiagonals: true, words: ['قصيدة', 'قافية', 'رواية', 'بلاغة', 'ديوان', 'نثر', 'بيت', 'وزن', 'مجاز', 'قراءة'] },
  { level: 22, categoryAr: 'جغرافيا الأرض', gridSize: 9, allowDiagonals: true, words: ['قارة', 'هضبة', 'واد', 'بركان', 'نهر', 'مضيق', 'صحراء', 'سهل', 'جبل', 'خليج'] },
  { level: 23, categoryAr: 'كيمياء ومختبر', gridSize: 9, allowDiagonals: true, words: ['عنصر', 'تفاعل', 'محلول', 'أكسجين', 'هيدروجين', 'بلورة', 'حمض', 'قاعدة', 'أنبوب', 'وزن'] },
  { level: 24, categoryAr: 'طيران وملاحة', gridSize: 9, allowDiagonals: true, words: ['طائرة', 'بوصلة', 'مدرج', 'قبطان', 'رادار', 'ارتفاع', 'مسار', 'جناح', 'محرك', 'برج'] },
  { level: 25, categoryAr: 'عمارة إسلامية', gridSize: 9, allowDiagonals: true, words: ['قبة', 'مئذنة', 'رواق', 'فناء', 'قوس', 'محراب', 'زخرف', 'رخام', 'إيوان', 'مشربية'] },
  { level: 26, categoryAr: 'اقتصاد وتجارة', gridSize: 9, allowDiagonals: true, words: ['عملة', 'سوق', 'مصرف', 'استثمار', 'ربح', 'ميزانية', 'تصدير', 'عقد', 'سهم', 'أصل'] },
  { level: 27, categoryAr: 'بيئة واستدامة', gridSize: 9, allowDiagonals: true, words: ['تدوير', 'شمسية', 'غابة', 'محمية', 'نظيفة', 'تربة', 'مناخ', 'مياه', 'طاقة', 'حياة'] },
  { level: 28, categoryAr: 'تراث وبادية', gridSize: 9, allowDiagonals: true, words: ['خيمة', 'دلة', 'بئر', 'قافلة', 'واحة', 'نجم', 'رمل', 'سمر', 'حكاية', 'كرم'] },
  { level: 29, categoryAr: 'تاريخ وحضارات', gridSize: 9, allowDiagonals: true, words: ['أهرام', 'بابل', 'تدمر', 'البتراء', 'سبأ', 'فينيقيا', 'أندلس', 'قرطاج', 'حضارة', 'أثر'] },
  { level: 30, categoryAr: 'قمم الإبداع', gridSize: 9, allowDiagonals: true, words: ['ابتكار', 'تفكير', 'منطق', 'ذكاء', 'تركيز', 'تحد', 'إنجاز', 'صبر', 'حكمة', 'إتقان'] },
];

type Dir = [number, number];

const CARDINAL_DIRS: Dir[] = [
  [0, 1],   // horizontal reading direction in RTL grid (right -> left)
  [1, 0],   // vertical top -> bottom
  [0, -1],  // horizontal reverse
  [-1, 0],  // vertical bottom -> top
];

const DIAGONAL_DIRS: Dir[] = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

export function generateWordSearchLevel(levelNumber: number): GeneratedWordSearchLevel {
  const clamped = Math.max(1, Math.min(30, Math.floor(levelNumber)));
  const config = WORD_SEARCH_LEVELS[clamped - 1];
  const { gridSize, allowDiagonals, words } = config;
  const dirs = allowDiagonals ? [...CARDINAL_DIRS, ...DIAGONAL_DIRS] : CARDINAL_DIRS;

  // Deterministic seed; retry with derived seeds until 100% of words fit cleanly
  for (let attempt = 0; attempt < 40; attempt++) {
    const rand = mulberry32(0x517cc1b7 ^ (clamped * 2654435761) ^ (attempt * 1013904223));
    const grid: (string | null)[][] = Array.from({ length: gridSize }, () =>
      Array<string | null>(gridSize).fill(null)
    );
    const placements: PlacedWord[] = [];

    // Place longest words first for maximum success rate
    const sortedWords = [...words].sort((a, b) => b.length - a.length);
    let allPlaced = true;

    for (const word of sortedWords) {
      const chars = Array.from(word);
      const candidates: Array<{ r: number; c: number; dr: number; dc: number; overlapScore: number }> = [];

      for (const [dr, dc] of dirs) {
        for (let r = 0; r < gridSize; r++) {
          const endR = r + dr * (chars.length - 1);
          if (endR < 0 || endR >= gridSize) continue;
          for (let c = 0; c < gridSize; c++) {
            const endC = c + dc * (chars.length - 1);
            if (endC < 0 || endC >= gridSize) continue;

            let valid = true;
            let overlapScore = 0;
            for (let k = 0; k < chars.length; k++) {
              const existing = grid[r + dr * k][c + dc * k];
              if (existing !== null) {
                if (existing !== chars[k]) {
                  valid = false;
                  break;
                }
                overlapScore++;
              }
            }
            if (valid) {
              candidates.push({ r, c, dr, dc, overlapScore });
            }
          }
        }
      }

      if (candidates.length === 0) {
        allPlaced = false;
        break;
      }

      // Shuffle candidates and slightly prefer natural overlaps & reading directions
      candidates.sort((a, b) => {
        if (b.overlapScore !== a.overlapScore && rand() < 0.65) {
          return b.overlapScore - a.overlapScore;
        }
        return rand() - 0.5;
      });

      const chosen = candidates[0];
      const cells: WordSearchCell[] = [];
      for (let k = 0; k < chars.length; k++) {
        const nr = chosen.r + chosen.dr * k;
        const nc = chosen.c + chosen.dc * k;
        grid[nr][nc] = chars[k];
        cells.push({ r: nr, c: nc });
      }
      placements.push({ word, cells });
    }

    if (allPlaced) {
      // Fill empty cells with deterministic Arabic filler letters
      const finalGrid: string[][] = grid.map((row) =>
        row.map((cell) => {
          if (cell !== null) return cell;
          return ARABIC_FILLER_LETTERS[Math.floor(rand() * ARABIC_FILLER_LETTERS.length)];
        })
      );

      // Re-order placements to match config.words order
      const orderedPlacements = words.map(
        (w) => placements.find((p) => p.word === w)!
      );

      return {
        ...config,
        grid: finalGrid,
        placements: orderedPlacements,
      };
    }
  }

  throw new Error(`Failed to generate Word Search level ${clamped}`);
}

/**
 * Snaps pointer drag from `start` to `end` onto the nearest clean straight line
 * (horizontal, vertical, or 45-degree diagonal when allowed).
 */
export function getCellsOnLine(
  start: WordSearchCell,
  end: WordSearchCell,
  gridSize: number,
  allowDiagonals = true
): WordSearchCell[] {
  const dr = end.r - start.r;
  const dc = end.c - start.c;

  if (dr === 0 && dc === 0) {
    return [{ r: start.r, c: start.c }];
  }

  let stepR = 0;
  let stepC = 0;
  let steps = 0;

  if (!allowDiagonals) {
    if (Math.abs(dr) >= Math.abs(dc)) {
      stepR = Math.sign(dr);
      steps = Math.abs(dr);
    } else {
      stepC = Math.sign(dc);
      steps = Math.abs(dc);
    }
  } else {
    const angle = Math.atan2(dr, dc); // radians
    const octant = Math.round(angle / (Math.PI / 4));
    const snappedAngle = octant * (Math.PI / 4);
    stepR = Math.round(Math.sin(snappedAngle));
    stepC = Math.round(Math.cos(snappedAngle));
    steps = Math.max(Math.abs(dr), Math.abs(dc));
  }

  const cells: WordSearchCell[] = [];
  for (let i = 0; i <= steps; i++) {
    const nr = start.r + stepR * i;
    const nc = start.c + stepC * i;
    if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) break;
    cells.push({ r: nr, c: nc });
  }
  return cells;
}

export function matchSelectedWord(
  grid: string[][],
  cells: WordSearchCell[],
  remainingWords: string[]
): string | null {
  if (cells.length < 2) return null;
  const forward = cells.map(({ r, c }) => grid[r]?.[c] ?? '').join('');
  const backward = Array.from(forward).reverse().join('');

  for (const w of remainingWords) {
    if (forward === w || backward === w) {
      return w;
    }
  }
  return null;
}

export function calculateWordSearchStars(hintsUsed: number): 1 | 2 | 3 {
  if (hintsUsed === 0) return 3;
  if (hintsUsed <= 2) return 2;
  return 1;
}
