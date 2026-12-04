import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSolitaireStars,
  canAutoComplete,
  canPlaceOnFoundation,
  canPlaceOnTableau,
  dealSolitaireLevel,
  drawFromStock,
  findSolitaireHint,
  getSolitaireLevelMeta,
  getValidDropTargets,
  isSolitaireWon,
  moveTableauToFoundation,
  moveTableauToTableau,
  moveWasteToFoundation,
  moveWasteToTableau,
  stepAutoComplete,
  SUIT_ORDER,
} from './logic';

test('all 30 Solitaire deals produce valid distinct 52-card Klondike setups and follow core rules', () => {
  const seeds = new Set<number>();
  for (let lvl = 1; lvl <= 30; lvl++) {
    const meta = getSolitaireLevelMeta(lvl);
    seeds.add(meta.seed);
    const state = dealSolitaireLevel(lvl);

    assert.equal(meta.level, lvl);
    assert.equal(state.stock.length, 24);
    assert.equal(state.waste.length, 0);
    assert.equal(state.foundations.flat().length, 0);

    const seen = new Set<string>();
    for (let c = 0; c < 7; c++) {
      assert.equal(state.tableau[c].length, c + 1);
      for (let r = 0; r <= c; r++) {
        const card = state.tableau[c][r];
        assert.equal(card.faceUp, r === c);
        seen.add(card.id);
      }
    }
    for (const card of state.stock) {
      assert.equal(card.faceUp, false);
      seen.add(card.id);
    }
    assert.equal(seen.size, 52, `Level ${lvl} deck must contain 52 unique cards`);
  }
  assert.equal(seeds.size, 30, 'All 30 Solitaire levels must have distinct deals');
});

test('all 30 Solitaire deals are solver-winnable under Klondike draw-1 rules', () => {
  for (let lvl = 1; lvl <= 30; lvl++) {
    let st = dealSolitaireLevel(lvl);
    let recycles = 0;

    for (let step = 0; step < 380 && !isSolitaireWon(st); step++) {
      let advanced = false;

      // Foundation push
      for (let c = 0; c < 7 && !advanced; c++) {
        const col = st.tableau[c];
        if (col.length === 0) continue;
        const fIdx = SUIT_ORDER.indexOf(col[col.length - 1].suit);
        const next = moveTableauToFoundation(st, c, fIdx);
        if (next) {
          st = next;
          advanced = true;
        }
      }
      if (!advanced && st.waste.length > 0) {
        const fIdx = SUIT_ORDER.indexOf(st.waste[st.waste.length - 1].suit);
        const next = moveWasteToFoundation(st, fIdx);
        if (next) {
          st = next;
          advanced = true;
        }
      }
      if (advanced) continue;

      // Tableau moves uncovering face-down cards
      for (let c = 0; c < 7 && !advanced; c++) {
        const col = st.tableau[c];
        const firstUp = col.findIndex((x) => x.faceUp);
        if (firstUp === -1) continue;
        if (firstUp === 0 && col[firstUp].rank === 13) continue;
        for (let t = 0; t < 7; t++) {
          if (t === c) continue;
          if (firstUp > 0 || st.tableau[t].length > 0) {
            const next = moveTableauToTableau(st, c, firstUp, t);
            if (next) {
              st = next;
              advanced = true;
              break;
            }
          }
        }
      }
      if (advanced) continue;

      // Waste -> Tableau
      for (let t = 0; t < 7 && !advanced; t++) {
        const next = moveWasteToTableau(st, t);
        if (next) {
          st = next;
          advanced = true;
        }
      }
      if (advanced) continue;

      // Stock draw / recycle
      if (st.stock.length > 0) {
        st = drawFromStock(st, 1);
      } else if (st.waste.length > 0 && recycles < 4) {
        st = drawFromStock(st, 1);
        recycles++;
      } else {
        break;
      }
    }

    assert.equal(isSolitaireWon(st), true, `Solitaire Level ${lvl} should be winnable`);
  }
});

test('Klondike rules, recycling, run validation, drop targets, auto-complete, and star scoring work accurately', () => {
  const aceSpades = { id: 'spades-1', suit: 'spades' as const, rank: 1, faceUp: true };
  const kingHearts = { id: 'hearts-13', suit: 'hearts' as const, rank: 13, faceUp: true };
  const queenSpades = { id: 'spades-12', suit: 'spades' as const, rank: 12, faceUp: true };
  const jackClubs = { id: 'clubs-11', suit: 'clubs' as const, rank: 11, faceUp: true };

  assert.equal(canPlaceOnFoundation(aceSpades, []), true);
  assert.equal(canPlaceOnFoundation(kingHearts, []), false);
  assert.equal(canPlaceOnTableau(kingHearts, []), true);
  assert.equal(canPlaceOnTableau(queenSpades, [kingHearts]), true);
  assert.equal(canPlaceOnTableau(aceSpades, [kingHearts]), false);

  const st1 = dealSolitaireLevel(1);
  const hint = findSolitaireHint(st1);
  assert.ok(hint !== null);

  let drawn = drawFromStock(st1, 3);
  assert.equal(drawn.waste.length, 3);
  assert.equal(drawn.stock.length, 21);

  // Exhaust stock and verify recycle restores stock cleanly
  for (let i = 0; i < 7; i++) drawn = drawFromStock(drawn, 3);
  assert.equal(drawn.stock.length, 0);
  assert.equal(drawn.waste.length, 24);
  const recycled = drawFromStock(drawn, 3);
  assert.equal(recycled.stock.length, 24);
  assert.equal(recycled.waste.length, 0);

  // Invalid same-color stack move is blocked
  const invalidRunState = {
    ...st1,
    tableau: [
      [kingHearts, queenSpades, jackClubs],
      [],
      [],
      [],
      [],
      [],
      [],
    ] as typeof st1.tableau,
  };
  assert.equal(moveTableauToTableau(invalidRunState, 0, 1, 2), null);

  // Valid drop targets highlight empty tableau only for King and foundations for Ace
  const targetsForAce = getValidDropTargets(
    { ...st1, waste: [aceSpades] },
    { source: 'waste' }
  );
  assert.deepEqual(targetsForAce.foundations, [0, 1, 2, 3]);

  assert.equal(canAutoComplete(st1), false);
  const blockedState = {
    ...st1,
    tableau: [
      [kingHearts],
      [],
      [],
      [],
      [],
      [],
      [],
    ] as typeof st1.tableau,
  };
  assert.equal(stepAutoComplete(blockedState), null);
  assert.equal(calculateSolitaireStars(100, 115, 0), 3);
  assert.equal(calculateSolitaireStars(130, 115, 2), 2);
  assert.equal(calculateSolitaireStars(190, 115, 5), 1);
});
