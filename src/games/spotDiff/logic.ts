import { mulberry32 } from '../waterSort/logic';

export type SpotThemeId =
  | 'desert-oasis'
  | 'coastal-lighthouse'
  | 'space-station'
  | 'mountain-cabin'
  | 'cozy-library'
  | 'city-skyline'
  | 'coral-reef'
  | 'botanical-garden'
  | 'train-platform'
  | 'observatory-night';

export type DiffType = 'color' | 'missing' | 'flipped' | 'shape' | 'count';

export interface DiffSpot {
  id: string;
  slotIndex: number; // 0..7 slot on the scene
  x: number; // 0..400 SVG viewBox X
  y: number; // 0..260 SVG viewBox Y
  radius: number;
  type: DiffType;
  labelAr: string;
}

export interface SpotDiffLevel {
  level: number;
  titleAr: string;
  theme: SpotThemeId;
  variant: number; // 0, 1, 2 palette/time variation
  diffs: DiffSpot[];
}

export const SCENE_WIDTH = 400;
export const SCENE_HEIGHT = 260;

interface SceneTemplateMeta {
  theme: SpotThemeId;
  titlesAr: [string, string, string];
  slots: Array<{
    x: number;
    y: number;
    radius: number;
    type: DiffType;
    labelAr: string;
  }>;
}

