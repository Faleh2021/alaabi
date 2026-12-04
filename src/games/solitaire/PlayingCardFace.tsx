import React from 'react';
import { formatRank, getSuitColor, type SolitaireCard, type Suit } from './logic';

interface PlayingCardFaceProps {
  card: SolitaireCard;
  isSelected?: boolean;
  isHintSource?: boolean;
}

type PipPoint = { x: number; y: number; flip?: boolean };

const PIP_LAYOUTS: Record<number, PipPoint[]> = {
  2: [
    { x: 50, y: 20 },
    { x: 50, y: 92, flip: true },
  ],
  3: [
    { x: 50, y: 18 },
    { x: 50, y: 56 },
    { x: 50, y: 94, flip: true },
  ],
  4: [
    { x: 29, y: 20 },
    { x: 71, y: 20 },
    { x: 29, y: 92, flip: true },
    { x: 71, y: 92, flip: true },
  ],
  5: [
    { x: 29, y: 20 },
    { x: 71, y: 20 },
    { x: 50, y: 56 },
    { x: 29, y: 92, flip: true },
    { x: 71, y: 92, flip: true },
  ],
  6: [
    { x: 29, y: 18 },
    { x: 71, y: 18 },
    { x: 29, y: 56 },
    { x: 71, y: 56 },
    { x: 29, y: 94, flip: true },
    { x: 71, y: 94, flip: true },
  ],
  7: [
    { x: 29, y: 18 },
    { x: 71, y: 18 },
    { x: 50, y: 37 },
    { x: 29, y: 56 },
    { x: 71, y: 56 },
    { x: 29, y: 94, flip: true },
    { x: 71, y: 94, flip: true },
  ],
  8: [
    { x: 29, y: 18 },
    { x: 71, y: 18 },
    { x: 50, y: 37 },
    { x: 29, y: 56 },
    { x: 71, y: 56 },
    { x: 50, y: 75, flip: true },
    { x: 29, y: 94, flip: true },
    { x: 71, y: 94, flip: true },
  ],
  9: [
    { x: 28, y: 16 },
    { x: 72, y: 16 },
    { x: 28, y: 42.5 },
    { x: 72, y: 42.5 },
    { x: 50, y: 56 },
    { x: 28, y: 69.5, flip: true },
    { x: 72, y: 69.5, flip: true },
    { x: 28, y: 96, flip: true },
    { x: 72, y: 96, flip: true },
  ],
  10: [
    { x: 28, y: 16 },
    { x: 72, y: 16 },
    { x: 50, y: 29 },
    { x: 28, y: 42.5 },
    { x: 72, y: 42.5 },
    { x: 28, y: 69.5, flip: true },
    { x: 72, y: 69.5, flip: true },
    { x: 50, y: 83, flip: true },
    { x: 28, y: 96, flip: true },
    { x: 72, y: 96, flip: true },
  ],
};

function getSuitPath(suit: Suit): string {
  switch (suit) {
    case 'spades':
      return 'M12 1.8C8.6 6.4 3.8 9.8 3.8 14.3A4.3 4.3 0 0 0 10.6 17.7C10.5 19.3 9.7 20.6 8.3 21.3V22.4H15.7V21.3C14.3 20.6 13.5 19.3 13.4 17.7A4.3 4.3 0 0 0 20.2 14.3C20.2 9.8 15.4 6.4 12 1.8Z';
    case 'hearts':
      return 'M12 21.4L10.45 20.02C5.2 15.32 2 12.22 2 8.3A5.3 5.3 0 0 1 7.3 3C9.1 3 10.8 3.88 12 5.25C13.2 3.88 14.9 3 16.7 3A5.3 5.3 0 0 1 22 8.3C22 12.22 18.8 15.32 13.55 20.02L12 21.4Z';
    case 'diamonds':
      return 'M12 1.8C14.4 6.2 16.9 9.3 20.6 12C16.9 14.7 14.4 17.8 12 22.2C9.6 17.8 7.1 14.7 3.4 12C7.1 9.3 9.6 6.2 12 1.8Z';
    case 'clubs':
      return 'M12 2.2A3.9 3.9 0 0 0 8.85 8.55A4.1 4.1 0 0 0 3.7 12.6A4.1 4.1 0 0 0 10.55 15.8C10.5 18.3 9.7 20.3 8.3 21.3V22.4H15.7V21.3C14.3 20.3 13.5 18.3 13.45 15.8A4.1 4.1 0 0 0 20.3 12.6A4.1 4.1 0 0 0 15.15 8.55A3.9 3.9 0 0 0 12 2.2Z';
  }
}

