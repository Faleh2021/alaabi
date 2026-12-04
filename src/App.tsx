import { useEffect, useState } from 'react';
import { GAMES_REGISTRY } from './data/gamesRegistry';
import type { ActiveGameId, AllGamesProgress, AppSettings } from './types/game';
import {
  loadProgress,
  loadSettings,
  recordLevelCompletion,
  saveProgress,
  saveSettings,
} from './utils/storage';
import { sound } from './utils/sound';
import { HomeHub } from './components/HomeHub';
import { LevelSelector } from './components/LevelSelector';
import { OfflineIndicator } from './components/OfflineIndicator';
import { WaterSortGame } from './games/waterSort/WaterSortGame';
import { UnblockGame } from './games/unblock/UnblockGame';
import { WordSearchGame } from './games/wordSearch/WordSearchGame';
import { MahjongGame } from './games/mahjong/MahjongGame';
import { ArrowsGame } from './games/arrows/ArrowsGame';
import { CrosswordGame } from './games/crossword/CrosswordGame';
import { WordConnectGame } from './games/wordConnect/WordConnectGame';
import { SpotDifferencesGame } from './games/spotDiff/SpotDifferencesGame';
import { SolitaireGame } from './games/solitaire/SolitaireGame';
import { SudokuGame } from './games/sudoku/SudokuGame';
import { FlowConnectGame } from './games/flowConnect/FlowConnectGame';
import { MemoryMatrixGame } from './games/memoryMatrix/MemoryMatrixGame';

type RouteView =
  | { screen: 'hub' }
  | { screen: 'levels'; gameId: ActiveGameId }
  | { screen: 'play'; gameId: ActiveGameId; level: number };

const ACTIVE_GAME_IDS: ActiveGameId[] = [
  'water-sort',
  'unblock',
  'word-search',
  'mahjong',
  'arrows-escape',
  'crossword',
  'word-connect',
  'spot-diff',
  'solitaire',
  'sudoku',
  'flow-connect',
  'memory-matrix',
];

