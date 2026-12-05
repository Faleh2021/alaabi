import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Delete,
  Eye,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { CROSSWORD_LEVELS } from './levels';
import {
  buildLetterBank,
  calculateCrosswordStars,
  createEmptyUserGrid,
  getClueCells,
  isCrosswordSolved,
  type CrosswordClue,
} from './logic';
import { sound } from '../../utils/sound';
import { VictoryModal } from '../../components/VictoryModal';

interface CrosswordGameProps {
  level: number;
  onBackToLevels: () => void;
  onSelectLevel: (nextLevel: number) => void;
  onComplete: (level: number, stars: 1 | 2 | 3, hints: number) => void;
}

export const CrosswordGame: React.FC<CrosswordGameProps> = ({
  level,
  onBackToLevels,
  onSelectLevel,
  onComplete,
}) => {
  const levelData = useMemo(
    () => CROSSWORD_LEVELS[Math.max(0, Math.min(CROSSWORD_LEVELS.length - 1, level - 1))],
    [level]
  );

  const letterBank = useMemo(() => buildLetterBank(levelData), [levelData]);

  const [userGrid, setUserGrid] = useState<string[][]>(() =>
    createEmptyUserGrid(levelData.solutionGrid)
  );
  const [activeClueIdx, setActiveClueIdx] = useState(0);
  const [cursor, setCursor] = useState<{ r: number; c: number }>(() => ({
    r: levelData.clues[0]?.row ?? 0,
    c: levelData.clues[0]?.col ?? 0,
  }));
  const [revealedLetters, setRevealedLetters] = useState(0);
  const [revealedWords, setRevealedWords] = useState(0);
  const [revealedCells, setRevealedCells] = useState<Set<string>>(() => new Set());
  const [wonStars, setWonStars] = useState<1 | 2 | 3 | null>(null);

  useEffect(() => {
    setUserGrid(createEmptyUserGrid(levelData.solutionGrid));
    setActiveClueIdx(0);
    setCursor({
      r: levelData.clues[0]?.row ?? 0,
      c: levelData.clues[0]?.col ?? 0,
    });
    setRevealedLetters(0);
    setRevealedWords(0);
    setRevealedCells(new Set());
    setWonStars(null);
  }, [levelData]);

  const activeClue: CrosswordClue = levelData.clues[activeClueIdx] ?? levelData.clues[0];

  const activeWordSet = useMemo(() => {
    const cells = getClueCells(activeClue);
    return new Set(cells.map((p) => `${p.r},${p.c}`));
  }, [activeClue]);

  const cellStartNumber = useMemo(() => {
    const map = new Map<string, number>();
    for (const clue of levelData.clues) {
      const key = `${clue.row},${clue.col}`;
      const existing = map.get(key);
      if (existing === undefined || clue.number < existing) {
        map.set(key, clue.number);
      }
    }
    return map;
  }, [levelData.clues]);

  const cluesAtCell = useMemo(() => {
    const map = new Map<string, number[]>();
    levelData.clues.forEach((clue, idx) => {
      for (const cell of getClueCells(clue)) {
        const key = `${cell.r},${cell.c}`;
        const list = map.get(key) ?? [];
        list.push(idx);
        map.set(key, list);
      }
    });
    return map;
  }, [levelData.clues]);

  const solvedClueIndices = useMemo(() => {
    const set = new Set<number>();
    levelData.clues.forEach((clue, idx) => {
      const cells = getClueCells(clue);
      const ok = cells.every(
        ({ r, c }) => (userGrid[r]?.[c] ?? '') === levelData.solutionGrid[r][c]
      );
      if (ok) set.add(idx);
    });
    return set;
  }, [levelData, userGrid]);

  const acrossClues = useMemo(
    () =>
      levelData.clues
        .map((clue, idx) => ({ clue, idx }))
        .filter((item) => item.clue.dir === 'across'),
    [levelData.clues]
  );

  const downClues = useMemo(
    () =>
      levelData.clues
        .map((clue, idx) => ({ clue, idx }))
        .filter((item) => item.clue.dir === 'down'),
    [levelData.clues]
  );

  const selectClueByIndex = useCallback(
    (idx: number, gridSnapshot?: string[][]) => {
      const clue = levelData.clues[idx];
      if (!clue) return;
      const g = gridSnapshot ?? userGrid;
      const cells = getClueCells(clue);
      const firstEmpty = cells.find(({ r, c }) => !(g[r]?.[c] ?? ''));
      setActiveClueIdx(idx);
      setCursor(firstEmpty ?? cells[0]);
    },
    [levelData.clues, userGrid]
  );

  const checkWin = useCallback(
    (nextGrid: string[][], nextRevealedLetters: number, nextRevealedWords: number) => {
      if (isCrosswordSolved(nextGrid, levelData.solutionGrid)) {
        const stars = calculateCrosswordStars(nextRevealedLetters, nextRevealedWords);
        sound.win();
        setWonStars(stars);
        onComplete(level, stars, nextRevealedLetters + nextRevealedWords);
        return true;
      }
      return false;
    },
    [level, levelData.solutionGrid, onComplete]
  );

  const handleCellTap = (r: number, c: number) => {
    if (wonStars !== null || levelData.solutionGrid[r][c] === '#') return;
    sound.tap();
    const candidates = cluesAtCell.get(`${r},${c}`) ?? [];
    if (candidates.length === 0) return;

    if (cursor.r === r && cursor.c === c && candidates.length > 1) {
      const currPos = candidates.indexOf(activeClueIdx);
      const nextIdx = candidates[(currPos + 1) % candidates.length];
      setActiveClueIdx(nextIdx);
      return;
    }

    if (!candidates.includes(activeClueIdx)) {
      setActiveClueIdx(candidates[0]);
    }
    setCursor({ r, c });
  };

  const handleInputLetter = useCallback(
    (char: string) => {
      if (wonStars !== null) return;
      const { r, c } = cursor;
      if (levelData.solutionGrid[r]?.[c] === '#') return;

      sound.keyPress();
      const nextGrid = userGrid.map((row) => [...row]);
      nextGrid[r][c] = char;
      setUserGrid(nextGrid);

      if (checkWin(nextGrid, revealedLetters, revealedWords)) {
        return;
      }

      const cells = getClueCells(activeClue);
      const currentIdx = cells.findIndex((p) => p.r === r && p.c === c);
      if (currentIdx !== -1) {
        const nextEmpty = cells
          .slice(currentIdx + 1)
          .find((p) => !(nextGrid[p.r]?.[p.c] ?? ''));
        if (nextEmpty) {
          setCursor(nextEmpty);
        } else if (currentIdx + 1 < cells.length) {
          setCursor(cells[currentIdx + 1]);
        }
      }
    },
    [
      activeClue,
      checkWin,
      cursor,
      levelData.solutionGrid,
      revealedLetters,
      revealedWords,
      userGrid,
      wonStars,
    ]
  );

  const handleBackspace = useCallback(() => {
    if (wonStars !== null) return;
    const { r, c } = cursor;
    if (levelData.solutionGrid[r]?.[c] === '#') return;

    sound.tap();
    const nextGrid = userGrid.map((row) => [...row]);
    if (nextGrid[r][c]) {
      nextGrid[r][c] = '';
      setUserGrid(nextGrid);
      return;
    }

    const cells = getClueCells(activeClue);
    const currentIdx = cells.findIndex((p) => p.r === r && p.c === c);
    if (currentIdx > 0) {
      const prev = cells[currentIdx - 1];
      nextGrid[prev.r][prev.c] = '';
      setUserGrid(nextGrid);
      setCursor(prev);
    }
  }, [activeClue, cursor, levelData.solutionGrid, userGrid, wonStars]);

  const handleRevealLetter = () => {
    if (wonStars !== null) return;
    const cells = getClueCells(activeClue);
    let target = cursor;
    if ((userGrid[target.r]?.[target.c] ?? '') === levelData.solutionGrid[target.r]?.[target.c]) {
      const unfixed = cells.find(
        ({ r, c }) => (userGrid[r]?.[c] ?? '') !== levelData.solutionGrid[r][c]
      );
      if (unfixed) {
        target = unfixed;
      } else {
        // Fallback: first incorrect cell on board
        let found: { r: number; c: number } | null = null;
        for (let r = 0; r < levelData.size && !found; r++) {
          for (let c = 0; c < levelData.size && !found; c++) {
            if (
              levelData.solutionGrid[r][c] !== '#' &&
              (userGrid[r]?.[c] ?? '') !== levelData.solutionGrid[r][c]
            ) {
              found = { r, c };
            }
          }
        }
        if (!found) return;
        target = found;
      }
    }

    sound.hint();
    const nextGrid = userGrid.map((row) => [...row]);
    nextGrid[target.r][target.c] = levelData.solutionGrid[target.r][target.c];
    const nextRevealedLetters = revealedLetters + 1;
    setUserGrid(nextGrid);
    setRevealedLetters(nextRevealedLetters);
    setRevealedCells((prev) => new Set(prev).add(`${target.r},${target.c}`));

    if (!checkWin(nextGrid, nextRevealedLetters, revealedWords)) {
      const currentIdx = cells.findIndex((p) => p.r === target.r && p.c === target.c);
      if (currentIdx !== -1 && currentIdx + 1 < cells.length) {
        setCursor(cells[currentIdx + 1]);
      } else {
        setCursor(target);
      }
    }
  };

  const handleRevealWord = () => {
    if (wonStars !== null) return;
    sound.hint();
    const cells = getClueCells(activeClue);
    const nextGrid = userGrid.map((row) => [...row]);
    const nextRevealed = new Set(revealedCells);

    for (const { r, c } of cells) {
      nextGrid[r][c] = levelData.solutionGrid[r][c];
      nextRevealed.add(`${r},${c}`);
    }

    const nextRevealedWords = revealedWords + 1;
    setUserGrid(nextGrid);
    setRevealedWords(nextRevealedWords);
    setRevealedCells(nextRevealed);

    if (!checkWin(nextGrid, revealedLetters, nextRevealedWords)) {
      const nextUnsolvedIdx = levelData.clues.findIndex(
        (cl, idx) =>
          idx !== activeClueIdx &&
          getClueCells(cl).some(({ r, c }) => (nextGrid[r]?.[c] ?? '') !== levelData.solutionGrid[r][c])
      );
      if (nextUnsolvedIdx !== -1) {
        selectClueByIndex(nextUnsolvedIdx, nextGrid);
      }
    }
  };

  const handleRestart = () => {
    sound.tap();
    setUserGrid(createEmptyUserGrid(levelData.solutionGrid));
    setActiveClueIdx(0);
    setCursor({
      r: levelData.clues[0]?.row ?? 0,
      c: levelData.clues[0]?.col ?? 0,
    });
    setRevealedLetters(0);
    setRevealedWords(0);
    setRevealedCells(new Set());
    setWonStars(null);
  };

  // Physical keyboard support for desktop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (wonStars !== null || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (/^[\u0621-\u064A]$/.test(e.key)) {
        e.preventDefault();
        handleInputLetter(e.key);
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const dr = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
        // In RTL grid, col increases visually to the left
        const dc = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
        let nr = cursor.r + dr;
        let nc = cursor.c + dc;
        while (nr >= 0 && nr < levelData.size && nc >= 0 && nc < levelData.size) {
          if (levelData.solutionGrid[nr][nc] !== '#') {
            const candidates = cluesAtCell.get(`${nr},${nc}`) ?? [];
            if (candidates.length > 0 && !candidates.includes(activeClueIdx)) {
              setActiveClueIdx(candidates[0]);
            }
            setCursor({ r: nr, c: nc });
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeClueIdx,
    cluesAtCell,
    cursor,
    handleBackspace,
    handleInputLetter,
    levelData.size,
    levelData.solutionGrid,
    wonStars,
  ]);

  const cycleClue = (delta: number) => {
    sound.tap();
    const total = levelData.clues.length;
    const nextIdx = (activeClueIdx + delta + total) % total;
    selectClueByIndex(nextIdx);
  };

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
            كلمات متقاطعة · {level}
          </h1>
          <p className="text-xs text-violet-400 font-semibold truncate">{levelData.titleAr}</p>
        </div>

        <div className="min-h-[44px] px-3 flex items-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-xs sm:text-sm text-slate-300 tabular-nums whitespace-nowrap shrink-0">
          <span className="text-slate-400">الكلمات:</span>
          <strong dir="ltr" className="text-violet-400">
            {solvedClueIndices.size} / {levelData.clues.length}
          </strong>
        </div>
      </header>

      {/* Main Grid + Clue Lists */}
      <main className="flex-1 flex flex-col items-center gap-3 w-full">
        <div className="w-full flex flex-col md:flex-row items-center md:items-start justify-center gap-3">
          {/* RTL Crossword Grid */}
          <div
            dir="rtl"
            data-testid="crossword-grid"
            style={{
              gridTemplateColumns: `repeat(${levelData.size}, minmax(0, 1fr))`,
            }}
            className="w-full max-w-[300px] sm:max-w-[360px] aspect-square grid gap-1 p-2 rounded-2xl bg-[#131A26] border border-slate-800 shadow-2xl select-none shrink-0"
          >
            {levelData.solutionGrid.map((row, r) =>
              row.map((targetChar, c) => {
                const key = `${r},${c}`;
                if (targetChar === '#') {
                  return (
                    <div
                      key={key}
                      className="rounded-md bg-[#080C12] border border-slate-900/80"
                      aria-hidden="true"
                    />
                  );
                }

                const val = userGrid[r]?.[c] ?? '';
                const num = cellStartNumber.get(key);
                const isCursor = cursor.r === r && cursor.c === c;
                const isInActiveWord = activeWordSet.has(key);
                const isRevealed = revealedCells.has(key);

                // Check if cell belongs to any fully solved clue
                const cellClues = cluesAtCell.get(key) ?? [];
                const isInSolvedClue = cellClues.some((idx) => solvedClueIndices.has(idx));

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleCellTap(r, c)}
                    aria-label={`خلية صف ${r + 1} عمود ${c + 1}${num ? ` رقم ${num}` : ''}`}
                    className={`relative rounded-lg border flex items-center justify-center font-bold transition-all cursor-pointer ${
                      levelData.size >= 9
                        ? 'text-sm sm:text-base'
                        : levelData.size >= 8
                        ? 'text-base sm:text-lg'
                        : 'text-lg sm:text-xl'
                    } ${
                      isCursor
                        ? 'bg-violet-500/30 border-violet-400 text-white ring-2 ring-violet-400/70 z-10'
                        : isInSolvedClue
                        ? 'bg-emerald-500/18 border-emerald-500/45 text-emerald-200'
                        : isInActiveWord
                        ? 'bg-violet-500/14 border-violet-500/40 text-slate-100'
                        : 'bg-[#1A2333] border-slate-700/80 text-slate-100 hover:border-slate-500'
                    }`}
                  >
                    {num !== undefined && (
                      <span className="absolute top-0.5 right-1 text-[9px] sm:text-[10px] leading-none font-bold text-slate-400 tabular-nums pointer-events-none">
                        {num}
                      </span>
                    )}
                    <span className={isRevealed && !isInSolvedClue ? 'text-amber-300' : ''}>
                      {val}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* Clue Lists (compact side panel on desktop, scrollable grid on mobile) */}
          <div className="w-full md:flex-1 grid grid-cols-2 md:grid-cols-1 gap-2 max-h-[152px] md:max-h-[360px] overflow-y-auto px-0.5">
            <div className="rounded-xl bg-[#131A26] border border-slate-800/90 p-1.5 sm:p-2 text-right">
              <h2 className="text-[11px] font-bold text-violet-400 mb-1 px-1">أفقي</h2>
              <div className="space-y-0.5">
                {acrossClues.map(({ clue, idx }) => {
                  const active = idx === activeClueIdx;
                  const solved = solvedClueIndices.has(idx);
                  return (
                    <button
                      key={`a-${idx}`}
                      type="button"
                      onClick={() => {
                        sound.tap();
                        selectClueByIndex(idx);
                      }}
                      className={`w-full text-right px-1.5 py-1 rounded-lg text-[11px] sm:text-xs leading-tight flex items-start gap-1 transition-colors cursor-pointer ${
                        active
                          ? 'bg-violet-500/20 text-violet-200 border border-violet-500/40'
                          : solved
                          ? 'bg-emerald-500/10 text-emerald-300/80'
                          : 'text-slate-300 hover:bg-slate-800/70'
                      }`}
                    >
                      <span className="font-bold tabular-nums shrink-0">{clue.number}.</span>
                      <span className={`flex-1 ${solved ? 'line-through opacity-75' : ''}`}>
                        {clue.clueAr}
                      </span>
                      {solved && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl bg-[#131A26] border border-slate-800/90 p-1.5 sm:p-2 text-right">
              <h2 className="text-[11px] font-bold text-cyan-400 mb-1 px-1">عمودي</h2>
              <div className="space-y-0.5">
                {downClues.map(({ clue, idx }) => {
                  const active = idx === activeClueIdx;
                  const solved = solvedClueIndices.has(idx);
                  return (
                    <button
                      key={`d-${idx}`}
                      type="button"
                      onClick={() => {
                        sound.tap();
                        selectClueByIndex(idx);
                      }}
                      className={`w-full text-right px-1.5 py-1 rounded-lg text-[11px] sm:text-xs leading-tight flex items-start gap-1 transition-colors cursor-pointer ${
                        active
                          ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                          : solved
                          ? 'bg-emerald-500/10 text-emerald-300/80'
                          : 'text-slate-300 hover:bg-slate-800/70'
                      }`}
                    >
                      <span className="font-bold tabular-nums shrink-0">{clue.number}.</span>
                      <span className={`flex-1 ${solved ? 'line-through opacity-75' : ''}`}>
                        {clue.clueAr}
                      </span>
                      {solved && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Active Clue Bar */}
        <div
          data-testid="active-clue-bar"
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#161F2E] border border-violet-500/35"
        >
          <button
            type="button"
            onClick={() => cycleClue(-1)}
            aria-label="التلميح السابق"
            className="w-9 h-9 rounded-lg bg-[#0F1520] border border-slate-800 flex items-center justify-center text-slate-300 hover:text-white shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="flex-1 text-right min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-bold">
              <span className={activeClue.dir === 'across' ? 'text-violet-400' : 'text-cyan-400'}>
                {activeClue.dir === 'across' ? 'أفقي' : 'عمودي'} {activeClue.number}
              </span>
              <span className="text-slate-500 tabular-nums">
                ({Array.from(activeClue.word).length} أحرف)
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-100 truncate">
              {activeClue.clueAr}
            </p>
          </div>

          <button
            type="button"
            onClick={() => cycleClue(1)}
            aria-label="التلميح التالي"
            className="w-9 h-9 rounded-lg bg-[#0F1520] border border-slate-800 flex items-center justify-center text-slate-300 hover:text-white shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* On-Screen Arabic Letter Bank */}
        <div
          data-testid="arabic-letter-bank"
          className="w-full flex flex-wrap items-center justify-center gap-1.5 select-none"
        >
          {letterBank.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => handleInputLetter(ch)}
              className="w-[44px] sm:w-[48px] min-h-[42px] rounded-xl bg-[#1A2333] border border-slate-700/80 text-slate-100 text-base sm:text-lg font-bold hover:bg-[#232F44] active:scale-95 transition-all cursor-pointer"
            >
              {ch}
            </button>
          ))}
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="مسح حرف"
            className="min-h-[42px] px-4 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs sm:text-sm font-bold flex items-center justify-center gap-1 hover:bg-rose-500/25 active:scale-95 transition-all cursor-pointer"
          >
            <Delete className="w-4 h-4" aria-hidden="true" />
            <span>مسح</span>
          </button>
        </div>
      </main>

      {/* Bottom Controls Dock */}
      <footer className="pt-2.5 pb-1 border-t border-slate-800/80">
        <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
          <button
            type="button"
            onClick={handleRevealLetter}
            disabled={wonStars !== null}
            className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 transition-colors text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Eye className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>كشف حرف</span>
          </button>

          <button
            type="button"
            onClick={handleRevealWord}
            disabled={wonStars !== null}
            className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 transition-colors text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-violet-400" aria-hidden="true" />
            <span>كشف كلمة</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] transition-colors text-xs sm:text-sm font-semibold cursor-pointer"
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
          metricLabel="تلميحات الكشف"
          metricValue={`${revealedLetters + revealedWords}`}
          onNextLevel={() => onSelectLevel(level + 1)}
          onReplay={handleRestart}
          onLevelsList={onBackToLevels}
        />
      )}
    </div>
  );
};
