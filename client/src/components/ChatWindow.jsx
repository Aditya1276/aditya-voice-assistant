import { useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage.jsx';

export default function ChatWindow({
  messages,
  status,
  streamingMessageId,
  replayingMessageId,
  copiedMessageId,
  onCopy,
  onRegenerate,
  onReplay,
}) {
  const scrollRef = useRef(null);
  const pinnedBottomRef = useRef(true);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    pinnedBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !pinnedBottomRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, [messages]);

  const lastUserIndex = messages.map((m) => m.role).lastIndexOf('user');

  return (
    <section aria-label="Conversation" className="flex-1 flex flex-col gap-gutter-md min-h-0">
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="chat-scroll max-h-64 min-h-[120px] overflow-y-auto flex flex-col gap-gutter-lg pr-gutter-sm"
      >
        {messages.length === 0 ? (
          <p className="font-body text-body-sm text-on-surface-variant text-center py-gutter-lg">
            Ask a question by voice or text to begin.
          </p>
        ) : (
          messages.map((message, index) => (
            <ChatMessage
              key={message.id}
              message={message}
              isStreaming={message.id === streamingMessageId && (status === 'processing' || status === 'speaking')}
              copied={copiedMessageId === message.id}
              isReplaying={replayingMessageId === message.id}
              canRegenerate={message.role === 'assistant' && index > lastUserIndex && !message.error}
              onCopy={() => onCopy(message)}
              onRegenerate={() => onRegenerate(message)}
              onReplay={() => onReplay(message)}
            />
          ))
        )}
      </div>
    </section>
  );
}
