import { useCallback, useEffect, useRef, useState } from 'react';
import { speechProvider, pickVoice } from '../services/speechProvider.js';
import { SentenceQueue } from '../utils/sentenceQueue.js';

export default function useSpeechSynthesis({ settings, onComplete, onWarning }) {
  const supported = speechProvider.isSupported();
  const [voices, setVoices] = useState(() => speechProvider.getVoices());
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState(null);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const callbacksRef = useRef({ onComplete, onWarning });
  callbacksRef.current = { onComplete, onWarning };

  const epochRef = useRef(0);
  const activeTokenRef = useRef(null);
  const queueRef = useRef([]);
  const drainingRef = useRef(false);
  const streamingDoneRef = useRef(false);
  const sentenceQueueRef = useRef(null);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!supported) return undefined;
    const refresh = () => setVoices(speechProvider.getVoices());
    refresh();
    const unsubscribe = speechProvider.onVoicesChanged(refresh);
    const timer = setTimeout(refresh, 350);
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [supported]);

  const finishIfDone = useCallback(() => {
    const token = activeTokenRef.current;
    if (token === null || completedRef.current) return;
    if (streamingDoneRef.current && queueRef.current.length === 0 && !drainingRef.current) {
      completedRef.current = true;
      setSpeaking(false);
      callbacksRef.current.onComplete?.(token);
    }
  }, []);

  const drain = useCallback(() => {
    if (drainingRef.current) return;
    const token = activeTokenRef.current;
    if (token === null) return;

    const next = () => {
      if (activeTokenRef.current !== token) return;
      if (queueRef.current.length === 0) {
        drainingRef.current = false;
        finishIfDone();
        return;
      }

      const text = queueRef.current.shift();
      const currentSettings = settingsRef.current;
      const language = currentSettings.language;
      const availableVoices = speechProvider.getVoices();
      const voice = pickVoice(availableVoices, currentSettings);

      if (language === 'hi-IN' && (!voice || !voice.lang?.toLowerCase().startsWith('hi'))) {
        queueRef.current = [];
        drainingRef.current = false;
        const warning = 'A suitable Hindi voice is unavailable. Text responses will still work.';
        setError(warning);
        callbacksRef.current.onWarning?.(warning);
        finishIfDone();
        return;
      }

      const utterance = speechProvider.createUtterance(text);
      utterance.lang = voice?.lang || language;
      if (voice) utterance.voice = voice;
      utterance.rate = currentSettings.speechRate;
      utterance.pitch = 1;

      const proceed = () => {
        if (activeTokenRef.current !== token) return;
        setTimeout(next, 0);
      };
      utterance.onend = proceed;
      utterance.onerror = (event) => {
        if (activeTokenRef.current !== token) return;
        if (event.error !== 'interrupted' && event.error !== 'canceled') {
          const warning = 'A suitable voice is unavailable. Text responses will still work.';
          setError(warning);
          callbacksRef.current.onWarning?.(warning);
        }
        proceed();
      };

      drainingRef.current = true;
      setSpeaking(true);
      try {
        speechProvider.speak(utterance);
      } catch {
        proceed();
      }
    };

    drainingRef.current = true;
    next();
  }, [finishIfDone]);

  const cancel = useCallback(() => {
    epochRef.current += 1;
    activeTokenRef.current = null;
    queueRef.current = [];
    drainingRef.current = false;
    streamingDoneRef.current = false;
    sentenceQueueRef.current?.clear();
    sentenceQueueRef.current = null;
    completedRef.current = false;
    speechProvider.cancel();
    setSpeaking(false);
  }, []);

  /** Start a new speech stream for a request; cancels any previous speech. */
  const beginStream = useCallback((token) => {
    cancel();
    const epoch = epochRef.current;
    activeTokenRef.current = token;
    sentenceQueueRef.current = new SentenceQueue({
      onSentence: (sentence) => {
        if (epochRef.current !== epoch || activeTokenRef.current !== token) return;
        queueRef.current.push(sentence);
        drain();
      },
    });
    return epoch;
  }, [cancel, drain]);

  const pushText = useCallback((token, chunk) => {
    if (activeTokenRef.current !== token || !sentenceQueueRef.current) return;
    sentenceQueueRef.current.push(chunk);
  }, []);

  const endStream = useCallback((token) => {
    if (activeTokenRef.current !== token || !sentenceQueueRef.current) return;
    sentenceQueueRef.current.flush();
    sentenceQueueRef.current = null;
    streamingDoneRef.current = true;
    finishIfDone();
  }, [finishIfDone]);

  /** Speaks a complete message (used by the Replay control). */
  const replay = useCallback((text, token) => {
    beginStream(token);
    pushText(token, text);
    endStream(token);
  }, [beginStream, pushText, endStream]);

  useEffect(() => () => cancel(), [cancel]);

  return {
    supported,
    voices,
    speaking,
    error,
    setError,
    beginStream,
    pushText,
    endStream,
    replay,
    cancel,
  };
}
