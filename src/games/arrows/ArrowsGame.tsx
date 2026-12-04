import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Lightbulb, RotateCcw, Undo2 } from 'lucide-react';
import {
  calculateArrowsStars,
  checkArrowEscape,
  DIR_DELTA,
  findFreeArrow,
  generateArrowsLevel,
  type ArrowDir,
  type ArrowPiece,
  type GridCoord,
} from './logic';
import { sound } from '../../utils/sound';
import { VictoryModal } from '../../components/VictoryModal';

interface ArrowsGameProps {
  level: number;
  onBackToLevels: () => void;
  onSelectLevel: (nextLevel: number) => void;
  onComplete: (level: number, stars: 1 | 2 | 3, moves: number) => void;
}

const PATH_PALETTE = [
  { stroke: '#22D3EE', head: '#67E8F9', glow: 'rgba(34,211,238,0.35)' },
  { stroke: '#34D399', head: '#6EE7B7', glow: 'rgba(52,211,153,0.35)' },
  { stroke: '#FBBF24', head: '#FDE68A', glow: 'rgba(251,191,36,0.35)' },
  { stroke: '#A78BFA', head: '#C4B5FD', glow: 'rgba(167,139,250,0.35)' },
  { stroke: '#FB7185', head: '#FDA4AF', glow: 'rgba(251,113,133,0.35)' },
  { stroke: '#38BDF8', head: '#7DD3FC', glow: 'rgba(56,189,248,0.35)' },
];

const DIR_LABEL_AR: Record<ArrowDir, string> = {
  U: 'لأعلى',
  D: 'لأسفل',
  L: 'ليسار',
  R: 'ليمين',
};

function buildRoundedSvgPath(cells: GridCoord[], dir: ArrowDir): {
  pathD: string;
  headPoints: string;
  tipX: number;
  tipY: number;
} {
  const pts = cells.map((cell) => ({
    x: cell.c * 100 + 50,
    y: cell.r * 100 + 50,
  }));

  const [dr, dc] = DIR_DELTA[dir];
  const lastIdx = pts.length - 1;
  // Pull back shaft endpoint slightly so the arrowhead sits crisp and un-blunted
  const shaftEnd = {
    x: pts[lastIdx].x + dc * 10,
    y: pts[lastIdx].y + dr * 10,
  };

  let d = `M ${pts[0].x} ${pts[0].y}`;
  const radius = 30;

  for (let i = 1; i < lastIdx; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const next = pts[i + 1];

    const dx1 = Math.sign(curr.x - prev.x);
    const dy1 = Math.sign(curr.y - prev.y);
    const dx2 = Math.sign(next.x - curr.x);
    const dy2 = Math.sign(next.y - curr.y);

    if (dx1 !== dx2 || dy1 !== dy2) {
      const enterX = curr.x - dx1 * radius;
      const enterY = curr.y - dy1 * radius;
      const exitX = curr.x + dx2 * radius;
      const exitY = curr.y + dy2 * radius;
      d += ` L ${enterX} ${enterY} Q ${curr.x} ${curr.y} ${exitX} ${exitY}`;
    } else {
      d += ` L ${curr.x} ${curr.y}`;
    }
  }
  d += ` L ${shaftEnd.x} ${shaftEnd.y}`;

  // Sharp directional arrowhead polygon centered at head cell
  const tipX = pts[lastIdx].x + dc * 28;
  const tipY = pts[lastIdx].y + dr * 28;
  const baseX = pts[lastIdx].x - dc * 6;
  const baseY = pts[lastIdx].y - dr * 6;
  const perpX = -dr;
  const perpY = dc;
  const wing = 22;

  const p1 = `${tipX},${tipY}`;
  const p2 = `${baseX + perpX * wing},${baseY + perpY * wing}`;
  const p3 = `${baseX + dc * 7},${baseY + dr * 7}`;
  const p4 = `${baseX - perpX * wing},${baseY - perpY * wing}`;

  return {
    pathD: d,
    headPoints: `${p1} ${p2} ${p3} ${p4}`,
    tipX,
    tipY,
  };
}