export default function App() {
  const [progress, setProgress] = useState<AllGamesProgress>(() => loadProgress());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [view, setView] = useState<RouteView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const g = params.get('game') as ActiveGameId | null;
      if (g && ACTIVE_GAME_IDS.includes(g)) {
        const lvl = Number(params.get('level') || 1);
        if (params.get('autostart') === '1') {
          return { screen: 'play', gameId: g, level: Math.max(1, Math.min(30, lvl)) };
        }
        return { screen: 'levels', gameId: g };
      }
      if (params.get('autostart') === '1') {
        return { screen: 'play', gameId: 'water-sort', level: 1 };
      }
    }
    return { screen: 'hub' };
  });

  useEffect(() => {
    sound.updateSettings(settings);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    document.body.dataset.state = view.screen === 'play' ? 'playing' : view.screen;
  }, [view.screen]);

  const handleToggleSound = () => {
    const nextSound = !settings.soundEnabled;
    const next: AppSettings = {
      soundEnabled: nextSound,
      hapticsEnabled: nextSound,
    };
    sound.updateSettings(next);
    setSettings(next);
    if (nextSound) {
      sound.tap();
    }
  };

  const handleCompleteLevel = (
    gameId: ActiveGameId,
    level: number,
    stars: 1 | 2 | 3,
    moves?: number
  ) => {
    setProgress((prev) => recordLevelCompletion(prev, gameId, level, stars, moves, 30));
  };

  const selectedGameMeta =
    view.screen !== 'hub' ? GAMES_REGISTRY.find((g) => g.id === view.gameId) : undefined;

  return (
    <div className="min-h-dvh w-full max-w-[100vw] overflow-x-hidden bg-[#0B0F17] text-slate-100">
      {view.screen === 'hub' && (
        <HomeHub
          progress={progress}
          settings={settings}
          onToggleSound={handleToggleSound}
          onSelectGame={(gameId) => {
            sound.tap();
            setView({ screen: 'levels', gameId });
          }}
        />
      )}

      {view.screen === 'levels' && selectedGameMeta && (
        <LevelSelector
          game={selectedGameMeta}
          progress={progress[view.gameId]}
          onSelectLevel={(level) => {
            sound.tap();
            setView({ screen: 'play', gameId: view.gameId, level });
          }}
          onBack={() => {
            sound.tap();
            setView({ screen: 'hub' });
          }}
        />
      )}

      {view.screen === 'play' && view.gameId === 'water-sort' && (
        <WaterSortGame
          level={view.level}
          onBackToLevels={() => setView({ screen: 'levels', gameId: 'water-sort' })}
          onSelectLevel={(nextLevel) =>
            setView({ screen: 'play', gameId: 'water-sort', level: nextLevel })
          }
          onComplete={(lvl, stars, moves) =>
            handleCompleteLevel('water-sort', lvl, stars, moves)
          }
        />
      )}

      {view.screen === 'play' && view.gameId === 'unblock' && (
        <UnblockGame
          level={view.level}
          onBackToLevels={() => setView({ screen: 'levels', gameId: 'unblock' })}
          onSelectLevel={(nextLevel) =>
            setView({ screen: 'play', gameId: 'unblock', level: nextLevel })
          }
          onComplete={(lvl, stars, moves) =>
            handleCompleteLevel('unblock', lvl, stars, moves)
          }
        />
      )}

      {view.screen === 'play' && view.gameId === 'word-search' && (
        <WordSearchGame
          level={view.level}
          onBackToLevels={() => setView({ screen: 'levels', gameId: 'word-search' })}
          onSelectLevel={(nextLevel) =>
            setView({ screen: 'play', gameId: 'word-search', level: nextLevel })
          }
          onComplete={(lvl, stars, hints) =>
            handleCompleteLevel('word-search', lvl, stars, hints)
          }
        />
      )}

      {view.screen === 'play' && view.gameId === 'mahjong' && (
        <MahjongGame
          level={view.level}
          onBackToLevels={() => setView({ screen: 'levels', gameId: 'mahjong' })}
          onSelectLevel={(nextLevel) =>
            setView({ screen: 'play', gameId: 'mahjong', level: nextLevel })
          }
          onComplete={(lvl, stars, moves) =>
            handleCompleteLevel('mahjong', lvl, stars, moves)
          }
        />
      )}

      {view.screen === 'play' && view.gameId === 'arrows-escape' && (
        <ArrowsGame
          level={view.level}
          onBackToLevels={() => setView({ screen: 'levels', gameId: 'arrows-escape' })}
          onSelectLevel={(nextLevel) =>
            setView({ screen: 'play', gameId: 'arrows-escape', level: nextLevel })
          }
          onComplete={(lvl, stars, moves) =>
            handleCompleteLevel('arrows-escape', lvl, stars, moves)
          }
        />
      )}

      {view.screen === 'play' && view.gameId === 'crossword' && (
        <CrosswordGame
          level={view.level}
          onBackToLevels={() => setView({ screen: 'levels', gameId: 'crossword' })}
          onSelectLevel={(nextLevel) =>
            setView({ screen: 'play', gameId: 'crossword', level: nextLevel })
          }
          onComplete={(lvl, stars, hints) =>
            handleCompleteLevel('crossword', lvl, stars, hints)
          }
        />
      )}

      {view.screen === 'play' && view.gameId === 'word-connect' && (
        <WordConnectGame
          level={view.level}
          onBackToLevels={() => setView({ screen: 'levels', gameId: 'word-connect' })}
          onSelectLevel={(nextLevel) =>
            setView({ screen: 'play', gameId: 'word-connect', level: nextLevel })
          }
          onComplete={(lvl, stars, hints) =>
            handleCompleteLevel('word-connect', lvl, stars, hints)
          }
        />
      )}

      {view.screen === 'play' && view.gameId === 'spot-diff' && (
        <SpotDifferencesGame
          level={view.level}
          onBackToLevels={() => setView({ screen: 'levels', gameId: 'spot-diff' })}
          onSelectLevel={(nextLevel) =>
            setView({ screen: 'play', gameId: 'spot-diff', level: nextLevel })
          }
          onComplete={(lvl, stars, mistakes) =>
            handleCompleteLevel('spot-diff', lvl, stars, mistakes)
          }
        />
      )}

      {view.screen === 'play' && view.gameId === 'solitaire' && (
        <SolitaireGame
          level={view.level}
          onBackToLevels={() => setView({ screen: 'levels', gameId: 'solitaire' })}
          onSelectLevel={(nextLevel) =>
            setView({ screen: 'play', gameId: 'solitaire', level: nextLevel })
          }
          onComplete={(lvl, stars, moves) =>
            handleCompleteLevel('solitaire', lvl, stars, moves)
          }
        />
      )}

      {view.screen === 'play' && view.gameId === 'sudoku' && (
        <SudokuGame
          level={view.level}
          onBackToLevels={() => setView({ screen: 'levels', gameId: 'sudoku' })}
          onSelectLevel={(nextLevel) =>
            setView({ screen: 'play', gameId: 'sudoku', level: nextLevel })
          }
          onComplete={(lvl, stars, mistakes) =>
            handleCompleteLevel('sudoku', lvl, stars, mistakes)
          }
        />
      )}

      {view.screen === 'play' && view.gameId === 'flow-connect' && (
        <FlowConnectGame
          level={view.level}
          onBackToLevels={() => setView({ screen: 'levels', gameId: 'flow-connect' })}
          onSelectLevel={(nextLevel) =>
            setView({ screen: 'play', gameId: 'flow-connect', level: nextLevel })
          }
          onComplete={(lvl, stars, moves) =>
            handleCompleteLevel('flow-connect', lvl, stars, moves)
          }
        />
      )}

      {view.screen === 'play' && view.gameId === 'memory-matrix' && (
        <MemoryMatrixGame
          level={view.level}
          onBackToLevels={() => setView({ screen: 'levels', gameId: 'memory-matrix' })}
          onSelectLevel={(nextLevel) =>
            setView({ screen: 'play', gameId: 'memory-matrix', level: nextLevel })
          }
          onComplete={(lvl, stars, mistakes) =>
            handleCompleteLevel('memory-matrix', lvl, stars, mistakes)
          }
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
