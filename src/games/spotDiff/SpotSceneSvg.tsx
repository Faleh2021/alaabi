import React from 'react';
import {
  SCENE_HEIGHT,
  SCENE_WIDTH,
  type DiffSpot,
  type SpotDiffLevel,
} from './logic';

interface SpotSceneSvgProps {
  levelData: SpotDiffLevel;
  isModified: boolean; // false = Original (Panel A), true = Modified (Panel B)
  foundIds: string[];
  hintSpotId: string | null;
  wrongTap: { x: number; y: number } | null;
  onTapCoord: (vx: number, vy: number) => void;
  testId?: string;
}

const VARIANT_PALETTES = [
  { skyTop: '#0F2537', skyBot: '#1E3A5F', ground: '#152C2E', accent: '#F59E0B', alt: '#10B981' },
  { skyTop: '#1F1B3A', skyBot: '#3D2C5E', ground: '#1C2538', accent: '#EC4899', alt: '#06B6D4' },
  { skyTop: '#0B1626', skyBot: '#172A45', ground: '#12202A', accent: '#38BDF8', alt: '#A855F7' },
];

export const SpotSceneSvg: React.FC<SpotSceneSvgProps> = ({
  levelData,
  isModified,
  foundIds,
  hintSpotId,
  wrongTap,
  onTapCoord,
  testId,
}) => {
  const activeSlotSet = new Set(levelData.diffs.map((d) => d.slotIndex));
  const d = (slotIndex: number) => isModified && activeSlotSet.has(slotIndex);

  const pal = VARIANT_PALETTES[levelData.variant % VARIANT_PALETTES.length];

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * SCENE_WIDTH;
    const vy = ((e.clientY - rect.top) / rect.height) * SCENE_HEIGHT;
    onTapCoord(vx, vy);
  };

  const renderSlotProp = (slotIndex: number) => {
    const mod = d(slotIndex);
    switch (levelData.theme) {
      case 'desert-oasis':
        switch (slotIndex) {
          case 0:
            return mod ? (
              <path d="M54 38 A15 15 0 1 0 74 62 A12 12 0 1 1 54 38Z" fill="#FDE047" />
            ) : (
              <circle cx="64" cy="52" r="16" fill="#FBBF24" />
            );
          case 1:
            return (
              <g fill="#E2E8F0" opacity="0.85">
                <ellipse cx="152" cy="46" rx="18" ry="8" />
                <ellipse cx="166" cy="42" rx="12" ry="7" />
                {!mod && <ellipse cx="184" cy="52" rx="14" ry="6" />}
              </g>
            );
          case 2:
            return (
              <g transform={`translate(295,55) scale(${mod ? -1 : 1},1)`}>
                <path d="M-16 0 Q-8 -10 0 0 Q8 -10 16 0" stroke="#F8FAFC" strokeWidth="2.5" fill="none" />
                <polygon points="-2,-1 5,-4 3,2" fill="#FBBF24" />
              </g>
            );
          case 3:
            return (
              <g>
                <polygon points="56,180 90,132 124,180" fill={mod ? '#EC4899' : '#10B981'} />
                <polygon points="82,180 90,152 98,180" fill="#0F172A" />
              </g>
            );
          case 4:
            return mod ? null : (
              <g transform="translate(205,175)">
                <rect x="-3" y="-12" width="6" height="32" rx="2" fill="#92400E" />
                <ellipse cx="-11" cy="-14" rx="11" ry="4" fill="#10B981" transform="rotate(-18 -11 -14)" />
                <ellipse cx="11" cy="-14" rx="11" ry="4" fill="#10B981" transform="rotate(18 11 -14)" />
                <ellipse cx="0" cy="-18" rx="4" ry="10" fill="#34D399" />
              </g>
            );
          case 5:
            return mod ? (
              <g transform="translate(318,154)">
                <rect x="-8" y="-12" width="16" height="24" rx="2" fill="#F59E0B" />
                <circle cx="0" cy="0" r="4" fill="#FEF3C7" />
              </g>
            ) : (
              <g transform="translate(318,154)">
                <polygon points="0,-14 11,10 -11,10" fill="#F59E0B" />
                <circle cx="0" cy="2" r="4" fill="#FEF3C7" />
              </g>
            );
          case 6:
            return (
              <g transform="translate(145,215)">
                <path d="M-20 0 L20 0 L13 10 L-13 10 Z" fill={mod ? '#38BDF8' : '#F43F5E'} />
                <line x1="0" y1="0" x2="0" y2="-16" stroke="#CBD5E1" strokeWidth="2" />
              </g>
            );
          case 7:
            return (
              <g fill="#64748B">
                <ellipse cx="258" cy="222" rx="10" ry="6" />
                <ellipse cx="274" cy="220" rx="8" ry="5" />
                {!mod && <ellipse cx="288" cy="223" rx="6" ry="4" />}
              </g>
            );
        }
        break;

      case 'coastal-lighthouse':
        switch (slotIndex) {
          case 0:
            return <circle cx="65" cy="52" r="16" fill={mod ? '#FB7185' : '#FACC15'} />;
          case 1:
            return (
              <g stroke="#F8FAFC" strokeWidth="2.2" fill="none">
                <path d="M168 46 Q175 38 182 46 Q189 38 196 46" />
                {!mod && <path d="M196 36 Q202 29 208 36 Q214 29 220 36" />}
              </g>
            );
          case 2:
            return (
              <g transform="translate(318,112)">
                <rect x="-14" y="-36" width="28" height="72" rx="3" fill="#F8FAFC" />
                <rect x="-13" y="-12" width="26" height="14" fill={mod ? '#06B6D4' : '#EF4444'} />
                <rect x="-12" y="-44" width="24" height="10" fill="#FDE047" />
                <polygon points="-16,-44 0,-56 16,-44" fill="#334155" />
              </g>
            );
          case 3:
            return (
              <g transform={`translate(110,164) scale(${mod ? -1 : 1},1)`}>
                <path d="M-24 10 L24 10 L16 20 L-16 20 Z" fill="#92400E" />
                <polygon points="0,-24 0,8 20,8" fill="#F8FAFC" />
              </g>
            );
          case 4:
            return mod ? null : (
              <g transform="translate(225,156)">
                <line x1="0" y1="16" x2="0" y2="-16" stroke="#E2E8F0" strokeWidth="2.5" />
                <polygon points="0,-16 18,-9 0,-2" fill="#F43F5E" />
              </g>
            );
          case 5:
            return mod ? (
              <polygon points="56,202 69,224 43,224" fill="#FDE047" />
            ) : (
              <circle cx="56" cy="215" r="11" fill="#F472B6" />
            );
          case 6:
            return mod ? null : (
              <g transform="translate(195,222)">
                <ellipse cx="0" cy="0" rx="12" ry="6" fill="#38BDF8" />
                <polygon points="-12,0 -19,-5 -19,5" fill="#0284C7" />
              </g>
            );
          case 7:
            return (
              <g fill="#FBBF24">
                <circle cx="326" cy="218" r="5" />
                <circle cx="342" cy="218" r="5" />
                {!mod && <circle cx="356" cy="218" r="5" />}
              </g>
            );
        }
        break;

      case 'space-station':
        switch (slotIndex) {
          case 0:
            return (
              <g transform="translate(75,58)">
                <circle cx="0" cy="0" r="15" fill={mod ? '#10B981' : '#F97316'} />
                <ellipse cx="0" cy="0" rx="25" ry="6" fill="none" stroke="#FDE047" strokeWidth="2.5" transform="rotate(-18)" />
              </g>
            );
          case 1:
            return (
              <g fill="#FEF08A">
                <circle cx="182" cy="42" r="3" />
                <circle cx="204" cy="54" r="4" />
                {!mod && <circle cx="218" cy="36" r="3.5" />}
              </g>
            );
          case 2:
            return mod ? (
              <g transform="translate(325,62)">
                <circle cx="0" cy="0" r="10" fill="#38BDF8" />
                <rect x="-20" y="-4" width="40" height="8" rx="2" fill="#94A3B8" />
              </g>
            ) : (
              <g transform="translate(325,62)">
                <rect x="-10" y="-10" width="20" height="20" rx="3" fill="#A855F7" />
                <rect x="-24" y="-5" width="12" height="10" fill="#38BDF8" />
                <rect x="12" y="-5" width="12" height="10" fill="#38BDF8" />
              </g>
            );
          case 3:
            return (
              <g transform={`translate(105,144) scale(${mod ? -1 : 1},1)`}>
                <polygon points="-14,-8 14,0 -14,8" fill="#E2E8F0" />
                <polygon points="-14,-4 -22,0 -14,4" fill="#F97316" />
              </g>
            );
          case 4:
            return (
              <g transform="translate(220,132)">
                <rect x="-22" y="-14" width="44" height="28" rx="8" fill="#475569" />
                <circle cx="0" cy="0" r="9" fill={mod ? '#F43F5E' : '#22D3EE'} />
              </g>
            );
          case 5:
            return mod ? null : (
              <g transform="translate(332,148)">
                <circle cx="0" cy="0" r="8" fill="#94A3B8" />
                <line x1="8" y1="-4" x2="22" y2="-12" stroke="#FBBF24" strokeWidth="2.5" />
              </g>
            );
          case 6:
            return mod ? null : (
              <g transform="translate(135,216)">
                <line x1="-6" y1="14" x2="-6" y2="-14" stroke="#E2E8F0" strokeWidth="2" />
                <rect x="-6" y="-14" width="18" height="11" fill="#10B981" />
              </g>
            );
          case 7:
            return mod ? (
              <polygon points="278,204 292,226 264,226" fill="#64748B" />
            ) : (
              <ellipse cx="278" cy="218" rx="16" ry="7" fill="#334155" stroke="#64748B" strokeWidth="2" />
            );
        }
        break;

      case 'mountain-cabin':
        switch (slotIndex) {
          case 0:
            return mod ? (
              <path d="M58 36 A14 14 0 1 0 78 58 A11 11 0 1 1 58 36Z" fill="#FEF08A" />
            ) : (
              <circle cx="68" cy="48" r="14" fill="#FBBF24" />
            );
          case 1:
            return (
              <g stroke="#E2E8F0" strokeWidth="2" fill="none">
                <path d="M190 46 Q196 40 202 46" />
                <path d="M206 38 Q212 32 218 38" />
                {!mod && <path d="M220 48 Q226 42 232 48" />}
              </g>
            );
          case 2:
            return mod ? null : (
              <g fill="#CBD5E1" opacity="0.7">
                <circle cx="328" cy="64" r="6" />
                <circle cx="335" cy="53" r="8" />
                <circle cx="342" cy="42" r="6" />
              </g>
            );
          case 3:
            return (
              <g transform="translate(196,142)">
                <rect x="-26" y="-18" width="52" height="44" fill="#78350F" />
                <polygon points="-32,-18 0,-42 32,-18" fill="#451A03" />
                <rect x="-8" y="4" width="16" height="22" rx="2" fill={mod ? '#38BDF8' : '#F59E0B'} />
              </g>
            );
          case 4:
            return mod ? (
              <polygon points="248,128 258,146 238,146" fill="#FDE047" />
            ) : (
              <rect x="239" y="130" width="18" height="16" rx="2" fill="#FDE047" />
            );
          case 5:
            return (
              <g transform="translate(74,170)">
                <rect x="-4" y="12" width="8" height="18" fill="#78350F" />
                <polygon points="0,-24 -20,14 20,14" fill={mod ? '#06B6D4' : '#10B981'} />
              </g>
            );
          case 6:
            return (
              <g transform={`translate(332,174) scale(${mod ? -1 : 1},1)`}>
                <ellipse cx="0" cy="4" rx="13" ry="7" fill="#D97706" />
                <circle cx="11" cy="-6" r="5" fill="#D97706" />
                <line x1="11" y1="-11" x2="15" y2="-18" stroke="#FDE68A" strokeWidth="1.8" />
              </g>
            );
          case 7:
            return (
              <g>
                <circle cx="122" cy="222" r="5" fill="#F43F5E" />
                <circle cx="136" cy="220" r="5" fill="#FBBF24" />
                {!mod && <circle cx="150" cy="223" r="5" fill="#A855F7" />}
              </g>
            );
        }
        break;

      case 'cozy-library':
      case 'city-skyline':
      case 'coral-reef':
      case 'botanical-garden':
      case 'train-platform':
      case 'observatory-night':
        // Shared high-craft modular prop renderer across themes 5..10 using theme accent + slot shapes
        return renderRichThemeSlot(levelData.theme, slotIndex, mod);
    }
    return null;
  };

  return (
    <svg
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      data-testid={testId}
      onClick={handleClick}
      className="w-full h-auto rounded-2xl border border-slate-700/80 shadow-xl cursor-crosshair select-none bg-[#0D131D]"
    >
      <defs>
        <linearGradient id={`sky-${levelData.level}-${isModified ? 'm' : 'o'}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.skyTop} />
          <stop offset="100%" stopColor={pal.skyBot} />
        </linearGradient>
      </defs>

      {/* Sky / Wall Backdrop */}
      <rect x="0" y="0" width={SCENE_WIDTH} height={SCENE_HEIGHT} fill={`url(#sky-${levelData.level}-${isModified ? 'm' : 'o'})`} />

      {/* Ground / Horizon */}
      <path d="M0 190 Q120 175 240 192 T400 185 L400 260 L0 260 Z" fill={pal.ground} />
      <rect x="0" y="200" width={SCENE_WIDTH} height="60" fill={pal.ground} opacity="0.65" />

      {/* Decorative background contour matching theme */}
      <path
        d="M0 185 L75 130 L145 178 L235 120 L315 172 L400 135 L400 205 L0 205 Z"
        fill="#0B121D"
        opacity="0.35"
      />

      {/* 8 Deterministic Scene Props */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((slotIdx) => (
        <g key={slotIdx}>{renderSlotProp(slotIdx)}</g>
      ))}

      {/* Found Difference Rings */}
      {levelData.diffs.map((spot: DiffSpot) => {
        const isFound = foundIds.includes(spot.id);
        const isHinted = hintSpotId === spot.id && !isFound;
        if (!isFound && !isHinted) return null;

        return (
          <g key={spot.id}>
            <circle
              cx={spot.x}
              cy={spot.y}
              r={spot.radius + 3}
              fill="none"
              stroke={isFound ? '#10B981' : '#FBBF24'}
              strokeWidth="3"
              strokeDasharray={isHinted ? '5 4' : undefined}
              className={isHinted ? 'animate-pulse' : undefined}
            />
            {isFound && (
              <circle cx={spot.x + spot.radius - 2} cy={spot.y - spot.radius + 2} r="8" fill="#10B981" />
            )}
            {isFound && (
              <path
                d={`M${spot.x + spot.radius - 6} ${spot.y - spot.radius + 2} l3 3 5 -6`}
                fill="none"
                stroke="#052E16"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        );
      })}

      {/* Wrong Tap Ripple */}
      {wrongTap && (
        <g stroke="#FB7185" strokeWidth="2.5">
          <circle cx={wrongTap.x} cy={wrongTap.y} r="14" fill="none" opacity="0.8" />
          <line x1={wrongTap.x - 5} y1={wrongTap.y - 5} x2={wrongTap.x + 5} y2={wrongTap.y + 5} />
          <line x1={wrongTap.x + 5} y1={wrongTap.y - 5} x2={wrongTap.x - 5} y2={wrongTap.y + 5} />
        </g>
      )}
    </svg>
  );
};

function renderRichThemeSlot(theme: SpotDiffLevel['theme'], slot: number, mod: boolean): React.ReactNode {
  switch (theme) {
    case 'cozy-library':
      switch (slot) {
        case 0:
          return (
            <g transform="translate(78,58)">
              <circle cx="0" cy="0" r="16" fill={mod ? '#38BDF8' : '#F59E0B'} stroke="#FEF3C7" strokeWidth="2" />
              <line x1="0" y1="0" x2="0" y2="-9" stroke="#0F172A" strokeWidth="2" />
              <line x1="0" y1="0" x2="7" y2="3" stroke="#0F172A" strokeWidth="2" />
            </g>
          );
        case 1:
          return mod ? (
            <circle cx="200" cy="54" r="14" fill="#6366F1" stroke="#E2E8F0" strokeWidth="2" />
          ) : (
            <rect x="184" y="40" width="32" height="28" rx="3" fill="#10B981" stroke="#E2E8F0" strokeWidth="2" />
          );
        case 2:
          return (
            <g transform="translate(325,66)">
              <rect x="-18" y="-12" width="8" height="24" fill="#EF4444" />
              <rect x="-8" y="-15" width="8" height="27" fill="#3B82F6" />
              <rect x="2" y="-10" width="8" height="22" fill="#10B981" />
              {!mod && <rect x="12" y="-14" width="8" height="26" fill="#F59E0B" />}
            </g>
          );
        case 3:
          return mod ? null : (
            <g transform="translate(88,152)">
              <line x1="0" y1="28" x2="0" y2="-10" stroke="#94A3B8" strokeWidth="3" />
              <polygon points="-14,-8 14,-8 9,-24 -9,-24" fill="#FBBF24" />
            </g>
          );
        case 4:
          return (
            <g transform={`translate(198,162) scale(${mod ? -1 : 1},1)`}>
              <ellipse cx="0" cy="2" rx="14" ry="10" fill="#EC4899" />
              <path d="M12 -2 L21 -9" stroke="#F472B6" strokeWidth="3" strokeLinecap="round" />
            </g>
          );
        case 5:
          return (
            <g transform="translate(315,158)">
              <rect x="-26" y="-8" width="52" height="24" rx="6" fill={mod ? '#8B5CF6' : '#0EA5E9'} />
              <rect x="-28" y="4" width="56" height="12" rx="4" fill={mod ? '#7C3AED' : '#0284C7'} />
            </g>
          );
        case 6:
          return mod ? null : (
            <g transform="translate(140,218)">
              <rect x="-15" y="-8" width="14" height="16" fill="#F8FAFC" />
              <rect x="1" y="-8" width="14" height="16" fill="#E2E8F0" />
            </g>
          );
        case 7:
          return mod ? (
            <polygon points="265,204 277,228 253,228" fill="#10B981" />
          ) : (
            <circle cx="265" cy="218" r="12" fill="#22C55E" />
          );
      }
      break;

    case 'city-skyline':
      switch (slot) {
        case 0:
          return mod ? (
            <polygon points="75,34 88,58 62,58" fill="#FDE047" />
          ) : (
            <circle cx="75" cy="48" r="13" fill="#FEF08A" />
          );
        case 1:
          return (
            <g transform={`translate(208,46) scale(${mod ? -1 : 1},1)`}>
              <ellipse cx="0" cy="0" rx="18" ry="10" fill="#F43F5E" />
              <rect x="-6" y="11" width="12" height="6" fill="#CBD5E1" />
            </g>
          );
        case 2:
          return mod ? null : (
            <g transform="translate(335,58)">
              <line x1="0" y1="22" x2="0" y2="-14" stroke="#E2E8F0" strokeWidth="2.5" />
              <circle cx="0" cy="-14" r="4" fill="#EF4444" />
            </g>
          );
        case 3:
          return (
            <rect x="76" y="106" width="40" height="72" rx="3" fill={mod ? '#06B6D4' : '#6366F1'} />
          );
        case 4:
          return (
            <g fill="#FDE047">
              <rect x="182" y="122" width="10" height="12" rx="1" />
              <rect x="200" y="122" width="10" height="12" rx="1" />
              <rect x="182" y="144" width="10" height="12" rx="1" />
              {!mod && <rect x="200" y="144" width="10" height="12" rx="1" />}
            </g>
          );
        case 5:
          return (
            <g transform="translate(306,148)">
              <rect x="-9" y="-22" width="18" height="44" rx="4" fill="#1E293B" />
              <circle cx="0" cy="-10" r="5" fill={mod ? '#10B981' : '#EF4444'} />
              <circle cx="0" cy="8" r="5" fill={mod ? '#F59E0B' : '#334155'} />
            </g>
          );
        case 6:
          return (
            <g transform={`translate(132,216) scale(${mod ? -1 : 1},1)`}>
              <rect x="-18" y="-6" width="36" height="14" rx="4" fill="#38BDF8" />
              <polygon points="-8,-6 -2,-14 10,-14 15,-6" fill="#BAE6FD" />
              <circle cx="-10" cy="9" r="5" fill="#0F172A" />
              <circle cx="10" cy="9" r="5" fill="#0F172A" />
            </g>
          );
        case 7:
          return mod ? null : (
            <g transform="translate(262,218)">
              <line x1="0" y1="20" x2="0" y2="-16" stroke="#94A3B8" strokeWidth="3" />
              <circle cx="0" cy="-18" r="6" fill="#FACC15" />
            </g>
          );
      }
      break;

    case 'coral-reef':
      switch (slot) {
        case 0:
          return (
            <g fill="none" stroke="#BAE6FD" strokeWidth="2">
              <circle cx="64" cy="54" r="6" />
              <circle cx="76" cy="42" r="4" />
              {!mod && <circle cx="84" cy="60" r="5" />}
            </g>
          );
        case 1:
          return (
            <g transform={`translate(198,56) scale(${mod ? -1 : 1},1)`}>
              <ellipse cx="0" cy="0" rx="15" ry="9" fill="#FBBF24" />
              <polygon points="-14,0 -23,-7 -23,7" fill="#F59E0B" />
            </g>
          );
        case 2:
          return (
            <g transform="translate(328,54)">
              <path d="M-14 0 A14 14 0 0 1 14 0 Z" fill={mod ? '#10B981' : '#EC4899'} />
              <line x1="-6" y1="0" x2="-8" y2="15" stroke="#F9A8D4" strokeWidth="2" />
              <line x1="6" y1="0" x2="8" y2="15" stroke="#F9A8D4" strokeWidth="2" />
            </g>
          );
        case 3:
          return (
            <path
              d="M76 172 L76 140 M76 154 L64 142 M76 150 L92 138"
              stroke={mod ? '#38BDF8' : '#FB7185'}
              strokeWidth="6"
              strokeLinecap="round"
            />
          );
        case 4:
          return mod ? null : (
            <g transform="translate(205,148)">
              <ellipse cx="0" cy="0" rx="16" ry="11" fill="#10B981" />
              <circle cx="17" cy="-2" r="5" fill="#34D399" />
            </g>
          );
        case 5:
          return mod ? (
            <rect x="311" y="138" width="28" height="28" rx="4" fill="#64748B" />
          ) : (
            <polygon points="325,134 342,166 308,166" fill="#64748B" />
          );
        case 6:
          return mod ? (
            <circle cx="144" cy="216" r="11" fill="#F97316" />
          ) : (
            <polygon points="144,202 148,212 158,212 150,218 153,228 144,222 135,228 138,218 130,212 140,212" fill="#F97316" />
          );
        case 7:
          return mod ? null : (
            <g transform="translate(272,214)">
              <ellipse cx="0" cy="4" rx="14" ry="8" fill="#A855F7" />
              <circle cx="0" cy="1" r="4.5" fill="#F8FAFC" />
            </g>
          );
      }
      break;

    case 'botanical-garden':
      switch (slot) {
        case 0:
          return (
            <g transform={`translate(72,52) scale(${mod ? -1 : 1},1)`}>
              <ellipse cx="-6" cy="-4" rx="8" ry="6" fill="#EC4899" />
              <ellipse cx="6" cy="2" rx="7" ry="5" fill="#F472B6" />
            </g>
          );
        case 1:
          return (
            <path d="M174 62 A26 26 0 0 1 226 62 Z" fill={mod ? '#A855F7' : '#22D3EE'} opacity="0.7" />
          );
        case 2:
          return (
            <g fill="#FACC15">
              <circle cx="316" cy="52" r="5" />
              <circle cx="332" cy="46" r="5" />
              {!mod && <circle cx="342" cy="60" r="5" />}
            </g>
          );
        case 3:
          return (
            <g transform="translate(88,148)">
              <circle cx="0" cy="-10" r="6" fill="#FB7185" />
              <circle cx="-10" cy="0" r="6" fill="#FB7185" />
              <circle cx="10" cy="0" r="6" fill="#FB7185" />
              {!mod && <circle cx="0" cy="10" r="6" fill="#FB7185" />}
              <circle cx="0" cy="0" r="5" fill="#FDE047" />
            </g>
          );
        case 4:
          return (
            <g transform="translate(200,154)">
              <ellipse cx="0" cy="12" rx="22" ry="8" fill={mod ? '#10B981' : '#38BDF8'} />
              <rect x="-5" y="-10" width="10" height="22" fill="#CBD5E1" />
            </g>
          );
        case 5:
          return mod ? null : (
            <g transform="translate(318,148)">
              <rect x="-12" y="-6" width="22" height="18" rx="3" fill="#0EA5E9" />
              <line x1="10" y1="0" x2="22" y2="-10" stroke="#38BDF8" strokeWidth="3" />
            </g>
          );
        case 6:
          return mod ? (
            <circle cx="138" cy="218" r="12" fill="#22C55E" />
          ) : (
            <rect x="130" y="202" width="16" height="28" rx="7" fill="#22C55E" />
          );
        case 7:
          return mod ? null : (
            <g transform="translate(268,218)">
              <rect x="-4" y="0" width="8" height="12" fill="#F8FAFC" />
              <path d="M-13 2 A13 12 0 0 1 13 2 Z" fill="#EF4444" />
            </g>
          );
      }
      break;

    case 'train-platform':
      switch (slot) {
        case 0:
          return mod ? (
            <rect x="64" y="42" width="24" height="24" rx="3" fill="#F8FAFC" stroke="#334155" strokeWidth="2" />
          ) : (
            <circle cx="76" cy="54" r="13" fill="#F8FAFC" stroke="#334155" strokeWidth="2" />
          );
        case 1:
          return (
            <rect x="166" y="38" width="68" height="20" rx="4" fill={mod ? '#10B981' : '#F59E0B'} />
          );
        case 2:
          return mod ? null : (
            <g fill="#E2E8F0" opacity="0.8">
              <circle cx="316" cy="58" r="7" />
              <circle cx="328" cy="50" r="9" />
            </g>
          );
        case 3:
          return (
            <g transform="translate(96,156)">
              <rect x="-26" y="-14" width="52" height="28" rx="5" fill={mod ? '#EC4899' : '#38BDF8'} />
              <circle cx="-14" cy="16" r="6" fill="#0F172A" />
              <circle cx="14" cy="16" r="6" fill="#0F172A" />
            </g>
          );
        case 4:
          return (
            <g fill="#FEF08A">
              <rect x="194" y="148" width="10" height="12" rx="2" />
              <rect x="210" y="148" width="10" height="12" rx="2" />
              {!mod && <rect x="226" y="148" width="10" height="12" rx="2" />}
            </g>
          );
        case 5:
          return (
            <g transform={`translate(326,158) scale(${mod ? -1 : 1},1)`}>
              <line x1="-14" y1="0" x2="14" y2="0" stroke="#FDE047" strokeWidth="4" />
              <polygon points="8,-7 18,0 8,7" fill="#FDE047" />
            </g>
          );
        case 6:
          return mod ? null : (
            <g transform="translate(140,220)">
              <rect x="-14" y="-9" width="28" height="18" rx="3" fill="#D97706" />
              <path d="M-6 -9 L-6 -14 L6 -14 L6 -9" fill="none" stroke="#FBBF24" strokeWidth="2" />
            </g>
          );
        case 7:
          return mod ? (
            <circle cx="274" cy="220" r="11" fill="#64748B" />
          ) : (
            <rect x="256" y="212" width="36" height="12" rx="2" fill="#94A3B8" />
          );
      }
      break;

    case 'observatory-night':
      switch (slot) {
        case 0:
          return (
            <g fill="#38BDF8">
              <circle cx="60" cy="52" r="5" />
              <circle cx="76" cy="44" r="6" />
              {!mod && <circle cx="90" cy="56" r="4" />}
            </g>
          );
        case 1:
          return mod ? (
            <circle cx="196" cy="48" r="13" fill="#FEF08A" />
          ) : (
            <path d="M188 35 A13 13 0 1 0 208 57 A10 10 0 1 1 188 35Z" fill="#FEF08A" />
          );
        case 2:
          return mod ? null : (
            <g transform="translate(324,56)">
              <circle cx="0" cy="0" r="6" fill="#FDE047" />
              <line x1="6" y1="-3" x2="24" y2="-12" stroke="#FDE047" strokeWidth="2.5" />
            </g>
          );
        case 3:
          return (
            <g transform={`translate(98,150) scale(${mod ? -1 : 1},1)`}>
              <ellipse cx="0" cy="0" rx="10" ry="13" fill="#A855F7" />
              <circle cx="-3" cy="-5" r="2.5" fill="#FEF08A" />
              <circle cx="4" cy="-5" r="2.5" fill="#FEF08A" />
            </g>
          );
        case 4:
          return (
            <g transform="translate(206,148)">
              <path d="M-24 14 A24 24 0 0 1 24 14 Z" fill={mod ? '#10B981' : '#6366F1'} />
              <rect x="-26" y="14" width="52" height="14" fill="#334155" />
            </g>
          );
        case 5:
          return (
            <g transform={`translate(318,152) rotate(${mod ? 28 : -28})`}>
              <rect x="-18" y="-5" width="36" height="10" rx="2" fill="#CBD5E1" />
            </g>
          );
        case 6:
          return (
            <rect x="124" y="206" width="32" height="22" rx="3" fill={mod ? '#EC4899' : '#0EA5E9'} />
          );
        case 7:
          return mod ? null : (
            <g transform="translate(268,218)">
              <rect x="-12" y="-4" width="20" height="8" rx="2" fill="#F59E0B" />
              <polygon points="8,-5 18,-9 18,9 8,5" fill="#FEF08A" opacity="0.65" />
            </g>
          );
      }
      break;
  }
  return null;
}
