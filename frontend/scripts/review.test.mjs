import assert from 'node:assert/strict';
import test from 'node:test';
import { record, day, dueItems } from '../lib/review.ts';

test('Reviews respect due dates, early practice and incorrect answers', () => {
  let h = {};
  let now = 1000;
  for (const gap of [1,3,7,14,30,30]) {
    h = record(h,{a:true},now);
    assert.equal(h['due:a'],now + day*gap);
    assert.equal(record(h,{a:true},now+1)['due:a'],h['due:a']);
    now += day*gap;
    assert.equal(dueItems([{id:'a'}],h,now).length,1);
  }
  h = record(h,{a:false},now);
  assert.equal(h['step:a'],0);
  assert.equal(h['due:a'],now+600000);
});
