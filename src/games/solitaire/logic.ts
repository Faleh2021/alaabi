import { mulberry32 } from '../waterSort/logic';

export type Suit = 'spades' | 'hearts' | 'clubs' | 'diamonds';
export type CardColor = 'red' | 'black';

export interface SolitaireCard {
  id: string;
  suit: Suit;
  rank: number; // 1 (A) .. 13 (K)
  faceUp: boolean;
}

export interface SolitaireState {
  stock: SolitaireCard[];
  waste: SolitaireCard[];
  foundations: [SolitaireCard[], SolitaireCard[], SolitaireCard[], SolitaireCard[]];
  tableau: [
    SolitaireCard[],
    SolitaireCard[],
    SolitaireCard[],
    SolitaireCard[],
    SolitaireCard[],
    SolitaireCard[],
    SolitaireCard[]
  ];
  moves: number;
}

export interface SolitaireLevelMeta {
  level: number;
  titleAr: string;
  seed: number;
  parMoves: number;
  defaultDrawCount: 1 | 3;
}

export const SUIT_ORDER: Suit[] = ['spades', 'hearts', 'clubs', 'diamonds'];

// 30 solver-verified winnable Klondike deals sorted smoothly by natural move length
const VERIFIED_DEALS: Array<{ seed: number; par: number }> = [
  { seed: 1049, par: 115 },
  { seed: 1088, par: 118 },
  { seed: 1025, par: 120 },
  { seed: 1062, par: 122 },
  { seed: 1066, par: 122 },
  { seed: 1075, par: 124 },
  { seed: 1078, par: 124 },
  { seed: 1015, par: 125 },
  { seed: 1014, par: 128 },
  { seed: 1027, par: 128 },
  { seed: 1073, par: 128 },
  { seed: 1046, par: 130 },
  { seed: 1008, par: 130 },
  { seed: 1028, par: 130 },
  { seed: 1032, par: 130 },
  { seed: 1016, par: 132 },
  { seed: 1023, par: 132 },
  { seed: 1033, par: 132 },
  { seed: 1047, par: 132 },
  { seed: 1069, par: 132 },
  { seed: 1004, par: 134 },
  { seed: 1051, par: 134 },
  { seed: 1067, par: 136 },
  { seed: 1053, par: 138 },
  { seed: 1044, par: 140 },
  { seed: 1017, par: 142 },
  { seed: 1010, par: 145 },
  { seed: 1055, par: 148 },
  { seed: 1007, par: 150 },
  { seed: 1084, par: 152 },
];

const TITLES_AR = [
  'بداية الطاولة',
  'توزيع هادئ',
  'صفوف متوازنة',
  'أوراق الفجر',
  'تحدي المبتدئين',
  'تناسق الألوان',
  'مسار الأساس',
  'ترتيب الأوراق',
  'تخطيط متقدم',
  'التوزيع الملكي',
];

export function getSolitaireLevelMeta(level: number): SolitaireLevelMeta {
  const clamped = Math.max(1, Math.min(30, level));
  const entry = VERIFIED_DEALS[clamped - 1];
  return {
    level: clamped,
    titleAr: TITLES_AR[(clamped - 1) % TITLES_AR.length],
    seed: entry.seed,
    parMoves: entry.par,
    defaultDrawCount: 1,
  };
}

export function getSuitColor(suit: Suit): CardColor {
  return suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black';
}

export function formatRank(rank: number): string {
  if (rank === 1) return 'A';
  if (rank === 11) return 'J';
  if (rank === 12) return 'Q';
  if (rank === 13) return 'K';
  return String(rank);
}

