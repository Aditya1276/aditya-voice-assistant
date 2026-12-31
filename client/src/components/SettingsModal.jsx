import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export default function SettingsModal({ open, settings, voices, onClose, onUpdate, onClearHistory }) {
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!open) setConfirmClear(false);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const languageVoices = voices.filter((v) =>
    v.lang?.toLowerCase().startsWith(settings.language.slice(0, 2).toLowerCase()));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 bg-surface-void/80 backdrop-blur-sm flex items-center justify-center p-gutter-lg"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-md rounded-xl bg-surface-panel border border-outline-variant p-gutter-xl flex flex-col gap-gutter-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 id="settings-modal-title" className="font-headline text-headline-md">ADITYA Voice Settings</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-gutter-md">
          <label className="flex items-center justify-between p-gutter-md rounded-md bg-surface-container border border-outline-variant gap-gutter-md">
            <span className="font-body text-body-md">Primary Language</span>
            <select
              value={settings.language}
              onChange={(e) => onUpdate({ language: e.target.value, voiceURI: '' })}
              className="bg-surface-container-high text-on-surface rounded-sm border border-outline-variant px-gutter-sm py-gutter-xs font-label text-label-md focus:outline-none focus:ring-2 focus:ring-electric-cyan"
            >
              <option value="en-IN">English (en-IN)</option>
              <option value="hi-IN">हिन्दी (hi-IN)</option>
            </select>
          </label>

          <label className="flex items-center justify-between p-gutter-md rounded-md bg-surface-container border border-outline-variant">
            <span className="font-body text-body-md">Auto-speak responses</span>
            <input
              type="checkbox"
              checked={settings.voiceEnabled}
              onChange={(e) => onUpdate({ voiceEnabled: e.target.checked })}
              className="w-5 h-5 accent-electric-cyan"
            />
          </label>

          <div className="p-gutter-md rounded-md bg-surface-container border border-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md">Speech rate</span>
              <span className="font-label text-label-md text-electric-cyan tabular-nums">{settings.speechRate.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.05"
              value={settings.speechRate}
              onChange={(e) => onUpdate({ speechRate: Number(e.target.value) })}
              className="w-full accent-electric-cyan"
              aria-label="Speech rate"
            />
          </div>

          <label className="flex flex-col gap-gutter-xs p-gutter-md rounded-md bg-surface-container border border-outline-variant">
            <span className="font-body text-body-md">Available voice</span>
            <select
              value={settings.voiceURI}
              onChange={(e) => onUpdate({ voiceURI: e.target.value })}
              className="bg-surface-container-high text-on-surface rounded-sm border border-outline-variant px-gutter-sm py-gutter-xs font-label text-label-md focus:outline-none focus:ring-2 focus:ring-electric-cyan"
            >
              <option value="">Auto-select ({settings.language})</option>
              {(languageVoices.length ? languageVoices : voices).map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name} ({voice.lang})
                </option>
              ))}
            </select>
            {voices.length === 0 && (
              <span className="font-label text-label-md text-on-surface-variant">Voices load asynchronously in some browsers.</span>
            )}
          </label>

          <label className="flex items-center justify-between p-gutter-md rounded-md bg-surface-container border border-outline-variant">
            <span className="font-body text-body-md">Theme</span>
            <select
              value={settings.theme}
              onChange={(e) => onUpdate({ theme: e.target.value })}
              className="bg-surface-container-high text-on-surface rounded-sm border border-outline-variant px-gutter-sm py-gutter-xs font-label text-label-md focus:outline-none focus:ring-2 focus:ring-electric-cyan"
            >
              <option value="dark">Dark (Stitch)</option>
              <option value="light">Light</option>
            </select>
          </label>

          <div className="p-gutter-md rounded-md bg-surface-container border border-outline-variant flex items-center justify-between gap-gutter-md">
            <span className="font-body text-body-md">Clear conversation history</span>
            {confirmClear ? (
              <div className="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => { onClearHistory(); setConfirmClear(false); }}
                  className="px-gutter-sm py-gutter-xs rounded-sm bg-error text-white font-label text-label-md"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-high font-label text-label-md"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="px-gutter-sm py-gutter-xs rounded-sm border border-error/60 text-error hover:bg-error/10 font-label text-label-md"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
