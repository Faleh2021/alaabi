import type { ActiveGameId, AllGamesProgress, AppSettings, GameProgress } from '../types/game';

const PROGRESS_KEY = 'alaabi_progress_v1';
const SETTINGS_KEY = 'alaabi_settings_v1';

export function createInitialProgress(): AllGamesProgress {
  return {
    'water-sort': { unlockedLevel: 1, completedLevels: {} },
    unblock: { unlockedLevel: 1, completedLevels: {} },
    'word-search': { unlockedLevel: 1, completedLevels: {} },
    mahjong: { unlockedLevel: 1, completedLevels: {} },
    'arrows-escape': { unlockedLevel: 1, completedLevels: {} },
    crossword: { unlockedLevel: 1, completedLevels: {} },
    'word-connect': { unlockedLevel: 1, completedLevels: {} },
    'spot-diff': { unlockedLevel: 1, completedLevels: {} },
    solitaire: { unlockedLevel: 1, completedLevels: {} },
    sudoku: { unlockedLevel: 1, completedLevels: {} },
    'flow-connect': { unlockedLevel: 1, completedLevels: {} },
    'memory-matrix': { unlockedLevel: 1, completedLevels: {} },
  };
}

export function createInitialSettings(): AppSettings {
  return {
    soundEnabled: true,
    hapticsEnabled: true,
  };
}

export function parseAndMigrateProgress(raw: string | null): AllGamesProgress {
  const base = createInitialProgress();
  if (!raw) return base;
  try {
    const parsed = JSON.parse(raw) as Partial<AllGamesProgress>;
    return {
      'water-sort': normalizeGameProgress(parsed['water-sort'], base['water-sort']),
      unblock: normalizeGameProgress(parsed.unblock, base.unblock),
      'word-search': normalizeGameProgress(parsed['word-search'], base['word-search']),
      mahjong: normalizeGameProgress(parsed.mahjong, base.mahjong),
      'arrows-escape': normalizeGameProgress(parsed['arrows-escape'], base['arrows-escape']),
      crossword: normalizeGameProgress(parsed.crossword, base.crossword),
      'word-connect': normalizeGameProgress(parsed['word-connect'], base['word-connect']),
      'spot-diff': normalizeGameProgress(parsed['spot-diff'], base['spot-diff']),
      solitaire: normalizeGameProgress(parsed.solitaire, base.solitaire),
      sudoku: normalizeGameProgress(parsed.sudoku, base.sudoku),
      'flow-connect': normalizeGameProgress(parsed['flow-connect'], base['flow-connect']),
      'memory-matrix': normalizeGameProgress(parsed['memory-matrix'], base['memory-matrix']),
    };
  } catch {
    return base;
  }
}

export function loadProgress(): AllGamesProgress {
  try {
    return parseAndMigrateProgress(localStorage.getItem(PROGRESS_KEY));
  } catch {
    return createInitialProgress();
  }
}

function normalizeGameProgress(
  input: Partial<GameProgress> | undefined,
  fallback: GameProgress
): GameProgress {
  if (!input || typeof input !== 'object') return fallback;
  const unlocked =
    typeof input.unlockedLevel === 'number' && input.unlockedLevel >= 1 && input.unlockedLevel <= 30
      ? Math.floor(input.unlockedLevel)
      : 1;
  const completedLevels =
    input.completedLevels && typeof input.completedLevels === 'object' ? input.completedLevels : {};
  return {
    unlockedLevel: unlocked,
    completedLevels,
  };
}

export function saveProgress(progress: AllGamesProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors in restricted storage modes
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return createInitialSettings();
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      hapticsEnabled: typeof parsed.hapticsEnabled === 'boolean' ? parsed.hapticsEnabled : true,
    };
  } catch {
    return createInitialSettings();
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function recordLevelCompletion(
  progress: AllGamesProgress,
  gameId: ActiveGameId,
  level: number,
  stars: 1 | 2 | 3,
  moves?: number,
  maxLevels = 30
): AllGamesProgress {
  const current = progress[gameId];
  const prev = current.completedLevels[level];
  const bestStars = prev ? (Math.max(prev.stars, stars) as 1 | 2 | 3) : stars;
  const bestMoves =
    typeof moves === 'number'
      ? prev?.bestMoves !== undefined
        ? Math.min(prev.bestMoves, moves)
        : moves
      : prev?.bestMoves;

  const nextUnlocked = Math.min(maxLevels, Math.max(current.unlockedLevel, level + 1));

  return {
    ...progress,
    [gameId]: {
      unlockedLevel: nextUnlocked,
      completedLevels: {
        ...current.completedLevels,
        [level]: {
          stars: bestStars,
          bestMoves,
          completedAt: Date.now(),
        },
      },
    },
  };
}

export function getGameSummary(progress: GameProgress): {
  completedCount: number;
  totalStars: number;
  maxStars: number;
} {
  const entries = Object.values(progress.completedLevels);
  const completedCount = entries.length;
  const totalStars = entries.reduce((sum, item) => sum + item.stars, 0);
  return {
    completedCount,
    totalStars,
    maxStars: 90,
  };
}

export function getGlobalSummary(progress: AllGamesProgress): {
  totalCompleted: number;
  totalStars: number;
} {
  const games = Object.values(progress);
  let totalCompleted = 0;
  let totalStars = 0;
  for (const g of games) {
    const summary = getGameSummary(g);
    totalCompleted += summary.completedCount;
    totalStars += summary.totalStars;
  }
  return { totalCompleted, totalStars };
}
