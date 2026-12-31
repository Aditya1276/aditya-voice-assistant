export const STORAGE_KEY = 'aditya.state.v1';
export const SCHEMA_VERSION = 1;

export const DEFAULT_SETTINGS = Object.freeze({
  language: 'en-IN',
  voiceEnabled: true,
  speechRate: 1,
  voiceURI: '',
  theme: 'dark',
});

export function makeId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createConversation(title = 'New Conversation') {
  const now = Date.now();
  return {
    id: makeId('conv'),
    title,
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
}

function normalizeMessage(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.role !== 'user' && raw.role !== 'assistant') return null;
  if (typeof raw.content !== 'string') return null;
  return {
    id: typeof raw.id === 'string' ? raw.id : makeId('msg'),
    role: raw.role,
    content: raw.content.slice(0, 8000),
    createdAt: Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now(),
    error: typeof raw.error === 'string' ? raw.error : undefined,
    stopped: raw.stopped === true ? true : undefined,
  };
}

export function normalizeState(raw) {
  const fallback = {
    version: SCHEMA_VERSION,
    conversations: [],
    activeId: null,
    settings: { ...DEFAULT_SETTINGS },
  };
  if (!raw || typeof raw !== 'object' || raw.version !== SCHEMA_VERSION) return fallback;

  const conversations = Array.isArray(raw.conversations)
    ? raw.conversations
        .filter((c) => c && typeof c === 'object' && typeof c.id === 'string')
        .slice(0, 50)
        .map((c) => ({
          id: c.id,
          title: typeof c.title === 'string' && c.title.trim() ? c.title.slice(0, 80) : 'New Conversation',
          createdAt: Number.isFinite(c.createdAt) ? c.createdAt : Date.now(),
          updatedAt: Number.isFinite(c.updatedAt) ? c.updatedAt : Date.now(),
          messages: Array.isArray(c.messages) ? c.messages.map(normalizeMessage).filter(Boolean).slice(-100) : [],
        }))
    : [];

  const settings = {
    language: raw.settings?.language === 'hi-IN' ? 'hi-IN' : 'en-IN',
    voiceEnabled: typeof raw.settings?.voiceEnabled === 'boolean' ? raw.settings.voiceEnabled : true,
    speechRate: Number.isFinite(raw.settings?.speechRate)
      ? Math.min(2, Math.max(0.5, raw.settings.speechRate))
      : 1,
    voiceURI: typeof raw.settings?.voiceURI === 'string' ? raw.settings.voiceURI : '',
    theme: raw.settings?.theme === 'light' ? 'light' : 'dark',
  };

  const activeId = conversations.some((c) => c.id === raw.activeId)
    ? raw.activeId
    : (conversations[0]?.id ?? null);

  return { version: SCHEMA_VERSION, conversations, activeId, settings };
}

export function loadState(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return normalizeState(null);
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return normalizeState(null);
    return normalizeState(JSON.parse(raw));
  } catch {
    return normalizeState(null);
  }
}

export function saveState(state, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...state, version: SCHEMA_VERSION }));
    return true;
  } catch {
    return false;
  }
}

export function clearState(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return false;
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
