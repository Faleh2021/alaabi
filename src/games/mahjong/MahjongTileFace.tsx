import React from 'react';
import type { MahjongFaceDef } from './logic';

interface MahjongTileFaceProps {
  face: MahjongFaceDef;
  dimmed?: boolean;
}

export const MahjongTileFace: React.FC<MahjongTileFaceProps> = ({ face, dimmed = false }) => {
  const toneClass = dimmed ? 'opacity-60 saturate-[0.65]' : 'opacity-100';

  if (face.suit === 'bamboo') {
    const n = Number(face.rank);
    return (
      <div className={`relative w-full h-full flex items-center justify-center pt-2 pb-0.5 px-0.5 ${toneClass}`}>
        <span className="absolute top-[2px] left-[3px] text-[8px] sm:text-[10.5px] font-black text-[#047857] leading-none tabular-nums">
          {n}
        </span>
        {renderBambooSvg(n)}
      </div>
    );
  }

  if (face.suit === 'circle') {
    const n = Number(face.rank);
    return (
      <div className={`relative w-full h-full flex items-center justify-center pt-2 pb-0.5 px-0.5 ${toneClass}`}>
        <span className="absolute top-[2px] left-[3px] text-[8px] sm:text-[10.5px] font-black text-[#0369A1] leading-none tabular-nums">
          {n}
        </span>
        {renderCircleSvg(n)}
      </div>
    );
  }

  if (face.suit === 'char') {
    const n = Number(face.rank);
    return (
      <div className={`relative w-full h-full flex items-center justify-center p-0.5 ${toneClass}`}>
        <span className="absolute top-[2px] left-[3px] text-[8px] sm:text-[10.5px] font-black text-[#B91C1C] leading-none tabular-nums">
          {n}
        </span>
        <svg viewBox="0 0 40 50" className="w-[84%] h-[86%]" fill="none" aria-hidden="true">
          <text
            x="20"
            y="16.5"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#0F172A"
            fontSize="20"
            fontWeight="900"
          >
            {n}
          </text>
          {/* Classic crimson 萬 calligraphy */}
          <path
            d="M8.5 27.5h23M14 24.5v4.5M26 24.5v4.5"
            stroke="#C81E2B"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <rect
            x="11.5"
            y="31"
            width="17"
            height="9"
            rx="1.8"
            stroke="#C81E2B"
            strokeWidth="2.1"
          />
          <path
            d="M20 31v12.5M12 35.5h16M13 43.2l7-2.2 7 2.2"
            stroke="#C81E2B"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  if (face.suit === 'wind') {
    const windMap: Record<string, { glyph: string; tag: string; accent: string; badgeBg: string }> = {
      'wind-east': { glyph: '東', tag: 'E', accent: '#0F172A', badgeBg: '#0F766E' },
      'wind-south': { glyph: '南', tag: 'S', accent: '#0F172A', badgeBg: '#B45309' },
      'wind-west': { glyph: '西', tag: 'W', accent: '#0F172A', badgeBg: '#1D4ED8' },
      'wind-north': { glyph: '北', tag: 'N', accent: '#0F172A', badgeBg: '#6D28D9' },
    };
    const info = windMap[face.faceId] ?? {
      glyph: String(face.rank),
      tag: 'W',
      accent: '#0F172A',
      badgeBg: '#0F766E',
    };
    return (
      <div className={`relative w-full h-full flex items-center justify-center p-1 ${toneClass}`}>
        <span
          style={{ color: info.badgeBg }}
          className="absolute top-[2.5px] left-[4px] text-[8.5px] sm:text-[10.5px] font-black leading-none"
        >
          {info.tag}
        </span>
        <svg viewBox="0 0 40 50" className="w-[84%] h-[86%]" fill="none" aria-hidden="true">
          <rect
            x="4"
            y="4"
            width="32"
            height="42"
            rx="5"
            stroke={info.badgeBg}
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          <text
            x="20"
            y="26.5"
            textAnchor="middle"
            dominantBaseline="central"
            fill={info.accent}
            fontSize="26"
            fontWeight="900"
          >
            {info.glyph}
          </text>
        </svg>
      </div>
    );
  }

  if (face.suit === 'dragon') {
    const isRed = face.faceId === 'dragon-red';
    const isGreen = face.faceId === 'dragon-green';
    return (
      <div className={`relative w-full h-full flex items-center justify-center p-1 ${toneClass}`}>
        {isRed ? (
          <svg viewBox="0 0 40 50" className="w-[84%] h-[88%]" fill="none" aria-hidden="true">
            <rect
              x="4"
              y="4"
              width="32"
              height="42"
              rx="5"
              fill="#FEF2F2"
              fillOpacity="0.45"
              stroke="#C81E2B"
              strokeOpacity="0.25"
              strokeWidth="1.4"
            />
            <text
              x="20"
              y="26"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#C81E2B"
              fontSize="27"
              fontWeight="900"
            >
              中
            </text>
          </svg>
        ) : isGreen ? (
          <svg viewBox="0 0 40 50" className="w-[84%] h-[88%]" fill="none" aria-hidden="true">
            <rect
              x="4"
              y="4"
              width="32"
              height="42"
              rx="5"
              fill="#ECFDF5"
              fillOpacity="0.45"
              stroke="#047857"
              strokeOpacity="0.25"
              strokeWidth="1.4"
            />
            <text
              x="20"
              y="26"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#047857"
              fontSize="26"
              fontWeight="900"
            >
              發
            </text>
          </svg>
        ) : (
          <svg viewBox="0 0 40 50" className="w-[84%] h-[88%]" fill="none" aria-hidden="true">
            {/* Classic ornate White Dragon (白板) porcelain frame */}
            <rect x="4.5" y="4.5" width="31" height="41" rx="4.5" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="3.2" />
            <rect
              x="9"
              y="9"
              width="22"
              height="32"
              rx="2.5"
              stroke="#2563EB"
              strokeWidth="1.9"
              strokeDasharray="3.8 2"
            />
            <text
              x="20"
              y="25.5"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#1E3A8A"
              fontSize="15"
              fontWeight="900"
              fillOpacity="0.85"
            >
              白
            </text>
          </svg>
        )}
      </div>
    );
  }

  if (face.suit === 'season') {
    return (
      <div className={`relative w-full h-full flex items-center justify-center pt-2.5 pb-1 px-1 ${toneClass}`}>
        <span className="absolute top-[2.5px] right-[4px] text-[8px] sm:text-[9.5px] font-black text-amber-800 leading-none">
          فصل
        </span>
        {renderSeasonSvg(face.faceId)}
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full flex items-center justify-center pt-2.5 pb-1 px-1 ${toneClass}`}>
      <span className="absolute top-[2.5px] right-[4px] text-[8px] sm:text-[9.5px] font-black text-fuchsia-800 leading-none">
        زهر
      </span>
      {renderFlowerSvg(face.faceId)}
    </div>
  );
};

function renderBambooSvg(n: number) {
  if (n === 1) {
    return (
      <svg viewBox="0 0 40 50" className="w-[86%] h-[88%]" fill="none" aria-hidden="true">
        <circle cx="20" cy="25" r="14" fill="#10B981" fillOpacity="0.14" stroke="#047857" strokeWidth="2.1" />
        <path d="M11 31c3-9 10.5-15 18-11-3 8.5-9.5 15-18 11Z" fill="#047857" />
        <path d="M13 21c3.5-5 8-7.5 13-6.5" stroke="#C81E2B" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M15 29c3-3.5 6.5-5.5 10.5-6.5" stroke="#ECFDF5" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="25" cy="21" r="1.9" fill="#FEF08A" />
      </svg>
    );
  }

  if (n === 8) {
    return (
      <svg viewBox="0 0 40 50" className="w-[86%] h-[88%]" fill="none" aria-hidden="true">
        {[
          { x1: 9, y1: 19, x2: 15, y2: 9, c: '#047857' },
          { x1: 15, y1: 9, x2: 20, y2: 19, c: '#047857' },
          { x1: 20, y1: 19, x2: 25, y2: 9, c: '#C81E2B' },
          { x1: 25, y1: 9, x2: 31, y2: 19, c: '#C81E2B' },
          { x1: 9, y1: 31, x2: 15, y2: 41, c: '#047857' },
          { x1: 15, y1: 41, x2: 20, y2: 31, c: '#047857' },
          { x1: 20, y1: 31, x2: 25, y2: 41, c: '#C81E2B' },
          { x1: 25, y1: 41, x2: 31, y2: 31, c: '#C81E2B' },
        ].map((seg, idx) => (
          <line
            key={idx}
            x1={seg.x1}
            y1={seg.y1}
            x2={seg.x2}
            y2={seg.y2}
            stroke={seg.c}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        ))}
      </svg>
    );
  }

  const coords: Array<[number, number]> =
    n === 2
      ? [[20, 15], [20, 35]]
      : n === 3
      ? [[20, 12], [12, 33], [28, 33]]
      : n === 4
      ? [[12.5, 14.5], [27.5, 14.5], [12.5, 34.5], [27.5, 34.5]]
      : n === 5
      ? [[11, 12], [29, 12], [20, 25], [11, 38], [29, 38]]
      : n === 6
      ? [[12.5, 11], [27.5, 11], [12.5, 25], [27.5, 25], [12.5, 39], [27.5, 39]]
      : n === 7
      ? [[20, 10], [11, 24], [20, 24], [29, 24], [11, 39], [20, 39], [29, 39]]
      : [[11, 11], [20, 11], [29, 11], [11, 25], [20, 25], [29, 25], [11, 39], [20, 39], [29, 39]];

  return (
    <svg viewBox="0 0 40 50" className="w-[86%] h-[88%]" fill="none" aria-hidden="true">
      {coords.map(([cx, cy], idx) => {
        const isRed = (n === 5 && idx === 2) || (n === 7 && idx === 0) || (n === 9 && idx % 3 === 1);
        const fill = isRed ? '#C81E2B' : '#047857';
        const h = n >= 6 ? 10.2 : 12.2;
        return (
          <g key={idx}>
            <rect x={cx - 2.7} y={cy - h / 2} width="5.4" height={h} rx="2.4" fill={fill} />
            <path d={`M${cx - 2.9} ${cy}h5.8`} stroke="#FFFDF8" strokeWidth="1.5" />
            <path d={`M${cx - 2.2} ${cy - h * 0.28}h4.4`} stroke="#FFFDF8" strokeOpacity="0.5" strokeWidth="1" />
            <path d={`M${cx - 2.2} ${cy + h * 0.28}h4.4`} stroke="#FFFDF8" strokeOpacity="0.5" strokeWidth="1" />
          </g>
        );
      })}
    </svg>
  );
}

function renderCircleSvg(n: number) {
  if (n === 1) {
    return (
      <svg viewBox="0 0 40 50" className="w-[86%] h-[88%]" fill="none" aria-hidden="true">
        <circle cx="20" cy="25" r="14.5" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.5" />
        <circle cx="20" cy="25" r="10.2" stroke="#047857" strokeWidth="2.2" strokeDasharray="3.2 2" />
        <circle cx="20" cy="25" r="6.4" fill="#FEE2E2" stroke="#C81E2B" strokeWidth="2.2" />
        <circle cx="20" cy="25" r="2.7" fill="#0F172A" />
      </svg>
    );
  }

  const coords: Array<[number, number]> =
    n === 2
      ? [[20, 15], [20, 35]]
      : n === 3
      ? [[11, 13], [20, 25], [29, 37]]
      : n === 4
      ? [[12.5, 15], [27.5, 15], [12.5, 35], [27.5, 35]]
      : n === 5
      ? [[11, 13], [29, 13], [20, 25], [11, 37], [29, 37]]
      : n === 6
      ? [[12.5, 11.5], [27.5, 11.5], [12.5, 25], [27.5, 25], [12.5, 38.5], [27.5, 38.5]]
      : n === 7
      ? [[11, 10], [20, 13.5], [29, 17], [13, 28], [27, 28], [13, 39], [27, 39]]
      : n === 8
      ? [[12.5, 10.5], [27.5, 10.5], [12.5, 20], [27.5, 20], [12.5, 29.5], [27.5, 29.5], [12.5, 39], [27.5, 39]]
      : [[10.5, 11], [20, 11], [29.5, 11], [10.5, 25], [20, 25], [29.5, 25], [10.5, 39], [20, 39], [29.5, 39]];

  const r = n >= 7 ? 3.8 : n >= 4 ? 4.8 : 5.8;
  return (
    <svg viewBox="0 0 40 50" className="w-[86%] h-[88%]" fill="none" aria-hidden="true">
      {coords.map(([cx, cy], idx) => {
        const stroke =
          n === 6 && idx >= 2
            ? '#C81E2B'
            : n === 7 && idx < 3
            ? '#047857'
            : idx % 3 === 0
            ? '#0369A1'
            : idx % 3 === 1
            ? '#047857'
            : '#C81E2B';
        return (
          <g key={idx}>
            <circle cx={cx} cy={cy} r={r} fill={stroke} fillOpacity="0.16" stroke={stroke} strokeWidth="2.1" />
            <circle cx={cx} cy={cy} r={r * 0.42} fill={stroke} />
          </g>
        );
      })}
    </svg>
  );
}

function renderSeasonSvg(faceId: string) {
  if (faceId === 'season-spring') {
    return (
      <svg viewBox="0 0 40 40" className="w-[80%] h-[80%]" fill="none" aria-hidden="true">
        <circle cx="20" cy="10.5" r="5" fill="#F43F5E" fillOpacity="0.88" />
        <circle cx="29.5" cy="20" r="5" fill="#F43F5E" fillOpacity="0.88" />
        <circle cx="20" cy="29.5" r="5" fill="#F43F5E" fillOpacity="0.88" />
        <circle cx="10.5" cy="20" r="5" fill="#F43F5E" fillOpacity="0.88" />
        <circle cx="20" cy="20" r="5.2" fill="#F59E0B" />
      </svg>
    );
  }
  if (faceId === 'season-summer') {
    return (
      <svg viewBox="0 0 40 40" className="w-[80%] h-[80%]" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="7.5" fill="#F59E0B" />
        <path
          d="M20 5.5v5M20 29.5v5M5.5 20h5M29.5 20h5M9.8 9.8l3.5 3.5M26.7 26.7l3.5 3.5M30.2 9.8l-3.5 3.5M13.3 26.7l-3.5 3.5"
          stroke="#D97706"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (faceId === 'season-autumn') {
    return (
      <svg viewBox="0 0 40 40" className="w-[80%] h-[80%]" fill="none" aria-hidden="true">
        <path
          d="M20 6.5c6.5 5 10.5 10.5 8.2 18.5-2.2 3.3-5.8 5-8.2 5s-6-1.7-8.2-5C9.5 17 13.5 11.5 20 6.5Z"
          fill="#EA580C"
          fillOpacity="0.9"
        />
        <path d="M20 11.5V34M20 20l5-3.5M20 23.5l-5-3.5" stroke="#7C2D12" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="w-[80%] h-[80%]" fill="none" aria-hidden="true">
      <path
        d="M20 6.5v27M6.5 20h27M10.5 10.5l19 19M29.5 10.5l-19 19"
        stroke="#0369A1"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="4" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2" />
    </svg>
  );
}

function renderFlowerSvg(faceId: string) {
  const color =
    faceId === 'flower-plum'
      ? '#DB2777'
      : faceId === 'flower-orchid'
      ? '#7C3AED'
      : faceId === 'flower-bamboo'
      ? '#047857'
      : '#D97706';
  return (
    <svg viewBox="0 0 40 40" className="w-[80%] h-[80%]" fill="none" aria-hidden="true">
      <path d="M20 33.5V18" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20 28c4-2.5 6.5-1.5 7.5 1-3.5 1.5-6 .8-7.5-1Z" fill="#16A34A" />
      <circle cx="20" cy="12" r="5.8" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2.2" />
      <circle cx="13" cy="16.8" r="4.8" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2" />
      <circle cx="27" cy="16.8" r="4.8" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2" />
      <circle cx="20" cy="15.2" r="2.8" fill={color} />
    </svg>
  );
}
