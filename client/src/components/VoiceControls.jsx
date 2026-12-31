import { Mic, MicOff, Square, Languages, Volume2, VolumeX } from 'lucide-react';

export default function VoiceControls({
  status,
  language,
  voiceEnabled,
  micMuted,
  recognitionSupported,
  onToggleMicMute,
  onSpeak,
  onStop,
  onToggleLanguage,
  onToggleVoiceOutput,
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

        {/* Language Selector */}
        <div className="flex flex-col items-center gap-gutter-xs">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Switch voice language"
            className="h-11 px-gutter-md rounded-full bg-surface-container border border-outline-variant flex items-center gap-gutter-xs text-on-surface hover:border-electric-cyan transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
          >
            <Languages className="w-4 h-4 text-electric-cyan" aria-hidden="true" />
            <span className="font-label text-label-md">{language === 'hi-IN' ? 'हिन्दी / EN' : 'English / हिं'}</span>
          </button>
          <span className="font-label text-label-md text-on-surface-variant">Language</span>
        </div>

        {/* Voice Output Toggle */}
        <div className="flex flex-col items-center gap-gutter-xs">
          <button
            type="button"
            onClick={onToggleVoiceOutput}
            aria-pressed={voiceEnabled}
            aria-label="Toggle spoken voice output"
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan ${
              voiceEnabled
                ? 'bg-electric-cyan/15 border border-electric-cyan/50 text-electric-cyan hover:bg-electric-cyan/25'
                : 'bg-surface-container border border-outline-variant text-on-surface-variant'
            }`}
          >
            {voiceEnabled ? <Volume2 className="w-5 h-5" aria-hidden="true" /> : <VolumeX className="w-5 h-5" aria-hidden="true" />}
          </button>
          <span className="font-label text-label-md text-on-surface-variant">{voiceEnabled ? 'Voice On' : 'Voice Off'}</span>
        </div>
      </div>
      <p className="font-body text-body-sm text-on-surface-variant text-center">
        {recognitionSupported ? 'Click the microphone or type your message below.' : 'Voice input is unsupported in this browser. Use Chrome or Edge, or type below.'}
      </p>
    </div>
  );
}
