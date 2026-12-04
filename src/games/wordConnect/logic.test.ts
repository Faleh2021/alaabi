import test from 'node:test';
import assert from 'node:assert/strict';
import { REAL_ARABIC_LEXICON, WORD_CONNECT_LEVELS } from './levels';
import {
  buildGridCellMap,
  calculateWordConnectStars,
  canFormFromLetters,
  evaluateSubmittedWord,
  validateWordConnectLevel,
} from './logic';

test('all 30 Word Connect levels pass interlocking grid and letter-wheel validation', () => {
  assert.equal(WORD_CONNECT_LEVELS.length, 30);

  for (let i = 0; i < WORD_CONNECT_LEVELS.length; i++) {
    const lvl = WORD_CONNECT_LEVELS[i];
    assert.equal(lvl.level, i + 1);
    const err = validateWordConnectLevel(lvl);
    assert.equal(err, null, `Word Connect level ${lvl.level} error: ${err}`);

    const cells = buildGridCellMap(lvl);
    assert.ok(cells.size >= 5, `Level ${lvl.level} should have at least 5 grid cells`);

    if (lvl.level <= 6) {
      assert.equal(lvl.letters.length, 4);
    } else if (lvl.level <= 15) {
      assert.equal(lvl.letters.length, 5);
    } else if (lvl.level <= 23) {
      assert.equal(lvl.letters.length, 6);
    } else {
      assert.ok(lvl.letters.length >= 6 && lvl.letters.length <= 7);
      assert.ok(lvl.words.length >= 6);
    }
  }
});

test('Word Connect submission, bonus words, letter multiplicity, and stars work properly', () => {
  const lvl1 = WORD_CONNECT_LEVELS[0];
  assert.equal(canFormFromLetters('بحر', ['ب', 'ح', 'ر', 'ي']), true);
  assert.equal(canFormFromLetters('بحبح', ['ب', 'ح', 'ر', 'ي']), false);

  const targetWord = lvl1.words[0].word;
  const targetRes = evaluateSubmittedWord(targetWord, lvl1, [], [], REAL_ARABIC_LEXICON);
  assert.equal(targetRes.status, 'target');

  const alreadyRes = evaluateSubmittedWord(targetWord, lvl1, [targetWord], [], REAL_ARABIC_LEXICON);
  assert.equal(alreadyRes.status, 'already');

  if (lvl1.bonusWords.length > 0) {
    const bw = lvl1.bonusWords[0];
    const bonusRes = evaluateSubmittedWord(bw, lvl1, [], [], REAL_ARABIC_LEXICON);
    assert.equal(bonusRes.status, 'bonus');
  }

  const invalidRes = evaluateSubmittedWord('ككك', lvl1, [], [], REAL_ARABIC_LEXICON);
  assert.equal(invalidRes.status, 'invalid');

  assert.equal(calculateWordConnectStars(0, 0), 3);
  assert.equal(calculateWordConnectStars(1, 2), 3);
  assert.equal(calculateWordConnectStars(2, 0), 2);
  assert.equal(calculateWordConnectStars(4, 0), 1);
});