export const SCENE_TEMPLATES: SceneTemplateMeta[] = [
  {
    theme: 'desert-oasis',
    titlesAr: ['واحة الصحراء', 'غروب الكثبان', 'ليلة البادية'],
    slots: [
      { x: 64, y: 52, radius: 24, type: 'shape', labelAr: 'شكل الشمس والقمر' },
      { x: 165, y: 46, radius: 24, type: 'count', labelAr: 'عدد السحب' },
      { x: 295, y: 55, radius: 24, type: 'flipped', labelAr: 'اتجاه الطائر' },
      { x: 90, y: 158, radius: 26, type: 'color', labelAr: 'لون الخيمة' },
      { x: 205, y: 175, radius: 24, type: 'missing', labelAr: 'نخلة إضافية' },
      { x: 318, y: 154, radius: 24, type: 'shape', labelAr: 'شكل الفانوس' },
      { x: 145, y: 215, radius: 24, type: 'color', labelAr: 'لون قارب البحيرة' },
      { x: 270, y: 218, radius: 24, type: 'count', labelAr: 'عدد الصخور' },
    ],
  },
  {
    theme: 'coastal-lighthouse',
    titlesAr: ['منارة الساحل', 'خليج الميناء', 'أمواج الفجر'],
    slots: [
      { x: 65, y: 52, radius: 24, type: 'color', labelAr: 'لون الشمس' },
      { x: 185, y: 45, radius: 24, type: 'count', labelAr: 'عدد النوارس' },
      { x: 318, y: 112, radius: 26, type: 'color', labelAr: 'لون شريط المنارة' },
      { x: 110, y: 164, radius: 26, type: 'flipped', labelAr: 'اتجاه الشراع' },
      { x: 225, y: 156, radius: 24, type: 'missing', labelAr: 'علم السفينة' },
      { x: 56, y: 215, radius: 24, type: 'shape', labelAr: 'شكل الصدفة' },
      { x: 195, y: 222, radius: 24, type: 'missing', labelAr: 'سمكة قافزة' },
      { x: 336, y: 218, radius: 24, type: 'count', labelAr: 'نوافذ الصخور' },
    ],
  },
  {
    theme: 'space-station',
    titlesAr: ['مدار الكواكب', 'محطة الفضاء', 'سديم النجوم'],
    slots: [
      { x: 75, y: 58, radius: 26, type: 'color', labelAr: 'لون الكوكب ذي الحلقات' },
      { x: 198, y: 46, radius: 24, type: 'count', labelAr: 'عدد النجوم اللامعة' },
      { x: 325, y: 62, radius: 25, type: 'shape', labelAr: 'شكل القمر الصناعي' },
      { x: 105, y: 144, radius: 26, type: 'flipped', labelAr: 'اتجاه الصاروخ' },
      { x: 220, y: 132, radius: 26, type: 'color', labelAr: 'لون نافذة المركبة' },
      { x: 332, y: 148, radius: 24, type: 'missing', labelAr: 'نيزك عابر' },
      { x: 135, y: 216, radius: 24, type: 'missing', labelAr: 'علم رائد الفضاء' },
      { x: 278, y: 215, radius: 24, type: 'shape', labelAr: 'شكل الفوهة' },
    ],
  },
  {
    theme: 'mountain-cabin',
    titlesAr: ['كوخ الجبل', 'وادي الصنوبر', 'نسيم المرتفعات'],
    slots: [
      { x: 68, y: 48, radius: 24, type: 'shape', labelAr: 'الشمس والهلال' },
      { x: 205, y: 44, radius: 24, type: 'count', labelAr: 'أسراب الطيور' },
      { x: 332, y: 60, radius: 24, type: 'missing', labelAr: 'دخان المدخنة' },
      { x: 196, y: 142, radius: 26, type: 'color', labelAr: 'لون باب الكوخ' },
      { x: 248, y: 138, radius: 22, type: 'shape', labelAr: 'شكل النافذة' },
      { x: 74, y: 170, radius: 25, type: 'color', labelAr: 'لون شجرة الصنوبر' },
      { x: 332, y: 174, radius: 24, type: 'flipped', labelAr: 'اتجاه الغزال' },
      { x: 135, y: 222, radius: 24, type: 'count', labelAr: 'عدد الأزهار' },
    ],
  },
  {
    theme: 'cozy-library',
    titlesAr: ['المكتبة الدافئة', 'ركن القراءة', 'رفوف الحكمة'],
    slots: [
      { x: 78, y: 58, radius: 24, type: 'color', labelAr: 'لون الساعة الجدارية' },
      { x: 200, y: 54, radius: 24, type: 'shape', labelAr: 'شكل الإطار المعلق' },
      { x: 325, y: 66, radius: 24, type: 'count', labelAr: 'عدد الكتب المصفوفة' },
      { x: 88, y: 152, radius: 25, type: 'missing', labelAr: 'المصباح الأرضي' },
      { x: 198, y: 162, radius: 25, type: 'flipped', labelAr: 'اتجاه إبريق الشاي' },
      { x: 315, y: 158, radius: 25, type: 'color', labelAr: 'لون الأريكة' },
      { x: 140, y: 218, radius: 24, type: 'missing', labelAr: 'الكتاب المفتوح' },
      { x: 265, y: 220, radius: 24, type: 'shape', labelAr: 'شكل النبتة' },
    ],
  },
  {
    theme: 'city-skyline',
    titlesAr: ['أفق المدينة', 'أضواء المساء', 'الحي الحديث'],
    slots: [
      { x: 75, y: 48, radius: 24, type: 'shape', labelAr: 'القمر الدائري' },
      { x: 208, y: 46, radius: 24, type: 'flipped', labelAr: 'اتجاه المنطاد' },
      { x: 335, y: 58, radius: 24, type: 'missing', labelAr: 'هوائي البرج' },
      { x: 96, y: 140, radius: 24, type: 'color', labelAr: 'لون المبنى الأيسر' },
      { x: 196, y: 144, radius: 24, type: 'count', labelAr: 'نوافذ البرج الأوسط' },
      { x: 306, y: 148, radius: 24, type: 'color', labelAr: 'إشارة المرور' },
      { x: 132, y: 216, radius: 25, type: 'flipped', labelAr: 'اتجاه السيارة' },
      { x: 262, y: 218, radius: 24, type: 'missing', labelAr: 'عمود الإنارة' },
    ],
  },
  {
    theme: 'coral-reef',
    titlesAr: ['الشعاب المرجانية', 'أعماق المحيط', 'كنوز البحر'],
    slots: [
      { x: 72, y: 52, radius: 24, type: 'count', labelAr: 'عدد الفقاعات' },
      { x: 198, y: 56, radius: 25, type: 'flipped', labelAr: 'اتجاه السمكة الذهبية' },
      { x: 328, y: 54, radius: 24, type: 'color', labelAr: 'لون قنديل البحر' },
      { x: 86, y: 148, radius: 25, type: 'color', labelAr: 'لون المرجان الأيسر' },
      { x: 205, y: 148, radius: 25, type: 'missing', labelAr: 'السلحفاة البحرية' },
      { x: 325, y: 152, radius: 24, type: 'shape', labelAr: 'شكل الصخرة' },
      { x: 144, y: 216, radius: 24, type: 'shape', labelAr: 'نجم البحر' },
      { x: 272, y: 214, radius: 24, type: 'missing', labelAr: 'لؤلؤة المحارة' },
    ],
  },
  {
    theme: 'botanical-garden',
    titlesAr: ['الحديقة النباتية', 'بيت الزهور', 'ربيع الورود'],
    slots: [
      { x: 72, y: 52, radius: 24, type: 'flipped', labelAr: 'اتجاه الفراشة' },
      { x: 200, y: 46, radius: 24, type: 'color', labelAr: 'لون القبة الزجاجية' },
      { x: 326, y: 54, radius: 24, type: 'count', labelAr: 'عدد النحل' },
      { x: 88, y: 148, radius: 24, type: 'count', labelAr: 'بتلات الزهرة' },
      { x: 200, y: 154, radius: 25, type: 'color', labelAr: 'لون النافورة' },
      { x: 318, y: 148, radius: 24, type: 'missing', labelAr: 'إبريق السقاية' },
      { x: 138, y: 218, radius: 24, type: 'shape', labelAr: 'شكل الصبار' },
      { x: 268, y: 218, radius: 24, type: 'missing', labelAr: 'الفطر الملون' },
    ],
  },
  {
    theme: 'train-platform',
    titlesAr: ['محطة القطار', 'سكة السفر', 'رحلة المساء'],
    slots: [
      { x: 76, y: 54, radius: 24, type: 'shape', labelAr: 'ساعة المحطة' },
      { x: 200, y: 48, radius: 24, type: 'color', labelAr: 'لون لافتة المحطة' },
      { x: 324, y: 56, radius: 24, type: 'missing', labelAr: 'غيمة البخار' },
      { x: 96, y: 156, radius: 25, type: 'color', labelAr: 'لون مقدمة القطار' },
      { x: 212, y: 156, radius: 25, type: 'count', labelAr: 'نوافذ العربة' },
      { x: 326, y: 158, radius: 24, type: 'flipped', labelAr: 'اتجاه السهم الإرشادي' },
      { x: 140, y: 220, radius: 24, type: 'missing', labelAr: 'حقيبة السفر' },
      { x: 274, y: 220, radius: 24, type: 'shape', labelAr: 'شكل المقعد' },
    ],
  },
  {
    theme: 'observatory-night',
    titlesAr: ['المرصد الفلكي', 'سماء التلسكوب', 'مراقبة المجرة'],
    slots: [
      { x: 72, y: 52, radius: 24, type: 'count', labelAr: 'عدد الكواكب الصغيرة' },
      { x: 196, y: 48, radius: 24, type: 'shape', labelAr: 'طور الهلال' },
      { x: 324, y: 56, radius: 24, type: 'missing', labelAr: 'المذنب المضيء' },
      { x: 98, y: 150, radius: 25, type: 'flipped', labelAr: 'اتجاه البومة' },
      { x: 206, y: 148, radius: 26, type: 'color', labelAr: 'لون قبة المرصد' },
      { x: 318, y: 152, radius: 25, type: 'flipped', labelAr: 'زاوية التلسكوب' },
      { x: 140, y: 218, radius: 24, type: 'color', labelAr: 'لون الخريطة النجمية' },
      { x: 268, y: 218, radius: 24, type: 'missing', labelAr: 'المصباح اليدوي' },
    ],
  },
];

