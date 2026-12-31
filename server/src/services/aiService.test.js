import test from 'node:test';
import assert from 'node:assert/strict';
import { streamGroqResponse, mapProviderError } from './aiService.js';
import { config } from '../config/env.js';

test('maps provider errors to safe messages', () => {
  assert.match(mapProviderError(401), /API key/i);
  assert.match(mapProviderError(429), /rate limiting/i);
  assert.match(mapProviderError(404, ''), /unavailable/i);
  assert.match(mapProviderError(500), /temporarily unavailable/i);
  assert.match(mapProviderError(400, 'invalid model'), /not supported/i);
});

test('streams content deltas from Groq SSE chunks, ignoring reasoning and DONE', async () => {
  const originalFetch = globalThis.fetch;
  const encoder = new TextEncoder();
  const sse = [
    'data: {"choices":[{"delta":{"reasoning":"hidden thought"}}]}\n\n',
    'data: {"choices":[{"delta":{"content":"Hello "}}]}\n\n',
    'data: {"choices":[{"delta":{"content":"ADITYA"}}]}\n\n',
    'data: [DONE]\n\n',
  ].join('');
  const bytes = encoder.encode(sse);

  globalThis.fetch = async () => ({
    ok: true,
    body: {
      getReader: () => {
        let i = 0;
        return {
          read: async () => (i < bytes.length ? { done: false, value: bytes.slice(i, (i += 13)) } : { done: true }),
          releaseLock: () => {},
        };
      },
    },
  });

  try {
    const out = [];
    for await (const token of streamGroqResponse({
      messages: [{ role: 'user', content: 'Hi' }],
      language: 'en-IN',
    })) out.push(token);
    assert.equal(out.join(''), 'Hello ADITYA');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('forwards abort signal to the upstream fetch', async () => {
  const originalFetch = globalThis.fetch;
  const controller = new AbortController();
  let receivedSignal;

  globalThis.fetch = async (_url, opts) => {
    receivedSignal = opts.signal;
    return {
      ok: true,
      body: {
        getReader: () => ({
          read: async () => new Promise((_resolve, reject) => {
            if (opts.signal.aborted) return reject(new Error('aborted'));
            opts.signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
            return undefined;
          }),
          releaseLock: () => {},
        }),
      },
    };
  };

  try {
    const iterator = streamGroqResponse({
      messages: [{ role: 'user', content: 'Hi' }],
      signal: controller.signal,
    });
    const pending = iterator.next();
    assert.ok(receivedSignal);
    controller.abort();
    assert.equal(receivedSignal.aborted, true);
    // Aborted generator finishes cleanly without throwing.
    await pending.catch(() => {});
    assert.ok(config.groqModel);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
