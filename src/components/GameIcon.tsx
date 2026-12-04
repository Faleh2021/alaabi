import React from 'react';
import type { AccentColor, GameId } from '../types/game';

interface GameIconProps {
  id: GameId;
  accent: AccentColor;
  className?: string;
}

const ACCENT_CLASSES: Record<AccentColor, string> = {
  emerald: 'text-emerald-400 bg-emerald-500/12 border-emerald-500/25',
  cyan: 'text-cyan-400 bg-cyan-500/12 border-cyan-500/25',
  amber: 'text-amber-400 bg-amber-500/12 border-amber-500/25',
  rose: 'text-rose-400 bg-rose-500/12 border-rose-500/25',
  violet: 'text-violet-400 bg-violet-500/12 border-violet-500/25',
  sky: 'text-sky-400 bg-sky-500/12 border-sky-500/25',
};

export const GameIcon: React.FC<GameIconProps> = ({ id, accent, className = 'w-12 h-12' }) => {
  return (
    <div
      className={`flex items-center justify-center rounded-xl border shrink-0 ${ACCENT_CLASSES[accent]} ${className}`}
      aria-hidden="true"
    >
      {renderSvg(id)}
    </div>
  );
};

function renderSvg(id: GameId) {
  switch (id) {
    case 'water-sort':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M7 4h4v12a2 2 0 0 1-4 0V4Z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7 11h4M7 14h4" strokeLinecap="round" />
          <path d="M14 6h4v10a2 2 0 0 1-4 0V6Z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 13h4" strokeLinecap="round" />
        </svg>
      );
    case 'unblock':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="4" width="6" height="10" rx="1.5" />
          <rect x="11" y="4" width="10" height="5" rx="1.5" />
          <rect x="4" y="15" width="11" height="5" rx="1.5" fill="currentColor" fillOpacity="0.25" />
          <path d="M18 17.5h3m0 0-2-2m2 2-2 2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'word-search':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="3" width="14" height="14" rx="2.5" />
          <path d="M7.5 3v14M12.5 3v14M3 7.5h14M3 12.5h14" strokeOpacity="0.45" />
          <path d="M15.5 15.5 21 21" strokeLinecap="round" strokeWidth="2.2" />
        </svg>
      );
    case 'mahjong':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="4" y="5" width="11" height="14" rx="2" fill="currentColor" fillOpacity="0.14" />
          <path d="M15 7h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2" strokeOpacity="0.55" />
          <circle cx="9.5" cy="10" r="1.5" fill="currentColor" />
          <circle cx="9.5" cy="14.5" r="1.5" />
        </svg>
      );
    case 'arrows-escape':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M5 12h14m0 0-4-4m4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 19V5m0 0-3 3m3-3 3 3" strokeOpacity="0.55" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'crossword':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 4h11v5H9v11H4V4Z" strokeLinejoin="round" />
          <path d="M9 9h11v5h-5v6h-6" strokeLinejoin="round" strokeOpacity="0.6" />
        </svg>
      );
    case 'word-connect':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="5" r="2.5" />
          <circle cx="6" cy="17" r="2.5" />
          <circle cx="18" cy="17" r="2.5" />
          <path d="M10.8 7.2 7.2 14.8M13.2 7.2l3.6 7.6M8.5 17h7" strokeLinecap="round" />
        </svg>
      );
    case 'spot-diff':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="5" width="8" height="14" rx="2" />
          <rect x="13" y="5" width="8" height="14" rx="2" />
          <circle cx="7" cy="10" r="1.2" fill="currentColor" />
          <path d="M15.5 10h3M17 8.5v3" strokeLinecap="round" />
        </svg>
      );
    case 'solitaire':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="4" y="4" width="11" height="15" rx="2" />
          <path d="M15 7h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9" strokeOpacity="0.55" />
          <path d="M9.5 9.5 12 12l-2.5 2.5L7 12l2.5-2.5Z" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
    case 'sudoku':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M9.33 4v16M14.66 4v16M4 9.33h16M4 14.66h16" />
        </svg>
      );
    case 'flow-connect':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="6" cy="6" r="2.5" fill="currentColor" fillOpacity="0.3" />
          <circle cx="18" cy="18" r="2.5" fill="currentColor" fillOpacity="0.3" />
          <path d="M8.5 6H14a2 2 0 0 1 2 2v8" strokeLinecap="round" />
          <circle cx="6" cy="18" r="2" />
          <path d="M6 16v-4a2 2 0 0 1 2-2h3" strokeOpacity="0.55" strokeLinecap="round" />
        </svg>
      );
    case 'memory-matrix':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" fill="currentColor" fillOpacity="0.35" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
  }
}