export function getRequiredDiffCount(level: number): number {
  if (level <= 8) return 5;
  if (level <= 18) return 6;
  if (level <= 25) return 7;
  return 8;
}

export function generateSpotDiffLevel(level: number): SpotDiffLevel {
  const clamped = Math.max(1, Math.min(30, level));
  const themeIdx = (clamped - 1) % SCENE_TEMPLATES.length;
  const variant = Math.floor((clamped - 1) / SCENE_TEMPLATES.length);
  const template = SCENE_TEMPLATES[themeIdx];
  const diffCount = getRequiredDiffCount(clamped);

  const rand = mulberry32(0x5a17c9 ^ (clamped * 2654435761));
  const indices = Array.from({ length: template.slots.length }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  const chosenIndices = indices.slice(0, diffCount).sort((a, b) => a - b);
  const diffs: DiffSpot[] = chosenIndices.map((slotIndex) => {
    const s = template.slots[slotIndex];
    return {
      id: `l${clamped}-s${slotIndex}`,
      slotIndex,
      x: s.x,
      y: s.y,
      radius: s.radius,
      type: s.type,
      labelAr: s.labelAr,
    };
  });

  return {
    level: clamped,
    titleAr: template.titlesAr[variant] ?? template.titlesAr[0],
    theme: template.theme,
    variant,
    diffs,
  };
}

export function checkSpotTap(
  vx: number,
  vy: number,
  diffs: DiffSpot[],
  foundIds: string[]
): DiffSpot | null {
  let best: DiffSpot | null = null;
  let bestDist = Infinity;
  for (const spot of diffs) {
    if (foundIds.includes(spot.id)) continue;
    const dist = Math.hypot(vx - spot.x, vy - spot.y);
    const hitRadius = Math.max(spot.radius, 24);
    if (dist <= hitRadius && dist < bestDist) {
      bestDist = dist;
      best = spot;
    }
  }
  return best;
}

export function calculateSpotDiffStars(mistakes: number, hintsUsed: number): 1 | 2 | 3 {
  const penalty = mistakes + hintsUsed * 2;
  if (penalty <= 1) return 3;
  if (penalty <= 4) return 2;
  return 1;
}
