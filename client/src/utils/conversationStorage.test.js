import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeState, loadState, saveState, clearState, createConversation, STORAGE_KEY, DEFAULT_SETTINGS,
} from './conversationStorage.js';

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('normalizes malformed storage safely', () => {
  const state = normalizeState({ version: 1, conversations: 'bad', settings: null });
  assert.deepEqual(state.conversations, []);
  assert.equal(state.activeId, null);
  assert.deepEqual(state.settings, { ...DEFAULT_SETTINGS });
});

test('persists and restores conversations and settings', () => {
  const storage = memoryStorage();
  const conv = createConversation('Test Chat');
  conv.messages.push({ id: 'm1', role: 'user', content: 'Hello', createdAt: Date.now() });
  const state = {
    version: 1,
    conversations: [conv],
    activeId: conv.id,
    settings: { ...DEFAULT_SETTINGS, language: 'hi-IN', speechRate: 1.2 },
  };
  assert.equal(saveState(state, storage), true);
  const restored = loadState(storage);
  assert.equal(restored.conversations.length, 1);
  assert.equal(restored.conversations[0].messages[0].content, 'Hello');
  assert.equal(restored.settings.language, 'hi-IN');
  assert.equal(restored.settings.speechRate, 1.2);
  clearState(storage);
  assert.equal(storage.getItem(STORAGE_KEY), null);
});

test('handles corrupt JSON without throwing', () => {
  const storage = memoryStorage();
  storage.setItem(STORAGE_KEY, '{not json');
  assert.equal(loadState(storage).conversations.length, 0);
});
