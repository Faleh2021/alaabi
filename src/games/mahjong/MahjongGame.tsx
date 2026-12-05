import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Lightbulb, RotateCcw, Shuffle, Undo2 } from 'lucide-react';
import {
  calculateMahjongStars,
  canMatchTiles,
  findFreeMatchingPair,
  generateMahjongLevel,
  isTileFree,
  shuffleRemainingMahjongTiles,
  type MahjongTile,
} from './logic';
import { MahjongTileFace } from './MahjongTileFace';
import { sound } from '../../utils/sound';
import { VictoryModal } from '../../components/VictoryModal';

interface MahjongGameProps {
  level: number;
  onBackToLevels: () => void;
  onSelectLevel: (nextLevel: number) => void;
  onComplete: (level: number, stars: 1 | 2 | 3, moves: number) => void;
}

// Proportional 3D geometry in half-tile units (each tile face is 2x2 units)
const LIFT_STEP_X = 0.3;
const LIFT_STEP_Y = 0.36;
const WALL_DEPTH_X = 0.34;
const WALL_DEPTH_Y = 0.4;
const TILE_ASPECT = 1.32;

export const MahjongGame: React.FC<MahjongGameProps> = ({
  level,
  onBackToLevels,
  onSelectLevel,
  onComplete,
}) => {
  const levelData = useMemo(() => generateMahjongLevel(level), [level]);

  const [tiles, setTiles] = useState<MahjongTile[]>(() => levelData.tiles);
  const [history, setHistory] = useState<MahjongTile[][]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hintIds, setHintIds] = useState<[string, string] | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [moves, setMoves] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [shufflesUsed, setShufflesUsed] = useState(0);
  const [wonStars, setWonStars] = useState<1 | 2 | 3 | null>(null);

  useEffect(() => {
    setTiles(levelData.tiles);
    setHistory([]);
    setSelectedId(null);
    setHintIds(null);
    setShakeId(null);
    setMoves(0);
    setHintsUsed(0);
    setShufflesUsed(0);
    setWonStars(null);
  }, [levelData]);

  const freeSet = useMemo(() => {
    const s = new Set<string>();
    for (const t of tiles) {
      if (isTileFree(t, tiles)) s.add(t.id);
    }
    return s;
  }, [tiles]);

  const availablePair = useMemo(() => findFreeMatchingPair(tiles), [tiles]);
  const isDeadlocked = tiles.length > 0 && availablePair === null;

  // Exact 3D padded bounds accounting for z-elevation lift and solid bottom-right 3D wall lip
  const bounds = useMemo(() => {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const t of levelData.tiles) {
      const left = t.x - t.z * LIFT_STEP_X;
      const top = t.y - t.z * LIFT_STEP_Y;
      const right = left + 2 + WALL_DEPTH_X;
      const bottom = top + 2 + WALL_DEPTH_Y;
      if (left < minX) minX = left;
      if (right > maxX) maxX = right;
      if (top < minY) minY = top;
      if (bottom > maxY) maxY = bottom;
    }
    const pad = 0.34;
    const paddedMinX = minX - pad;
    const paddedMinY = minY - pad;
    const spanX = Math.max(4, maxX - minX + pad * 2);
    const spanY = Math.max(4, maxY - minY + pad * 2);
    const ratio = spanX / (spanY * TILE_ASPECT);
    return { minX: paddedMinX, minY: paddedMinY, spanX, spanY, ratio };
  }, [levelData]);

  const handleTileTap = (tile: MahjongTile) => {
    if (wonStars !== null) return;
    if (!freeSet.has(tile.id)) {
      sound.error();
      setShakeId(tile.id);
      setTimeout(() => setShakeId(null), 260);
      return;
    }

    if (selectedId === null) {
      sound.select();
      setSelectedId(tile.id);
      return;
    }

    if (selectedId === tile.id) {
      sound.tap();
      setSelectedId(null);
      return;
    }

    const first = tiles.find((t) => t.id === selectedId);
    if (!first) {
      setSelectedId(tile.id);
      return;
    }

    if (canMatchTiles(first, tile)) {
      sound.tileMatch();
      setHistory((prev) => [...prev, tiles]);
      const remaining = tiles.filter((t) => t.id !== first.id && t.id !== tile.id);
      setTiles(remaining);
      setSelectedId(null);
      setHintIds(null);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (remaining.length === 0) {
        const stars = calculateMahjongStars(hintsUsed, shufflesUsed);
        setTimeout(() => {
          sound.win();
          setWonStars(stars);
          onComplete(level, stars, nextMoves);
        }, 260);
      }
    } else {
      sound.select();
      setSelectedId(tile.id);
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || wonStars !== null) return;
    sound.undo();
    const prev = history[history.length - 1];
    setTiles(prev);
    setHistory((h) => h.slice(0, -1));
    setSelectedId(null);
    setHintIds(null);
    setMoves((m) => Math.max(0, m - 1));
  };

  const handleHint = () => {
    if (wonStars !== null || !availablePair) {
      if (isDeadlocked) sound.error();
      return;
    }
    sound.hint();
    setHintsUsed((h) => h + 1);
    setHintIds([availablePair[0].id, availablePair[1].id]);
    setSelectedId(availablePair[0].id);
  };

  const handleShuffle = () => {
    if (tiles.length === 0 || wonStars !== null) return;
    sound.hint();
    setShufflesUsed((s) => s + 1);
    const shuffled = shuffleRemainingMahjongTiles(tiles, Date.now() + shufflesUsed * 997);
    setTiles(shuffled);
    setSelectedId(null);
    setHintIds(null);
  };

  const handleRestart = () => {
    sound.tap();
    setTiles(levelData.tiles);
    setHistory([]);
    setSelectedId(null);
    setHintIds(null);
    setMoves(0);
    setHintsUsed(0);
    setShufflesUsed(0);
    setWonStars(null);
  };

  const remainingPairs = Math.floor(tiles.length / 2);

  return (
    <div
      dir="rtl"
      className="w-full max-w-4xl mx-auto px-3 sm:px-4 pt-0 pb-4 sm:pb-5 flex flex-col min-h-dvh justify-between gap-2.5"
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
            ماجونغ · {level}
          </h1>
          <p className="text-xs text-emerald-400 font-semibold truncate">{levelData.layoutNameAr}</p>
        </div>

        <div className="min-h-[44px] px-3 flex items-center rounded-xl bg-[#131A26] border border-slate-800 text-xs sm:text-sm text-slate-300 tabular-nums whitespace-nowrap shrink-0">
          <span>
            الأزواج: <strong className="text-emerald-400">{remainingPairs}</strong>
          </span>
        </div>
      </header>

      {/* Calm Dark Emerald Felt Tabletop */}
      <main className="flex-1 flex flex-col items-center justify-center py-1 sm:py-2 gap-3">
        {isDeadlocked && (
          <div
            role="status"
            className="w-full max-w-md rounded-xl bg-amber-500/15 border border-amber-500/35 px-4 py-2.5 text-xs sm:text-sm text-amber-200 flex items-center justify-between gap-3"
          >
            <span>لا توجد أزواج حرة متطابقة حالياً.</span>
            <button
              type="button"
              onClick={handleShuffle}
              className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
            >
              خلط البلاطات
            </button>
          </div>
        )}

        <div
          dir="ltr"
          data-testid="mahjong-board"
          className="relative w-full max-w-[820px] rounded-2xl border border-emerald-700/45 bg-[radial-gradient(ellipse_at_50%_40%,#165842_0%,#0B3628_58%,#061E16_100%)] px-3 sm:px-6 py-4 sm:py-5 shadow-[0_24px_48px_-14px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,255,255,0.08)] overflow-hidden flex items-center justify-center"
        >
          {/* Subtle fine felt weave */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.06] bg-[radial-gradient(#ffffff_0.75px,transparent_0.75px)] [background-size:10px_10px]"
          />

          <div
            className="relative mx-auto select-none"
            style={{
              width: `min(100%, calc(64dvh * ${bounds.ratio.toFixed(4)}))`,
              aspectRatio: `${bounds.spanX} / ${bounds.spanY * TILE_ASPECT}`,
            }}
          >
            {tiles.map((tile) => {
              const isFree = freeSet.has(tile.id);
              const isSelected = selectedId === tile.id;
              const isHinted = hintIds?.includes(tile.id) ?? false;
              const isShaking = shakeId === tile.id;

              const effX = tile.x - tile.z * LIFT_STEP_X;
              const effY = tile.y - tile.z * LIFT_STEP_Y;

              const leftPct = ((effX - bounds.minX) / bounds.spanX) * 100;
              const topPct = ((effY - bounds.minY) / bounds.spanY) * 100;
              const widthPct = (2 / bounds.spanX) * 100;
              const heightPct = (2 / bounds.spanY) * 100;

              // Solid 3D bottom-right wall thickness in % of tile box (renders ~5-7px mobile, ~9-12px desktop)
              const wallLeftPct = (WALL_DEPTH_X / 2) * 100;
              const wallTopPct = (WALL_DEPTH_Y / 2) * 100;

              const zOrder = tile.z * 100 + Math.round(tile.y * 5) + Math.round(tile.x);

              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleTileTap(tile)}
                  data-tile-free={isFree ? 'true' : 'false'}
                  data-tile-hint={isHinted ? 'true' : 'false'}
                  aria-label={`${tile.face.labelAr}${isFree ? '، متاحة' : '، محجوبة'}${
                    isSelected ? '، محددة' : ''
                  }`}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    width: `calc(${widthPct}% - 1px)`,
                    height: `calc(${heightPct}% - 1px)`,
                    zIndex: zOrder,
                    transform: isSelected
                      ? 'translate(-2px, -4px)'
                      : isShaking
                      ? 'translateX(3px)'
                      : undefined,
                  }}
                  className={`group absolute transition-transform duration-150 focus-visible:outline-none ${
                    isFree ? 'cursor-pointer hover:-translate-y-[1.5px]' : 'cursor-default'
                  }`}
                >
                  {/* Grounded cast shadow onto emerald felt / underlying tiles */}
                  <span
                    aria-hidden="true"
                    style={{
                      left: `${wallLeftPct * 0.95}%`,
                      top: `${wallTopPct * 0.95}%`,
                    }}
                    className={`pointer-events-none absolute inset-0 rounded-[5px] sm:rounded-[8px] transition-shadow duration-150 ${
                      isSelected
                        ? 'shadow-[5px_9px_18px_rgba(0,0,0,0.78)]'
                        : isFree
                        ? 'shadow-[3px_6px_12px_rgba(0,0,0,0.64)]'
                        : 'shadow-[2px_4px_9px_rgba(0,0,0,0.48)]'
                    }`}
                  />

                  {/* Deep classic emerald-jade base layer peeking along bottom-right edge */}
                  <span
                    aria-hidden="true"
                    style={{
                      left: `${wallLeftPct}%`,
                      top: `${wallTopPct}%`,
                    }}
                    className={`pointer-events-none absolute inset-0 rounded-[5px] sm:rounded-[8px] ${
                      isFree
                        ? 'bg-gradient-to-br from-[#16805E] to-[#0B4633]'
                        : 'bg-gradient-to-br from-[#114836] to-[#082B1F]'
                    }`}
                  />

                  {/* Thick mid cream-ivory extruded side wall bevel */}
                  <span
                    aria-hidden="true"
                    style={{
                      left: `${wallLeftPct * 0.62}%`,
                      top: `${wallTopPct * 0.62}%`,
                    }}
                    className={`pointer-events-none absolute inset-0 rounded-[5px] sm:rounded-[8px] ${
                      isFree
                        ? 'bg-gradient-to-br from-[#E2D5B7] via-[#D0C09D] to-[#B7A47D]'
                        : 'bg-gradient-to-br from-[#5B6675] to-[#475260]'
                    }`}
                  />

                  {/* Crisp top porcelain ivory face */}
                  <span
                    className={`relative flex w-full h-full items-center justify-center rounded-[5px] sm:rounded-[8px] overflow-hidden border transition-[filter,box-shadow] duration-150 ${
                      isFree
                        ? 'bg-gradient-to-b from-[#FFFEFA] via-[#FAF3E1] to-[#EDE0C4] border-white group-hover:brightness-[1.03]'
                        : 'bg-gradient-to-b from-[#7B8797] via-[#6B7788] to-[#596575] border-[#8D99A8]/55'
                    } ${
                      isSelected
                        ? 'ring-[2.5px] ring-amber-400 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.92)]'
                        : isHinted
                        ? 'ring-[2.5px] ring-emerald-400 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.92)] animate-hint-pulse'
                        : 'shadow-[inset_0_1px_0_rgba(255,255,255,0.88)]'
                    }`}
                  >
                    <MahjongTileFace face={tile.face} dimmed={!isFree} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* Bottom Controls Dock */}
      <footer className="pt-3 pb-1 border-t border-slate-800/80">
        <div className="grid grid-cols-4 gap-2 max-w-lg mx-auto">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0 || wonStars !== null}
            className="min-h-[48px] flex items-center justify-center gap-1 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <Undo2 className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
            <span>تراجع</span>
          </button>

          <button
            type="button"
            onClick={handleHint}
            disabled={!availablePair || wonStars !== null}
            className="min-h-[48px] flex items-center justify-center gap-1 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <Lightbulb className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span>تلميح</span>
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            disabled={tiles.length === 0 || wonStars !== null}
            className="min-h-[48px] flex items-center justify-center gap-1 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <Shuffle className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
            <span>خلط</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="min-h-[48px] flex items-center justify-center gap-1 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] transition-colors text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span>إعادة</span>
          </button>
        </div>
      </footer>

      {wonStars !== null && (
        <VictoryModal
          level={level}
          maxLevels={30}
          stars={wonStars}
          metricLabel="المطابقات"
          metricValue={`${moves}`}
          onNextLevel={() => onSelectLevel(level + 1)}
          onReplay={handleRestart}
          onLevelsList={onBackToLevels}
        />
      )}
    </div>
  );
};