export function SuitGlyph({ suit, className = 'w-3.5 h-3.5' }: { suit: Suit; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={getSuitPath(suit)} />
    </svg>
  );
}

function SvgPip({
  suit,
  x,
  y,
  size,
  color,
  flip = false,
}: {
  suit: Suit;
  x: number;
  y: number;
  size: number;
  color: string;
  flip?: boolean;
}) {
  const scale = size / 24;
  const tx = x - size / 2;
  const ty = y - size / 2;
  const transform = flip
    ? `rotate(180 ${x} ${y}) translate(${tx} ${ty}) scale(${scale})`
    : `translate(${tx} ${ty}) scale(${scale})`;

  return <path d={getSuitPath(suit)} fill={color} transform={transform} />;
}

function AceCenterpiece({ suit, inkColor, isRed }: { suit: Suit; inkColor: string; isRed: boolean }) {
  const gold = '#C6922B';
  const softGold = '#DFC487';
  const tintFill = isRed ? '#FDF2F2' : '#F3F5F8';
  const isAceOfSpades = suit === 'spades';

  return (
    <svg viewBox="0 0 100 112" className="w-full h-full" aria-hidden="true">
      {/* Subtle ornamental frame */}
      <rect
        x="9"
        y="5"
        width="82"
        height="102"
        rx="6"
        fill="none"
        stroke={softGold}
        strokeWidth="1.2"
      />

      {/* Corner diamond flourishes */}
      <path d="M15 11 L18 14 L15 17 L12 14 Z" fill={gold} opacity="0.55" />
      <path d="M85 11 L88 14 L85 17 L82 14 Z" fill={gold} opacity="0.55" />
      <path d="M15 95 L18 98 L15 101 L12 98 Z" fill={gold} opacity="0.55" />
      <path d="M85 95 L88 98 L85 101 L82 98 Z" fill={gold} opacity="0.55" />

      {/* Central medallion */}
      <circle cx="50" cy="56" r="31" fill={tintFill} stroke={gold} strokeWidth="1.35" opacity="0.95" />
      <circle
        cx="50"
        cy="56"
        r="26.5"
        fill="none"
        stroke={gold}
        strokeWidth="0.9"
        strokeDasharray={isAceOfSpades ? '2.5 2' : undefined}
        opacity="0.7"
      />

      {isAceOfSpades && (
        <>
          <path
            d="M27 38 C34 23, 66 23, 73 38"
            fill="none"
            stroke={gold}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M27 74 C34 89, 66 89, 73 74"
            fill="none"
            stroke={gold}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="50" cy="21" r="2.2" fill={gold} />
          <circle cx="50" cy="91" r="2.2" fill={gold} />
        </>
      )}

      {/* Prominent Ace Suit Emblem */}
      <SvgPip suit={suit} x={50} y={56} size={isAceOfSpades ? 46 : 44} color={inkColor} />

      {isAceOfSpades && (
        <path
          d="M50 42 C46.5 48.5, 42.5 52.5, 42.5 56.8 A4.2 4.2 0 0 0 49.4 59.8 L49.4 63.8 L50.6 63.8 L50.6 59.8 A4.2 4.2 0 0 0 57.5 56.8 C57.5 52.5, 53.5 48.5, 50 42 Z"
          fill="none"
          stroke="#E5B94E"
          strokeWidth="0.95"
          opacity="0.75"
        />
      )}
    </svg>
  );
}

