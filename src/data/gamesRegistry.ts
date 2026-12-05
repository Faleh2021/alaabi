import type { GameMeta } from '../types/game';

export const GAMES_REGISTRY: GameMeta[] = [
  {
    id: 'unblock',
    titleAr: 'فك الحصار',
    subtitleAr: 'ألغاز الانزلاق الاستراتيجية',
    descriptionAr: 'حرّك المكعبات أفقياً وعمودياً لفتح الطريق أمام المكعب الأحمر نحو المخرج.',
    totalLevels: 30,
    active: true,
    accent: 'amber',
  },
  {
    id: 'word-search',
    titleAr: 'كلمة السر',
    subtitleAr: 'البحث عن الكلمات العربية',
    descriptionAr: 'اكتشف الكلمات العربية المخفية داخل الشبكة عبر السحب بالاتجاهات المتعددة.',
    totalLevels: 30,
    active: true,
    accent: 'emerald',
  },
  {
    id: 'mahjong',
    titleAr: 'ماجونغ',
    subtitleAr: 'مطابقة البلاطات المتراكبة',
    descriptionAr: 'طابق أزواج البلاطات الحرة عبر طبقات متعددة بتصميم ثلاثي الأبعاد هادئ.',
    totalLevels: 30,
    active: true,
    accent: 'emerald',
  },
  {
    id: 'crossword',
    titleAr: 'كلمات متقاطعة',
    subtitleAr: 'تحدي المعرفة والمفردات',
    descriptionAr: 'شبكات كلمات متقاطعة عربية تجمع بين الثقافة العامة والتركيز.',
    totalLevels: 30,
    active: true,
    accent: 'violet',
  },
  {
    id: 'word-connect',
    titleAr: 'توصيل الحروف',
    subtitleAr: 'تركيب الكلمات الذكي',
    descriptionAr: 'صِل الحروف المتناثرة لتكوين كلمات عربية صحيحة وملء اللوحة.',
    totalLevels: 30,
    active: true,
    accent: 'emerald',
  },
  {
    id: 'solitaire',
    titleAr: 'سوليتير',
    subtitleAr: 'ترتيب الأوراق الكلاسيكي',
    descriptionAr: 'رتّب مجموعات الأوراق تصاعدياً بذكاء وتخطيط مسبق.',
    totalLevels: 30,
    active: true,
    accent: 'rose',
  },
  {
    id: 'sudoku',
    titleAr: 'سودوكو',
    subtitleAr: 'الألغاز الرقمية الكلاسيكية',
    descriptionAr: 'املأ الشبكة بالأرقام من ١ إلى ٩ دون تكرار في الصف أو العمود أو المربع.',
    totalLevels: 30,
    active: true,
    accent: 'cyan',
  },
  {
    id: 'flow-connect',
    titleAr: 'ربط النقاط',
    subtitleAr: 'مسارات الألوان المتصلة',
    descriptionAr: 'اربط النقاط المتشابهة بمسارات متواصلة تغطي كامل اللوحة دون تقاطع.',
    totalLevels: 30,
    active: true,
    accent: 'rose',
  },
];

export const ACTIVE_GAMES_COUNT = GAMES_REGISTRY.filter((g) => g.active).length;
export const UPCOMING_GAMES_COUNT = GAMES_REGISTRY.filter((g) => !g.active).length;
export const TOTAL_AVAILABLE_LEVELS = GAMES_REGISTRY.filter((g) => g.active).reduce(
  (sum, g) => sum + g.totalLevels,
  0
);
