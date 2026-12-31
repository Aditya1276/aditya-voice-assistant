/**
 * Modular speech-output provider interface.
 * The MVP uses browser-native SpeechSynthesis; a neural provider can implement
 * the same methods (speak, cancel, getVoices, isSupported) later.
 */
export class BrowserSpeechProvider {
  constructor() {
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
  }

  isSupported() {
    return Boolean(this.synth && typeof window !== 'undefined' && 'SpeechSynthesisUtterance' in window);
  }

  getVoices() {
    if (!this.isSupported()) return [];
    return this.synth.getVoices() || [];
  }

  onVoicesChanged(callback) {
    if (!this.isSupported()) return () => {};
    this.synth.addEventListener?.('voiceschanged', callback);
    return () => this.synth.removeEventListener?.('voiceschanged', callback);
  }

  createUtterance(text) {
    return new SpeechSynthesisUtterance(text);
  }

  speak(utterance) {
    if (!this.isSupported()) return;
    this.synth.speak(utterance);
  }

  cancel() {
    if (!this.isSupported()) return;
    this.synth.cancel();
  }

  get speaking() {
    return Boolean(this.synth?.speaking);
  }
}

export const speechProvider = new BrowserSpeechProvider();

export function pickVoice(voices, { language = 'en-IN', voiceURI = '' } = {}) {
  if (!voices.length) return null;
  if (voiceURI) {
    const exact = voices.find((v) => v.voiceURI === voiceURI);
    if (exact) return exact;
  }
  const prefix = language.slice(0, 2).toLowerCase();
  const exactLocale = voices.find((v) => v.lang?.toLowerCase() === language.toLowerCase());
  if (exactLocale) return exactLocale;
  return voices.find((v) => v.lang?.toLowerCase().startsWith(prefix)) || null;
}
