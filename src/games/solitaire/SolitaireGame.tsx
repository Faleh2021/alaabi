import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react';
import {
  calculateSolitaireStars,
  canAutoComplete,
  canPlaceOnFoundation,
  canPlaceOnTableau,
  dealSolitaireLevel,
  drawFromStock,
  findSolitaireHint,
  formatRank,
  getSolitaireLevelMeta,
  getValidDropTargets,
  isSolitaireWon,
  moveFoundationToTableau,
  moveTableauToFoundation,
  moveTableauToTableau,
  moveWasteToFoundation,
  moveWasteToTableau,
  stepAutoComplete,
  type SolitaireCard,
  type SolitaireHint,
  type SolitaireState,
} from './logic';
import { PlayingCardFace } from './PlayingCardFace';
import { sound } from '../../utils/sound';
import { VictoryModal } from '../../components/VictoryModal';

interface SolitaireGameProps {
  level: number;
  onBackToLevels: () => void;
  onSelectLevel: (nextLevel: number) => void;
  onComplete: (level: number, stars: 1 | 2 | 3, moves: number) => void;
}

type Selection =
  | { source: 'waste' }
  | { source: 'foundation'; foundationIdx: number }
  | { source: 'tableau'; colIdx: number; cardIdx: number };

export const SolitaireGame: React.FC<SolitaireGameProps> = ({
  level,
  onBackToLevels,
  onSelectLevel,
  onComplete,
}) => {
  const meta = useMemo(() => getSolitaireLevelMeta(level), [level]);

  const [state, setState] = useState<SolitaireState>(() => dealSolitaireLevel(level));
  const [history, setHistory] = useState<SolitaireState[]>([]);
  const [drawCount, setDrawCount] = useState<1 | 3>(meta.defaultDrawCount);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [hint, setHint] = useState<SolitaireHint | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [isAutoCompleting, setIsAutoCompleting] = useState(false);
  const [wonStars, setWonStars] = useState<1 | 2 | 3 | null>(null);

  useEffect(() => {
    setState(dealSolitaireLevel(level));
    setHistory([]);
    setDrawCount(meta.defaultDrawCount);
    setSelection(null);
    setHint(null);
    setHintsUsed(0);
    setSeconds(0);
    setIsAutoCompleting(false);
    setWonStars(null);
  }, [level, meta.defaultDrawCount]);

  useEffect(() => {
    if (wonStars !== null) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [wonStars]);

  const validTargets = useMemo(() => getValidDropTargets(state, selection), [selection, state]);

  const finishIfWon = useCallback(
    (next: SolitaireState) => {
      if (isSolitaireWon(next)) {
        setIsAutoCompleting(false);
        const stars = calculateSolitaireStars(next.moves, meta.parMoves, hintsUsed);
        setTimeout(() => {
          sound.win();
          setWonStars(stars);
          onComplete(level, stars, next.moves);
        }, 260);
      }
    },
    [hintsUsed, level, meta.parMoves, onComplete]
  );

  const commitState = useCallback(
    (next: SolitaireState, sfx: 'flip' | 'place' = 'place') => {
      setHistory((prev) => [...prev, state]);
      setState(next);
      setSelection(null);
      setHint(null);
      if (sfx === 'flip') sound.cardFlip();
      else sound.cardPlace();
      finishIfWon(next);
    },
    [finishIfWon, state]
  );

  // Auto-complete loop when triggered
  useEffect(() => {
    if (!isAutoCompleting || wonStars !== null) return;
    const timer = setTimeout(() => {
      const next = stepAutoComplete(state);
      if (next) {
        sound.cardPlace();
        setState(next);
        finishIfWon(next);
      } else {
        setIsAutoCompleting(false);
      }
    }, 85);
    return () => clearTimeout(timer);
  }, [finishIfWon, isAutoCompleting, state, wonStars]);

  const handleStockTap = () => {
    if (wonStars !== null || isAutoCompleting) return;
    const next = drawFromStock(state, drawCount);
    if (next === state) return;
    commitState(next, 'flip');
  };

  const tryQuickSend = (sel: Selection): boolean => {
    if (sel.source === 'waste') {
      const top = state.waste[state.waste.length - 1];
      if (!top) return false;
      for (let f = 0; f < 4; f++) {
        if (canPlaceOnFoundation(top, state.foundations[f])) {
          const next = moveWasteToFoundation(state, f);
          if (next) {
            commitState(next);
            return true;
          }
        }
      }
      for (let c = 0; c < 7; c++) {
        if (canPlaceOnTableau(top, state.tableau[c])) {
          const next = moveWasteToTableau(state, c);
          if (next) {
            commitState(next);
            return true;
          }
        }
      }
    } else if (sel.source === 'tableau') {
      const col = state.tableau[sel.colIdx];
      const isTop = sel.cardIdx === col.length - 1;
      const card = col[sel.cardIdx];
      if (!card || !card.faceUp) return false;
      if (isTop) {
        for (let f = 0; f < 4; f++) {
          if (canPlaceOnFoundation(card, state.foundations[f])) {
            const next = moveTableauToFoundation(state, sel.colIdx, f);
            if (next) {
              commitState(next);
              return true;
            }
          }
        }
      }
      for (let t = 0; t < 7; t++) {
        if (t === sel.colIdx) continue;
        if (canPlaceOnTableau(card, state.tableau[t])) {
          const next = moveTableauToTableau(state, sel.colIdx, sel.cardIdx, t);
          if (next) {
            commitState(next);
            return true;
          }
        }
      }
    }
    return false;
  };

  const handleWasteTap = () => {
    if (wonStars !== null || isAutoCompleting || state.waste.length === 0) return;
    if (selection?.source === 'waste') {
      if (!tryQuickSend(selection)) {
        sound.tap();
        setSelection(null);
      }
      return;
    }
    sound.select();
    setSelection({ source: 'waste' });
  };

  const handleFoundationTap = (fIdx: number) => {
    if (wonStars !== null || isAutoCompleting) return;

    if (selection) {
      if (selection.source === 'waste') {
        const next = moveWasteToFoundation(state, fIdx);
        if (next) {
          commitState(next);
          return;
        }
      } else if (selection.source === 'tableau') {
        const next = moveTableauToFoundation(state, selection.colIdx, fIdx);
        if (next) {
          commitState(next);
          return;
        }
      } else if (selection.source === 'foundation' && selection.foundationIdx === fIdx) {
        sound.tap();
        setSelection(null);
        return;
      }
    }

    if (state.foundations[fIdx].length > 0) {
      sound.select();
      setSelection({ source: 'foundation', foundationIdx: fIdx });
    } else {
      sound.error();
      setSelection(null);
    }
  };

  const handleTableauTap = (colIdx: number, cardIdx?: number) => {
    if (wonStars !== null || isAutoCompleting) return;
    const col = state.tableau[colIdx];

    if (selection) {
      if (selection.source === 'waste') {
        const next = moveWasteToTableau(state, colIdx);
        if (next) {
          commitState(next);
          return;
        }
      } else if (selection.source === 'foundation') {
        const next = moveFoundationToTableau(state, selection.foundationIdx, colIdx);
        if (next) {
          commitState(next);
          return;
        }
      } else if (selection.source === 'tableau') {
        if (selection.colIdx === colIdx && selection.cardIdx === cardIdx) {
          if (!tryQuickSend(selection)) {
            sound.tap();
            setSelection(null);
          }
          return;
        }
        const next = moveTableauToTableau(state, selection.colIdx, selection.cardIdx, colIdx);
        if (next) {
          commitState(next);
          return;
        }
      }
    }

    if (col.length === 0) {
      setSelection(null);
      return;
    }
    const targetIdx = cardIdx ?? col.length - 1;
    const targetCard = col[targetIdx];
    if (!targetCard || !targetCard.faceUp) {
      sound.error();
      return;
    }
    sound.select();
    setSelection({ source: 'tableau', colIdx, cardIdx: targetIdx });
  };

  const handleUndo = () => {
    if (history.length === 0 || wonStars !== null || isAutoCompleting) return;
    sound.undo();
    const prev = history[history.length - 1];
    setState(prev);
    setHistory((h) => h.slice(0, -1));
    setSelection(null);
    setHint(null);
  };

  const handleHint = () => {
    if (wonStars !== null || isAutoCompleting) return;
    const h = findSolitaireHint(state);
    if (h) {
      sound.hint();
      setHintsUsed((n) => n + 1);
      setHint(h);
    } else {
      sound.error();
    }
  };

  const handleRestart = () => {
    sound.tap();
    setState(dealSolitaireLevel(level));
    setHistory([]);
    setSelection(null);
    setHint(null);
    setHintsUsed(0);
    setSeconds(0);
    setIsAutoCompleting(false);
    setWonStars(null);
  };

  const showAutoCompleteBtn = canAutoComplete(state) && !isAutoCompleting;
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  // Top 1..3 fanned waste cards (last card is interactive top)
  const visibleWaste = useMemo(() => {
    const count = drawCount === 3 ? Math.min(3, state.waste.length) : Math.min(1, state.waste.length);
    return state.waste.slice(state.waste.length - count);
  }, [drawCount, state.waste]);

  const renderCardBack = (countLabel?: number) => (
    <div className="w-full h-full rounded-lg border border-slate-300/75 bg-[#FFFDF8] p-[2px] sm:p-[3px] shadow-md select-none">
      <div className="w-full h-full rounded-[5px] bg-gradient-to-br from-[#881337] via-[#6B1030] to-[#3B071C] border border-rose-300/35 relative overflow-hidden flex items-center justify-center">
        <svg
          viewBox="0 0 40 56"
          className="absolute inset-0 w-full h-full opacity-25"
          aria-hidden="true"
        >
          <defs>
            <pattern id="solitaire-back-lattice" width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M4 0L8 4L4 8L0 4Z" fill="none" stroke="#FDA4AF" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="40" height="56" fill="url(#solitaire-back-lattice)" />
        </svg>
        {countLabel !== undefined ? (
          <span className="relative z-10 px-1.5 py-0.5 rounded bg-slate-950/65 text-[10px] sm:text-xs font-extrabold text-rose-100 tabular-nums">
            {countLabel}
          </span>
        ) : (
          <div className="relative z-10 w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full border border-rose-200/40 bg-rose-950/50" />
        )}
      </div>
    </div>
  );

  return (
    <div
      dir="rtl"
      className="w-full max-w-4xl mx-auto px-2.5 sm:px-4 pt-0 pb-4 sm:pb-5 flex flex-col min-h-dvh justify-between gap-2.5"
    >
      {/* Top HUD */}
      <header className="app-topbar-sticky -mx-2.5 px-2.5 sm:-mx-4 sm:px-4 flex items-center justify-between gap-2 border-b border-slate-800/80">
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
            سوليتير · {level}
          </h1>
          <p className="text-[11px] sm:text-xs text-rose-400 font-semibold truncate">
            {meta.titleAr}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.tap();
              setDrawCount((d) => (d === 1 ? 3 : 1));
            }}
            aria-label={`نظام السحب: سحب ${drawCount}`}
            className="min-h-[44px] px-2.5 rounded-xl bg-[#131A26] border border-slate-800 text-[11px] sm:text-xs font-bold text-slate-200 hover:bg-[#1A2333] cursor-pointer tabular-nums whitespace-nowrap"
          >
            سحب {drawCount}
          </button>

          <div className="min-h-[44px] px-2.5 flex items-center gap-2 rounded-xl bg-[#131A26] border border-slate-800 text-[11px] sm:text-xs text-slate-300 tabular-nums whitespace-nowrap">
            <span>
              <strong className="text-rose-400">{state.moves}</strong> حركة
            </span>
            <span className="hidden sm:inline text-slate-600">·</span>
            <span dir="ltr" className="hidden sm:inline text-slate-400">
              {mins}:{secs}
            </span>
          </div>
        </div>
      </header>

      {/* Felt Tabletop */}
      <main className="flex-1 flex flex-col gap-3 rounded-2xl border border-emerald-800/50 bg-[radial-gradient(ellipse_at_top,#123528_0%,#0B211A_55%,#071210_100%)] p-2.5 sm:p-4 shadow-2xl overflow-x-hidden overflow-y-auto">
        {/* Hint Strip */}
        {hint && (
          <div className="text-center text-xs font-semibold text-emerald-200 bg-emerald-500/15 border border-emerald-400/35 rounded-lg py-1 px-2">
            تلميح: {hint.labelAr}
          </div>
        )}

        {/* Top Row: Stock (col 1) + Waste Fan (cols 2-3) & 4 Foundations (cols 4-7) */}
        <div dir="ltr" data-testid="solitaire-top-row" className="grid grid-cols-7 gap-1 sm:gap-2">
          {/* Stock */}
          <button
            type="button"
            onClick={handleStockTap}
            aria-label="كومة السحب"
            className={`relative aspect-[5/7] rounded-lg transition-all cursor-pointer ${
              hint?.targetType === 'stock'
                ? 'ring-2 ring-emerald-400 animate-hint-pulse'
                : ''
            } ${
              state.stock.length === 0
                ? 'border-2 border-dashed border-emerald-700/60 bg-[#081A14]/70 hover:border-emerald-400/70 flex items-center justify-center'
                : ''
            }`}
          >
            {state.stock.length > 0 ? (
              renderCardBack(state.stock.length)
            ) : (
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400/75" aria-hidden="true" />
            )}
          </button>

          {/* Waste (spans 1 card width + fans draw-3 neatly into col 3 spacer) */}
          <div className="relative aspect-[5/7]">
            {visibleWaste.length === 0 ? (
              <div className="w-full h-full rounded-lg border border-dashed border-emerald-800/60 bg-[#081A14]/45" />
            ) : (
              visibleWaste.map((card, idx) => {
                const isTop = idx === visibleWaste.length - 1;
                const fanOffsetPct = idx * 34;
                if (!isTop) {
                  return (
                    <div
                      key={card.id}
                      style={{ left: `${fanOffsetPct}%`, zIndex: idx + 1 }}
                      className="absolute inset-0 pointer-events-none opacity-95"
                    >
                      <PlayingCardFace card={card} />
                    </div>
                  );
                }
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={handleWasteTap}
                    style={{ left: `${fanOffsetPct}%`, zIndex: idx + 2 }}
                    aria-label={`الورقة المسحوبة: ${formatRank(card.rank)} ${card.suit}`}
                    className="absolute inset-0 w-full h-full cursor-pointer text-left"
                  >
                    <PlayingCardFace
                      card={card}
                      isSelected={selection?.source === 'waste'}
                      isHintSource={hint?.sourceCardId === card.id}
                    />
                  </button>
                );
              })
            )}
          </div>

          {/* Spacer Col (room for Draw-3 fan) */}
          <div aria-hidden="true" />

          {/* 4 Foundation Piles */}
          {state.foundations.map((pile, fIdx) => {
            const top = pile[pile.length - 1];
            const isTargetHint = hint?.targetType === 'foundation' && hint.targetIdx === fIdx;
            const isValidDrop = validTargets.foundations.includes(fIdx);
            const isSelected =
              selection?.source === 'foundation' && selection.foundationIdx === fIdx;

            return (
              <button
                key={`f-${fIdx}`}
                type="button"
                onClick={() => handleFoundationTap(fIdx)}
                aria-label={`مجموعة الأساس ${fIdx + 1}`}
                className={`relative aspect-[5/7] rounded-lg border flex items-center justify-center cursor-pointer transition-all ${
                  isTargetHint
                    ? 'border-emerald-400 ring-2 ring-emerald-400'
                    : isValidDrop
                    ? 'border-amber-400/80 bg-amber-400/10 ring-1 ring-amber-400/60'
                    : 'border-emerald-700/60 bg-[#081A14]/65 hover:border-emerald-500/70'
                }`}
              >
                {top ? (
                  <PlayingCardFace
                    card={top}
                    isSelected={isSelected}
                    isHintSource={hint?.sourceCardId === top.id}
                  />
                ) : (
                  <span className="text-emerald-500/45 text-xs sm:text-base font-extrabold">A</span>
                )}
              </button>
            );
          })}
        </div>

        {/* 7 Tableau Columns */}
        <div
          dir="ltr"
          data-testid="solitaire-tableau"
          className="flex-1 grid grid-cols-7 gap-1 sm:gap-2 items-start min-h-[300px] sm:min-h-[360px]"
        >
          {state.tableau.map((col, colIdx) => {
            const isTargetHint = hint?.targetType === 'tableau' && hint.targetIdx === colIdx;
            const isValidDrop = validTargets.tableau.includes(colIdx);
            let yOffset = 0;
            const cardOffsets = col.map((card, i) => {
              const current = yOffset;
              if (i < col.length - 1) {
                yOffset += card.faceUp ? 23 : 10;
              }
              return current;
            });
            const colPixelHeight = col.length === 0 ? 74 : yOffset + 150;

            return (
              <div
                key={`col-${colIdx}`}
                onClick={() => {
                  if (col.length === 0) handleTableauTap(colIdx);
                }}
                style={{ minHeight: `${colPixelHeight}px` }}
                className={`relative w-full rounded-lg transition-colors ${
                  col.length === 0
                    ? `border border-dashed flex items-center justify-center ${
                        isTargetHint
                          ? 'border-emerald-400 bg-emerald-500/12'
                          : isValidDrop
                          ? 'border-amber-400/80 bg-amber-400/10 cursor-pointer'
                          : 'border-emerald-800/60 bg-[#081A14]/35 cursor-pointer'
                      }`
                    : isTargetHint
                    ? 'ring-1 ring-emerald-400/70'
                    : isValidDrop
                    ? 'ring-1 ring-amber-400/50'
                    : ''
                }`}
              >
                {col.length === 0 && (
                  <span className="text-[11px] sm:text-sm font-bold text-emerald-500/35 select-none">
                    K
                  </span>
                )}
                {col.map((card, cardIdx) => {
                  const isSelected =
                    selection?.source === 'tableau' &&
                    selection.colIdx === colIdx &&
                    cardIdx >= selection.cardIdx;
                  const isHintSrc = hint?.sourceCardId === card.id;

                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTableauTap(colIdx, cardIdx);
                      }}
                      style={{
                        top: `${cardOffsets[cardIdx]}px`,
                        zIndex: cardIdx + 1,
                      }}
                      aria-label={
                        card.faceUp
                          ? `${formatRank(card.rank)} ${card.suit}`
                          : 'ورقة مقلوبة'
                      }
                      className={`absolute inset-x-0 aspect-[5/7] w-full text-left ${
                        card.faceUp ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      {card.faceUp ? (
                        <PlayingCardFace
                          card={card}
                          isSelected={isSelected}
                          isHintSource={isHintSrc}
                        />
                      ) : (
                        renderCardBack()
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Auto-Complete Banner */}
        {showAutoCompleteBtn && (
          <button
            type="button"
            onClick={() => setIsAutoCompleting(true)}
            className="w-full max-w-xs mx-auto min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm shadow-lg hover:bg-emerald-400 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>إكمال تلقائي سريع</span>
          </button>
        )}
      </main>

      {/* Bottom Controls Dock */}
      <footer className="pt-2 pb-1 border-t border-slate-800/80">
        <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0 || wonStars !== null || isAutoCompleting}
            className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 transition-colors text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Undo2 className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <span>تراجع</span>
          </button>

          <button
            type="button"
            onClick={handleHint}
            disabled={wonStars !== null || isAutoCompleting}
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
          metricLabel="الحركات"
          metricValue={`${state.moves}`}
          onNextLevel={() => onSelectLevel(level + 1)}
          onReplay={handleRestart}
          onLevelsList={onBackToLevels}
        />
      )}
    </div>
  );
};
