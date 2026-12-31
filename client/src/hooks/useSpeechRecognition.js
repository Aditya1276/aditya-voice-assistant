import { useCallback, useEffect, useRef, useState } from 'react';

const ERROR_MESSAGES = {
  'not-allowed': 'Microphone permission is required for voice input. You can still use text chat.',
  'service-not-allowed': 'Microphone access was blocked. You can still use text chat.',
  'audio-capture': 'No microphone was found. You can still use text chat.',
  'no-speech': "I didn't hear anything. Please try speaking again.",
  network: 'Speech recognition had a network problem. Please try again.',
  aborted: null,
};

export function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export default function useSpeechRecognition({ language = 'en-IN', onFinalTranscript, onError, onStateChange }) {
  const SpeechRecognition = getSpeechRecognitionConstructor();
  const supported = Boolean(SpeechRecognition);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const recognitionRef = useRef(null);
  const finalHandledRef = useRef(false);
  const callbacksRef = useRef({ onFinalTranscript, onError, onStateChange });
  callbacksRef.current = { onFinalTranscript, onError, onStateChange };

  const cleanup = useCallback(() => {
    recognitionRef.current = null;
    setListening(false);
    setInterim('');
  }, []);

  const stop = useCallback(() => {
    const recognition = recognitionRef.current;
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        cleanup();
      }
    }
  }, [cleanup]);

  const abort = useCallback(() => {
    const recognition = recognitionRef.current;
    if (recognition) {
      recognition.onend = null;
      recognition.onerror = null;
      recognition.onresult = null;
      try {
        recognition.abort();
      } catch {
        // Ignore abort races.
      }
    }
    cleanup();
  }, [cleanup]);

  const start = useCallback(() => {
    if (!supported) {
      callbacksRef.current.onError?.('Speech recognition is not supported in this browser. Use Chrome or Edge, or type your message.');
      return false;
    }
    if (recognitionRef.current) return false;

    finalHandledRef.current = false;
    let recognition;
    try {
      recognition = new SpeechRecognition();
    } catch {
      callbacksRef.current.onError?.('Could not start microphone. You can still use text chat.');
      return false;
    }

    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
      setInterim('');
      callbacksRef.current.onStateChange?.('listening');
    };

    recognition.onresult = (event) => {
      let interimText = '';
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0]?.transcript || '';
        if (result.isFinal) finalText += text;
        else interimText += text;
      }
      setInterim(interimText.trim());

      if (finalText.trim() && !finalHandledRef.current) {
        finalHandledRef.current = true;
        setInterim('');
        callbacksRef.current.onFinalTranscript?.(finalText.trim());
        try {
          recognition.stop();
        } catch {
          cleanup();
        }
      }
    };

    recognition.onerror = (event) => {
      const message = ERROR_MESSAGES[event.error];
      if (message) callbacksRef.current.onError?.(message);
      if (event.error !== 'aborted') cleanup();
    };

    recognition.onend = () => {
      cleanup();
      callbacksRef.current.onStateChange?.('ended');
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      return true;
    } catch {
      cleanup();
      callbacksRef.current.onError?.('Could not start microphone. Please try again.');
      return false;
    }
  }, [supported, SpeechRecognition, language, cleanup]);

  useEffect(() => () => abort(), [abort]);

  return { supported, listening, interim, start, stop, abort };
}
