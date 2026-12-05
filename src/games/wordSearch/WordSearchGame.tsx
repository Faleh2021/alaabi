import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Lightbulb, RotateCcw } from 'lucide-react';
import {
  calculateWordSearchStars,
  generateWordSearchLevel,
  getCellsOnLine,
  matchSelectedWord,
  WORD_HIGHLIGHT_PALETTE,
  type WordSearchCell,
} from './logic';
import { sound } from '../../utils/sound';
import { VictoryModal } from '../../components/VictoryModal';

interface WordSearchGameProps {
  level: number;
  onBackToLevels: () => void;
  onSelectLevel: (nextLevel: number) => void;
  onComplete: (level: number, stars: 1 | 2 | 3, hintsUsed: number) => void;
}

interface FoundEntry {
  word: string;
  cells: WordSearchCell[];
  colorIdx: number;
}

export const WordSearchGame: React.FC<WordSearchGameProps> = ({
  level,
  onBackToLevels,
  onSelectLevel,
  onComplete,
}) => {
  const levelData = useMemo(() => generateWordSearchLevel(level), [level]);

  const [foundEntries, setFoundEntries] = useState<FoundEntry[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [dragStart, setDragStart] = useState<WordSearchCell | null>(null);
  const [dragCells, setDragCells] = useState<WordSearchCell[]>([]);
  const [tapAnchor, setTapAnchor] = useState<WordSearchCell | null>(null);
  const [wonStars, setWonStars] = useState<1 | 2 | 3 | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    setFoundEntries([]);
    setHintsUsed(0);
    setDragStart(null);
    setDragCells([]);
    setTapAnchor(null);
    setWonStars(null);
    isDraggingRef.current = false;
  }, [levelData]);

  const foundWordsSet = useMemo(
    () => new Set(foundEntries.map((e) => e.word)),
    [foundEntries]
  );

  const remainingWords = useMemo(
    () => levelData.words.filter((w) => !foundWordsSet.has(w)),
    [levelData.words, foundWordsSet]
  );

  const cellHighlightMap = useMemo(() => {
    const map = new Map<string, number>();
    foundEntries.forEach((entry) => {
      entry.cells.forEach(({ r, c }) => {
        map.set(`${r},${c}`, entry.colorIdx);
      });
    });
    return map;
  }, [foundEntries]);

  const activeDragSet = useMemo(() => {
    const set = new Set<string>();
    if (dragCells.length > 0) {
      dragCells.forEach(({ r, c }) => set.add(`${r},${c}`));
    } else if (tapAnchor) {
      set.add(`${tapAnchor.r},${tapAnchor.c}`);
    }
    return set;
  }, [dragCells, tapAnchor]);

  const getCellFromPoint = (clientX: number, clientY: number): WordSearchCell | null => {
    const el = document.elementFromPoint(clientX, clientY);
    if (el) {
      const cellBtn = el.closest<HTMLElement>('[data-cell-r]');
      if (cellBtn && cellBtn.dataset.cellR !== undefined && cellBtn.dataset.cellC !== undefined) {
        return {
          r: Number(cellBtn.dataset.cellR),
          c: Number(cellBtn.dataset.cellC),
        };
      }
    }
    // Fallback coordinate math in RTL grid
    const gridEl = gridRef.current;
    if (!gridEl) return null;
    const rect = gridEl.getBoundingClientRect();
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
      return null;
    }
    const n = levelData.gridSize;
    const r = Math.max(0, Math.min(n - 1, Math.floor(((clientY - rect.top) / rect.height) * n)));
    const ltrC = Math.floor(((clientX - rect.left) / rect.width) * n);
    const c = Math.max(0, Math.min(n - 1, n - 1 - ltrC));
    return { r, c };
  };

  const commitSelection = (cells: WordSearchCell[]): boolean => {
    const matched = matchSelectedWord(levelData.grid, cells, remainingWords);
    if (matched) {
      sound.wordFound();
      const colorIdx = foundEntries.length % WORD_HIGHLIGHT_PALETTE.length;
      const nextFound: FoundEntry[] = [...foundEntries, { word: matched, cells, colorIdx }];
      setFoundEntries(nextFound);

      if (nextFound.length === levelData.words.length) {
        const stars = calculateWordSearchStars(hintsUsed);
        setTimeout(() => {
          sound.win();
          setWonStars(stars);
          onComplete(level, stars, hintsUsed);
        }, 260);
      }
      return true;
    }
    if (cells.length >= 2) {
      sound.tap();
    }
    return false;
  };

  const handleGridPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (wonStars !== null) return;
    const cell = getCellFromPoint(e.clientX, e.clientY);
    if (!cell) return;
    sound.select();
    isDraggingRef.current = true;
    setDragStart(cell);
    setDragCells([cell]);
  };

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !dragStart || wonStars !== null) return;
    const cell = getCellFromPoint(e.clientX, e.clientY);
    if (!cell) return;
    const line = getCellsOnLine(dragStart, cell, levelData.gridSize, levelData.allowDiagonals);
    setDragCells(line);
  };

  const handleGridPointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (dragCells.length >= 2) {
      commitSelection(dragCells);
      setTapAnchor(null);
    } else if (dragCells.length === 1) {
      const tapped = dragCells[0];
      if (!tapAnchor) {
        setTapAnchor(tapped);
      } else if (tapAnchor.r === tapped.r && tapAnchor.c === tapped.c) {
        setTapAnchor(null);
      } else {
        const line = getCellsOnLine(tapAnchor, tapped, levelData.gridSize, levelData.allowDiagonals);
        const found = commitSelection(line);
        setTapAnchor(found ? null : tapped);
      }
    }
    setDragStart(null);
    setDragCells([]);
  };

  const handleRevealWord = () => {
    if (remainingWords.length === 0 || wonStars !== null) return;
    const nextWord = remainingWords[0];
    const placement = levelData.placements.find((p) => p.word === nextWord);
    if (!placement) return;

    sound.hint();
    const nextHints = hintsUsed + 1;
    setHintsUsed(nextHints);

    const colorIdx = foundEntries.length % WORD_HIGHLIGHT_PALETTE.length;
    const nextFound: FoundEntry[] = [
      ...foundEntries,
      { word: nextWord, cells: placement.cells, colorIdx },
    ];
    setFoundEntries(nextFound);

    if (nextFound.length === levelData.words.length) {
      const stars = calculateWordSearchStars(nextHints);
      setTimeout(() => {
        sound.win();
        setWonStars(stars);
        onComplete(level, stars, nextHints);
      }, 280);
    }
  };

  const handleRestart = () => {
    sound.tap();
    setFoundEntries([]);
    setHintsUsed(0);
    setDragStart(null);
    setDragCells([]);
    setWonStars(null);
    isDraggingRef.current = false;
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pt-0 pb-4 sm:pb-6 flex flex-col min-h-dvh justify-between">
      {/* Top HUD */}
      <header className="app-topbar-sticky -mx-4 px-4 flex items-center justify-between gap-2 border-b border-slate-800/80">
        <button
          type="button"
          onClick={() => {
            sound.tap();
            onBackToLevels();
          }}
          className="inline-flex items-center justify-center gap-1.5 min-h-[46px] min-w-[46px] px-3.5 py-2.5 rounded-xl bg-[#182234] border border-slate-700/90 text-slate-100 shadow-sm hover:bg-[#1F2C42] hover:border-slate-600 active:scale-[0.97] transition-all text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
        >
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>المراحل</span>
        </button>

        <div className="text-center min-w-0">
          <h1 className="text-sm sm:text-lg font-extrabold text-slate-100 tabular-nums truncate">
            كلمة السر · {level}
          </h1>
          <p className="text-xs text-emerald-400 font-semibold truncate">{levelData.categoryAr}</p>
        </div>

        <div className="min-h-[44px] px-3 flex items-center rounded-xl bg-[#131A26] border border-slate-800 text-sm text-slate-300 tabular-nums whitespace-nowrap shrink-0">
          <span dir="ltr">
            <strong className="text-emerald-400">{foundEntries.length}</strong> / {levelData.words.length}
          </span>
        </div>
      </header>

      {/* Word Bank + Grid */}
      <main className="flex-1 flex flex-col items-center justify-center py-4 gap-4">
        {/* Target Words List */}
        <div
          className="w-full max-w-lg flex flex-wrap items-center justify-center gap-2"
          aria-label="الكلمات المطلوبة"
        >
          {levelData.words.map((word) => {
            const entry = foundEntries.find((f) => f.word === word);
            const style = entry ? WORD_HIGHLIGHT_PALETTE[entry.colorIdx] : null;
            return (
              <span
                key={word}
                style={
                  style
                    ? {
                        backgroundColor: style.bg,
                        borderColor: style.border,
                        color: style.text,
                      }
                    : undefined
                }
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-sm font-bold transition-colors ${
                  entry
                    ? 'line-through opacity-85'
                    : 'bg-[#131A26] border-slate-800 text-slate-200'
                }`}
              >
                {entry && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                <span>{word}</span>
              </span>
            );
          })}
        </div>

        {/* Arabic Letter Grid */}
        <div
          ref={gridRef}
          data-testid="word-search-grid"
          onPointerDown={handleGridPointerDown}
          onPointerMove={handleGridPointerMove}
          onPointerUp={handleGridPointerUp}
          onPointerCancel={handleGridPointerUp}
          onPointerLeave={handleGridPointerUp}
          style={{
            gridTemplateColumns: `repeat(${levelData.gridSize}, minmax(0, 1fr))`,
            touchAction: 'none',
          }}
          className="w-full max-w-[380px] sm:max-w-[430px] aspect-square grid gap-1 sm:gap-1.5 p-2.5 rounded-2xl bg-[#131A26] border border-slate-800 shadow-2xl select-none"
        >
          {levelData.grid.map((row, r) =>
            row.map((letter, c) => {
              const key = `${r},${c}`;
              const isActive = activeDragSet.has(key);
              const foundColorIdx = cellHighlightMap.get(key);
              const foundPalette =
                foundColorIdx !== undefined ? WORD_HIGHLIGHT_PALETTE[foundColorIdx] : null;

              return (
                <div
                  key={key}
                  data-cell-r={r}
                  data-cell-c={c}
                  style={
                    !isActive && foundPalette
                      ? {
                          backgroundColor: foundPalette.bg,
                          borderColor: foundPalette.border,
                          color: '#F8FAFC',
                        }
                      : undefined
                  }
                  className={`flex items-center justify-center rounded-lg border font-bold select-none transition-transform duration-100 ${
                    levelData.gridSize >= 9
                      ? 'text-base sm:text-lg'
                      : levelData.gridSize >= 8
                      ? 'text-lg sm:text-xl'
                      : 'text-xl sm:text-2xl'
                  } ${
                    isActive
                      ? 'bg-emerald-500/35 border-emerald-400 text-white scale-105'
                      : foundPalette
                      ? ''
                      : 'bg-[#0D131E] border-slate-800/80 text-slate-100'
                  }`}
                >
                  {letter}
                </div>
              );
            })
          )}
        </div>
      </main>

      {/* Bottom Controls Dock */}
      <footer className="pt-3 pb-2 border-t border-slate-800/80">
        <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
          <button
            type="button"
            onClick={handleRevealWord}
            disabled={remainingWords.length === 0 || wonStars !== null}
            className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm font-semibold cursor-pointer"
          >
            <Lightbulb className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>كشف كلمة</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] transition-colors text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <span>إعادة</span>
          </button>
        </div>
      </footer>

      {wonStars !== null && (
        <VictoryModal
          level={level}
          maxLevels={30}
          stars={wonStars}
          metricLabel="التلميحات المستخدمة"
          metricValue={`${hintsUsed}`}
          onNextLevel={() => onSelectLevel(level + 1)}
          onReplay={handleRestart}
          onLevelsList={onBackToLevels}
        />
      )}
    </div>
  );
};
