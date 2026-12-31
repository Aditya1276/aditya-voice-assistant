const ABBREVIATIONS = new Set([
  'mr', 'mrs', 'ms', 'dr', 'prof', 'sr', 'jr', 'st', 'vs', 'etc',
  'eg', 'ie', 'no', 'fig', 'approx', 'rs', 'us', 'uk', 'inc', 'ltd',
  'co', 'dept', 'est', 'min', 'sec', 'hr',
]);

function isSentenceTerminator(char) {
  return char === '.' || char === '!' || char === '?' || char === '।' || char === '॥' || char === '\n';
}

/**
 * Returns the index (inclusive) of the earliest genuine sentence terminator, or -1.
 */
function findBoundary(text, fromIndex = 0) {
  for (let i = fromIndex; i < text.length; i += 1) {
    const ch = text[i];
    if (!isSentenceTerminator(ch)) continue;

    if (ch === '\n' || ch === '!' || ch === '?' || ch === '।' || ch === '॥') {
      return i;
    }

    // ASCII period: avoid decimal numbers, ellipses, initials, and common abbreviations.
    const next = text[i + 1];
    if (next && /[a-zA-Z0-9]/.test(next)) continue;
    if (text[i - 1] === '.' || text[i + 1] === '.') continue;

    const before = text.slice(0, i);
    const match = before.match(/([a-zA-Z]+(?:\.[a-zA-Z]+)*)$/);
    if (match) {
      const word = match[1].toLowerCase();
      const normalized = word.replace(/\./g, '');
      if (ABBREVIATIONS.has(normalized) || ABBREVIATIONS.has(word.split('.').pop())) continue;
      // Single capital initial, e.g. "A. Mehta"
      if (word.length === 1 && /^[a-z]$/.test(word)) continue;
    }
    return i;
  }
  return -1;
}

/**
 * Incrementally converts a token stream into complete, speakable sentences.
 * Handles English punctuation, Hindi danda, abbreviations, and very long clauses.
 */
export class SentenceQueue {
  constructor({ onSentence, maxChunkLength = 280 } = {}) {
    this.onSentence = typeof onSentence === 'function' ? onSentence : () => {};
    this.maxChunkLength = maxChunkLength;
    this.buffer = '';
  }

  emit(text) {
    const clean = text.trim().replace(/\s+/g, ' ');
    if (clean.length >= 2) this.onSentence(clean);
  }

  push(chunk) {
    if (typeof chunk !== 'string' || !chunk) return;
    this.buffer += chunk;

    let searchFrom = 0;
    let boundary = findBoundary(this.buffer, searchFrom);
    while (boundary !== -1) {
      const sentence = this.buffer.slice(0, boundary + 1);
      this.emit(sentence);
      this.buffer = this.buffer.slice(boundary + 1);
      searchFrom = 0;
      boundary = findBoundary(this.buffer, searchFrom);
    }

    // Avoid holding an excessively long clause with no sentence-ending punctuation.
    while (this.buffer.length > this.maxChunkLength) {
      const slice = this.buffer.slice(0, this.maxChunkLength + 40);
      const splitAt = Math.max(slice.lastIndexOf(' '), slice.lastIndexOf(','), slice.lastIndexOf(';'));
      if (splitAt < 40) break;
      this.emit(this.buffer.slice(0, splitAt));
      this.buffer = this.buffer.slice(splitAt + 1).trimStart();
    }
  }

  flush() {
    if (this.buffer.trim()) this.emit(this.buffer);
    this.buffer = '';
  }

  clear() {
    this.buffer = '';
  }
}

export default SentenceQueue;
