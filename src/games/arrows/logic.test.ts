import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkArrowEscape,
  findFreeArrow,
  generateArrowsLevel,
  solveArrowsEscape,
  type ArrowPiece,
} from './logic';

test('checkArrowEscape detects clear paths, multi-cell path blockers, and static obstacles', () => {
  const arrows: ArrowPiece[] = [
    {
      id: 'a1',
      cells: [
        { r: 2, c: 1 },
        { r: 1, c: 1 },
        { r: 1, c: 2 },
      ],
      r: 1,
      c: 2,
      dir: 'R',
      colorIdx: 0,
    },
    {
      id: 'a2',
      cells: [
        { r: 2, c: 3 },
        { r: 1, c: 3 },
      ],
      r: 1,
      c: 3,
      dir: 'U',
      colorIdx: 1,
    },
  ];
  const obstacles = [{ r: 0, c: 3 }];

  // a1 pointing right from (1,2) is blocked by a2 at (1,3)
  const res1 = checkArrowEscape(arrows[0], arrows, obstacles, 4);
  assert.equal(res1.canEscape, false);
  assert.equal(res1.blockerArrowId, 'a2');

  // a2 pointing up is blocked by static obstacle at (0,3)
  const res2 = checkArrowEscape(arrows[1], arrows, obstacles, 4);
  assert.equal(res2.canEscape, false);
  assert.deepEqual(res2.blockerPos, { r: 0, c: 3 });

  // Without obstacle, a2 escapes and then a1 escapes
  assert.equal(checkArrowEscape(arrows[1], arrows, [], 4).canEscape, true);
  assert.deepEqual(solveArrowsEscape(arrows, [], 4), ['a2', 'a1']);
});

test('all 30 Arrows Escape levels contain multi-cell interlocking paths and are 100% solvable', () => {
  for (let level = 1; level <= 30; level++) {
    const data = generateArrowsLevel(level);
    assert.equal(data.level, level);
    assert.ok(data.arrows.length >= 4, `Level ${level} has too few paths: ${data.arrows.length}`);

    const occupied = new Set<string>();
    let hasTurn = false;

    for (const piece of data.arrows) {
      assert.ok(piece.cells.length >= 2, `Level ${level} piece ${piece.id} too short`);
      for (let i = 0; i < piece.cells.length; i++) {
        const cell = piece.cells[i];
        const key = `${cell.r},${cell.c}`;
        assert.equal(occupied.has(key), false, `Level ${level} overlapping cell ${key}`);
        occupied.add(key);

        if (i > 0) {
          const prev = piece.cells[i - 1];
          const manhattan = Math.abs(cell.r - prev.r) + Math.abs(cell.c - prev.c);
          assert.equal(manhattan, 1, `Level ${level} non-orthogonal segment in ${piece.id}`);
        }
        if (i >= 2) {
          const dr1 = piece.cells[i - 1].r - piece.cells[i - 2].r;
          const dc1 = piece.cells[i - 1].c - piece.cells[i - 2].c;
          const dr2 = piece.cells[i].r - piece.cells[i - 1].r;
          const dc2 = piece.cells[i].c - piece.cells[i - 1].c;
          if (dr1 !== dr2 || dc1 !== dc2) hasTurn = true;
        }
      }
    }

    if (level >= 3) {
      assert.equal(hasTurn, true, `Level ${level} should include curved/turning interlocking paths`);
    }

    const order = solveArrowsEscape(data.arrows, data.obstacles, data.size);
    assert.ok(order !== null, `Level ${level} has a deadlock cycle`);
    assert.equal(order.length, data.arrows.length);

    const firstFree = findFreeArrow(data.arrows, data.obstacles, data.size);
    assert.ok(firstFree !== null, `Level ${level} has no initial free arrow`);
  }
});
