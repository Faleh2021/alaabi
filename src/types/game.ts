export type GameId =
  | 'unblock'
  | 'word-search'
  | 'mahjong'
  | 'crossword'
  | 'word-connect'
  | 'solitaire'
  | 'sudoku'
  | 'flow-connect';

export type ActiveGameId =
  | 'unblock'
  | 'word-search'
  | 'mahjong'
  | 'crossword'
  | 'word-connect'
  | 'solitaire'
  | 'sudoku'
  | 'flow-connect';

export type AccentColor = 'emerald' | 'cyan' | 'amber' | 'rose' | 'violet' | 'sky';

export interface GameMeta {
  id: GameId;
  titleAr: string;
  subtitleAr: string;
  descriptionAr: string;
  totalLevels: number;
  active: boolean;
  accent: AccentColor;
}

export interface LevelStats {
  stars: 1 | 2 | 3;
  bestMoves?: number;
  completedAt: number;
}

export interface GameProgress {
  unlockedLevel: number; // 1..totalLevels
  completedLevels: Record<number, LevelStats>;
}

export type AllGamesProgress = Record<ActiveGameId, GameProgress>;

export interface AppSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}