export const ArrowsGame: React.FC<ArrowsGameProps> = ({
  level,
  onBackToLevels,
  onSelectLevel,
  onComplete,
}) => {
  const levelData = useMemo(() => generateArrowsLevel(level), [level]);

  const [arrows, setArrows] = useState<ArrowPiece[]>(() => levelData.arrows);
  const [history, setHistory] = useState<ArrowPiece[][]>([]);
  const [moves, setMoves] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintArrowId, setHintArrowId] = useState<string | null>(null);
  const [escapingState, setEscapingState] = useState<{ id: string; dir: ArrowDir } | null>(null);
  const [bumpState, setBumpState] = useState<{
    tappedId: string;
    dir: ArrowDir;
    blockerArrowId?: string;
    collisionPoint?: GridCoord;
  } | null>(null);
  const [wonStars, setWonStars] = useState<1 | 2 | 3 | null>(null);

  useEffect(() => {
    setArrows(levelData.arrows);
    setHistory([]);
    setMoves(0);
    setMistakes(0);
    setHintsUsed(0);
    setHintArrowId(null);
    setEscapingState(null);
    setBumpState(null);
    setWonStars(null);
  }, [levelData]);

  const voidSet = useMemo(
    () => new Set(levelData.voidCells.map((v) => `${v.r},${v.c}`)),
    [levelData.voidCells]
  );

  const obstacleSet = useMemo(
    () => new Set(levelData.obstacles.map((o) => `${o.r},${o.c}`)),
    [levelData.obstacles]
  );

  const handleArrowTap = (arrow: ArrowPiece) => {
    if (wonStars !== null || escapingState !== null) return;

    const check = checkArrowEscape(arrow, arrows, levelData.obstacles, levelData.size);
    if (!check.canEscape) {
      sound.error();
      setMistakes((m) => m + 1);
      setBumpState({
        tappedId: arrow.id,
        dir: arrow.dir,
        blockerArrowId: check.blockerArrowId,
        collisionPoint: check.collisionPoint,
      });
      setTimeout(() => setBumpState(null), 550);
      return;
    }

    sound.arrowEscape();
    setEscapingState({ id: arrow.id, dir: arrow.dir });
    setHintArrowId(null);
    setBumpState(null);

    const snapshot = arrows;
    const nextArrows = arrows.filter((a) => a.id !== arrow.id);
    const nextMoves = moves + 1;

    setTimeout(() => {
      setHistory((prev) => [...prev, snapshot]);
      setArrows(nextArrows);
      setMoves(nextMoves);
      setEscapingState(null);

      if (nextArrows.length === 0) {
        const stars = calculateArrowsStars(mistakes, hintsUsed);
        sound.win();
        setWonStars(stars);
        onComplete(level, stars, nextMoves);
      }
    }, 200);
  };

  const handleUndo = () => {
    if (history.length === 0 || wonStars !== null || escapingState !== null) return;
    sound.undo();
    const prev = history[history.length - 1];
    setArrows(prev);
    setHistory((h) => h.slice(0, -1));
    setMoves((m) => Math.max(0, m - 1));
    setHintArrowId(null);
    setBumpState(null);
  };

  const handleHint = () => {
    if (wonStars !== null || escapingState !== null) return;
    const free = findFreeArrow(arrows, levelData.obstacles, levelData.size);
    if (free) {
      sound.hint();
      setHintsUsed((h) => h + 1);
      setHintArrowId(free.id);
    }
  };

  const handleRestart = () => {
    sound.tap();
    setArrows(levelData.arrows);
    setHistory([]);
    setMoves(0);
    setMistakes(0);
    setHintsUsed(0);
    setHintArrowId(null);
    setEscapingState(null);
    setBumpState(null);
    setWonStars(null);
  };

  const svgDim = levelData.size * 100;
  const tappedBumpArrow = bumpState
    ? arrows.find((a) => a.id === bumpState.tappedId)
    : undefined;

  return (
    <div
      dir="rtl"
      className="w-full max-w-3xl mx-auto px-3 sm:px-4 py-3 sm:py-5 flex flex-col min-h-[calc(100dvh-16px)] justify-between gap-2.5"
    >
      {/* Top HUD */}
      <header className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-800/80">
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
            لغز الأسهم · {level}
          </h1>
          <p className="text-xs text-sky-400 font-semibold truncate">{levelData.titleAr}</p>
        </div>

        <div className="min-h-[44px] px-3 flex items-center gap-2 rounded-xl bg-[#131A26] border border-slate-800 text-xs sm:text-sm text-slate-300 tabular-nums whitespace-nowrap shrink-0">
          <span>
            المتبقي: <strong className="text-sky-400">{arrows.length}</strong>
          </span>
        </div>
      </header>

      {/* Interlocking SVG Path Board */}
      <main className="flex-1 flex flex-col items-center justify-center py-3 gap-3">
        <p className="text-xs text-slate-400 text-center">
          اضغط على أي مسار طريقه مفتوح للخروج دون الاصطدام بغيره
        </p>

        <div
          dir="ltr"
          data-testid="arrows-board"
          className="w-full max-w-[360px] sm:max-w-[440px] aspect-square rounded-2xl bg-[#0D131F] border border-slate-800 p-2.5 sm:p-3.5 shadow-2xl overflow-hidden select-none"
        >
          <svg
            viewBox={`0 0 ${svgDim} ${svgDim}`}
            className="w-full h-full overflow-visible"
          >
            {/* Active Cell Backdrop & Static Obstacles */}
            {Array.from({ length: levelData.size * levelData.size }, (_, idx) => {
              const r = Math.floor(idx / levelData.size);
              const c = idx % levelData.size;
              const key = `${r},${c}`;
              if (voidSet.has(key)) return null;

              const x = c * 100;
              const y = r * 100;
              const isObs = obstacleSet.has(key);
              const isBlockerObs =
                isObs &&
                bumpState?.collisionPoint?.r === r &&
                bumpState?.collisionPoint?.c === c;

              if (isObs) {
                return (
                  <g key={`cell-${key}`}>
                    <rect
                      x={x + 8}
                      y={y + 8}
                      width="84"
                      height="84"
                      rx="18"
                      fill={isBlockerObs ? '#4C0519' : '#1E293B'}
                      stroke={isBlockerObs ? '#F43F5E' : '#334155'}
                      strokeWidth="4"
                    />
                    <path
                      d={`M ${x + 34} ${y + 34} L ${x + 66} ${y + 66} M ${x + 66} ${y + 34} L ${x + 34} ${y + 66}`}
                      stroke={isBlockerObs ? '#FDA4AF' : '#64748B'}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </g>
                );
              }

              return (
                <g key={`cell-${key}`}>
                  <rect
                    x={x + 4}
                    y={y + 4}
                    width="92"
                    height="92"
                    rx="16"
                    fill="#121B2B"
                    stroke="#1B273C"
                    strokeWidth="2"
                  />
                  <circle cx={x + 50} cy={y + 50} r="4.5" fill="#23324B" />
                </g>
              );
            })}

            {/* Collision trajectory sightline when tapped arrow is blocked */}
            {tappedBumpArrow && bumpState?.collisionPoint && (
              <line
                x1={tappedBumpArrow.c * 100 + 50}
                y1={tappedBumpArrow.r * 100 + 50}
                x2={bumpState.collisionPoint.c * 100 + 50}
                y2={bumpState.collisionPoint.r * 100 + 50}
                stroke="#F43F5E"
                strokeWidth="7"
                strokeDasharray="12 10"
                strokeLinecap="round"
                opacity="0.85"
              />
            )}

            {/* Orthogonal Rounded SVG Arrow Paths */}
            {arrows.map((arrow) => {
              const palette = PATH_PALETTE[arrow.colorIdx % PATH_PALETTE.length];
              const { pathD, headPoints } = buildRoundedSvgPath(arrow.cells, arrow.dir);
              const isEscaping = escapingState?.id === arrow.id;
              const isHinted = hintArrowId === arrow.id;
              const isTappedBump = bumpState?.tappedId === arrow.id;
              const isBlocker = bumpState?.blockerArrowId === arrow.id;

              const [dr, dc] = DIR_DELTA[arrow.dir];
              const transformStr = isEscaping
                ? `translate(${dc * svgDim * 1.15}px, ${dr * svgDim * 1.15}px)`
                : isTappedBump
                ? `translate(${dc * 12}px, ${dr * 12}px)`
                : 'translate(0px, 0px)';

              const activeStroke = isBlocker
                ? '#F43F5E'
                : isHinted
                ? '#10B981'
                : palette.stroke;
              const activeHead = isBlocker
                ? '#FDA4AF'
                : isHinted
                ? '#6EE7B7'
                : palette.head;

              return (
                <g
                  key={arrow.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`مسار متجه ${DIR_LABEL_AR[arrow.dir]} في الصف ${arrow.r + 1} العمود ${arrow.c + 1}`}
                  onClick={() => handleArrowTap(arrow)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleArrowTap(arrow);
                    }
                  }}
                  style={{
                    transform: transformStr,
                    opacity: isEscaping ? 0 : 1,
                    transition: 'transform 210ms cubic-bezier(0.16, 1, 0.3, 1), opacity 190ms ease',
                  }}
                  className={`cursor-pointer focus:outline-none ${isHinted ? 'animate-hint-pulse' : ''}`}
                >
                  {/* Generous invisible hit path for effortless touch targeting */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="70"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Subtle dark outer outline for crisp layering against intersections */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#090E17"
                    strokeWidth="38"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Main rounded path body */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={activeStroke}
                    strokeWidth="26"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Subtle inner specular ridge */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.22"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Tail anchor cap */}
                  <circle
                    cx={arrow.cells[0].c * 100 + 50}
                    cy={arrow.cells[0].r * 100 + 50}
                    r="8"
                    fill="#0D131F"
                    stroke={activeHead}
                    strokeWidth="4"
                  />

                  {/* Sharp directional arrowhead */}
                  <polygon
                    points={headPoints}
                    fill={activeHead}
                    stroke="#090E17"
                    strokeWidth="5"
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </main>

      {/* Bottom Controls Dock */}
      <footer className="pt-2.5 pb-1 border-t border-slate-800/80">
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
            disabled={arrows.length === 0 || wonStars !== null}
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