function CourtCenterpiece({
  rank,
  suit,
  inkColor,
  isRed,
}: {
  rank: 11 | 12 | 13;
  suit: Suit;
  inkColor: string;
  isRed: boolean;
}) {
  const gold = '#B98422';
  const goldBright = '#E5B94E';
  const robePrimary = isRed ? '#B91C1C' : '#1E293B';
  const robeSecondary = isRed ? '#7F1D1D' : '#0F172A';
  const accentTrim = isRed ? '#F59E0B' : '#38BDF8';
  const frameBg = isRed ? '#FCF5F2' : '#F3F6FA';
  const faceSkin = '#F4D4B4';
  const faceShade = '#DFB289';

  return (
    <svg viewBox="0 0 100 112" className="w-full h-full" aria-hidden="true">
      {/* Classic Royal Double Frame */}
      <rect
        x="7"
        y="4"
        width="86"
        height="104"
        rx="5"
        fill={frameBg}
        stroke={gold}
        strokeWidth="1.8"
      />
      <rect
        x="10.5"
        y="7.5"
        width="79"
        height="97"
        rx="3"
        fill="none"
        stroke={robeSecondary}
        strokeWidth="0.85"
        opacity="0.5"
      />

      {/* Subtle heraldic filigree corners */}
      <path d="M12 16 L18 10" stroke={gold} strokeWidth="1" opacity="0.6" />
      <path d="M88 96 L82 102" stroke={gold} strokeWidth="1" opacity="0.6" />

      {/* Diagonal heraldic sash */}
      <path d="M11 86 L89 24 L89 35 L11 97 Z" fill={gold} opacity="0.16" />

      {/* Classic inner-frame mini suit marks (top-right & bottom-left) */}
      <SvgPip suit={suit} x={79} y={17.5} size={11.5} color={inkColor} />
      <SvgPip suit={suit} x={21} y={94.5} size={11.5} color={inkColor} flip />

      {rank === 13 && (
        <g>
          {/* KING (K): Classical Royal Crown, Sword, & Heraldic Mantle */}
          {/* Royal Sword on left */}
          <path d="M21.5 23 L23.5 16.5 L25.5 23 L25 63 L22 63 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="0.8" />
          <line x1="23.5" y1="22" x2="23.5" y2="61" stroke="#64748B" strokeWidth="0.7" />
          <rect x="17.5" y="62.5" width="12" height="3.2" rx="1.2" fill={gold} stroke="#78500D" strokeWidth="0.7" />
          <circle cx="23.5" cy="68.5" r="2.2" fill={inkColor} />

          {/* Mirrored base crown silhouette */}
          <path
            d="M35 95 L38 87 L44.5 91 L50 84.5 L55.5 91 L62 87 L65 95 Z"
            fill={gold}
            opacity="0.34"
          />

          {/* Royal Mantle & Gold Ermine Collar */}
          <path
            d="M25 81 C27 66, 37 61, 50 61 C63 61, 73 66, 75 81 Z"
            fill={robePrimary}
            stroke={gold}
            strokeWidth="1.4"
          />
          <path d="M35 62 L50 80 L65 62" fill={robeSecondary} stroke={goldBright} strokeWidth="1.15" />
          <path d="M38 62 L50 70 L62 62" fill="#FFFDF8" stroke={gold} strokeWidth="0.9" />

          {/* Sculpted Royal Head & Beard (classic dignified lines) */}
          <path d="M37 42 C37 35, 63 35, 63 42 L61 52 L39 52 Z" fill={robeSecondary} />
          <path
            d="M40.5 41.5 H59.5 V49 C59.5 55.5, 55.5 59.5, 50 60.5 C44.5 59.5, 40.5 55.5, 40.5 49 Z"
            fill={faceSkin}
            stroke={robeSecondary}
            strokeWidth="0.85"
          />
          {/* Dignified brow & nose bridge */}
          <path d="M43.5 45 H48 M52 45 H56.5 M50 45 V50.5" fill="none" stroke={robeSecondary} strokeWidth="1.05" strokeLinecap="round" />
          {/* Classical Royal Beard */}
          <path
            d="M41.5 51.5 C43.5 59, 46.8 61.5, 50 61.5 C53.2 61.5, 56.5 59, 58.5 51.5 C55 54, 52.5 54, 50 53.2 C47.5 54, 45 54, 41.5 51.5 Z"
            fill={robeSecondary}
          />
          <path d="M45 53 L50 51.5 L55 53" fill="none" stroke={faceShade} strokeWidth="0.9" />

          {/* 3-Pointed Royal Jeweled Crown */}
          <path
            d="M35.5 38 L37 22 L44.5 29.5 L50 17.5 L55.5 29.5 L63 22 L64.5 38 Z"
            fill={goldBright}
            stroke="#78500D"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <rect x="35.5" y="36" width="29" height="4.2" rx="1.2" fill={gold} stroke="#78500D" strokeWidth="0.9" />
          <circle cx="50" cy="17" r="2.2" fill={inkColor} />
          <circle cx="37" cy="21.5" r="1.7" fill={inkColor} />
          <circle cx="63" cy="21.5" r="1.7" fill={inkColor} />
          <circle cx="50" cy="38.1" r="1.4" fill={accentTrim} />

          {/* Royal Chest Suit Shield */}
          <path
            d="M42.5 67 H57.5 V74 C57.5 78.2, 50 81.5, 50 81.5 C50 81.5, 42.5 78.2, 42.5 74 Z"
            fill="#FFFDF8"
            stroke={gold}
            strokeWidth="1.3"
          />
          <SvgPip suit={suit} x={50} y={73.5} size={10.5} color={inkColor} />
        </g>
      )}

      {rank === 12 && (
        <g>
          {/* QUEEN (Q): 5-Pearl Tiara Coronet, Rose Scepter, & Regal Crest */}
          {/* Rose Scepter on left */}
          <line x1="23" y1="30" x2="23" y2="75" stroke={gold} strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="23" cy="25.5" r="5" fill={inkColor} stroke={goldBright} strokeWidth="1.25" />
          <circle cx="23" cy="25.5" r="2" fill="#FFFDF8" />

          {/* Mirrored base coronet silhouette */}
          <path
            d="M37 94.5 C41 86, 59 86, 63 94.5 Z"
            fill={gold}
            opacity="0.34"
          />

          {/* Queenly Mantle & Pearl Collar */}
          <path
            d="M25.5 81 C28 66.5, 37 61.5, 50 61.5 C63 61.5, 72 66.5, 74.5 81 Z"
            fill={robePrimary}
            stroke={gold}
            strokeWidth="1.4"
          />
          <path
            d="M38.5 61.5 L50 71.5 L61.5 61.5 C58.5 58, 41.5 58, 38.5 61.5 Z"
            fill="#FFFDF8"
            stroke={gold}
            strokeWidth="1"
          />

          {/* Sculpted Portrait Bust & Hair */}
          <path d="M36 47 C36 36.5, 64 36.5, 64 47 C64 56, 60.5 60, 58 60 L42 60 C39.5 60, 36 56, 36 47 Z" fill={robeSecondary} />
          <path
            d="M41.5 41.5 C43 38.5, 57 38.5, 58.5 41.5 V49.5 C58.5 54.5, 54.5 58, 50 58.5 C45.5 58, 41.5 54.5, 41.5 49.5 Z"
            fill={faceSkin}
            stroke={robeSecondary}
            strokeWidth="0.8"
          />
          {/* Graceful classic brow/nose contour */}
          <path d="M44 45.5 H48 M52 45.5 H56 M50 45.5 V51" fill="none" stroke={robeSecondary} strokeWidth="0.95" strokeLinecap="round" />
          <path d="M47.5 54 H52.5" fill="none" stroke={robePrimary} strokeWidth="1" strokeLinecap="round" opacity="0.7" />

          {/* 5-Pearl Arched Tiara / Coronet */}
          <path
            d="M37 38 C38.5 28, 43.5 23.5, 50 20.5 C56.5 23.5, 61.5 28, 63 38 Z"
            fill={goldBright}
            stroke="#78500D"
            strokeWidth="1"
          />
          <circle cx="50" cy="20" r="2.3" fill="#FFFDF8" stroke="#78500D" strokeWidth="0.8" />
          <circle cx="42.5" cy="24" r="1.9" fill="#FFFDF8" stroke="#78500D" strokeWidth="0.8" />
          <circle cx="57.5" cy="24" r="1.9" fill="#FFFDF8" stroke="#78500D" strokeWidth="0.8" />
          <circle cx="37.5" cy="29.5" r="1.6" fill={inkColor} />
          <circle cx="62.5" cy="29.5" r="1.6" fill={inkColor} />

          {/* Queen Oval Medallion Crest */}
          <circle cx="50" cy="73.5" r="8.2" fill="#FFFDF8" stroke={gold} strokeWidth="1.35" />
          <SvgPip suit={suit} x={50} y={73.5} size={11} color={inkColor} />
        </g>
      )}

      {rank === 11 && (
        <g>
          {/* JACK (J): Cavalier Plumed Cap, Halberd Lance & Heraldic Sash */}
          {/* Halberd Lance on right */}
          <line x1="76" y1="25" x2="76" y2="82" stroke="#475569" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M76 18.5 L82.5 28 L76 33.5 L70.5 28 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="0.85" />

          {/* Mirrored base chevron motif */}
          <path d="M38 94.5 L50 86.5 L62 94.5 Z" fill={gold} opacity="0.34" />

          {/* Knave Tunic & Diagonal Heraldic Baldric Sash */}
          <path
            d="M25.5 81 C28 66.5, 38 61.5, 50 61.5 C62 61.5, 72 66.5, 74.5 81 Z"
            fill={robePrimary}
            stroke={gold}
            strokeWidth="1.4"
          />
          <path d="M33 64 L67 81 L58 81 L27.5 68.5 Z" fill={goldBright} opacity="0.92" />

          {/* Sculpted Portrait Bust */}
          <path d="M38 44 C38 38, 61 38, 61 44 L59 55 L40 55 Z" fill={robeSecondary} />
          <path
            d="M41.5 41.5 H57.5 V49.5 C57.5 54.8, 53.8 58.2, 49.5 58.8 C45.2 58.2, 41.5 54.8, 41.5 49.5 Z"
            fill={faceSkin}
            stroke={robeSecondary}
            strokeWidth="0.85"
          />
          <path d="M44 45.5 H47.8 M51.5 45.5 H55.2 M49.5 45.5 V51" fill="none" stroke={robeSecondary} strokeWidth="0.95" strokeLinecap="round" />
          <path d="M47 54 H52" fill="none" stroke={faceShade} strokeWidth="1.1" strokeLinecap="round" />

          {/* Cavalier Velvet Cap + Sweeping Plume */}
          <path
            d="M34.5 41 C37 28.5, 61 27.5, 63 39 L34.5 41 Z"
            fill={robeSecondary}
            stroke={gold}
            strokeWidth="1.25"
          />
          <path
            d="M34 39 C25.5 31, 24.5 21.5, 35 18.5 C32 24.5, 34 31, 41.5 34"
            fill={goldBright}
            stroke="#78500D"
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          <circle cx="38.5" cy="36" r="2.3" fill={inkColor} stroke={goldBright} strokeWidth="0.85" />

          {/* Knave Heraldic Shield Crest */}
          <path
            d="M42.5 66 H57.5 V73.5 C57.5 78, 50 81.5, 50 81.5 C50 81.5, 42.5 78, 42.5 73.5 Z"
            fill="#FFFDF8"
            stroke={gold}
            strokeWidth="1.35"
          />
          <SvgPip suit={suit} x={50} y={73} size={10.5} color={inkColor} />
        </g>
      )}
    </svg>
  );
}

