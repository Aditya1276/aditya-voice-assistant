import test from 'node:test';
import assert from 'node:assert/strict';
import { SentenceQueue } from './sentenceQueue.js';

test('emits complete English sentences across split chunks', () => {
  const out = [];
  const q = new SentenceQueue({ onSentence: (s) => out.push(s) });
  q.push('Hello ADITYA. ');
  q.push('How are ');
  q.push('you today? Great!');
  q.flush();
  assert.deepEqual(out, ['Hello ADITYA.', 'How are you today?', 'Great!']);
});

test('handles Hindi danda punctuation', () => {
  const out = [];
  const q = new SentenceQueue({ onSentence: (s) => out.push(s) });
  q.push('पेमेंट गेटवे एक सुरक्षित माध्यम है। ');
  q.push('यहbank और merchant के बीच काम करता है।');
  q.flush();
  assert.equal(out.length, 2);
  assert.ok(out[0].endsWith('है।'));
  assert.ok(out[1].endsWith('करता है।'));
});

test('does not split common abbreviations or decimals', () => {
  const out = [];
  const q = new SentenceQueue({ onSentence: (s) => out.push(s) });
  q.push('Dr. Smith paid Rs. 250.50 online. ');
  q.push('It was processed via e.g. a gateway.');
  q.flush();
  assert.deepEqual(out, ['Dr. Smith paid Rs. 250.50 online.', 'It was processed via e.g. a gateway.']);
});

test('flush emits trailing incomplete text and clear discards buffer', () => {
  const out = [];
  const q = new SentenceQueue({ onSentence: (s) => out.push(s) });
  q.push('A partial thought');
  q.flush();
  q.push('discarded');
  q.clear();
  q.flush();
  assert.deepEqual(out, ['A partial thought']);
});

test('splits excessively long clause without punctuation', () => {
  const out = [];
  const q = new SentenceQueue({ onSentence: (s) => out.push(s), maxChunkLength: 40 });
  q.push('word '.repeat(30));
  q.flush();
  assert.ok(out.length >= 2);
  assert.ok(out.every((s) => s.length <= 80));
});
