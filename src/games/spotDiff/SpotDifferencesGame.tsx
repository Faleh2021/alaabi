import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, RotateCcw } from 'lucide-react';
import {
  calculateSpotDiffStars,
  checkSpotTap,
  generateSpotDiffLevel,
} from './logic';
import { SpotSceneSvg } from './SpotSceneSvg';
import { sound } from '../../utils/sound';
import { VictoryModal } from '../../components/VictoryModal';

interface SpotDifferencesGameProps {
  level: number;
  onBackToLevels: () => void;
  onSelectLevel: (nextLevel: number) => void;
  onComplete: (level: number, stars: 1 | 2 | 3, mistakes: number) => void;
}

export const SpotDifferencesGame: React.FC<SpotDifferencesGameProps> = ({
  level,
  onBackToLevels,
  onSelectLevel,
  onComplete,
}) => {
  const levelData = useMemo(() => generateSpotDiffLevel(level), [level]);

  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintSpotId, setHintSpotId] = useState<string | null>(null);
  const [wrongTap, setWrongTap] = useState<{ x: number; y: number } | null>(null);
  const [lastFoundLabel, setLastFoundLabel] = useState<string | null>(null);
  const [wonStars, setWonStars] = useState<1 | 2 | 3 | null>(null);

  useEffect(() => {
    setFoundIds([]);
    setMistakes(0);
    setHintsUsed(0);
    setHintSpotId(null);
    setWrongTap(null);
    setLastFoundLabel(null);
    setWonStars(null);
  }, [levelData]);

  const handleTapCoord = (vx: number, vy: number) => {
    if (wonStars !== null) return;
    const hit = checkSpotTap(vx, vy, levelData.diffs, foundIds);

    if (!hit) {
      sound.error();
      setMistakes((m) => m + 1);
      setWrongTap({ x: vx, y: vy });
      setTimeout(() => setWrongTap(null), 450);
      return;
    }

    sound.diffFound();
    const nextFound = [...foundIds, hit.id];
    setFoundIds(nextFound);
    setLastFoundLabel(hit.labelAr);
    if (hintSpotId === hit.id) {
      setHintSpotId(null);
    }

    if (nextFound.length === levelData.diffs.length) {
      const stars = calculateSpotDiffStars(mistakes, hintsUsed);
      setTimeout(() => {
        sound.win();
        setWonStars(stars);
        onComplete(level, stars, mistakes);
      }, 340);
    }
  };

  const handleHint = () => {
    if (wonStars !== null) return;
    const nextSpot = levelData.diffs.find((s) => !foundIds.includes(s.id));
    if (!nextSpot) return;
    sound.hint();
    setHintsUsed((h) => h + 1);
    setHintSpotId(nextSpot.id);
  };

  const handleRestart = () => {
    sound.tap();
    setFoundIds([]);
    setMistakes(0);
    setHintsUsed(0);
    setHintSpotId(null);
    setWrongTap(null);
    setLastFoundLabel(null);
    setWonStars(null);
  };

  return (
    <div
      dir="rtl"
      className="w-full max-w-5xl mx-auto px-3 sm:px-4 py-3 sm:py-5 flex flex-col min-h-[calc(100dvh-16px)] justify-between gap-2.5"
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
            اكتشف الاختلافات · {level}
          </h1>
          <p className="text-xs text-amber-400 font-semibold truncate">{levelData.titleAr}</p>
        </div>

        <div className="min-h-[44px] px-3 flex items-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-xs sm:text-sm text-slate-300 tabular-nums whitespace-nowrap shrink-0">
          <span className="text-slate-400">المكتشفة:</span>
          <strong dir="ltr" className="text-amber-400">
            {foundIds.length} / {levelData.diffs.length}
          </strong>
        </div>
      </header>

      {/* Dual Comparison Panels */}
      <main className="flex-1 flex flex-col items-center justify-center gap-2.5 py-1">
        <div className="min-h-[26px] flex items-center justify-center text-xs">
          {lastFoundLabel ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>تم العثور على: {lastFoundLabel}</span>
            </span>
          ) : (
            <span className="text-slate-400">
              اضغط على موضع الاختلاف في أي من اللوحتين
            </span>
          )}
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-3 max-w-4xl">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between px-1 text-xs font-semibold text-slate-400">
              <span>اللوحة الأصلية</span>
              <span className="text-slate-500">أ</span>
            </div>
            <SpotSceneSvg
              levelData={levelData}
              isModified={false}
              foundIds={foundIds}
              hintSpotId={hintSpotId}
              wrongTap={wrongTap}
              onTapCoord={handleTapCoord}
              testId="spot-panel-original"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between px-1 text-xs font-semibold text-slate-400">
              <span>اللوحة المعدّلة</span>
              <span className="text-slate-500">ب</span>
            </div>
            <SpotSceneSvg
              levelData={levelData}
              isModified={true}
              foundIds={foundIds}
              hintSpotId={hintSpotId}
              wrongTap={wrongTap}
              onTapCoord={handleTapCoord}
              testId="spot-panel-modified"
            />
          </div>
        </div>
      </main>

      {/* Bottom Controls Dock */}
      <footer className="pt-2.5 pb-1 border-t border-slate-800/80">
        <div className="grid grid-cols-2 gap-2.5 max-w-sm mx-auto">
          <button
            type="button"
            onClick={handleHint}
            disabled={wonStars !== null || foundIds.length === levelData.diffs.length}
            className="min-h-[48px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 transition-colors text-sm font-semibold cursor-pointer"
          >
            <Lightbulb className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>تلميح</span>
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
          metricLabel="المحاولات الخاطئة"
          metricValue={`${mistakes}`}
          onNextLevel={() => onSelectLevel(level + 1)}
          onReplay={handleRestart}
          onLevelsList={onBackToLevels}
        />
      )}
    </div>
  );
};
