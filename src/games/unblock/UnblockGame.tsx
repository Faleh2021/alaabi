import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Lightbulb,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import {
  BOARD_SIZE,
  calculateUnblockStars,
  cloneBlocks,
  EXIT_ROW,
  getBlockMoveBounds,
  isUnblockWon,
  moveBlockTo,
  solveUnblockBFS,
  type UnblockBlock,
  type UnblockHintMove,
} from './logic';
import { UNBLOCK_LEVELS } from './levels';
import { sound } from '../../utils/sound';
import { VictoryModal } from '../../components/VictoryModal';

interface UnblockGameProps {
  level: number;
  onBackToLevels: () => void;
  onSelectLevel: (nextLevel: number) => void;
  onComplete: (level: number, stars: 1 | 2 | 3, moves: number) => void;
}

const BLOCK_COLORS = [
  'bg-slate-600/90 border-slate-400/40',
  'bg-cyan-700/85 border-cyan-400/40',
  'bg-amber-700/85 border-amber-400/40',
  'bg-emerald-700/85 border-emerald-400/40',
  'bg-sky-700/85 border-sky-400/40',
  'bg-violet-700/85 border-violet-400/40',
];

export const UnblockGame: React.FC<UnblockGameProps> = ({
  level,
  onBackToLevels,
  onSelectLevel,
  onComplete,
}) => {
  const levelConfig = useMemo(() => UNBLOCK_LEVELS[Math.max(0, Math.min(29, level - 1))], [level]);

  const [blocks, setBlocks] = useState<UnblockBlock[]>(() => cloneBlocks(levelConfig.blocks));
  const [history, setHistory] = useState<UnblockBlock[][]>([]);
  const [moves, setMoves] = useState(0);
  const [selectedId, setSelectedId] = useState<string>('T');
  const [hintMove, setHintMove] = useState<UnblockHintMove | null>(null);
  const [wonStars, setWonStars] = useState<1 | 2 | 3 | null>(null);

  const [dragState, setDragState] = useState<{
    id: string;
    deltaCells: number;
  } | null>(null);

  const boardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    id: string;
    orientation: 'H' | 'V';
    startX: number;
    startY: number;
    startPos: number;
    minPos: number;
    maxPos: number;
    cellSize: number;
    deltaCells: number;
  } | null>(null);

  useEffect(() => {
    setBlocks(cloneBlocks(levelConfig.blocks));
    setHistory([]);
    setMoves(0);
    setSelectedId('T');
    setHintMove(null);
    setWonStars(null);
    setDragState(null);
  }, [levelConfig]);

  const commitBlockMove = (blockId: string, newPos: number) => {
    if (wonStars !== null) return;
    const next = moveBlockTo(blocks, blockId, newPos);
    if (!next) return;

    sound.slide();
    setHistory((prev) => [...prev, cloneBlocks(blocks)]);
    setBlocks(next);
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    setHintMove(null);

    if (isUnblockWon(next)) {
      const stars = calculateUnblockStars(nextMoves, levelConfig.optimalMoves);
      setTimeout(() => {
        sound.win();
        setWonStars(stars);
        onComplete(level, stars, nextMoves);
      }, 280);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>, block: UnblockBlock) => {
    if (wonStars !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelectedId(block.id);

    const boardEl = boardRef.current;
    if (!boardEl) return;
    const rect = boardEl.getBoundingClientRect();
    const cellSize = rect.width / BOARD_SIZE;
    const { min, max } = getBlockMoveBounds(blocks, block.id);
    const startPos = block.orientation === 'H' ? block.col : block.row;

    dragRef.current = {
      id: block.id,
      orientation: block.orientation,
      startX: e.clientX,
      startY: e.clientY,
      startPos,
      minPos: min,
      maxPos: max,
      cellSize,
      deltaCells: 0,
    };
    setDragState({ id: block.id, deltaCells: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const rawDeltaPx = d.orientation === 'H' ? e.clientX - d.startX : e.clientY - d.startY;
    const rawDeltaCells = rawDeltaPx / d.cellSize;
    const minDelta = d.minPos - d.startPos;
    const maxDelta = d.maxPos - d.startPos;
    const clampedDelta = Math.max(minDelta, Math.min(maxDelta, rawDeltaCells));
    d.deltaCells = clampedDelta;
    setDragState({ id: d.id, deltaCells: clampedDelta });
  };

  const handlePointerUp = () => {
    const d = dragRef.current;
    if (!d) return;
    const targetPos = Math.round(d.startPos + d.deltaCells);
    dragRef.current = null;
    setDragState(null);
    if (targetPos !== d.startPos) {
      commitBlockMove(d.id, targetPos);
    }
  };

  const handleNudge = (dir: -1 | 1) => {
    const block = blocks.find((b) => b.id === selectedId);
    if (!block || wonStars !== null) return;
    const cur = block.orientation === 'H' ? block.col : block.row;
    const { min, max } = getBlockMoveBounds(blocks, block.id);
    const nextPos = Math.max(min, Math.min(max, cur + dir));
    if (nextPos === cur) {
      sound.error();
      return;
    }
    commitBlockMove(block.id, nextPos);
  };

  const handleHint = () => {
    if (wonStars !== null) return;
    const solved = solveUnblockBFS(blocks);
    if (solved?.nextMove) {
      sound.hint();
      setHintMove(solved.nextMove);
      setSelectedId(solved.nextMove.blockId);
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || wonStars !== null) return;
    sound.undo();
    const prev = history[history.length - 1];
    setBlocks(prev);
    setHistory((h) => h.slice(0, -1));
    setMoves((m) => Math.max(0, m - 1));
    setHintMove(null);
  };

  const handleRestart = () => {
    sound.tap();
    setBlocks(cloneBlocks(levelConfig.blocks));
    setHistory([]);
    setMoves(0);
    setSelectedId('T');
    setHintMove(null);
    setWonStars(null);
  };

  const selectedBlock = blocks.find((b) => b.id === selectedId);
  const selectedBounds = selectedBlock ? getBlockMoveBounds(blocks, selectedBlock.id) : { min: 0, max: 0 };
  const selectedPos = selectedBlock
    ? selectedBlock.orientation === 'H'
      ? selectedBlock.col
      : selectedBlock.row
    : 0;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pt-0 pb-4 sm:pb-6 flex flex-col min-h-dvh justify-between">
      {/* Top HUD */}
      <header className="app-topbar-sticky -mx-4 px-4 flex items-center justify-between gap-2 border-b border-slate-800/80">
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
            فك الحصار · {level}
          </h1>
        </div>

        <div className="min-h-[44px] px-2.5 sm:px-3 flex items-center gap-2 rounded-xl bg-[#131A26] border border-slate-800 text-xs sm:text-sm text-slate-300 tabular-nums whitespace-nowrap shrink-0">
          <span>
            حركة: <strong className="text-amber-400">{moves}</strong>
          </span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span>
            هدف: <strong className="text-emerald-400">{levelConfig.optimalMoves}</strong>
          </span>
        </div>
      </header>

      {/* Playfield */}
      <main className="flex-1 flex flex-col items-center justify-center py-4 sm:py-6 gap-4">
        <div className="relative w-full max-w-[350px] sm:max-w-[420px] px-5 mx-auto" dir="ltr">
          {/* Board Frame */}
          <div
            ref={boardRef}
            data-testid="unblock-board"
            className="relative w-full aspect-square rounded-2xl bg-[#131A26] border-2 border-slate-700/90 shadow-2xl overflow-visible select-none"
          >
            {/* 6x6 Grid Cells Background */}
            <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 p-1.5 gap-1 pointer-events-none">
              {Array.from({ length: 36 }, (_, idx) => {
                const r = Math.floor(idx / BOARD_SIZE);
                const c = idx % BOARD_SIZE;
                const isExitLane = r === EXIT_ROW;
                return (
                  <div
                    key={idx}
                    className={`rounded-lg border ${
                      isExitLane
                        ? 'bg-red-950/20 border-red-900/30'
                        : 'bg-[#0D121C] border-slate-800/60'
                    }`}
                  />
                );
              })}
            </div>

            {/* Exit Notch on Right Side of Row 3 (index 2) */}
            <div
              className="absolute -right-5 flex items-center justify-center w-6 bg-[#0B0F17] border-y-2 border-r-0 border-emerald-500/60 rounded-r-lg pointer-events-none"
              style={{
                top: `${(EXIT_ROW / BOARD_SIZE) * 100 + 1.2}%`,
                height: `${(1 / BOARD_SIZE) * 100 - 2.4}%`,
              }}
              aria-hidden="true"
            >
              <ArrowRight className="w-4 h-4 text-emerald-400" />
            </div>

            {/* Hint Ghost Target */}
            {hintMove && (() => {
              const hb = blocks.find((b) => b.id === hintMove.blockId);
              if (!hb) return null;
              const r = hb.orientation === 'H' ? hb.row : hintMove.targetPos;
              const c = hb.orientation === 'H' ? hintMove.targetPos : hb.col;
              const w = hb.orientation === 'H' ? hb.length : 1;
              const h = hb.orientation === 'V' ? hb.length : 1;
              return (
                <div
                  className="absolute rounded-xl border-2 border-dashed border-emerald-400 bg-emerald-400/15 pointer-events-none z-10 animate-hint-pulse"
                  style={{
                    left: `calc(${(c / BOARD_SIZE) * 100}% + 5px)`,
                    top: `calc(${(r / BOARD_SIZE) * 100}% + 5px)`,
                    width: `calc(${(w / BOARD_SIZE) * 100}% - 10px)`,
                    height: `calc(${(h / BOARD_SIZE) * 100}% - 10px)`,
                  }}
                />
              );
            })()}

            {/* Draggable Blocks */}
            {blocks.map((block, idx) => {
              const isDragging = dragState?.id === block.id;
              const delta = isDragging ? dragState.deltaCells : 0;
              const visualCol = block.orientation === 'H' ? block.col + delta : block.col;
              const visualRow = block.orientation === 'V' ? block.row + delta : block.row;
              const wCells = block.orientation === 'H' ? block.length : 1;
              const hCells = block.orientation === 'V' ? block.length : 1;
              const isSelected = selectedId === block.id;
              const isHinted = hintMove?.blockId === block.id;

              const colorClass = block.isTarget
                ? 'bg-gradient-to-r from-red-600 to-rose-500 border-red-300/60 shadow-lg shadow-red-600/30'
                : BLOCK_COLORS[idx % BLOCK_COLORS.length];

              return (
                <button
                  key={block.id}
                  type="button"
                  onPointerDown={(e) => handlePointerDown(e, block)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  aria-label={
                    block.isTarget
                      ? 'المكعب الأحمر الهدف، اسحبه لليمين نحو المخرج'
                      : `قطعة ${block.orientation === 'H' ? 'أفقية' : 'عمودية'} بطول ${block.length}`
                  }
                  style={{
                    left: `calc(${(visualCol / BOARD_SIZE) * 100}% + 5px)`,
                    top: `calc(${(visualRow / BOARD_SIZE) * 100}% + 5px)`,
                    width: `calc(${(wCells / BOARD_SIZE) * 100}% - 10px)`,
                    height: `calc(${(hCells / BOARD_SIZE) * 100}% - 10px)`,
                    touchAction: 'none',
                  }}
                  className={`absolute rounded-xl border-2 flex items-center justify-center transition-[box-shadow,border-color] ${
                    isDragging ? 'z-30 cursor-grabbing scale-[1.02]' : 'z-20 cursor-grab transition-all duration-150'
                  } ${colorClass} ${
                    isHinted
                      ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-[#131A26]'
                      : isSelected
                      ? 'ring-2 ring-amber-400/80'
                      : ''
                  }`}
                >
                  {block.isTarget ? (
                    <ArrowRight className="w-6 h-6 text-white/95" aria-hidden="true" />
                  ) : (
                    <span
                      className={`rounded-full bg-white/20 ${
                        block.orientation === 'H' ? 'w-6 h-1.5' : 'w-1.5 h-6'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Accessible Tap-and-Nudge Controls for Selected Block */}
        {selectedBlock && (
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span>تحريك القطعة المحددة:</span>
            {selectedBlock.orientation === 'H' ? (
              <div className="flex items-center gap-2" dir="ltr">
                <button
                  type="button"
                  onClick={() => handleNudge(-1)}
                  disabled={selectedPos <= selectedBounds.min}
                  aria-label="تحريك لليسار"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-35 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNudge(1)}
                  disabled={selectedPos >= selectedBounds.max}
                  aria-label="تحريك لليمين"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-35 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNudge(-1)}
                  disabled={selectedPos <= selectedBounds.min}
                  aria-label="تحريك للأعلى"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-35 cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNudge(1)}
                  disabled={selectedPos >= selectedBounds.max}
                  aria-label="تحريك للأسفل"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-35 cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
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
            onClick={handleHint}
            disabled={wonStars !== null}
            className="min-h-[48px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 transition-colors text-sm font-semibold cursor-pointer"
          >
            <Lightbulb className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>التالي خطوة</span>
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
          metricValue={`${moves} (الهدف ${levelConfig.optimalMoves})`}
          onNextLevel={() => onSelectLevel(level + 1)}
          onReplay={handleRestart}
          onLevelsList={onBackToLevels}
        />
      )}
    </div>
  );
};
