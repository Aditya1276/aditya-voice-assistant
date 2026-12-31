import { useCallback, useEffect, useRef, useState } from 'react';
import { checkBackendHealth, streamChat } from '../services/chatService.js';
import useSpeechRecognition from './useSpeechRecognition.js';
import useSpeechSynthesis from './useSpeechSynthesis.js';
import useChat from './useChat.js';

const TRANSITIONS = {
  idle: ['listening', 'processing', 'speaking', 'error'],
  listening: ['idle', 'processing', 'speaking', 'error'],
  processing: ['idle', 'speaking', 'error'],
  speaking: ['idle', 'listening', 'processing', 'error'],
  error: ['idle', 'listening', 'processing', 'speaking'],
};

export default function useVoiceAssistant() {
  const chat = useChat();
  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState(null);
  const [backendOnline, setBackendOnline] = useState(null);
  const [modelName, setModelName] = useState(null);

  const statusRef = useRef('idle');
  const requestIdRef = useRef(0);
  const activeRequestRef = useRef(null);
  const abortRef = useRef(null);
  const streamingRef = useRef(false);

  const transition = useCallback((next) => {
    if (!TRANSITIONS[statusRef.current]?.includes(next)) return false;
    statusRef.current = next;
    setStatus(next);
    return true;
  }, []);

  const setFriendlyError = useCallback((message) => {
    const text = message || "I couldn't connect to the AI service. Please try again.";
    setErrorMessage(text);
    transition('error');
  }, [transition]);

  const sendMessageRef = useRef(() => {});
  const stopAllRef = useRef(() => {});

  const speech = useSpeechSynthesis({
    settings: chat.settings,
    onComplete: useCallback((token) => {
      if (token !== activeRequestRef.current || streamingRef.current) return;
      transition('idle');
    }, [transition]),
    onWarning: useCallback((warning) => setErrorMessage(warning), []),
  });

  const recognition = useSpeechRecognition({
    language: chat.settings.language,
    onStateChange: useCallback((event) => {
      if (event === 'listening') {
        setErrorMessage(null);
        transition('listening');
      } else if (event === 'ended' && statusRef.current === 'listening') {
        transition('idle');
      }
    }, [transition]),
    onFinalTranscript: useCallback((text) => {
      sendMessageRef.current?.(text);
    }, []),
    onError: useCallback((message) => {
      setFriendlyError(message);
    }, [setFriendlyError]),
  });

  const stopAll = useCallback(() => {
    requestIdRef.current += 1;
    activeRequestRef.current = null;
    streamingRef.current = false;
    abortRef.current?.abort();
    abortRef.current = null;
    speech.cancel();
    recognition.abort();
    setErrorMessage(null);
    transition('idle');
  }, [speech, recognition, transition]);
  stopAllRef.current = stopAll;

  const sendMessage = useCallback(async (rawText, { regenerate = false } = {}) => {
    const text = String(rawText || '').trim();
    // A final transcript arrives while status is still 'listening'; stopAllRef
    // below aborts recognition before starting the request.
    if (statusRef.current === 'processing' || statusRef.current === 'speaking') {
      return;
    }
    if (!regenerate && !text) return;

    stopAllRef.current();

    const conversationId = chat.activeId;
    if (!conversationId) return;

    let history;
    if (regenerate) {
      const current = chat.getMessages(conversationId);
      const lastUserIndex = current.map((m) => m.role).lastIndexOf('user');
      if (lastUserIndex === -1) return;
      history = current.slice(0, lastUserIndex + 1).map((m) => ({ role: m.role, content: m.content }));
      chat.truncateMessagesAfterUser(conversationId);
    } else {
      history = [
        ...chat.getMessages(conversationId).map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content: text },
      ];
      chat.addMessage(conversationId, { role: 'user', content: text });
    }
    const assistantId = chat.addMessage(conversationId, { role: 'assistant', content: '' });

    const requestId = ++requestIdRef.current;
    activeRequestRef.current = requestId;
    streamingRef.current = true;
    const controller = new AbortController();
    abortRef.current = controller;

    setErrorMessage(null);
    transition('processing');

    const shouldSpeak = chat.settings.voiceEnabled && speech.supported;
    if (shouldSpeak) speech.beginStream(requestId);

    try {
      await streamChat({
        messages: history,
        language: chat.settings.language,
        signal: controller.signal,
        onToken: (token) => {
          if (requestId !== activeRequestRef.current) return;
          chat.patchMessage(conversationId, assistantId, {
            content: (prev) => prev + token,
          });
          if (shouldSpeak) speech.pushText(requestId, token);
          transition('speaking');
        },
      });

      if (requestId !== activeRequestRef.current) return;
      streamingRef.current = false;
      abortRef.current = null;

      const finalText = chat.getMessages(conversationId).find((m) => m.id === assistantId)?.content || '';
      if (!finalText.trim()) {
        chat.patchMessage(conversationId, assistantId, {
          error: 'The AI returned an empty response. Please try again.',
        });
        speech.cancel();
        setFriendlyError('The AI returned an empty response. Please try again.');
        return;
      }

      if (shouldSpeak) {
        speech.endStream(requestId);
      } else {
        transition('idle');
      }
    } catch (error) {
      if (requestId !== activeRequestRef.current || controller.signal.aborted) return;
      streamingRef.current = false;
      abortRef.current = null;
      const message = error?.message || "I couldn't connect to the AI service. Please try again.";
      chat.patchMessage(conversationId, assistantId, { error: message });
      speech.cancel();
      setFriendlyError(message);
    }
  }, [chat, speech, transition, setFriendlyError]);

  sendMessageRef.current = sendMessage;

  const regenerate = useCallback(() => sendMessage('', { regenerate: true }), [sendMessage]);

  const startListening = useCallback(() => {
    if (statusRef.current === 'listening') {
      recognition.stop();
      transition('idle');
      return;
    }
    stopAllRef.current();
    setErrorMessage(null);
    recognition.start(chat.settings.language);
  }, [recognition, chat.settings.language, transition]);

  const replay = useCallback((text) => {
    if (!text?.trim()) return;
    if (statusRef.current === 'speaking' && speech.speaking) {
      stopAllRef.current();
      return;
    }
    stopAllRef.current();
    const token = ++requestIdRef.current;
    activeRequestRef.current = token;
    streamingRef.current = false;
    speech.replay(text, token);
    transition('speaking');
  }, [speech, transition]);

  // Health check: real backend availability and configured model (no credentials).
  useEffect(() => {
    let mounted = true;
    const check = async () => {
      try {
        const data = await checkBackendHealth();
        if (mounted) {
          setBackendOnline(true);
          setModelName(data.model || null);
        }
      } catch {
        if (mounted) setBackendOnline(false);
      }
    };
    check();
    const timer = setInterval(check, 30_000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  return {
    status,
    errorMessage,
    speechWarning: speech.error,
    backendOnline,
    modelName,
    recognitionSupported: recognition.supported,
    speechSupported: speech.supported,
    voices: speech.voices,
    listening: recognition.listening,
    interimTranscript: recognition.interim,
    speaking: speech.speaking,
    sendMessage,
    regenerate,
    startListening,
    stopAll,
    replay,
    clearSpeechWarning: () => speech.setError(null),
    chat,
  };
}