export function cloneSolitaireState(state: SolitaireState): SolitaireState {
  return {
    stock: state.stock.map((c) => ({ ...c })),
    waste: state.waste.map((c) => ({ ...c })),
    foundations: [
      state.foundations[0].map((c) => ({ ...c })),
      state.foundations[1].map((c) => ({ ...c })),
      state.foundations[2].map((c) => ({ ...c })),
      state.foundations[3].map((c) => ({ ...c })),
    ],
    tableau: [
      state.tableau[0].map((c) => ({ ...c })),
      state.tableau[1].map((c) => ({ ...c })),
      state.tableau[2].map((c) => ({ ...c })),
      state.tableau[3].map((c) => ({ ...c })),
      state.tableau[4].map((c) => ({ ...c })),
      state.tableau[5].map((c) => ({ ...c })),
      state.tableau[6].map((c) => ({ ...c })),
    ],
    moves: state.moves,
  };
}

export function dealSolitaireLevel(level: number): SolitaireState {
  const meta = getSolitaireLevelMeta(level);
  const deck: SolitaireCard[] = [];
  for (const suit of SUIT_ORDER) {
    for (let rank = 1; rank <= 13; rank++) {
      deck.push({
        id: `${suit}-${rank}`,
        suit,
        rank,
        faceUp: false,
      });
    }
  }

  const rand = mulberry32(meta.seed);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  const tableau: SolitaireState['tableau'] = [[], [], [], [], [], [], []];
  let idx = 0;
  for (let c = 0; c < 7; c++) {
    for (let r = 0; r <= c; r++) {
      const card = { ...deck[idx++], faceUp: r === c };
      tableau[c].push(card);
    }
  }

  const stock = deck.slice(idx).map((c) => ({ ...c, faceUp: false }));
  return {
    stock,
    waste: [],
    foundations: [[], [], [], []],
    tableau,
    moves: 0,
  };
}

export function canPlaceOnFoundation(card: SolitaireCard, pile: SolitaireCard[]): boolean {
  if (pile.length === 0) return card.rank === 1;
  const top = pile[pile.length - 1];
  return top.suit === card.suit && card.rank === top.rank + 1;
}

export function canPlaceOnTableau(movingCard: SolitaireCard, column: SolitaireCard[]): boolean {
  if (column.length === 0) return movingCard.rank === 13;
  const top = column[column.length - 1];
  if (!top.faceUp) return false;
  return getSuitColor(top.suit) !== getSuitColor(movingCard.suit) && movingCard.rank === top.rank - 1;
}

export function drawFromStock(state: SolitaireState, drawCount: 1 | 3): SolitaireState {
  const next = cloneSolitaireState(state);
  if (next.stock.length > 0) {
    const count = Math.min(drawCount, next.stock.length);
    for (let i = 0; i < count; i++) {
      const card = next.stock.pop()!;
      card.faceUp = true;
      next.waste.push(card);
    }
    next.moves += 1;
    return next;
  }

  if (next.waste.length > 0) {
    next.stock = next.waste.reverse().map((c) => ({ ...c, faceUp: false }));
    next.waste = [];
    next.moves += 1;
    return next;
  }

  return state;
}

export function moveWasteToFoundation(
  state: SolitaireState,
  foundationIdx: number
): SolitaireState | null {
  if (state.waste.length === 0) return null;
  const top = state.waste[state.waste.length - 1];
  if (!canPlaceOnFoundation(top, state.foundations[foundationIdx])) return null;

  const next = cloneSolitaireState(state);
  const moved = next.waste.pop()!;
  next.foundations[foundationIdx].push(moved);
  next.moves += 1;
  return next;
}

export function moveWasteToTableau(state: SolitaireState, colIdx: number): SolitaireState | null {
  if (state.waste.length === 0) return null;
  const top = state.waste[state.waste.length - 1];
  if (!canPlaceOnTableau(top, state.tableau[colIdx])) return null;

  const next = cloneSolitaireState(state);
  const moved = next.waste.pop()!;
  next.tableau[colIdx].push(moved);
  next.moves += 1;
  return next;
}

