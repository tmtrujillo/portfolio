import { test } from 'node:test';
import assert from 'node:assert/strict';
import { workersAIText } from '../src/providers.js';
import { waitForFirstText } from '../src/stream.js';

test('reads answer text from either stream shape', () => {
  assert.equal(workersAIText({ response: 'Hi' }), 'Hi');
  assert.equal(workersAIText({ choices: [{ delta: { content: 'Hi' } }] }), 'Hi');
  // Both fields present, one empty: the empty one must not hide the text.
  assert.equal(workersAIText({ response: '', choices: [{ delta: { content: 'Hi' } }] }), 'Hi');
});

test('never passes on a reasoning model\'s thinking', () => {
  assert.equal(workersAIText({ choices: [{ delta: { reasoning_content: 'Let me think...' } }] }), '');
});

function streamOf(parts) {
  return new ReadableStream({
    start(c) {
      for (const p of parts) c.enqueue(p);
      c.close();
    },
  });
}
async function readAll(stream) {
  let out = '';
  for await (const part of stream) out += part;
  return out;
}

test('an empty answer is caught before the visitor sees it', async () => {
  assert.equal(await waitForFirstText(streamOf([])), null);
  assert.equal(await waitForFirstText(streamOf(['', '  ', '\n'])), null);
});

test('a real answer comes through whole', async () => {
  const s = await waitForFirstText(streamOf(['', 'Taylor ', 'built ', 'it.']));
  assert.equal(await readAll(s), 'Taylor built it.');
});
