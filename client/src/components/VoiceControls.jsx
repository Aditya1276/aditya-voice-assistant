import { Mic, MicOff, Square } from 'lucide-react';

export default function VoiceControls({
  status,
  micMuted,
  recognitionSupported,
  onToggleMicMute,
  onSpeak,
  onStop,
}) {
  const listening = status === 'listening';
  const active = status !== 'idle';

  return (
    <div className="flex flex-col items-center gap-gutter-sm">
      <div className="flex items-center justify-center gap-gutter-lg px-gutter-xl py-gutter-md rounded-xl bg-surface-panel/70 backdrop-blur-md border border-outline-variant flex-wrap sm:flex-nowrap">
        {/* Microphone Mute (disables voice input) */}
        <div className="flex flex-col items-center gap-gutter-xs">
          <button
            type="button"
            onClick={onToggleMicMute}
            disabled={!recognitionSupported}
            aria-label={micMuted ? 'Unmute microphone' : 'Mute microphone'}
            aria-pressed={micMuted}
            title={recognitionSupported ? (micMuted ? 'Enable microphone' : 'Disable microphone') : 'Speech recognition unavailable'}
            className="w-11 h-11 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:border-electric-cyan transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan disabled:opacity-40"
          >
            {micMuted ? <Mic className="w-5 h-5 text-electric-cyan" aria-hidden="true" /> : <MicOff className="w-5 h-5" aria-hidden="true" />}
          </button>
          <span className="font-label text-label-md text-on-surface-variant">{micMuted ? 'Unmute' : 'Mute'}</span>
        </div>

        {/* Stop Response */}
        <div className="flex flex-col items-center gap-gutter-xs">
          <button
            type="button"
            onClick={onStop}
            disabled={!active}
            aria-label="Stop response"
            className="w-11 h-11 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-error hover:border-error transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan disabled:opacity-40"
          >
            <Square className="w-4 h-4 fill-current" aria-hidden="true" />
          </button>
          <span className="font-label text-label-md text-on-surface-variant">Stop</span>
        </div>

        {/* Primary Circular Microphone CTA */}
        <div className="flex flex-col items-center gap-gutter-xs">
          <button
            type="button"
            onClick={onSpeak}
            disabled={micMuted || !recognitionSupported}
            aria-label={listening ? 'Stop listening' : 'Start voice conversation'}
            className="w-16 h-16 rounded-full mic-cta-glow border-2 border-electric-cyan flex items-center justify-center text-surface-void transition-transform duration-state-change hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan disabled:opacity-40"
          >
            {listening ? <MicOff className="w-7 h-7" aria-hidden="true" /> : <Mic className="w-7 h-7" aria-hidden="true" />}
          </button>
          <span className="font-label text-label-md text-electric-cyan">{listening ? 'Listening' : 'Speak'}</span>
        </div>
      </div>
      <p className="font-body text-body-sm text-on-surface-variant text-center">
        {recognitionSupported ? 'Click the microphone or type your message below. Language, voice, theme and other settings are in Settings.' : 'Voice input is unsupported in this browser. Use Chrome or Edge, or type below.'}
      </p>
    </div>
  );
}
