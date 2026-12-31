import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSseStream } from './chatService.js';

function streamOf(chunks) {
  let i = 0;
  return {
    getReader: () => ({
      read: async () => (i < chunks.length ? { done: false, value: chunks[i++] } : { done: true }),
      releaseLock: () => {},
    }),
  };
}

test('parses split, combined, and UTF-8 split SSE events', async () => {
  const full = 'event: token\ndata: {"text":"नमस्ते"}\n\nevent: token\ndata: {"text":" Hello"}\n\nevent: done\ndata: {}\n\n';
  const bytes = new TextEncoder().encode(full);
  // Split in the middle of the UTF-8 Devanagari characters and mid-event
  const cut1 = full.indexOf('{"text":"नमस्ते"}') + 9;
  const chunks = [bytes.slice(0, cut1), bytes.slice(cut1, cut1 + 5), bytes.slice(cut1 + 5, 60), bytes.slice(60)];
  const events = [];
  for await (const e of parseSseStream(streamOf(chunks))) events.push(e);
  assert.equal(events.length, 3);
  assert.equal(JSON.parse(events[0].data).text, 'नमस्ते');
  assert.equal(JSON.parse(events[1].data).text, ' Hello');
  assert.equal(events[2].event, 'done');
});

test('ignores comment/heartbeat lines', async () => {
  const chunks = [new TextEncoder().encode(': keepalive\n\nevent: done\ndata: {}\n\n')];
  const events = [];
  for await (const e of parseSseStream(streamOf(chunks))) events.push(e);
  assert.equal(events.length, 1);
  assert.equal(events[0].event, 'done');
});
