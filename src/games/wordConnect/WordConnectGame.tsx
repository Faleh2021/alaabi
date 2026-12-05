import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { REAL_ARABIC_LEXICON, WORD_CONNECT_LEVELS } from './levels';
import {
  buildGridCellMap,
  calculateWordConnectStars,
  evaluateSubmittedWord,
  getWordConnectCells,
} from './logic';
import { mulberry32 } from '../../utils/random';
import { sound } from '../../utils/sound';
import { VictoryModal } from '../../components/VictoryModal';

interface WordConnectGameProps {
  level: number;
  onBackToLevels: () => void;
  onSelectLevel: (nextLevel: number) => void;
  onComplete: (level: number, stars: 1 | 2 | 3, hints: number) => void;
}

const WHEEL_SIZE = 232;
const WHEEL_CENTER = WHEEL_SIZE / 2;
const WHEEL_RADIUS = 78;
const HIT_RADIUS = 29;

export const WordConnectGame: React.FC<WordConnectGameProps> = ({
  level,
  onBackToLevels,
  onSelectLevel,
  onComplete,
}) => {
  const levelData = useMemo(
    () => WORD_CONNECT_LEVELS[Math.max(0, Math.min(WORD_CONNECT_LEVELS.length - 1, level - 1))],
    [level]
  );

  const gridCellMap = useMemo(() => buildGridCellMap(levelData), [levelData]);

  const [wheelLetters, setWheelLetters] = useState<string[]>(() => levelData.letters);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [bonusFound, setBonusFound] = useState<string[]>([]);
  const [revealedCells, setRevealedCells] = useState<Set<string>>(() => new Set());
  const [hintsUsed, setHintsUsed] = useState(0);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);
  const [feedback, setFeedback] = useState<{
    text: string;
    tone: 'emerald' | 'cyan' | 'amber' | 'rose';
  } | null>(null);
  const [showBonusDrawer, setShowBonusDrawer] = useState(false);
  const [wonStars, setWonStars] = useState<1 | 2 | 3 | null>(null);

  const wheelRef = useRef<HTMLDivElement | null>(null);
  const selectedRef = useRef<number[]>([]);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    setWheelLetters(levelData.letters);
    setFoundWords([]);
    setBonusFound([]);
    setRevealedCells(new Set());
    setHintsUsed(0);
    setSelectedIndices([]);
    selectedRef.current = [];
    setIsDragging(false);
    isDraggingRef.current = false;
    setPointerPos(null);
    setFeedback(null);
    setShowBonusDrawer(false);
    setWonStars(null);
  }, [levelData]);

  // Cells filled either by found target words or explicit cell hints
  const visibleCells = useMemo(() => {
    const map = new Map<string, { ch: string; mode: 'found' | 'hint' }>();
    for (const slot of levelData.words) {
      if (foundWords.includes(slot.word)) {
        for (const cell of getWordConnectCells(slot)) {
          map.set(`${cell.r},${cell.c}`, { ch: cell.ch, mode: 'found' });
        }
      }
    }
    for (const key of revealedCells) {
      if (!map.has(key)) {
        const ch = gridCellMap.get(key);
        if (ch) map.set(key, { ch, mode: 'hint' });
      }
    }
    return map;
  }, [foundWords, gridCellMap, levelData.words, revealedCells]);

  const nodePositions = useMemo(() => {
    const n = wheelLetters.length;
    return wheelLetters.map((letter, idx) => {
      const angle = (idx / n) * Math.PI * 2 - Math.PI / 2;
      return {
        idx,
        letter,
        x: WHEEL_CENTER + Math.cos(angle) * WHEEL_RADIUS,
        y: WHEEL_CENTER + Math.sin(angle) * WHEEL_RADIUS,
      };
    });
  }, [wheelLetters]);

  const showTempFeedback = useCallback(
    (text: string, tone: 'emerald' | 'cyan' | 'amber' | 'rose') => {
      setFeedback({ text, tone });
      setTimeout(() => {
        setFeedback((prev) => (prev?.text === text ? null : prev));
      }, 1100);
    },
    []
  );

  const submitIndices = useCallback(
    (indices: number[]) => {
      if (indices.length < 2 || wonStars !== null) return;
      const word = indices.map((i) => wheelLetters[i]).join('');
      const res = evaluateSubmittedWord(
        word,
        levelData,
        foundWords,
        bonusFound,
        REAL_ARABIC_LEXICON
      );

      if (res.status === 'target') {
        sound.wordFound();
        const nextFound = [...foundWords, word];
        setFoundWords(nextFound);
        showTempFeedback(`رائع! ${word}`, 'emerald');

        if (nextFound.length === levelData.words.length) {
          const stars = calculateWordConnectStars(hintsUsed, bonusFound.length);
          setTimeout(() => {
            sound.win();
            setWonStars(stars);
            onComplete(level, stars, hintsUsed);
          }, 320);
        }
      } else if (res.status === 'bonus') {
        sound.hint();
        const nextBonus = [...bonusFound, word];
        setBonusFound(nextBonus);
        showTempFeedback(`كلمة إضافية +1 (${word})`, 'cyan');
      } else if (res.status === 'already') {
        sound.tap();
        showTempFeedback('تم اكتشافها مسبقاً', 'amber');
      } else {
        sound.error();
        showTempFeedback('حاول تكوين كلمة أخرى', 'rose');
      }
    },
    [
      bonusFound,
      foundWords,
      hintsUsed,
      level,
      levelData,
      onComplete,
      showTempFeedback,
      wheelLetters,
      wonStars,
    ]
  );

  const getLocalCoord = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const el = wheelRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * WHEEL_SIZE,
      y: ((clientY - rect.top) / rect.height) * WHEEL_SIZE,
    };
  };

  const findHitNode = (x: number, y: number): number | null => {
    let bestIdx: number | null = null;
    let bestDist = HIT_RADIUS;
    for (const node of nodePositions) {
      const d = Math.hypot(x - node.x, y - node.y);
      if (d <= bestDist) {
        bestDist = d;
        bestIdx = node.idx;
      }
    }
    return bestIdx;
  };

  const handleWheelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (wonStars !== null) return;
    const pt = getLocalCoord(e.clientX, e.clientY);
    if (!pt) return;
    const hit = findHitNode(pt.x, pt.y);
    if (hit === null) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    setIsDragging(true);
    selectedRef.current = [hit];
    setSelectedIndices([hit]);
    setPointerPos(pt);
    sound.letterLink(0);
  };

  const handleWheelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const pt = getLocalCoord(e.clientX, e.clientY);
    if (!pt) return;
    setPointerPos(pt);

    const hit = findHitNode(pt.x, pt.y);
    if (hit === null) return;

    const current = selectedRef.current;
    const prevSecondLast = current.length >= 2 ? current[current.length - 2] : null;
    if (hit === prevSecondLast) {
      // Allow backtracking smoothly by 1 step
      const popped = current.slice(0, -1);
      selectedRef.current = popped;
      setSelectedIndices(popped);
      sound.tap();
      return;
    }

    if (!current.includes(hit)) {
      const next = [...current, hit];
      selectedRef.current = next;
      setSelectedIndices(next);
      sound.letterLink(next.length - 1);
    }
  };

  const finishDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    setPointerPos(null);
    const chosen = selectedRef.current;
    selectedRef.current = [];
    setSelectedIndices([]);
    submitIndices(chosen);
  };

  const handleShuffleWheel = () => {
    if (wonStars !== null) return;
    sound.tap();
    const rand = mulberry32(Date.now() ^ (level * 7919));
    const arr = [...wheelLetters];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setWheelLetters(arr);
  };

  const handleHintCell = () => {
    if (wonStars !== null) return;
    // Find first hidden cell in grid
    const hiddenKeys: string[] = [];
    for (const key of gridCellMap.keys()) {
      if (!visibleCells.has(key)) hiddenKeys.push(key);
    }
    if (hiddenKeys.length === 0) return;

    sound.hint();
    const chosenKey = hiddenKeys[0];
    const nextRevealed = new Set(revealedCells);
    nextRevealed.add(chosenKey);
    const nextHints = hintsUsed + 1;
    setRevealedCells(nextRevealed);
    setHintsUsed(nextHints);

    // Auto-mark any target word whose every cell is now visible
    const newlyCompleted: string[] = [];
    for (const slot of levelData.words) {
      if (foundWords.includes(slot.word)) continue;
      const allVisible = getWordConnectCells(slot).every((cell) => {
        const k = `${cell.r},${cell.c}`;
        return visibleCells.has(k) || nextRevealed.has(k);
      });
      if (allVisible) newlyCompleted.push(slot.word);
    }

    if (newlyCompleted.length > 0) {
      const nextFound = [...foundWords, ...newlyCompleted];
      setFoundWords(nextFound);
      if (nextFound.length === levelData.words.length) {
        const stars = calculateWordConnectStars(nextHints, bonusFound.length);
        setTimeout(() => {
          sound.win();
          setWonStars(stars);
          onComplete(level, stars, nextHints);
        }, 300);
      }
    }
  };

  const handleRestart = () => {
    sound.tap();
    setWheelLetters(levelData.letters);
    setFoundWords([]);
    setBonusFound([]);
    setRevealedCells(new Set());
    setHintsUsed(0);
    setSelectedIndices([]);
    selectedRef.current = [];
    setFeedback(null);
    setWonStars(null);
  };

  const currentWordPreview = selectedIndices.map((i) => wheelLetters[i]).join('');
  const maxDim = Math.max(levelData.rows, levelData.cols, 4);

  return (
    <div
      dir="rtl"
      className="w-full max-w-3xl mx-auto px-3 sm:px-4 pt-0 pb-4 sm:pb-5 flex flex-col min-h-dvh justify-between gap-2"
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
            توصيل الحروف · {level}
          </h1>
          <p className="text-xs text-emerald-400 font-semibold truncate">{levelData.titleAr}</p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.tap();
              setShowBonusDrawer((s) => !s);
            }}
            aria-label="الكلمات الإضافية"
            className="min-h-[44px] px-2.5 flex items-center gap-1 rounded-xl bg-[#131A26] border border-slate-800 text-xs text-cyan-300 font-semibold tabular-nums cursor-pointer hover:bg-[#1A2333]"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{bonusFound.length}</span>
          </button>

          <div className="min-h-[44px] px-2.5 flex items-center gap-1 rounded-xl bg-[#131A26] border border-slate-800 text-xs sm:text-sm text-slate-300 tabular-nums whitespace-nowrap">
            <strong dir="ltr" className="text-emerald-400">
              {foundWords.length} / {levelData.words.length}
            </strong>
          </div>
        </div>
      </header>

      {/* Bonus words drawer if toggled */}
      {showBonusDrawer && (
        <div className="rounded-xl bg-[#131A26] border border-cyan-500/35 px-3 py-2 text-xs text-slate-300 flex flex-wrap items-center gap-2">
          <span className="font-bold text-cyan-300">الكلمات الإضافية المكتشفة:</span>
          {bonusFound.length === 0 ? (
            <span className="text-slate-500">لا توجد كلمات إضافية بعد — كوّن كلمات عربية صحيحة خارج الشبكة!</span>
          ) : (
            bonusFound.map((bw) => (
              <span
                key={bw}
                className="px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-200 font-semibold"
              >
                {bw}
              </span>
            ))
          )}
        </div>
      )}

      {/* Main: Upper Interlocking Grid + Word Preview + Wheel */}
      <main className="flex-1 flex flex-col items-center justify-evenly gap-2.5 py-1">
        {/* Crossword Grid */}
        <div
          dir="rtl"
          data-testid="word-connect-grid"
          style={{
            gridTemplateColumns: `repeat(${levelData.cols}, minmax(0, 1fr))`,
            maxWidth: `${Math.min(340, levelData.cols * 54)}px`,
          }}
          className="w-full grid gap-1.5 p-2.5 rounded-2xl bg-[#111722] border border-slate-800/90 shadow-xl select-none"
        >
          {Array.from({ length: levelData.rows * levelData.cols }, (_, idx) => {
            const r = Math.floor(idx / levelData.cols);
            const c = idx % levelData.cols;
            const key = `${r},${c}`;
            const targetChar = gridCellMap.get(key);
            if (!targetChar) {
              return <div key={key} className="aspect-square" aria-hidden="true" />;
            }

            const shown = visibleCells.get(key);
            const cellSizeText = maxDim >= 7 ? 'text-base sm:text-lg' : 'text-lg sm:text-xl';

            return (
              <div
                key={key}
                className={`aspect-square rounded-xl border flex items-center justify-center font-extrabold transition-all duration-200 ${cellSizeText} ${
                  shown?.mode === 'found'
                    ? 'bg-emerald-500/22 border-emerald-400/65 text-emerald-200 shadow-sm'
                    : shown?.mode === 'hint'
                    ? 'bg-amber-500/18 border-amber-400/60 text-amber-200'
                    : 'bg-[#192232] border-slate-700/80 text-transparent'
                }`}
              >
                {shown ? shown.ch : ''}
              </div>
            );
          })}
        </div>

        {/* Live Word Preview / Feedback Banner */}
        <div className="min-h-[38px] flex items-center justify-center">
          {currentWordPreview ? (
            <div
              data-testid="word-connect-preview"
              className="px-5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 text-lg font-extrabold tracking-wide shadow-md"
            >
              {currentWordPreview}
            </div>
          ) : feedback ? (
            <div
              className={`px-4 py-1 rounded-xl border text-xs sm:text-sm font-bold ${
                feedback.tone === 'emerald'
                  ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300'
                  : feedback.tone === 'cyan'
                  ? 'bg-cyan-500/15 border-cyan-500/45 text-cyan-300'
                  : feedback.tone === 'amber'
                  ? 'bg-amber-500/15 border-amber-500/45 text-amber-300'
                  : 'bg-rose-500/15 border-rose-500/45 text-rose-300'
              }`}
            >
              {feedback.text}
            </div>
          ) : (
            <p className="text-xs text-slate-400">اسحب إصبعك بين الحروف لتكوين الكلمات</p>
          )}
        </div>

        {/* Circular Interactive Letter Wheel */}
        <div
          ref={wheelRef}
          dir="ltr"
          data-testid="word-connect-wheel"
          onPointerDown={handleWheelPointerDown}
          onPointerMove={handleWheelPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          style={{ width: WHEEL_SIZE, height: WHEEL_SIZE, touchAction: 'none' }}
          className="relative rounded-full bg-gradient-to-b from-[#162030] to-[#101724] border-2 border-slate-700/80 shadow-2xl select-none shrink-0"
        >
          {/* Connection Path SVG */}
          <svg
            viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {selectedIndices.length >= 1 && (
              <polyline
                fill="none"
                stroke="#10B981"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="0.75"
                points={[
                  ...selectedIndices.map((idx) => {
                    const p = nodePositions[idx];
                    return `${p.x},${p.y}`;
                  }),
                  ...(isDragging && pointerPos ? [`${pointerPos.x},${pointerPos.y}`] : []),
                ].join(' ')}
              />
            )}
          </svg>

          {/* Center badge / spark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-11 h-11 rounded-full bg-[#0D131E]/90 border border-slate-800 flex items-center justify-center text-emerald-400/70">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>

          {/* Letter Nodes */}
          {nodePositions.map((node) => {
            const isSelected = selectedIndices.includes(node.idx);
            return (
              <div
                key={`${node.idx}-${node.letter}`}
                data-wheel-letter={node.letter}
                style={{
                  left: `${node.x}px`,
                  top: `${node.y}px`,
                  transform: `translate(-50%, -50%) scale(${isSelected ? 1.12 : 1})`,
                }}
                className={`absolute w-13 h-13 rounded-full border-2 flex items-center justify-center text-xl font-extrabold transition-transform duration-100 pointer-events-none ${
                  isSelected
                    ? 'bg-emerald-500 border-emerald-200 text-slate-950 shadow-lg shadow-emerald-500/40'
                    : 'bg-[#1D283B] border-slate-600/80 text-slate-100 shadow-md'
                }`}
              >
                {node.letter}
              </div>
            );
          })}
        </div>
      </main>

      {/* Bottom Controls Dock */}
      <footer className="pt-2.5 pb-1 border-t border-slate-800/80">
        <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto">
          <button
            type="button"
            onClick={handleShuffleWheel}
            disabled={wonStars !== null}
            className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 transition-colors text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Shuffle className="w-4 h-4 text-sky-400" aria-hidden="true" />
            <span>خلط الحروف</span>
          </button>

          <button
            type="button"
            onClick={handleHintCell}
            disabled={wonStars !== null}
            className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 transition-colors text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Lightbulb className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>تلميح</span>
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
          metricLabel="كلمات إضافية"
          metricValue={`${bonusFound.length}`}
          onNextLevel={() => onSelectLevel(level + 1)}
          onReplay={handleRestart}
          onLevelsList={onBackToLevels}
        />
      )}
    </div>
  );
};
