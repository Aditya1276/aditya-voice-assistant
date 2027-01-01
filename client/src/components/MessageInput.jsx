import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Mic, Paperclip } from 'lucide-react';

export default function MessageInput({
  onSend,
  onVoiceInput,
  disabled,
  recognitionSupported,
}) {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  const submit = (e) => {
    e?.preventDefault();
    const value = text.trim();
    if (!value || disabled) return;
    setText('');
    onSend(value);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const handleAttach = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 4000) {
      window.alert('Please attach a text file smaller than 4 KB.');
      return;
    }
    try {
      const content = await file.text();
      setText((prev) => `${prev}${prev ? '\n' : ''}${content.trim()}`.slice(0, 4000));
      textareaRef.current?.focus();
    } catch {
      window.alert('Could not read that file.');
    }
  };

  return (
    <section aria-label="Message Composer" className="flex flex-col items-center gap-gutter-sm shrink-0">
      <form
        onSubmit={submit}
        className="w-full flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-surface-panel/90 backdrop-blur-xl border border-outline-variant focus-within:border-electric-cyan focus-within:ring-1 focus-within:ring-electric-cyan shadow-lg"
      >
        <label
          title="Attach a small text file"
          className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change cursor-pointer focus-within:ring-2 focus-within:ring-electric-cyan"
        >
          <Paperclip className="w-5 h-5" aria-hidden="true" />
          <input type="file" accept=".txt,.md,text/plain" onChange={handleAttach} className="sr-only" aria-label="Attach text file" />
        </label>

        <label htmlFor="composer-input" className="sr-only">Ask ADITYA about payments</label>
        <textarea
          id="composer-input"
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask ADITYA about payments..."
          className="flex-1 bg-transparent border-0 p-0 text-on-surface placeholder-on-surface-variant text-body-md focus:ring-0 resize-none max-h-[120px] py-gutter-xs"
        />

        <button
          type="button"
          onClick={onVoiceInput}
          disabled={!recognitionSupported}
          aria-label="Voice input"
          title={recognitionSupported ? 'Voice input' : 'Speech recognition unavailable'}
          className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-on-surface-variant hover:text-electric-cyan hover:bg-surface-container-high transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan disabled:opacity-40"
        >
          <Mic className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="submit"
          disabled={!text.trim() || disabled}
          aria-label="Send message"
          className="w-10 h-10 rounded-full shrink-0 bg-primary-container text-on-primary-container flex items-center justify-center hover:bg-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan disabled:opacity-40"
        >
          <ArrowUp className="w-5 h-5" aria-hidden="true" />
        </button>
      </form>
      <p className="font-label text-label-md text-on-surface-variant text-center">
        ADITYA can make mistakes. Please verify important information.
      </p>
    </section>
  );
}
