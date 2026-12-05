import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Lightbulb, RotateCcw, Undo2 } from 'lucide-react';
import {
  areAdjacent,
  calculateFlowStars,
  computeFlowCoverage,
  generateFlowLevel,
  isPairConnected,
  sameCoord,
  type FlowCoord,
  type FlowPair,
} from './logic';
import { sound } from '../../utils/sound';
import { VictoryModal } from '../../components/VictoryModal';

interface FlowConnectGameProps {
  level: number;
  onBackToLevels: () => void;
  onSelectLevel: (nextLevel: number) => void;
  onComplete: (level: number, stars: 1 | 2 | 3, moves: number) => void;
}

export const FlowConnectGame: React.FC<FlowConnectGameProps> = ({
  level,
  onBackToLevels,
  onSelectLevel,
  onComplete,
}) => {
  const levelData = useMemo(() => generateFlowLevel(level), [level]);

  const [paths, setPaths] = useState<Record<string, FlowCoord[]>>({});
  const [history, setHistory] = useState<Array<Record<string, FlowCoord[]>>>([]);
  const [activeColor, setActiveColor] = useState<string | null>(null);
  const [moves, setMoves] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [wonStars, setWonStars] = useState<1 | 2 | 3 | null>(null);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const pathsRef = useRef<Record<string, FlowCoord[]>>({});
  const activeColorRef = useRef<string | null>(null);
  const dragSnapshotRef = useRef<Record<string, FlowCoord[]> | null>(null);

  useEffect(() => {
    setPaths({});
    pathsRef.current = {};
    setHistory([]);
    setActiveColor(null);
    activeColorRef.current = null;
    dragSnapshotRef.current = null;
    setMoves(0);
    setHintsUsed(0);
    setWonStars(null);
  }, [levelData]);

  const pairById = useMemo(() => {
    const map = new Map<string, FlowPair>();
    for (const p of levelData.pairs) map.set(p.colorId, p);
    return map;
  }, [levelData.pairs]);

  const endpointAt = useMemo(() => {
    const map = new Map<string, FlowPair>();
    for (const p of levelData.pairs) {
      map.set(`${p.a.r},${p.a.c}`, p);
      map.set(`${p.b.r},${p.b.c}`, p);
    }
    return map;
  }, [levelData.pairs]);

  const connectedCount = useMemo(
    () => levelData.pairs.filter((p) => isPairConnected(paths[p.colorId], p)).length,
    [levelData.pairs, paths]
  );

  const coverage = useMemo(() => computeFlowCoverage(paths, levelData), [levelData, paths]);

  const checkWin = useCallback(
    (nextPaths: Record<string, FlowCoord[]>, nextMoves: number, nextHints: number) => {
      const allConnected = levelData.pairs.every((p) =>
        isPairConnected(nextPaths[p.colorId], p)
      );
      if (allConnected) {
        const cov = computeFlowCoverage(nextPaths, levelData);
        const stars = calculateFlowStars(cov.coveragePct, nextHints);
        setTimeout(() => {
          sound.win();
          setWonStars(stars);
          onComplete(level, stars, nextMoves);
        }, 280);
      }
    },
    [level, levelData, onComplete]
  );

  const cellFromPointer = (clientX: number, clientY: number): FlowCoord | null => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const relX = (clientX - rect.left) / rect.width;
    const relY = (clientY - rect.top) / rect.height;
    if (relX < 0 || relX >= 1 || relY < 0 || relY >= 1) return null;
    return {
      r: Math.min(levelData.size - 1, Math.max(0, Math.floor(relY * levelData.size))),
      c: Math.min(levelData.size - 1, Math.max(0, Math.floor(relX * levelData.size))),
    };
  };

  const findPathOwnerAt = (
    coord: FlowCoord,
    currentPaths: Record<string, FlowCoord[]>
  ): { colorId: string; index: number } | null => {
    for (const [colorId, list] of Object.entries(currentPaths)) {
      const idx = list.findIndex((p) => sameCoord(p, coord));
      if (idx !== -1) return { colorId, index: idx };
    }
    return null;
  };

  const clonePaths = (src: Record<string, FlowCoord[]>): Record<string, FlowCoord[]> => {
    const copy: Record<string, FlowCoord[]> = {};
    for (const [k, v] of Object.entries(src)) {
      copy[k] = v.map((pt) => ({ ...pt }));
    }
    return copy;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (wonStars !== null) return;
    const cell = cellFromPointer(e.clientX, e.clientY);
    if (!cell) return;

    const ep = endpointAt.get(`${cell.r},${cell.c}`);
    const owner = findPathOwnerAt(cell, pathsRef.current);

    let chosenColor: string | null = null;
    let initialPath: FlowCoord[] = [];

    if (ep) {
      chosenColor = ep.colorId;
      initialPath = [cell];
    } else if (owner) {
      chosenColor = owner.colorId;
      initialPath = pathsRef.current[owner.colorId].slice(0, owner.index + 1);
    }

    if (!chosenColor) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragSnapshotRef.current = clonePaths(pathsRef.current);

    const next = { ...pathsRef.current, [chosenColor]: initialPath };
    pathsRef.current = next;
    activeColorRef.current = chosenColor;
    setPaths(next);
    setActiveColor(chosenColor);
    sound.tap();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const color = activeColorRef.current;
    if (!color || wonStars !== null) return;
    const cell = cellFromPointer(e.clientX, e.clientY);
    if (!cell) return;

    const pair = pairById.get(color);
    const curPath = pathsRef.current[color] ?? [];
    if (!pair || curPath.length === 0) return;

    const last = curPath[curPath.length - 1];
    if (sameCoord(last, cell)) return;

    // Dragging back along own path trims cleanly
    const selfIdx = curPath.findIndex((p) => sameCoord(p, cell));
    if (selfIdx !== -1) {
      const trimmed = curPath.slice(0, selfIdx + 1);
      const next = { ...pathsRef.current, [color]: trimmed };
      pathsRef.current = next;
      setPaths(next);
      return;
    }

    // Stop extending if already reached the opposite endpoint
    if (isPairConnected(curPath, pair)) return;

    // Must move orthogonally to adjacent cell
    if (!areAdjacent(last, cell)) return;

    // Cannot step onto another color's endpoint
    const ep = endpointAt.get(`${cell.r},${cell.c}`);
    if (ep && ep.colorId !== color) return;

    // Cannot cross another color's existing path
    const owner = findPathOwnerAt(cell, pathsRef.current);
    if (owner && owner.colorId !== color) return;

    const updatedPath = [...curPath, cell];
    const next = { ...pathsRef.current, [color]: updatedPath };
    pathsRef.current = next;
    setPaths(next);

    if (isPairConnected(updatedPath, pair)) {
      sound.flowConnect();
    }
  };

  const finishDrag = () => {
    const color = activeColorRef.current;
    if (!color) return;
    activeColorRef.current = null;
    setActiveColor(null);

    const snap = dragSnapshotRef.current;
    dragSnapshotRef.current = null;

    if (snap && JSON.stringify(snap) !== JSON.stringify(pathsRef.current)) {
      setHistory((prev) => [...prev, snap]);
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      checkWin(pathsRef.current, nextMoves, hintsUsed);
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || wonStars !== null) return;
    sound.undo();
    const prev = history[history.length - 1];
    pathsRef.current = prev;
    setPaths(prev);
    setHistory((h) => h.slice(0, -1));
    setMoves((m) => Math.max(0, m - 1));
  };

  const handleHint = () => {
    if (wonStars !== null) return;
    const unsolved = levelData.pairs.find((p) => !isPairConnected(paths[p.colorId], p));
    if (!unsolved) return;

    sound.hint();
    setHistory((prev) => [...prev, clonePaths(paths)]);

    // Clear any cells from other paths colliding with solutionPath of hinted pair
    const hintCells = new Set(unsolved.solutionPath.map((c) => `${c.r},${c.c}`));
    const cleaned = clonePaths(paths);
    for (const key of Object.keys(cleaned)) {
      if (key === unsolved.colorId) continue;
      if (cleaned[key].some((c) => hintCells.has(`${c.r},${c.c}`))) {
        cleaned[key] = [];
      }
    }
    cleaned[unsolved.colorId] = unsolved.solutionPath.map((c) => ({ ...c }));

    const nextMoves = moves + 1;
    const nextHints = hintsUsed + 1;
    pathsRef.current = cleaned;
    setPaths(cleaned);
    setMoves(nextMoves);
    setHintsUsed(nextHints);
    checkWin(cleaned, nextMoves, nextHints);
  };

  const handleRestart = () => {
    sound.tap();
    pathsRef.current = {};
    setPaths({});
    setHistory([]);
    setActiveColor(null);
    activeColorRef.current = null;
    setMoves(0);
    setHintsUsed(0);
    setWonStars(null);
  };

  return (
    <div
      dir="rtl"
      className="w-full max-w-3xl mx-auto px-3 sm:px-4 pt-0 pb-4 sm:pb-5 flex flex-col min-h-dvh justify-between gap-2.5"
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
            ربط النقاط · {level}
          </h1>
          <p className="text-xs text-rose-400 font-semibold truncate">{levelData.titleAr}</p>
        </div>

        <div className="min-h-[44px] px-3 flex items-center gap-2 rounded-xl bg-[#131A26] border border-slate-800 text-xs sm:text-sm text-slate-300 tabular-nums whitespace-nowrap shrink-0">
          <strong dir="ltr" className="text-rose-400">
            {connectedCount} / {levelData.pairs.length}
          </strong>
          <span className="text-slate-600">·</span>
          <span dir="ltr" className="text-emerald-400 font-semibold">
            {coverage.coveragePct}%
          </span>
        </div>
      </header>

      {/* Interactive Flow Grid */}
      <main className="flex-1 flex flex-col items-center justify-center gap-3 py-1">
        <p className="text-xs text-slate-400 text-center">
          اسحب بين كل نقطتين متماثلتين دون تقاطع لتغطية اللوحة
        </p>

        <div
          ref={boardRef}
          dir="ltr"
          data-testid="flow-board"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          style={{ touchAction: 'none' }}
          className="relative w-full max-w-[360px] sm:max-w-[420px] aspect-square rounded-2xl bg-[#101724] border border-slate-700/80 shadow-2xl overflow-hidden select-none"
        >
          {/* Background Grid Cells */}
          <div
            style={{
              gridTemplateColumns: `repeat(${levelData.size}, minmax(0, 1fr))`,
            }}
            className="absolute inset-0 grid pointer-events-none"
          >
            {Array.from({ length: levelData.size * levelData.size }, (_, idx) => {
              const r = Math.floor(idx / levelData.size);
              const c = idx % levelData.size;
              // Check if cell is filled by a path for subtle tint
              let tintHex: string | null = null;
              for (const pair of levelData.pairs) {
                if ((paths[pair.colorId] ?? []).some((p) => p.r === r && p.c === c)) {
                  tintHex = pair.hex;
                  break;
                }
              }
              return (
                <div
                  key={`${r}-${c}`}
                  style={tintHex ? { backgroundColor: `${tintHex}18` } : undefined}
                  className="border border-slate-800/75 transition-colors duration-100"
                />
              );
            })}
          </div>

          {/* Vector SVG Pipes & Endpoints */}
          <svg
            viewBox={`0 0 ${levelData.size * 100} ${levelData.size * 100}`}
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {/* Drawn Paths */}
            {levelData.pairs.map((pair) => {
              const pts = paths[pair.colorId] ?? [];
              if (pts.length < 2) return null;
              const pointsStr = pts.map((p) => `${p.c * 100 + 50},${p.r * 100 + 50}`).join(' ');
              const connected = isPairConnected(pts, pair);
              return (
                <polyline
                  key={`line-${pair.colorId}`}
                  fill="none"
                  stroke={pair.hex}
                  strokeWidth="32"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity={connected ? 0.92 : 0.72}
                  points={pointsStr}
                />
              );
            })}

            {/* Colored Endpoints */}
            {levelData.pairs.map((pair) => {
              const isAct = activeColor === pair.colorId;
              const connected = isPairConnected(paths[pair.colorId], pair);
              return (
                <g key={`dots-${pair.colorId}`}>
                  {[pair.a, pair.b].map((pt, idx) => (
                    <g key={idx}>
                      <circle
                        cx={pt.c * 100 + 50}
                        cy={pt.r * 100 + 50}
                        r={isAct ? 33 : 29}
                        fill={pair.hex}
                        stroke={connected ? '#F8FAFC' : '#0B0F17'}
                        strokeWidth={connected ? 5 : 4}
                      />
                    </g>
                  ))}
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
            className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[#131A26] border border-slate-800 text-slate-200 hover:bg-[#1A2333] disabled:opacity-40 transition-colors text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Undo2 className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <span>تراجع</span>
          </button>

          <button
            type="button"
            onClick={handleHint}
            disabled={connectedCount === levelData.pairs.length || wonStars !== null}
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
          metricLabel="تغطية اللوحة"
          metricValue={`${coverage.coveragePct}%`}
          onNextLevel={() => onSelectLevel(level + 1)}
          onReplay={handleRestart}
          onLevelsList={onBackToLevels}
        />
      )}
    </div>
  );
};
