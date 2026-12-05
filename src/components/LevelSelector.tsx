import React from 'react';
import { ArrowRight, Lock, Play, Star } from 'lucide-react';
import type { GameMeta, GameProgress } from '../types/game';
import { getGameSummary } from '../utils/storage';
import { GameIcon } from './GameIcon';

interface LevelSelectorProps {
  game: GameMeta;
  progress: GameProgress;
  onSelectLevel: (level: number) => void;
  onBack: () => void;
}

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  game,
  progress,
  onSelectLevel,
  onBack,
}) => {
  const { completedCount, totalStars, maxStars } = getGameSummary(progress);
  const resumeLevel = progress.unlockedLevel;

  return (
    <div dir="rtl" className="w-full max-w-4xl mx-auto px-4 pt-0 pb-6 sm:pb-8 text-right">
      <header className="app-topbar-sticky -mx-4 px-4 flex items-center justify-between gap-3 mb-6 border-b border-slate-800/80">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-1.5 min-h-[46px] min-w-[46px] px-3.5 py-2.5 rounded-xl bg-[#182234] border border-slate-700/90 text-slate-100 shadow-sm hover:bg-[#1F2C42] hover:border-slate-600 active:scale-[0.97] transition-all text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
        >
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>الرئيسية</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-slate-400 tabular-nums">
          <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
            <Star className="w-4 h-4 fill-amber-400" aria-hidden="true" />
            <span dir="ltr">
              {totalStars} / {maxStars}
            </span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <span dir="ltr">{completedCount} / {game.totalLevels}</span> مرحلة
          </span>
        </div>
      </header>

      <section className="rounded-2xl bg-[#131A26] border border-slate-800/90 p-5 sm:p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <GameIcon id={game.id} accent={game.accent} className="w-14 h-14" />
            <div>
              <h1 className="text-2xl font-extrabold text-slate-100">{game.titleAr}</h1>
              <p className="mt-1 text-sm text-slate-400 leading-relaxed max-w-xl">
                {game.descriptionAr}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-start="true"
            onClick={() => onSelectLevel(resumeLevel)}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-base hover:bg-emerald-400 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-slate-950" aria-hidden="true" />
            <span className="tabular-nums">متابعة اللعب · مرحلة {resumeLevel}</span>
          </button>
        </div>
      </section>

      <section aria-label="قائمة المراحل">
        <h2 className="text-base font-bold text-slate-300 mb-3">اختر المرحلة</h2>
        <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-6 gap-2.5 sm:gap-3">
          {Array.from({ length: game.totalLevels }, (_, i) => {
            const levelNum = i + 1;
            const isUnlocked = levelNum <= progress.unlockedLevel;
            const stats = progress.completedLevels[levelNum];
            const isCurrent = levelNum === progress.unlockedLevel && !stats;

            return (
              <button
                key={levelNum}
                type="button"
                disabled={!isUnlocked}
                onClick={() => onSelectLevel(levelNum)}
                aria-label={
                  isUnlocked
                    ? `المرحلة ${levelNum}${stats ? `، ${stats.stars} نجوم` : ''}`
                    : `المرحلة ${levelNum} مغلقة`
                }
                className={`relative min-h-[64px] sm:min-h-[72px] rounded-xl border flex flex-col items-center justify-center gap-1.5 p-2 transition-all ${
                  !isUnlocked
                    ? 'bg-[#0F141F] border-slate-800/60 text-slate-600 cursor-not-allowed'
                    : isCurrent
                    ? 'bg-[#1A2333] border-emerald-500/70 text-slate-100 hover:bg-emerald-500/15 cursor-pointer'
                    : stats
                    ? 'bg-[#131A26] border-slate-700/80 text-slate-100 hover:border-cyan-500/60 hover:bg-[#1A2333] cursor-pointer'
                    : 'bg-[#131A26] border-slate-800 text-slate-200 hover:border-slate-600 hover:bg-[#1A2333] cursor-pointer'
                }`}
              >
                <span className="text-lg font-bold tabular-nums leading-none">{levelNum}</span>
                {!isUnlocked ? (
                  <Lock className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                ) : (
                  <div className="flex items-center gap-0.5" aria-hidden="true">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3 h-3 ${
                          stats && s <= stats.stars
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