export const PlayingCardFace: React.FC<PlayingCardFaceProps> = ({
  card,
  isSelected = false,
  isHintSource = false,
}) => {
  const isRed = getSuitColor(card.suit) === 'red';
  const inkColor = isRed ? '#C81E2B' : '#111827';
  const rankLabel = formatRank(card.rank);
  const pips = PIP_LAYOUTS[card.rank];
  const pipSize =
    card.rank <= 3
      ? 26.5
      : card.rank <= 5
      ? 23.5
      : card.rank <= 8
      ? 21
      : 18.5;

  return (
    <div
      className={`relative w-full h-full rounded-[7px] sm:rounded-lg border overflow-hidden select-none transition-transform duration-150 ${
        isSelected
          ? 'bg-[#FFFDF5] border-amber-400 ring-2 ring-amber-400 shadow-[0_6px_14px_rgba(245,158,11,0.35)] -translate-y-0.5'
          : isHintSource
          ? 'bg-[#FFFDF5] border-emerald-400 ring-2 ring-emerald-400 animate-hint-pulse shadow-[0_4px_12px_rgba(16,185,129,0.3)]'
          : 'bg-gradient-to-b from-[#FFFFFF] via-[#FCFBF6] to-[#F2EDE1] border-[#C6BDA9] shadow-[0_2px_6px_rgba(0,0,0,0.45)]'
      } ${isRed ? 'text-[#C81E2B]' : 'text-[#111827]'}`}
    >
      {/* Subtle inner linen highlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]"
      />

      {/* Top-Left Corner Index (Rank + Suit paired cleanly for stacked headers & Draw-3 fans) */}
      <div
        dir="ltr"
        className="absolute top-[2px] left-[3px] sm:top-[4px] sm:left-[5px] z-10 flex items-center gap-[1.5px] sm:gap-[2.5px] leading-none pointer-events-none"
      >
        <span
          className={`font-black tabular-nums tracking-tighter ${
            card.rank === 10
              ? 'text-[10px] sm:text-[13px]'
              : 'text-[11px] sm:text-[14px]'
          }`}
        >
          {rankLabel}
        </span>
        <SuitGlyph suit={card.suit} className="w-[9px] h-[9px] sm:w-[12px] sm:h-[12px] shrink-0" />
      </div>

      {/* Center Pip / Ace Emblem / Royal Court Artwork */}
      <div className="absolute inset-x-[2px] top-[13px] bottom-[13px] sm:inset-x-[5px] sm:top-[20px] sm:bottom-[20px] flex items-center justify-center pointer-events-none">
        {card.rank === 1 ? (
          <AceCenterpiece suit={card.suit} inkColor={inkColor} isRed={isRed} />
        ) : card.rank >= 11 ? (
          <CourtCenterpiece
            rank={card.rank as 11 | 12 | 13}
            suit={card.suit}
            inkColor={inkColor}
            isRed={isRed}
          />
        ) : (
          <svg viewBox="0 0 100 112" className="w-full h-full" aria-hidden="true">
            {pips?.map((pt, i) => (
              <SvgPip
                key={i}
                suit={card.suit}
                x={pt.x}
                y={pt.y}
                size={pipSize}
                color={inkColor}
                flip={pt.flip}
              />
            ))}
          </svg>
        )}
      </div>

      {/* Bottom-Right Inverted Corner Index */}
      <div
        dir="ltr"
        aria-hidden="true"
        className="absolute bottom-[2px] right-[3px] sm:bottom-[4px] sm:right-[5px] z-10 flex items-center gap-[1.5px] sm:gap-[2.5px] leading-none rotate-180 pointer-events-none"
      >
        <span
          className={`font-black tabular-nums tracking-tighter ${
            card.rank === 10
              ? 'text-[10px] sm:text-[13px]'
              : 'text-[11px] sm:text-[14px]'
          }`}
        >
          {rankLabel}
        </span>
        <SuitGlyph suit={card.suit} className="w-[9px] h-[9px] sm:w-[12px] sm:h-[12px] shrink-0" />
      </div>
    </div>
  );
};
