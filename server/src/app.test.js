import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';

let server;
let baseUrl;

test.before(async () => {
  const app = createApp();
  server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('GET /api/health returns safe status without secrets', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
  assert.equal(body.service, 'ADITYA');
  assert.equal(typeof body.apiKeyConfigured, 'boolean');
  assert.ok(body.model);
});

test('POST /api/chat rejects invalid requests', async () => {
  const empty = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}),
  });
  assert.equal(empty.status, 400);

  const tooLong = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'x'.repeat(5000) }] }),
  });
  assert.equal(tooLong.status, 413);

  const badRole = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'system', content: 'Hi' }] }),
  });
  assert.equal(badRole.status, 400);
});

test('POST /api/chat reports missing API key safely when unconfigured', async () => {
  const res = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello ADITYA' }] }),
  });
  if (process.env.GROQ_API_KEY) {
    // If a real key is present, this call exercises the real provider.
    assert.ok([200, 502, 503].includes(res.status));
  } else {
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.match(body.error, /GROQ_API_KEY/);
  }
});