export function moveTableauToFoundation(
  state: SolitaireState,
  colIdx: number,
  foundationIdx: number
): SolitaireState | null {
  const col = state.tableau[colIdx];
  if (col.length === 0) return null;
  const top = col[col.length - 1];
  if (!top.faceUp || !canPlaceOnFoundation(top, state.foundations[foundationIdx])) return null;

  const next = cloneSolitaireState(state);
  const moved = next.tableau[colIdx].pop()!;
  next.foundations[foundationIdx].push(moved);
  const targetCol = next.tableau[colIdx];
  if (targetCol.length > 0 && !targetCol[targetCol.length - 1].faceUp) {
    targetCol[targetCol.length - 1].faceUp = true;
  }
  next.moves += 1;
  return next;
}

export function isValidTableauRun(cards: SolitaireCard[]): boolean {
  if (cards.length === 0) return false;
  for (let i = 0; i < cards.length; i++) {
    if (!cards[i].faceUp) return false;
    if (i > 0) {
      const prev = cards[i - 1];
      const curr = cards[i];
      if (getSuitColor(prev.suit) === getSuitColor(curr.suit)) return false;
      if (curr.rank !== prev.rank - 1) return false;
    }
  }
  return true;
}

export function moveTableauToTableau(
  state: SolitaireState,
  fromCol: number,
  cardIndex: number,
  toCol: number
): SolitaireState | null {
  if (fromCol === toCol) return null;
  const src = state.tableau[fromCol];
  if (cardIndex < 0 || cardIndex >= src.length) return null;
  const movingStack = src.slice(cardIndex);
  if (!isValidTableauRun(movingStack)) return null;
  const leadCard = movingStack[0];
  if (!canPlaceOnTableau(leadCard, state.tableau[toCol])) return null;

  const next = cloneSolitaireState(state);
  const chunk = next.tableau[fromCol].splice(cardIndex);
  next.tableau[toCol].push(...chunk);
  const rem = next.tableau[fromCol];
  if (rem.length > 0 && !rem[rem.length - 1].faceUp) {
    rem[rem.length - 1].faceUp = true;
  }
  next.moves += 1;
  return next;
}

export function moveFoundationToTableau(
  state: SolitaireState,
  foundationIdx: number,
  toCol: number
): SolitaireState | null {
  const pile = state.foundations[foundationIdx];
  if (pile.length === 0) return null;
  const top = pile[pile.length - 1];
  if (!canPlaceOnTableau(top, state.tableau[toCol])) return null;

  const next = cloneSolitaireState(state);
  const moved = next.foundations[foundationIdx].pop()!;
  next.tableau[toCol].push(moved);
  next.moves += 1;
  return next;
}

export function getValidDropTargets(
  state: SolitaireState,
  selection:
    | { source: 'waste' }
    | { source: 'foundation'; foundationIdx: number }
    | { source: 'tableau'; colIdx: number; cardIdx: number }
    | null
): { foundations: number[]; tableau: number[] } {
  const foundations: number[] = [];
  const tableau: number[] = [];
  if (!selection) return { foundations, tableau };

  let movingCard: SolitaireCard | undefined;
  let isSingleTop = true;

  if (selection.source === 'waste') {
    movingCard = state.waste[state.waste.length - 1];
  } else if (selection.source === 'foundation') {
    const pile = state.foundations[selection.foundationIdx];
    movingCard = pile[pile.length - 1];
    isSingleTop = false;
  } else {
    const col = state.tableau[selection.colIdx];
    movingCard = col[selection.cardIdx];
    isSingleTop = selection.cardIdx === col.length - 1;
  }

  if (!movingCard || !movingCard.faceUp) return { foundations, tableau };

  if (isSingleTop) {
    for (let f = 0; f < 4; f++) {
      if (canPlaceOnFoundation(movingCard, state.foundations[f])) {
        foundations.push(f);
      }
    }
  }

  for (let c = 0; c < 7; c++) {
    if (selection.source === 'tableau' && selection.colIdx === c) continue;
    if (canPlaceOnTableau(movingCard, state.tableau[c])) {
      tableau.push(c);
    }
  }

  return { foundations, tableau };
}

export function isSolitaireWon(state: SolitaireState): boolean {
  return state.foundations.every((f) => f.length === 13);
}

