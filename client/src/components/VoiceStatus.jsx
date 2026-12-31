const STATUS_CONFIG = {
  idle: { text: 'Ready to listen', dot: 'bg-electric-cyan', ping: false },
  listening: { text: 'Listening...', dot: 'bg-electric-cyan', ping: true },
  processing: { text: 'Thinking...', dot: 'bg-violet', ping: false },
  speaking: { text: 'Speaking...', dot: 'bg-neon-blue', ping: false },
  error: { text: 'Attention needed — Retry', dot: 'bg-error', ping: false },
};

export default function VoiceStatus({ status, interimTranscript, errorMessage, voiceEnabled, onReset }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.idle;
  const label = status === 'speaking' && !voiceEnabled ? 'Responding...' : cfg.text;

  return (
    <div className="flex flex-col items-center justify-center gap-gutter-sm w-full">
      <span
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-xs rounded-full bg-surface-container/90 backdrop-blur-md border border-outline-variant text-on-surface"
      >
        <span className={`w-2 h-2 rounded-full ${cfg.dot} ${cfg.ping ? 'animate-ping' : ''}`} aria-hidden="true" />
        <span className="font-label text-label-lg">{label}</span>
        {status === 'error' && onReset && (
          <button
            type="button"
            onClick={onReset}
            aria-label="Dismiss error and retry"
            className="ml-gutter-xs px-gutter-sm py-0.5 rounded-full border border-error/60 text-error hover:bg-error/10 font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
          >
            Retry
          </button>
        )}
        <span className="inline-flex items-center gap-0.5 h-3.5 ml-gutter-xs" aria-hidden="true">
          <span className="w-0.5 h-2 bg-electric-cyan rounded-full wave-bar" style={{ animationDelay: '0ms' }} />
          <span className="w-0.5 h-3.5 bg-neon-blue rounded-full wave-bar" style={{ animationDelay: '120ms' }} />
          <span className="w-0.5 h-2.5 bg-violet rounded-full wave-bar" style={{ animationDelay: '240ms' }} />
          <span className="w-0.5 h-3 bg-electric-cyan rounded-full wave-bar" style={{ animationDelay: '360ms' }} />
        </span>
      </span>

      {status === 'listening' && interimTranscript && (
        <p className="font-body text-body-sm text-electric-cyan max-w-lg text-pretty" aria-live="polite">
          “{interimTranscript}”
        </p>
      )}
      {status === 'error' && errorMessage && (
        <p role="alert" className="font-body text-body-sm text-error max-w-lg text-pretty">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
