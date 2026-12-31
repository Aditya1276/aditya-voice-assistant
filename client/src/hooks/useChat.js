import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createConversation, loadState, makeId, saveState,
} from '../utils/conversationStorage.js';

export function titleFromMessage(text) {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (!clean) return 'New Conversation';
  return clean.length > 42 ? `${clean.slice(0, 42)}…` : clean;
}

export default function useChat() {
  const [state, setState] = useState(() => {
    const loaded = loadState();
    if (!loaded.activeId) {
      const conv = createConversation();
      return { ...loaded, conversations: [conv], activeId: conv.id };
    }
    return loaded;
  });
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('light', state.settings.theme === 'light');
    document.documentElement.classList.toggle('dark', state.settings.theme === 'dark');
  }, [state.settings.theme]);

  const newConversation = useCallback(() => {
    const conv = createConversation();
    setState((prev) => ({
      ...prev,
      conversations: [conv, ...prev.conversations].slice(0, 50),
      activeId: conv.id,
    }));
    return conv.id;
  }, []);

  const selectConversation = useCallback((id) => {
    setState((prev) => (prev.conversations.some((c) => c.id === id) ? { ...prev, activeId: id } : prev));
  }, []);

  const deleteConversation = useCallback((id) => {
    setState((prev) => {
      const remaining = prev.conversations.filter((c) => c.id !== id);
      if (remaining.length === 0) {
        const fresh = createConversation();
        return { ...prev, conversations: [fresh], activeId: fresh.id };
      }
      return {
        ...prev,
        conversations: remaining,
        activeId: prev.activeId === id ? remaining[0].id : prev.activeId,
      };
    });
  }, []);

  const clearAllConversations = useCallback(() => {
    setState((prev) => {
      const fresh = createConversation();
      return { ...prev, conversations: [fresh], activeId: fresh.id };
    });
  }, []);

  const updateSettings = useCallback((patch) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const addMessage = useCallback((conversationId, message) => {
    const entry = {
      id: makeId('msg'),
      role: message.role,
      content: message.content,
      createdAt: Date.now(),
      ...(message.error ? { error: message.error } : {}),
    };
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) => {
        if (c.id !== conversationId) return c;
        const isFirstUser = entry.role === 'user' && !c.messages.some((m) => m.role === 'user');
        return {
          ...c,
          title: isFirstUser ? titleFromMessage(entry.content) : c.title,
          updatedAt: Date.now(),
          messages: [...c.messages, entry],
        };
      }),
    }));
    return entry.id;
  }, []);

  const patchMessage = useCallback((conversationId, messageId, patch) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) => {
        if (c.id !== conversationId) return c;
        return {
          ...c,
          updatedAt: Date.now(),
          messages: c.messages.map((m) => {
            if (m.id !== messageId) return m;
            const resolved = typeof patch.content === 'function'
              ? { ...patch, content: patch.content(m.content) }
              : patch;
            return { ...m, ...resolved };
          }),
        };
      }),
    }));
  }, []);

  const truncateMessagesAfterUser = useCallback((conversationId) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) => {
        if (c.id !== conversationId) return c;
        const lastUserIndex = c.messages.map((m) => m.role).lastIndexOf('user');
        if (lastUserIndex === -1) return c;
        return { ...c, messages: c.messages.slice(0, lastUserIndex + 1), updatedAt: Date.now() };
      }),
    }));
  }, []);

  const getMessages = useCallback((conversationId) => {
    return stateRef.current.conversations.find((c) => c.id === conversationId)?.messages || [];
  }, []);

  const activeConversation = state.conversations.find((c) => c.id === state.activeId) || state.conversations[0];

  return {
    conversations: state.conversations,
    activeId: activeConversation?.id ?? null,
    activeConversation,
    settings: state.settings,
    newConversation,
    selectConversation,
    deleteConversation,
    clearAllConversations,
    updateSettings,
    addMessage,
    patchMessage,
    truncateMessagesAfterUser,
    getMessages,
  };
}
