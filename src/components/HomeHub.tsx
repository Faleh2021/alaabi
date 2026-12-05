import React from 'react';
import { ChevronLeft, Star, Trophy, Volume2, VolumeX } from 'lucide-react';
import {
  ACTIVE_GAMES_COUNT,
  GAMES_REGISTRY,
  TOTAL_AVAILABLE_LEVELS,
  UPCOMING_GAMES_COUNT,
} from '../data/gamesRegistry';
import type { ActiveGameId, AllGamesProgress, AppSettings } from '../types/game';
import { getGameSummary, getGlobalSummary } from '../utils/storage';
import { GameIcon } from './GameIcon';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeHubProps {
  progress: AllGamesProgress;
  settings: AppSettings;
  onToggleSound: () => void;
  onSelectGame: (gameId: ActiveGameId) => void;
}

export const HomeHub: React.FC<HomeHubProps> = ({
  progress,
  settings,
  onToggleSound,
  onSelectGame,
}) => {
  const { totalCompleted, totalStars } = getGlobalSummary(progress);

  return (
    <div dir="rtl" className="w-full max-w-6xl mx-auto px-4 pt-0 pb-6 sm:pb-8 text-right">
      <header className="app-topbar-sticky -mx-4 px-4 flex flex-wrap items-center justify-between gap-3 mb-6 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#131A26] border border-slate-700/80 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="8" height="8" rx="2" fill="#10B981" />
              <rect x="13" y="3" width="8" height="8" rx="2" fill="#06B6D4" />
              <rect x="3" y="13" width="8" height="8" rx="2" fill="#F59E0B" />
              <rect x="13" y="13" width="8" height="8" rx="2" fill="#EF4444" />
            </svg>
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-slate-100 tracking-tight whitespace-nowrap">
            ألعابي <span className="text-slate-500 font-semibold text-sm sm:text-base">| alaabi</span>
          </h1>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-300 tabular-nums whitespace-nowrap">
            <span className="inline-flex items-center gap-1 font-semibold text-amber-400">
              <Star className="w-4 h-4 fill-amber-400" aria-hidden="true" />
              <span>{totalStars}</span>
              <span className="hidden sm:inline">نجمة</span>
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-slate-300">
              <Trophy className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span dir="ltr">
                {totalCompleted} / {TOTAL_AVAILABLE_LEVELS}
              </span>
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={settings.soundEnabled ? 'كتم المؤثرات الصوتية' : 'تفعيل المؤثرات الصوتية'}
            aria-pressed={settings.soundEnabled}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#131A26] border border-slate-800 text-slate-300 hover:text-slate-100 hover:bg-[#1A2333] transition-colors cursor-pointer"
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-500" aria-hidden="true" />
            )}
          </button>

          <PWAInstallButton />
        </div>
      </header>

      <main>
        <div className="mb-5 text-right">
          <h2 className="text-lg sm:text-xl font-bold text-slate-100">مكتبة الألغاز الذهنية</h2>
          <p className="text-sm text-slate-400 mt-0.5 leading-relaxed">
            {UPCOMING_GAMES_COUNT > 0
              ? `${ACTIVE_GAMES_COUNT} ألعاب متكاملة متاحة الآن بدون إنترنت، و${UPCOMING_GAMES_COUNT} ألعاب إضافية في التحديثات القادمة.`
              : `${ACTIVE_GAMES_COUNT} ${ACTIVE_GAMES_COUNT >= 3 && ACTIVE_GAMES_COUNT <= 10 ? 'ألعاب' : 'لعبة'} متكاملة متاحة الآن بدون إنترنت بإجمالي ${TOTAL_AVAILABLE_LEVELS} مرحلة.`}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {GAMES_REGISTRY.map((game) => {
            if (!game.active) {
              return (
                <div
                  key={game.id}
                  dir="rtl"
                  aria-disabled="true"
                  className="w-full text-right rounded-2xl bg-[#101520] border border-slate-800/60 p-5 flex flex-col items-stretch justify-between opacity-75"
                >
                  <div className="w-full">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <GameIcon id={game.id} accent={game.accent} />
                      <span className="text-xs font-semibold text-slate-500 pt-1 shrink-0">قريباً</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-300 text-right">{game.titleAr}</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed text-right">
                      {game.subtitleAr}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-800/60 w-full flex items-center justify-between text-xs text-slate-500">
                    <span>٣٠ مرحلة مخططة</span>
                    <span>قيد التطوير</span>
                  </div>
                </div>
              );
            }

            const gameId = game.id as ActiveGameId;
            const gp = progress[gameId];
            const summary = getGameSummary(gp);
            const pct = Math.round((summary.completedCount / game.totalLevels) * 100);

            return (
              <button
                key={game.id}
                type="button"
                dir="rtl"
                onClick={() => onSelectGame(gameId)}
                className="group w-full text-right rounded-2xl bg-[#131A26] border border-slate-800 hover:border-emerald-500/50 hover:bg-[#161F2E] p-5 flex flex-col items-stretch justify-between transition-all active:scale-[0.99] cursor-pointer"
              >
                <div className="w-full">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <GameIcon id={game.id} accent={game.accent} />
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 tabular-nums pt-1 shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400" aria-hidden="true" />
                      {summary.totalStars}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-100 group-hover:text-emerald-300 transition-colors text-right">
                    {game.titleAr}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed text-right">
                    {game.subtitleAr}
                  </p>
                </div>

                <div className="mt-5 w-full">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2 tabular-nums">
                    <span>
                      <span dir="ltr">{summary.completedCount} / {game.totalLevels}</span> مرحلة
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold whitespace-nowrap">
                      <span>{summary.completedCount > 0 ? `متابعة (${gp.unlockedLevel})` : 'ابدأ اللعب'}</span>
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
