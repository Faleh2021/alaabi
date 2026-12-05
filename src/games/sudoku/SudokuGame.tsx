import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Eraser,
  Lightbulb,
  Pencil,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import {
  calculateSudokuStars,
  generateSudokuLevel,
  getSudokuConflicts,
  isSudokuSolved,
} from './logic';
import { sound } from '../../utils/sound';
import { VictoryModal } from '../../components/VictoryModal';

interface SudokuGameProps {
  level: number;
  onBackToLevels: () => void;
  onSelectLevel: (nextLevel: number) => void;
  onComplete: (level: number, stars: 1 | 2 | 3, mistakes: number) => void;
}

interface Snapshot {
  grid: number[][];
  notes: number[][][];
}

export const SudokuGame: React.FC<SudokuGameProps> = ({
  level,
  onBackToLevels,
  onSelectLevel,
  onComplete,
}) => {
  const levelData = useMemo(() => generateSudokuLevel(level), [level]);

  const emptyNotes = useCallback(
    () =>
      Array.from({ length: levelData.size }, () =>
        Array.from({ length: levelData.size }, () => [] as number[])
      ),
    [levelData.size]
  );

  const [grid, setGrid] = useState<number[][]>(() => levelData.puzzle.map((r) => [...r]));
  const [notes, setNotes] = useState<number[][][]>(() => emptyNotes());
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [wonStars, setWonStars] = useState<1 | 2 | 3 | null>(null);

  useEffect(() => {
    setGrid(levelData.puzzle.map((r) => [...r]));
    setNotes(emptyNotes());
    setHistory([]);
    setSelected(null);
    setNotesMode(false);
    setMistakes(0);
    setHintsUsed(0);
    setWonStars(null);
  }, [emptyNotes, levelData]);

  const conflicts = useMemo(
    () => getSudokuConflicts(grid, levelData.size, levelData.boxRows, levelData.boxCols),
    [grid, levelData.boxCols, levelData.boxRows, levelData.size]
  );

  const digitCounts = useMemo(() => {
    const counts = new Array(levelData.size + 1).fill(0);
    for (let r = 0; r < levelData.size; r++) {
      for (let c = 0; c < levelData.size; c++) {
        const v = grid[r][c];
        if (v > 0 && !conflicts.has(`${r},${c}`)) counts[v]++;
      }
    }
    return counts;
  }, [conflicts, grid, levelData.size]);

  const filledCount = useMemo(
    () => grid.flat().filter((v) => v > 0).length,
    [grid]
  );

  const pushSnapshot = useCallback(() => {
    setHistory((prev) => [
      ...prev,
      {
        grid: grid.map((r) => [...r]),
        notes: notes.map((row) => row.map((cell) => [...cell])),
      },
    ]);
  }, [grid, notes]);

  const handleNumberInput = useCallback(
    (num: number) => {
      if (wonStars !== null || !selected) return;
      const { r, c } = selected;
      if (levelData.puzzle[r][c] !== 0) return;

      if (notesMode) {
        sound.tap();
        pushSnapshot();
        const nextNotes = notes.map((row) => row.map((cell) => [...cell]));
        const cur = nextNotes[r][c];
        nextNotes[r][c] = cur.includes(num)
          ? cur.filter((x) => x !== num)
          : [...cur, num].sort((a, b) => a - b);
        setNotes(nextNotes);
        return;
      }

      pushSnapshot();
      const nextGrid = grid.map((row) => [...row]);
      nextGrid[r][c] = grid[r][c] === num ? 0 : num;
      const nextNotes = notes.map((row) => row.map((cell) => [...cell]));
      nextNotes[r][c] = [];

      const nextConflicts = getSudokuConflicts(
        nextGrid,
        levelData.size,
        levelData.boxRows,
        levelData.boxCols
      );
      let nextMistakes = mistakes;
      if (nextGrid[r][c] !== 0 && nextConflicts.has(`${r},${c}`)) {
        sound.error();
        nextMistakes += 1;
        setMistakes(nextMistakes);
      } else {
        sound.sudokuPlace();
      }

      setGrid(nextGrid);
      setNotes(nextNotes);

      if (isSudokuSolved(nextGrid, levelData.solution)) {
        const stars = calculateSudokuStars(nextMistakes, hintsUsed);
        setTimeout(() => {
          sound.win();
          setWonStars(stars);
          onComplete(level, stars, nextMistakes);
        }, 260);
      }
    },
    [
      grid,
      hintsUsed,
      level,
      levelData.boxCols,
      levelData.boxRows,
      levelData.puzzle,
      levelData.size,
      levelData.solution,
      mistakes,
      notes,
      notesMode,
      onComplete,
      pushSnapshot,
      selected,
      wonStars,
    ]
  );

  const handleErase = useCallback(() => {
    if (wonStars !== null || !selected) return;
    const { r, c } = selected;
    if (levelData.puzzle[r][c] !== 0) return;
    if (grid[r][c] === 0 && notes[r][c].length === 0) return;

    sound.tap();
    pushSnapshot();
    const nextGrid = grid.map((row) => [...row]);
    nextGrid[r][c] = 0;
    const nextNotes = notes.map((row) => row.map((cell) => [...cell]));
    nextNotes[r][c] = [];
    setGrid(nextGrid);
    setNotes(nextNotes);
  }, [grid, levelData.puzzle, notes, pushSnapshot, selected, wonStars]);

  const handleUndo = () => {
    if (history.length === 0 || wonStars !== null) return;
    sound.undo();
    const prev = history[history.length - 1];
    setGrid(prev.grid);
    setNotes(prev.notes);
    setHistory((h) => h.slice(0, -1));
  };

  const handleHint = () => {
    if (wonStars !== null) return;
    let target = selected;
    if (
      !target ||
      levelData.puzzle[target.r][target.c] !== 0 ||
      grid[target.r][target.c] === levelData.solution[target.r][target.c]
    ) {
      let found: { r: number; c: number } | null = null;
      for (let r = 0; r < levelData.size && !found; r++) {
        for (let c = 0; c < levelData.size && !found; c++) {
          if (grid[r][c] !== levelData.solution[r][c]) {
            found = { r, c };
          }
        }
      }
      if (!found) return;
      target = found;
    }

    sound.hint();
    pushSnapshot();
    const nextGrid = grid.map((row) => [...row]);
    nextGrid[target.r][target.c] = levelData.solution[target.r][target.c];
    const nextNotes = notes.map((row) => row.map((cell) => [...cell]));
    nextNotes[target.r][target.c] = [];
    const nextHints = hintsUsed + 1;

    setGrid(nextGrid);
    setNotes(nextNotes);
    setSelected(target);
    setHintsUsed(nextHints);

    if (isSudokuSolved(nextGrid, levelData.solution)) {
      const stars = calculateSudokuStars(mistakes, nextHints);
      setTimeout(() => {
        sound.win();
        setWonStars(stars);
        onComplete(level, stars, mistakes);
      }, 260);
    }
  };

  const handleRestart = () => {
    sound.tap();
    setGrid(levelData.puzzle.map((r) => [...r]));
    setNotes(emptyNotes());
    setHistory([]);
    setSelected(null);
    setNotesMode(false);
    setMistakes(0);
    setHintsUsed(0);
    setWonStars(null);
  };

  // Physical keyboard support for desktop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (wonStars !== null || e.metaKey || e.ctrlKey || e.altKey) return;
      const num = Number(e.key);
      if (num >= 1 && num <= levelData.size) {
        e.preventDefault();
        handleNumberInput(num);
        return;
      }
      if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        handleErase();
        return;
      }
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setNotesMode((m) => !m);
        return;
      }
      if (selected && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        const dr = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
        const dc = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
        setSelected({
          r: (selected.r + dr + levelData.size) % levelData.size,
          c: (selected.c + dc + levelData.size) % levelData.size,
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleErase, handleNumberInput, levelData.size, selected, wonStars]);

  const selectedVal = selected ? grid[selected.r][selected.c] : 0;
  const selectedBoxR = selected ? Math.floor(selected.r / levelData.boxRows) : -1;
  const selectedBoxC = selected ? Math.floor(selected.c / levelData.boxCols) : -1;

  return (
    <div
      dir="rtl"
      className="w-full max-w-3xl mx-auto px-3 sm:px-4 pt-0 pb-4 sm:pb-5 flex flex-col min-h-dvh justify-between gap-2.5"
    >
      {/* Top HUD */}
      <header className="app-topbar-sticky -mx-3 px-3 sm:-mx-4 sm:px-4 flex items-center justify-between gap-2 border-b border-slate-800/80">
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
            سودوكو · {level}
          </h1>
          <p className="text-xs text-cyan-400 font-semibold truncate">{levelData.titleAr}</p>
        </div>

        <div className="min-h-[44px] px-3 flex items-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-xs sm:text-sm text-slate-300 tabular-nums whitespace-nowrap shrink-0">
          <strong dir="ltr" className="text-cyan-400">
            {filledCount} / {levelData.size * levelData.size}
          </strong>
        </div>
      </header>

      {/* Main Board & Number Pad */}
      <main className="flex-1 flex flex-col items-center justify-center gap-3 py-1">
        <div
          dir="ltr"
          data-testid="sudoku-board"
          style={{
            gridTemplateColumns: `repeat(${levelData.size}, minmax(0, 1fr))`,
          }}
          className="w-full max-w-[360px] sm:max-w-[410px] aspect-square grid bg-[#0E1522] border-2 border-slate-500 rounded-xl overflow-hidden shadow-2xl select-none"
        >
          {grid.map((row, r) =>
            row.map((val, c) => {
              const isGiven = levelData.puzzle[r][c] !== 0;
              const isSelected = selected?.r === r && selected?.c === c;
              const isConflict = conflicts.has(`${r},${c}`);
              const sameDigit = selectedVal > 0 && val === selectedVal && !isSelected;
              const boxR = Math.floor(r / levelData.boxRows);
              const boxC = Math.floor(c / levelData.boxCols);
              const inRelatedGroup =
                selected &&
                !isSelected &&
                (selected.r === r ||
                  selected.c === c ||
                  (selectedBoxR === boxR && selectedBoxC === boxC));

              const rightBoxBorder =
                c < levelData.size - 1 && (c + 1) % levelData.boxCols === 0
                  ? 'border-r-2 border-r-slate-500'
                  : 'border-r border-r-slate-800';
              const bottomBoxBorder =
                r < levelData.size - 1 && (r + 1) % levelData.boxRows === 0
                  ? 'border-b-2 border-b-slate-500'
                  : 'border-b border-b-slate-800';

              const cellNotes = notes[r][c];

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => {
                    sound.tap();
                    setSelected({ r, c });
                  }}
                  aria-label={`خلية صف ${r + 1} عمود ${c + 1}${val > 0 ? ` رقم ${val}` : ' فارغة'}`}
                  className={`relative flex items-center justify-center tabular-nums transition-colors cursor-pointer ${rightBoxBorder} ${bottomBoxBorder} ${
                    isSelected
                      ? 'bg-cyan-500/30 ring-2 ring-inset ring-cyan-400 z-10'
                      : isConflict
                      ? 'bg-rose-500/25'
                      : sameDigit
                      ? 'bg-cyan-500/18'
                      : inRelatedGroup
                      ? 'bg-[#172133]'
                      : isGiven
                      ? 'bg-[#121A28]'
                      : 'bg-[#0E1522]'
                  }`}
                >
                  {val > 0 ? (
                    <span
                      className={`font-extrabold ${
                        levelData.size === 9
                          ? 'text-lg sm:text-xl'
                          : levelData.size === 6
                          ? 'text-xl sm:text-2xl'
                          : 'text-2xl sm:text-3xl'
                      } ${
                        isConflict
                          ? 'text-rose-300'
                          : isGiven
                          ? 'text-slate-100'
                          : 'text-cyan-300'
                      }`}
                    >
                      {val}
                    </span>
                  ) : cellNotes.length > 0 ? (
                    <div
                      style={{
                        gridTemplateColumns: `repeat(${levelData.size === 4 ? 2 : 3}, minmax(0, 1fr))`,
                      }}
                      className="w-full h-full grid p-0.5 text-[8px] sm:text-[10px] leading-none text-slate-400 font-semibold place-items-center"
                    >
                      {Array.from({ length: levelData.size }, (_, idx) => {
                        const n = idx + 1;
                        return (
                          <span key={n} className={cellNotes.includes(n) ? 'opacity-100' : 'opacity-0'}>
                            {n}
                          </span>
                        );
                      })}
                    </div>
                  ) : null}
                </button>
              );
            })
          )}
        </div>

        {/* Number Pad */}
        <div
          dir="ltr"
          data-testid="sudoku-numpad"
          className={
            levelData.size === 9
              ? 'w-full max-w-[360px] sm:max-w-[460px] flex flex-wrap sm:grid sm:grid-cols-9 items-center justify-center gap-1.5'
              : levelData.size === 6
              ? 'w-full max-w-[360px] sm:max-w-[410px] grid grid-cols-6 gap-1.5 sm:gap-2'
              : 'w-full max-w-[360px] sm:max-w-[410px] grid grid-cols-4 gap-2'
          }
        >
          {Array.from({ length: levelData.size }, (_, i) => {
            const num = i + 1;
            const completed = digitCounts[num] >= levelData.size;
            return (
              <button
                key={num}
                type="button"
                onClick={() => handleNumberInput(num)}
                className={`${
                  levelData.size === 9 ? 'w-[calc((100%-24px)/5)] sm:w-full' : 'w-full'
                } min-h-[46px] rounded-xl border font-extrabold text-base sm:text-lg tabular-nums transition-all cursor-pointer active:scale-95 ${
                  completed
                    ? 'bg-[#101622] border-slate-800/70 text-slate-500'
                    : 'bg-[#182234] border-slate-700 text-slate-100 hover:bg-[#212E45]'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>
      </main>

      {/* Bottom Action Dock */}
      <footer className="pt-2.5 pb-1 border-t border-slate-800/80">
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => {
              sound.tap();
              setNotesMode((m) => !m);
            }}
            aria-pressed={notesMode}
            className={`min-h-[46px] flex flex-col sm:flex-row items-center justify-center gap-1 rounded-xl border transition-colors text-[11px] sm:text-xs font-semibold cursor-pointer ${
              notesMode
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-[#131A26] border-slate-800 text-slate-200 hover:bg-[#1A2333]'
            }`}
          >
            <Pencil className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <span>ملاحظات</span>
          </button>

          <button
            type="button"
            onClick={handleErase}
            disabled={!selected || wonStars !== null}
            className="min-h-[46px] flex flex-col sm:flex-row items-center justify-center gap-1 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 transition-colors text-[11px] sm:text-xs font-semibold cursor-pointer"
          >
            <Eraser className="w-4 h-4 text-rose-400" aria-hidden="true" />
            <span>مسح</span>
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0 || wonStars !== null}
            className="min-h-[46px] flex flex-col sm:flex-row items-center justify-center gap-1 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 transition-colors text-[11px] sm:text-xs font-semibold cursor-pointer"
          >
            <Undo2 className="w-4 h-4 text-sky-400" aria-hidden="true" />
            <span>تراجع</span>
          </button>

          <button
            type="button"
            onClick={handleHint}
            disabled={wonStars !== null}
            className="min-h-[46px] flex flex-col sm:flex-row items-center justify-center gap-1 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 transition-colors text-[11px] sm:text-xs font-semibold cursor-pointer"
          >
            <Lightbulb className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>تلميح</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="min-h-[46px] flex flex-col sm:flex-row items-center justify-center gap-1 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] transition-colors text-[11px] sm:text-xs font-semibold cursor-pointer"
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
          metricLabel="التعارضات"
          metricValue={`${mistakes}`}
          onNextLevel={() => onSelectLevel(level + 1)}
          onReplay={handleRestart}
          onLevelsList={onBackToLevels}
        />
      )}
    </div>
  );
};
