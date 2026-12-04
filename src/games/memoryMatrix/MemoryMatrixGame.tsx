import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Eye, RotateCcw, X } from 'lucide-react';
import {
  calculateMemoryStars,
  computeMemoryAccuracy,
  evaluateMemoryTap,
  generateMemoryMatrixLevel,
  MEMORY_SYMBOLS,
} from './logic';
import { MemorySymbolIcon } from './MemorySymbolIcon';
import { sound } from '../../utils/sound';
import { VictoryModal } from '../../components/VictoryModal';

interface MemoryMatrixGameProps {
  level: number;
  onBackToLevels: () => void;
  onSelectLevel: (nextLevel: number) => void;
  onComplete: (level: number, stars: 1 | 2 | 3, mistakes: number) => void;
}

type Phase = 'memorize' | 'recall';

export const MemoryMatrixGame: React.FC<MemoryMatrixGameProps> = ({
  level,
  onBackToLevels,
  onSelectLevel,
  onComplete,
}) => {
  const levelData = useMemo(() => generateMemoryMatrixLevel(level), [level]);

  const [phase, setPhase] = useState<Phase>('memorize');
  const [seqPreviewStep, setSeqPreviewStep] = useState<number>(-1);
  const [foundIndices, setFoundIndices] = useState<number[]>([]);
  const [flashMissIdx, setFlashMissIdx] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [replaysUsed, setReplaysUsed] = useState(0);
  const [wonStars, setWonStars] = useState<1 | 2 | 3 | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const startMemorizePhase = useCallback(() => {
    clearTimers();
    setPhase('memorize');

    if (levelData.ordered) {
      const stepMs = Math.max(280, Math.floor((levelData.memorizeMs - 300) / levelData.targetSequence.length));
      levelData.targetSequence.forEach((_, idx) => {
        const t = window.setTimeout(() => {
          setSeqPreviewStep(idx);
          sound.matrixTone(idx);
        }, idx * stepMs + 180);
        timersRef.current.push(t);
      });
      const endT = window.setTimeout(() => {
        setSeqPreviewStep(-1);
        setPhase('recall');
      }, levelData.targetSequence.length * stepMs + 560);
      timersRef.current.push(endT);
    } else {
      setSeqPreviewStep(-1);
      const endT = window.setTimeout(() => {
        setPhase('recall');
      }, levelData.memorizeMs);
      timersRef.current.push(endT);
    }
  }, [clearTimers, levelData]);

  useEffect(() => {
    setFoundIndices([]);
    setFlashMissIdx(null);
    setMistakes(0);
    setReplaysUsed(0);
    setWonStars(null);
    startMemorizePhase();
    return () => clearTimers();
  }, [clearTimers, levelData, startMemorizePhase]);

  const handleCellTap = (cellIdx: number) => {
    if (phase !== 'recall' || wonStars !== null) return;

    const verdict = evaluateMemoryTap(
      cellIdx,
      levelData.targetSequence,
      foundIndices,
      levelData.ordered
    );

    if (verdict === 'already') return;

    if (verdict === 'miss') {
      sound.error();
      setMistakes((m) => m + 1);
      setFlashMissIdx(cellIdx);
      const t = window.setTimeout(() => setFlashMissIdx(null), 420);
      timersRef.current.push(t);
      return;
    }

    const nextFound = [...foundIndices, cellIdx];
    sound.matrixTone(nextFound.length - 1);
    setFoundIndices(nextFound);

    if (nextFound.length === levelData.targetSequence.length) {
      const stars = calculateMemoryStars(mistakes, replaysUsed);
      const t = window.setTimeout(() => {
        sound.win();
        setWonStars(stars);
        onComplete(level, stars, mistakes);
      }, 300);
      timersRef.current.push(t);
    }
  };

  const handleReplayPattern = () => {
    if (phase !== 'recall' || replaysUsed >= levelData.maxReplays || wonStars !== null) return;
    sound.hint();
    setReplaysUsed((r) => r + 1);
    startMemorizePhase();
  };

  const handleRestart = () => {
    sound.tap();
    setFoundIndices([]);
    setFlashMissIdx(null);
    setMistakes(0);
    setReplaysUsed(0);
    setWonStars(null);
    startMemorizePhase();
  };

  const accuracy = computeMemoryAccuracy(foundIndices.length, mistakes);
  const replaysLeft = Math.max(0, levelData.maxReplays - replaysUsed);

  return (
    <div
      dir="rtl"
      className="w-full max-w-3xl mx-auto px-3 sm:px-4 py-3 sm:py-5 flex flex-col min-h-[calc(100dvh-16px)] justify-between gap-2.5"
    >
      {/* Top HUD */}
      <header className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
        <button
          type="button"
          onClick={() => {
            sound.tap();
            onBackToLevels();
          }}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] transition-colors text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
          <span>المراحل</span>
        </button>

        <div className="text-center min-w-0">
          <h1 className="text-sm sm:text-lg font-extrabold text-slate-100 tabular-nums truncate">
            مصفوفة الذاكرة · {level}
          </h1>
          <p className="text-xs text-violet-400 font-semibold truncate">{levelData.titleAr}</p>
        </div>

        <div className="min-h-[44px] px-3 flex items-center gap-2 rounded-xl bg-[#131A26] border border-slate-800 text-xs sm:text-sm text-slate-300 tabular-nums whitespace-nowrap shrink-0">
          <strong dir="ltr" className="text-violet-400">
            {foundIndices.length} / {levelData.targetSequence.length}
          </strong>
          <span className="text-slate-600">·</span>
          <span dir="ltr" className="text-emerald-400 font-semibold">
            {accuracy}%
          </span>
        </div>
      </header>

      {/* Main Matrix Board */}
      <main className="flex-1 flex flex-col items-center justify-center gap-4 py-2">
        <p
          data-testid="memory-phase-banner"
          className={`text-xs sm:text-sm font-bold text-center transition-colors ${
            phase === 'memorize' ? 'text-violet-300' : 'text-emerald-300'
          }`}
        >
          {phase === 'memorize'
            ? levelData.ordered
              ? 'احفظ مواضع الرموز وتسلسلها الرقمي...'
              : 'احفظ مواضع الرموز المضيئة...'
            : levelData.ordered
            ? 'اضغط مربعات الرموز بالترتيب الذي ظهر!'
            : 'اضغط على جميع مربعات الرموز التي ظهرت'}
        </p>

        <div
          dir="ltr"
          data-testid="memory-matrix-board"
          style={{
            gridTemplateColumns: `repeat(${levelData.size}, minmax(0, 1fr))`,
          }}
          className="w-full max-w-[350px] sm:max-w-[410px] aspect-square grid gap-2 p-3 rounded-2xl bg-[#131A26] border border-slate-800 shadow-2xl select-none"
        >
          {Array.from({ length: levelData.size * levelData.size }, (_, idx) => {
            const targetPos = levelData.targetSequence.indexOf(idx);
            const isTarget = targetPos !== -1;
            const symbolId = isTarget ? levelData.targetSymbols[targetPos] : null;
            const symbolDef = symbolId ? MEMORY_SYMBOLS[symbolId] : null;
            const isFound = foundIndices.includes(idx);
            const isMissed = flashMissIdx === idx;

            const showInMemorize =
              phase === 'memorize' &&
              isTarget &&
              (!levelData.ordered || seqPreviewStep === targetPos || targetPos < seqPreviewStep);

            const isCurrentlyActiveStep =
              phase === 'memorize' && levelData.ordered && seqPreviewStep === targetPos;

            const iconSizeClass =
              levelData.size >= 6
                ? 'w-5 h-5 sm:w-6 sm:h-6'
                : levelData.size === 5
                ? 'w-6 h-6 sm:w-7 sm:h-7'
                : 'w-7 h-7 sm:w-8 sm:h-8';

            return (
              <button
                key={idx}
                type="button"
                disabled={phase === 'memorize'}
                onClick={() => handleCellTap(idx)}
                aria-label={
                  (showInMemorize || isFound) && symbolDef
                    ? `مربع ${idx + 1} · ${symbolDef.labelAr}`
                    : `مربع ${idx + 1}`
                }
                className={`relative rounded-xl border-2 flex items-center justify-center font-extrabold transition-all duration-150 ${
                  phase === 'recall' ? 'cursor-pointer active:scale-95' : 'cursor-default'
                } ${
                  isCurrentlyActiveStep
                    ? 'bg-[#1D2D44] border-cyan-300 text-cyan-200 scale-105 shadow-lg shadow-cyan-500/30'
                    : showInMemorize && symbolDef
                    ? `${symbolDef.glowClass} ${symbolDef.colorClass} shadow-md`
                    : isFound && symbolDef
                    ? `bg-emerald-500/18 border-emerald-400/80 ${symbolDef.colorClass}`
                    : isMissed
                    ? 'bg-rose-500/25 border-rose-400 text-rose-300 scale-95'
                    : 'bg-[#182131] border-slate-700/80 text-transparent hover:border-slate-500'
                }`}
              >
                {(showInMemorize || isFound) && symbolId ? (
                  <>
                    <MemorySymbolIcon symbol={symbolId} className={iconSizeClass} />
                    {levelData.ordered && (
                      <span className="absolute top-1 left-1 min-w-[16px] h-4 px-1 rounded bg-slate-950/80 text-[10px] font-extrabold text-slate-100 flex items-center justify-center tabular-nums leading-none">
                        {targetPos + 1}
                      </span>
                    )}
                    {isFound && (
                      <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow">
                        <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                      </span>
                    )}
                  </>
                ) : isMissed ? (
                  <X className="w-5 h-5 sm:w-6 sm:h-6 text-rose-300" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </main>

      {/* Bottom Controls Dock */}
      <footer className="pt-2.5 pb-1 border-t border-slate-800/80">
        <div className="grid grid-cols-2 gap-2.5 max-w-sm mx-auto">
          <button
            type="button"
            onClick={handleReplayPattern}
            disabled={phase !== 'recall' || replaysLeft === 0 || wonStars !== null}
            className="min-h-[48px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 transition-colors text-xs sm:text-sm font-semibold cursor-pointer tabular-nums"
          >
            <Eye className="w-4 h-4 text-violet-400" aria-hidden="true" />
            <span>إعادة العرض ({replaysLeft})</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="min-h-[48px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] transition-colors text-xs sm:text-sm font-semibold cursor-pointer"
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
          metricLabel="الدقة"
          metricValue={`${accuracy}%`}
          onNextLevel={() => onSelectLevel(level + 1)}
          onReplay={handleRestart}
          onLevelsList={onBackToLevels}
        />
      )}
    </div>
  );
};
