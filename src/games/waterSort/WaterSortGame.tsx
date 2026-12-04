import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Plus, RotateCcw, Undo2 } from 'lucide-react';
import {
  applyPour,
  calculateWaterSortStars,
  canPour,
  generateWaterSortLevel,
  getColorDef,
  isTubeSolved,
  isWaterSortWon,
  TUBE_CAPACITY,
  type Tube,
} from './logic';
import { sound } from '../../utils/sound';
import { VictoryModal } from '../../components/VictoryModal';

interface WaterSortGameProps {
  level: number;
  onBackToLevels: () => void;
  onSelectLevel: (nextLevel: number) => void;
  onComplete: (level: number, stars: 1 | 2 | 3, moves: number) => void;
}

export const WaterSortGame: React.FC<WaterSortGameProps> = ({
  level,
  onBackToLevels,
  onSelectLevel,
  onComplete,
}) => {
  const levelData = useMemo(() => generateWaterSortLevel(level), [level]);

  const [tubes, setTubes] = useState<Tube[]>(() => levelData.tubes.map((t) => [...t]));
  const [history, setHistory] = useState<Tube[][]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [extraTubeUsed, setExtraTubeUsed] = useState(false);
  const [pouringPair, setPouringPair] = useState<{ from: number; to: number } | null>(null);
  const [wonStars, setWonStars] = useState<1 | 2 | 3 | null>(null);

  useEffect(() => {
    setTubes(levelData.tubes.map((t) => [...t]));
    setHistory([]);
    setSelectedIdx(null);
    setMoves(0);
    setExtraTubeUsed(false);
    setPouringPair(null);
    setWonStars(null);
  }, [levelData]);

  const handleTubeClick = (idx: number) => {
    if (wonStars !== null) return;

    if (selectedIdx === null) {
      if (tubes[idx].length === 0) return;
      if (isTubeSolved(tubes[idx]) && tubes[idx].length === TUBE_CAPACITY) return;
      sound.select();
      setSelectedIdx(idx);
      return;
    }

    if (selectedIdx === idx) {
      sound.tap();
      setSelectedIdx(null);
      return;
    }

    if (canPour(tubes, selectedIdx, idx)) {
      const result = applyPour(tubes, selectedIdx, idx);
      if (result) {
        sound.pour();
        setHistory((prev) => [...prev, tubes.map((t) => [...t])]);
        setTubes(result.nextTubes);
        const nextMoves = moves + 1;
        setMoves(nextMoves);
        setPouringPair({ from: selectedIdx, to: idx });
        setSelectedIdx(null);
        setTimeout(() => setPouringPair(null), 220);

        if (isWaterSortWon(result.nextTubes)) {
          const stars = calculateWaterSortStars(nextMoves, levelData.parMoves);
          setTimeout(() => {
            sound.win();
            setWonStars(stars);
            onComplete(level, stars, nextMoves);
          }, 260);
        }
      }
    } else {
      // Switch selection if tapped tube has liquid, otherwise play subtle error and deselect
      if (tubes[idx].length > 0 && !(isTubeSolved(tubes[idx]) && tubes[idx].length === TUBE_CAPACITY)) {
        sound.select();
        setSelectedIdx(idx);
      } else {
        sound.error();
        setSelectedIdx(null);
      }
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || wonStars !== null) return;
    sound.undo();
    const prev = history[history.length - 1];
    setTubes(prev);
    setHistory((h) => h.slice(0, -1));
    setSelectedIdx(null);
    setMoves((m) => Math.max(0, m - 1));
  };

  const handleAddExtraTube = () => {
    if (extraTubeUsed || wonStars !== null) return;
    sound.hint();
    setHistory((prev) => [...prev, tubes.map((t) => [...t])]);
    setTubes((prev) => [...prev, []]);
    setExtraTubeUsed(true);
    setSelectedIdx(null);
  };

  const handleRestart = () => {
    sound.tap();
    setTubes(levelData.tubes.map((t) => [...t]));
    setHistory([]);
    setSelectedIdx(null);
    setMoves(0);
    setExtraTubeUsed(false);
    setPouringPair(null);
    setWonStars(null);
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-4 sm:py-6 flex flex-col min-h-[calc(100dvh-16px)] justify-between">
      {/* Top HUD */}
      <header className="flex items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <button
          type="button"
          onClick={() => {
            sound.tap();
            onBackToLevels();
          }}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] transition-colors text-sm font-semibold cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
          <span>المراحل</span>
        </button>

        <div className="text-center">
          <h1 className="text-base sm:text-lg font-extrabold text-slate-100 tabular-nums">
            فرز الألوان · مرحلة {level}
          </h1>
        </div>

        <div className="min-h-[44px] px-3.5 flex items-center rounded-xl bg-[#131A26] border border-slate-800 text-sm text-slate-300 tabular-nums">
          <span>
            الحركات: <strong className="text-cyan-400">{moves}</strong>
          </span>
        </div>
      </header>

      {/* Playfield */}
      <main className="flex-1 flex flex-col items-center justify-center py-6 sm:py-8">
        <div
          className="flex flex-wrap items-end justify-center gap-x-3.5 gap-y-6 sm:gap-x-5 sm:gap-y-8 max-w-xl mx-auto"
          data-testid="water-sort-board"
        >
          {tubes.map((tube, idx) => {
            const isSelected = selectedIdx === idx;
            const isReceiving = pouringPair?.to === idx;
            const solved = isTubeSolved(tube) && tube.length === TUBE_CAPACITY;
            const topColor = tube.length > 0 ? getColorDef(tube[tube.length - 1]).nameAr : 'فارغ';

            return (
              <div key={idx} className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleTubeClick(idx)}
                  aria-label={`أنبوب ${idx + 1}، ${tube.length} من 4 طبقات، ${topColor}${isSelected ? '، محدد' : ''}`}
                  className={`relative w-14 sm:w-16 h-40 sm:h-44 rounded-b-[26px] rounded-t-md border-2 p-1.5 flex flex-col-reverse gap-0.5 transition-transform duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                    isSelected
                      ? '-translate-y-4 scale-105 border-cyan-400 bg-slate-900/90 shadow-lg shadow-cyan-500/20'
                      : isReceiving
                      ? 'scale-[1.03] border-emerald-400 bg-slate-900/80'
                      : solved
                      ? 'border-emerald-500/60 bg-slate-900/70'
                      : 'border-slate-600/80 bg-slate-900/60 hover:border-slate-400'
                  }`}
                >
                  {/* Glass top lip */}
                  <span
                    className="absolute -top-1.5 -left-1 -right-1 h-2 rounded-full border border-slate-500/70 bg-slate-800/80 pointer-events-none"
                    aria-hidden="true"
                  />
                  {/* Subtle glass highlight */}
                  <span
                    className="absolute top-3 bottom-4 right-1.5 w-1 rounded-full bg-white/10 pointer-events-none"
                    aria-hidden="true"
                  />

                  {tube.map((colorId, layerIdx) => {
                    const def = getColorDef(colorId);
                    const isBottom = layerIdx === 0;
                    const isTop = layerIdx === tube.length - 1;
                    return (
                      <div
                        key={layerIdx}
                        className={`w-full h-[23%] transition-all duration-200 ${
                          isBottom ? 'rounded-b-[18px]' : 'rounded-sm'
                        } ${isTop ? 'rounded-t-sm' : ''}`}
                        style={{
                          background: `linear-gradient(180deg, ${def.lightHex} 0%, ${def.hex} 100%)`,
                          boxShadow: isTop ? 'inset 0 2px 3px rgba(255,255,255,0.28)' : undefined,
                        }}
                      />
                    );
                  })}
                </button>

                <div className="h-5 flex items-center justify-center">
                  {solved ? (
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-600 tabular-nums">{idx + 1}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Bottom Controls Dock */}
      <footer className="pt-3 pb-2 border-t border-slate-800/80">
        <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0 || wonStars !== null}
            className="min-h-[48px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm font-semibold cursor-pointer"
          >
            <Undo2 className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <span>تراجع</span>
          </button>

          <button
            type="button"
            onClick={handleAddExtraTube}
            disabled={extraTubeUsed || wonStars !== null}
            className="min-h-[48px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>أنبوب إضافي</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="min-h-[48px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] transition-colors text-sm font-semibold cursor-pointer"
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
          metricLabel="الحركات"
          metricValue={`${moves}`}
          onNextLevel={() => onSelectLevel(level + 1)}
          onReplay={handleRestart}
          onLevelsList={onBackToLevels}
        />
      )}
    </div>
  );
};
