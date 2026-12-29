import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './teacher.mjs';

function ask(message, env) {
  return worker.fetch(new Request('https://example.org/api/teacher', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }),
  }), env);
}

test('teacher is opt-in, limits requests and validates prompts before inference', async () => {
  const AI = { run: () => { throw Error('unexpected inference'); } };
  assert.equal((await ask('Hello', {})).status, 503);
  assert.equal((await ask('Hello', { AI, AI_LIMIT: { limit: () => ({ success: false }) } })).status, 429);
  const env = { AI, AI_LIMIT: { limit: () => ({ success: true }) } };
  assert.equal((await ask(' ', env)).status, 400);
  assert.equal((await ask('a'.repeat(2001), env)).status, 400);
});

test('teacher forwards only the learner message, supports both response formats', async () => {
  const env = { AI_LIMIT: { limit: () => ({ success: true }) } };
  for (const output of [{ response: 'Hello' }, { choices: [{ message: { content: 'Hello' } }] }]) {
    env.AI = { run: (model, input) => {
      assert.equal(input.messages.length, 2);
      assert.deepEqual(input.messages[1], { role: 'user', content: 'Hi' });
      assert.equal(input.chat_template_kwargs.enable_thinking, false);
      return output;
    } };
    assert.deepEqual(await (await ask(' Hi ', env)).json(), { answer: 'Hello' });
  }
  const response = await worker.fetch(new Request('https://example.org/api/features'), env);
  assert.deepEqual(await response.json(), { sync: false, ai: true });
});
