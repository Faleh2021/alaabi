import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canMatchTiles,
  FLOWER_FACES,
  generateMahjongLevel,
  isTileFree,
  SEASON_FACES,
  shuffleRemainingMahjongTiles,
  solveMahjongBoard,
  type MahjongTile,
} from './logic';

test('isTileFree enforces top-layer overlap and left/right blocking rules', () => {
  const base: MahjongTile[] = [
    { id: 'L', x: 0, y: 0, z: 0, face: SEASON_FACES[0] },
    { id: 'M', x: 2, y: 0, z: 0, face: SEASON_FACES[1] },
    { id: 'R', x: 4, y: 0, z: 0, face: FLOWER_FACES[0] },
    { id: 'TOP', x: 2, y: 0, z: 1, face: FLOWER_FACES[1] },
  ];

  assert.equal(isTileFree(base[0], base), true);
  assert.equal(isTileFree(base[2], base), true);
  assert.equal(isTileFree(base[1], base), false);
  assert.equal(isTileFree(base[3], base), true);

  assert.equal(canMatchTiles(base[0], base[1]), true);
  assert.equal(canMatchTiles(base[2], base[3]), true);
  assert.equal(canMatchTiles(base[0], base[2]), false);
});

test('all 30 Mahjong levels scale pairs & depth progressively (18-64 pairs, 3-5 layers) and are 100% solvable', () => {
  for (let level = 1; level <= 30; level++) {
    const data = generateMahjongLevel(level);
    assert.equal(data.level, level);
    assert.equal(data.tiles.length % 2, 0, `Level ${level} has odd tile count`);

    const minPairs = level <= 10 ? 18 : level <= 20 ? 30 : 46;
    assert.ok(
      data.totalPairs >= minPairs,
      `Level ${level} (${data.layoutNameAr}) pairs ${data.totalPairs} < ${minPairs}`
    );

    const maxZ = Math.max(...data.tiles.map((t) => t.z));
    const minMaxZ = level <= 10 ? 2 : 3;
    assert.ok(
      maxZ >= minMaxZ,
      `Level ${level} (${data.layoutNameAr}) maxZ=${maxZ} < ${minMaxZ}`
    );

    for (let i = 0; i < data.tiles.length; i++) {
      for (let j = i + 1; j < data.tiles.length; j++) {
        const a = data.tiles[i];
        const b = data.tiles[j];
        if (a.z === b.z) {
          const overlaps = Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
          assert.equal(overlaps, false, `Level ${level} overlap at z=${a.z}: ${a.id} & ${b.id}`);
        }
      }
    }

    assert.equal(
      solveMahjongBoard(data.tiles),
      true,
      `Level ${level} (${data.layoutNameAr}) failed solvability check`
    );

    const shuffled = shuffleRemainingMahjongTiles(data.tiles, level * 12345);
    assert.equal(shuffled.length, data.tiles.length);
    assert.equal(solveMahjongBoard(shuffled), true, `Level ${level} shuffle broke solvability`);
  }
});
