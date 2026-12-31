import { ArrowRight, AudioLines, CheckCircle2, Cpu, MessageCircle, Languages, Mic, Volume2, VolumeX } from 'lucide-react';

const QUICK_PROMPTS = [
  'Explain online payments',
  'What is a payment gateway?',
  'Help me prepare for an interview',
  'Explain a technical concept',
];

export default function AssistantStatusPanel({
  status,
  language,
  voiceEnabled,
  recognitionSupported,
  speechSupported,
  onQuickPrompt,
}) {
  const voiceInputLabel = !recognitionSupported
    ? 'Unsupported'
    : status === 'listening'
      ? 'Listening'
      : 'Active';
  const voiceOutputLabel = !speechSupported ? 'Unavailable' : voiceEnabled ? 'Enabled' : 'Muted';

  return (
    <aside
      aria-label="Assistant Intelligence Panel"
      className="w-[280px] hidden lg:flex shrink-0 min-h-screen bg-surface-panel/80 backdrop-blur-xl border-l border-outline-variant flex-col justify-between p-gutter-lg gap-gutter-xl z-20"
    >
      <div className="flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-label text-label-sm text-on-surface-variant uppercase">ASSISTANT STATUS</h2>
            <span className="w-2 h-2 rounded-full bg-electric-cyan" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 gap-gutter-sm">
            <article className="p-gutter-md rounded-md bg-surface-container/80 backdrop-blur-md border border-outline-variant flex items-center justify-between">
              <div className="flex flex-col">
                <h3 className="font-label text-label-md text-on-surface-variant">Voice Input</h3>
                <p className="font-title text-title-sm">{voiceInputLabel}</p>
              </div>
              <Mic className="w-5 h-5 text-electric-cyan" aria-hidden="true" />
            </article>

            <article className="p-gutter-md rounded-md bg-surface-container/80 backdrop-blur-md border border-outline-variant flex items-center justify-between">
              <div className="flex flex-col">
                <h3 className="font-label text-label-md text-on-surface-variant">Response Mode</h3>
                <p className="font-title text-title-sm">Conversational</p>
              </div>
              <MessageCircle className="w-5 h-5 text-neon-blue" aria-hidden="true" />
            </article>

            <article className="p-gutter-md rounded-md bg-surface-container/80 backdrop-blur-md border border-outline-variant flex items-center justify-between">
              <div className="flex flex-col">
                <h3 className="font-label text-label-md text-on-surface-variant">Language</h3>
                <p className="font-title text-title-sm">{language === 'hi-IN' ? 'Hindi' : 'English'}</p>
              </div>
              <Languages className="w-5 h-5 text-violet" aria-hidden="true" />
            </article>

            <article className="p-gutter-md rounded-md bg-surface-container/80 backdrop-blur-md border border-outline-variant flex items-center justify-between">
              <div className="flex flex-col">
                <h3 className="font-label text-label-md text-on-surface-variant">Voice Output</h3>
                <p className="font-title text-title-sm">{voiceOutputLabel}</p>
              </div>
              {voiceEnabled && speechSupported
                ? <Volume2 className="w-5 h-5 text-success" aria-hidden="true" />
                : <VolumeX className="w-5 h-5 text-on-surface-variant" aria-hidden="true" />}
            </article>
          </div>

          <div className="p-gutter-md rounded-md bg-surface-navy/80 border border-outline-variant flex items-center justify-center gap-1 h-12" aria-hidden="true">
            {[0, 100, 200, 300, 400, 500, 250, 150, 50].map((delay, i) => (
              <span
                key={delay}
                className={`w-1 rounded-full wave-bar ${i % 3 === 0 ? 'bg-electric-cyan/60' : i % 3 === 1 ? 'bg-violet' : 'bg-neon-blue'}`}
                style={{ height: `${12 + ((i * 7) % 20)}px`, animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
        </div>

        <hr className="border-outline-variant" />

        <div className="flex flex-col gap-gutter-md">
          <h2 className="font-label text-label-sm text-on-surface-variant uppercase">QUICK PROMPTS</h2>
          <div className="flex flex-col gap-gutter-sm">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => onQuickPrompt(prompt)}
                className="p-gutter-md rounded-md bg-surface-container/70 backdrop-blur-md border border-outline-variant transition-colors duration-state-change ease-state-change hover:bg-surface-container-high hover:border-electric-cyan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan flex items-center justify-between gap-gutter-sm text-left"
              >
                <span className="font-body text-body-sm">{prompt}</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-on-surface-variant uppercase">VOICE PIPELINE</span>
        <div className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-variant">
          <span className="flex items-center gap-gutter-sm"><CheckCircle2 className="w-3.5 h-3.5 text-electric-cyan" /> Streaming SSE · Groq</span>
          <span className="flex items-center gap-gutter-sm"><AudioLines className="w-3.5 h-3.5 text-electric-cyan" /> Sentence-queued speech</span>
          <span className="flex items-center gap-gutter-sm"><Cpu className="w-3.5 h-3.5 text-electric-cyan" /> Browser-native voice APIs</span>
        </div>
      </div>
    </aside>
  );
}
