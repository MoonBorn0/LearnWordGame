import test from 'node:test';
import assert from 'node:assert/strict';
import { english } from '../lib/practice.ts';
import { engineering } from '../lib/engineering.ts';
import { placement, balancedQuiz, curriculum, progress, retainLevels } from '../lib/levels.ts';

const paths = curriculum(english, engineering);
for (const [track, bank] of [english, engineering].entries()) {
  const path = paths[track];
  const size = track ? 36 : 12;
  const target = track ? 29 : 10;
  test('Every question occurs in exactly one level of track ' + track, () => {
    assert.equal(path.length, 6);
    const ids = path.flatMap(level => level.questions.map(q => q.id));
    assert.equal(new Set(ids).size, bank.length);
    assert.deepEqual(ids.sort(), bank.map(q => q.id).sort());
    for (const { questions } of path) {
      assert.equal(questions.length, size);
      const history = {};
      for (let round = 0; round < size / 12; round++) {
        const quiz = balancedQuiz(questions, history, track ? 4 : 3);
        assert.equal(quiz.length, 12);
        for (const q of quiz) {
          assert.equal(history[q.id], undefined);
          assert.equal(new Set(q.choices).size, 4);
          history[q.id] = true;
        }
      }
    }
  });

  test('Track ' + track + ' unlocks in order and preserves earned levels', () => {
    let history = {};
    for (const [i, level] of path.entries()) {
      for (const q of level.questions.slice(0, target - 1)) history[q.id] = true;
      const before = progress(path, history);
      assert.equal(before[i].complete, false);
      assert.equal(before[i].unlocked, true);
      assert.ok(before.slice(i + 1).every(step => !step.unlocked));
      history[level.questions[target - 1].id] = true;
      history = retainLevels(paths, history);
      history[level.questions[0].id] = false;
      history = JSON.parse(JSON.stringify(history));
      assert.equal(progress(path, history)[i].complete, true);
      assert.equal(progress(paths[1 - track], history)[0].complete, false);
    }
    assert.ok(progress(path, history).every(step => step.complete));
  });
}

test('Placement stops at first weak band', () => {
  assert.equal(placement(Array(18).fill(true)), 5);
  assert.equal(placement([true, false, true, false, true, false]), 1);
  assert.equal(placement([]), 0);
});
