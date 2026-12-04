import React from 'react';
import type { MemorySymbolId } from './logic';

interface MemorySymbolIconProps {
  symbol: MemorySymbolId;
  className?: string;
}

export const MemorySymbolIcon: React.FC<MemorySymbolIconProps> = ({
  symbol,
  className = 'w-6 h-6 sm:w-7 sm:h-7',
}) => {
  switch (symbol) {
    case 'star':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
          <path d="M16 3.5l3.6 7.4 8.1 1.1-5.9 5.7 1.4 8.1L16 22l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.1L16 3.5z" />
        </svg>
      );
    case 'crescent':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
          <path d="M21.5 23.2A9.5 9.5 0 0 1 13.8 6.8a10 10 0 1 0 11.4 15.6c-1.1.5-2.4.8-3.7.8z" />
        </svg>
      );
    case 'diamond':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M16 4l10 12-10 12L6 16 16 4z" fill="currentColor" fillOpacity="0.22" strokeLinejoin="round" />
          <path d="M16 9l5 7-5 7-5-7 5-7z" fill="currentColor" />
        </svg>
      );
    case 'hexagon':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
          <path d="M16 4l10 5.8v12.4L16 28 6 22.2V9.8L16 4z" fill="currentColor" fillOpacity="0.2" strokeLinejoin="round" />
          <circle cx="16" cy="16" r="3.2" fill="currentColor" />
        </svg>
      );
    case 'triangle':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
          <path d="M16 5l11 20H5L16 5z" fill="currentColor" fillOpacity="0.22" strokeLinejoin="round" />
          <path d="M16 12.5l4.5 8h-9l4.5-8z" fill="currentColor" />
        </svg>
      );
    case 'ring':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="3.2" aria-hidden="true">
          <circle cx="16" cy="16" r="9.5" />
          <circle cx="16" cy="16" r="3.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <circle cx="16" cy="16" r="11" />
          <path d="M19.8 12.2l-2.3 5.5-5.3 2.1 2.1-5.3 5.5-2.3z" fill="currentColor" strokeLinejoin="round" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M25 7C14 7 7 13 7 24c11 0 18-6 18-17z" fill="currentColor" fillOpacity="0.24" strokeLinejoin="round" />
          <path d="M7 25L18 14" strokeLinecap="round" />
        </svg>
      );
    case 'bolt':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
          <path d="M17.5 3.5L7.5 17.5h7.2l-1.7 11 11.5-14h-7.2l.2-11z" />
        </svg>
      );
    case 'anchor':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="16" cy="7.5" r="2.5" />
          <path d="M16 10v16M11 14h10M7.5 19a8.5 8.5 0 0 0 17 0" />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
          <path d="M4.5 23.5L7 10.5l5.5 5 3.5-7 3.5 7 5.5-5 2.5 13h-23zM6 25.5h20v2.5H6v-2.5z" />
        </svg>
      );
    case 'hourglass':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 5h16M8 27h16M10 5c0 6 6 8 6 11s-6 5-6 11M22 5c0 6-6 8-6 11s6 5 6 11" />
        </svg>
      );
    case 'key':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="14" r="5" fill="currentColor" fillOpacity="0.22" />
          <path d="M15.8 14H27v4M22.5 14v3.5" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true">
          <path d="M4 12c3-3 6-3 9 0s6 3 9 0 4.5-2.2 6 0" />
          <path d="M4 20c3-3 6-3 9 0s6 3 9 0 4.5-2.2 6 0" />
        </svg>
      );
    case 'cross':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
          <rect x="13" y="5" width="6" height="22" rx="2" />
          <rect x="5" y="13" width="22" height="6" rx="2" />
        </svg>
      );
    case 'target':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
          <circle cx="16" cy="16" r="10.5" />
          <circle cx="16" cy="16" r="6" />
          <circle cx="16" cy="16" r="2.4" fill="currentColor" stroke="none" />
        </svg>
      );
  }
};
