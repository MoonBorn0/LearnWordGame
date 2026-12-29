import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from './index.mjs';
import { createSyncCode, syncProgress } from '../lib/sync.ts';

const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../migrations/0001_progress.sql', import.meta.url), 'utf8'));
const env = {
  SYNC_LIMIT: { limit: async () => ({ success: true }) },
  DB: { prepare(sql) {
    const statement = db.prepare(sql);
    return { bind: (...args) => ({
      first: () => statement.get(...args),
      run: () => ({ meta: statement.run(...args) }),
    }) };
  } },
};
const request = (code, body) => new Request('https://example.org/api/sync', {
  method: 'POST', headers: { Authorization: 'Bearer ' + code, 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

test('isolation, conflicts, validation and disabled feature', async () => {
  const code = createSyncCode();
  const post = body => worker.fetch(request(code, body), env);
  assert.equal((await worker.fetch(request(code, {}), {})).status, 503);
  assert.equal((await worker.fetch(request('bad', {}), env)).status, 401);
  assert.equal((await post({ a: 'bad' })).status, 400);
  await post({ a: [10, true] });
  assert.deepEqual(await (await post({ a: [9, false], b: [11, 'note'] })).json(), { a: [10, true], b: [11, 'note'] });
  assert.deepEqual(await (await worker.fetch(request(createSyncCode(), {}), env)).json(), {});
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM academy_progress WHERE owner_hash = ?').get(code).n, 0);
  await Promise.all([post({ a: [14, 5] }), post({ c: [16, 3] })]);
  assert.deepEqual(await (await post({})).json(), { a: [14, 5], b: [11, 'note'], c: [16, 3] });
});

test('two clients preserve unchanged remote keys', async t => {
  const code = createSyncCode();
  const storage = () => {
    const data = new Map();
    return { getItem: key => data.get(key), setItem: (key, val) => data.set(key, val) };
  };
  const first = storage(), second = storage();
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const use = value => Object.defineProperty(globalThis, 'localStorage', { configurable: true, value });
  t.after(() => descriptor ? Object.defineProperty(globalThis, 'localStorage', descriptor) : delete globalThis.localStorage);
  t.mock.method(globalThis, 'fetch', (url, init) => worker.fetch(new Request('https://example.org' + url, init), env));
  use(first);
  await syncProgress(code, { a: false }, { a: 5 });
  use(second);
  assert.deepEqual(await syncProgress(code, {}), { a: false });
  await syncProgress(code, { a: true }, { a: 10 });
  use(first);
  assert.deepEqual(await syncProgress(code, { a: false, b: 1 }), { a: true, b: 1 });
});
