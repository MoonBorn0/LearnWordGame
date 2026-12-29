import test from 'node:test';
import assert from 'node:assert/strict';
import { achievements } from '../lib/achievements.ts';

test('Streak counts distinct local dates across year boundaries', () => {
  const time = d => new Date(2026,0,d,12).getTime();
  const history = { ['run:'+time(0)]:'12/12', ['run:'+time(1)]:'2/3', ['score:work:'+time(1)]:50 };
  const result = achievements(history,time(2));
  assert.equal(result.xp,80);
  assert.equal(result.streak,2);
  assert.deepEqual(result.week.slice(-3),[1,2,0]);
  assert.equal(achievements(history,time(3)).streak,0);
});
