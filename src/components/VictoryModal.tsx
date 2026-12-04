import React from 'react';
import { ArrowLeft, Grid, RotateCcw, Star } from 'lucide-react';

interface VictoryModalProps {
  level: number;
  maxLevels: number;
  stars: 1 | 2 | 3;
  metricLabel: string;
  metricValue: string;
  onNextLevel: () => void;
  onReplay: () => void;
  onLevelsList: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  level,
  maxLevels,
  stars,
  metricLabel,
  metricValue,
  onNextLevel,
  onReplay,
  onLevelsList,
}) => {
  const title = stars === 3 ? 'أداء متقن!' : stars === 2 ? 'أحسنت!' : 'تم اجتياز المرحلة!';
  const hasNext = level < maxLevels;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-[#131A26] border border-slate-700/70 p-6 text-center shadow-2xl animate-modal-pop">
        <div className="flex items-center justify-center gap-3 mb-4" aria-label={`حصلت على ${stars} من 3 نجوم`}>
          {[1, 2, 3].map((idx) => {
            const earned = idx <= stars;
            return (
              <Star
                key={idx}
                className={`w-10 h-10 transition-transform ${
                  idx === 2 ? '-translate-y-1.5 w-12 h-12' : ''
                } ${earned ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`}
                aria-hidden="true"
              />
            );
          })}
        </div>

        <h2 id="victory-title" className="text-2xl font-extrabold text-slate-100">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-400 tabular-nums">
          المرحلة {level} مكتملة · {metricLabel}: <span className="text-slate-200 font-semibold">{metricValue}</span>
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          {hasNext && (
            <button
              type="button"
              data-start="true"
              onClick={onNextLevel}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-base hover:bg-emerald-400 active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>المرحلة التالية</span>
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl bg-[#1A2333] border border-slate-700/70 text-slate-200 font-semibold text-sm hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>إعادة</span>
            </button>

            <button
              type="button"
              onClick={onLevelsList}
              className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl bg-[#1A2333] border border-slate-700/70 text-slate-200 font-semibold text-sm hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Grid className="w-4 h-4" aria-hidden="true" />
              <span>المراحل</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