export function canAutoComplete(state: SolitaireState): boolean {
  if (isSolitaireWon(state)) return false;
  if (state.stock.length > 0 || state.waste.length > 0) return false;
  return state.tableau.every((col) => col.every((card) => card.faceUp));
}

export function stepAutoComplete(state: SolitaireState): SolitaireState | null {
  for (let c = 0; c < 7; c++) {
    const col = state.tableau[c];
    if (col.length === 0) continue;
    const top = col[col.length - 1];
    for (let f = 0; f < 4; f++) {
      if (canPlaceOnFoundation(top, state.foundations[f])) {
        return moveTableauToFoundation(state, c, f);
      }
    }
  }
  return null;
}

export interface SolitaireHint {
  kind: 'to-foundation' | 'to-tableau' | 'draw';
  sourceCardId?: string;
  targetType: 'foundation' | 'tableau' | 'stock';
  targetIdx?: number;
  labelAr: string;
}

export function findSolitaireHint(state: SolitaireState): SolitaireHint | null {
  // 1. Tableau top -> foundation
  for (let c = 0; c < 7; c++) {
    const col = state.tableau[c];
    if (col.length === 0) continue;
    const top = col[col.length - 1];
    for (let f = 0; f < 4; f++) {
      if (canPlaceOnFoundation(top, state.foundations[f])) {
        return {
          kind: 'to-foundation',
          sourceCardId: top.id,
          targetType: 'foundation',
          targetIdx: f,
          labelAr: `انقل ${formatRank(top.rank)} إلى الأساس`,
        };
      }
    }
  }

  // 2. Waste top -> foundation
  if (state.waste.length > 0) {
    const top = state.waste[state.waste.length - 1];
    for (let f = 0; f < 4; f++) {
      if (canPlaceOnFoundation(top, state.foundations[f])) {
        return {
          kind: 'to-foundation',
          sourceCardId: top.id,
          targetType: 'foundation',
          targetIdx: f,
          labelAr: `انقل ${formatRank(top.rank)} من السحب إلى الأساس`,
        };
      }
    }
  }

  // 3. Tableau stack move that uncovers a hidden card or frees an empty slot productively
  for (let c = 0; c < 7; c++) {
    const col = state.tableau[c];
    const firstFaceUp = col.findIndex((card) => card.faceUp);
    if (firstFaceUp === -1) continue;
    const lead = col[firstFaceUp];
    if (firstFaceUp === 0 && lead.rank === 13) continue;
    for (let t = 0; t < 7; t++) {
      if (t === c) continue;
      if (canPlaceOnTableau(lead, state.tableau[t]) && (firstFaceUp > 0 || state.tableau[t].length > 0)) {
        return {
          kind: 'to-tableau',
          sourceCardId: lead.id,
          targetType: 'tableau',
          targetIdx: t,
          labelAr: `انقل ${formatRank(lead.rank)} إلى العمود ${t + 1}`,
        };
      }
    }
  }

  // 4. Waste top -> tableau
  if (state.waste.length > 0) {
    const top = state.waste[state.waste.length - 1];
    for (let t = 0; t < 7; t++) {
      if (canPlaceOnTableau(top, state.tableau[t])) {
        return {
          kind: 'to-tableau',
          sourceCardId: top.id,
          targetType: 'tableau',
          targetIdx: t,
          labelAr: `انقل ${formatRank(top.rank)} إلى العمود ${t + 1}`,
        };
      }
    }
  }

  // 5. Stock draw/recycle
  if (state.stock.length > 0 || state.waste.length > 0) {
    return {
      kind: 'draw',
      targetType: 'stock',
      labelAr: state.stock.length > 0 ? 'اسحب ورقة جديدة' : 'أعد تدوير كومة السحب',
    };
  }

  return null;
}

export function calculateSolitaireStars(
  moves: number,
  parMoves: number,
  hintsUsed: number
): 1 | 2 | 3 {
  if (moves <= parMoves && hintsUsed <= 1) return 3;
  if (moves <= parMoves + 40 && hintsUsed <= 4) return 2;
  return 1;
}
