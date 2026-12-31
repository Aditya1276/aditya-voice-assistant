import { memo } from 'react';
import { Check, Copy, RefreshCw, RotateCcw, Volume2, Square } from 'lucide-react';
import BrandMark from './BrandMark.jsx';

function timeLabel(ts) {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch {
    return '';
  }
}

const ChatMessage = memo(function ChatMessage({
  message,
  isStreaming,
  copied,
  isReplaying,
  onCopy,
  onRegenerate,
  onReplay,
  canRegenerate,
}) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex flex-col items-end gap-gutter-xs">
        <div className="max-w-lg px-gutter-lg py-gutter-md rounded-xl rounded-br-sm bg-secondary-container text-on-secondary-container border border-neon-blue/30">
          <p className="font-body text-body-md text-pretty whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <span className="font-label text-label-md text-on-surface-variant tabular-nums px-gutter-xs">
          {timeLabel(message.createdAt)}
        </span>
      </div>
    );
  }

  const displayText = message.content || (message.stopped ? 'Response stopped.' : '');

  return (
    <div className="flex items-center gap-gutter-md max-w-2xl w-full">
      <div className="w-8 h-8 rounded-full bg-surface-panel border border-electric-cyan/40 flex items-center justify-center shrink-0">
        <BrandMark className="w-5 h-5" />
      </div>
      <div className="flex flex-col gap-gutter-xs min-w-0">
        <div className="px-gutter-lg py-gutter-md rounded-xl rounded-tl-sm bg-surface-panel/85 backdrop-blur-md border border-outline-variant text-on-surface">
          {displayText ? (
            <p className={`font-body text-body-md text-pretty whitespace-pre-wrap break-words ${message.stopped && !message.content ? 'italic text-on-surface-variant' : ''}`}>
              {displayText}
              {isStreaming && <span className="stream-caret" aria-hidden="true" />}
            </p>
          ) : isStreaming ? (
            <span className="font-body text-body-md text-on-surface-variant">Thinking<span className="stream-caret" aria-hidden="true" /></span>
          ) : null}
          {message.error && (
            <p role="alert" className="font-body text-body-sm text-error mt-gutter-xs">{message.error}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-gutter-md px-gutter-xs flex-wrap">
          <span className="font-label text-label-md text-on-surface-variant tabular-nums">
            ADITYA • {timeLabel(message.createdAt)}
          </span>
          <div className="flex items-center gap-gutter-xs">
            {message.error ? (
              <button
                type="button"
                onClick={onRegenerate}
                aria-label="Retry failed response"
                title="Retry"
                className="w-8 h-8 rounded-full flex items-center justify-center text-error hover:bg-surface-container-high transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onCopy}
                  disabled={!message.content}
                  aria-label="Copy response"
                  title="Copy"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-electric-cyan hover:bg-surface-container-high transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan disabled:opacity-40"
                >
                  {copied ? <Check className="w-4 h-4 text-success" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                </button>
                {canRegenerate && (
                  <button
                    type="button"
                    onClick={onRegenerate}
                    aria-label="Regenerate response"
                    title="Regenerate"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-electric-cyan hover:bg-surface-container-high transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
                  >
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                {message.content && (
                  <button
                    type="button"
                    onClick={onReplay}
                    aria-label={isReplaying ? 'Stop replay' : 'Replay spoken audio'}
                    title={isReplaying ? 'Stop replay' : 'Replay spoken audio'}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-electric-cyan hover:bg-surface-container-high transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
                  >
                    {isReplaying ? <Square className="w-3.5 h-3.5 fill-current text-error" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default ChatMessage;
