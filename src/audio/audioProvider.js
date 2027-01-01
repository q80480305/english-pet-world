export class AudioProvider {
  constructor({ getSettings = () => ({}) } = {}) {
    this.getSettings = getSettings;
    this.currentUtterance = null;
  }

  isAvailable() {
    return typeof window !== 'undefined' && typeof window.speechSynthesis?.speak === 'function' &&
      typeof window.SpeechSynthesisUtterance === 'function';
  }

  speak(text, { rate, lang = 'en-US' } = {}) {
    if (!text || !this.isAvailable()) return Promise.resolve({ played: false, fallback: true });
    const settings = this.getSettings();
    if (settings.muted) return Promise.resolve({ played: false, muted: true });
    this.finishCurrent({ played: false, cancelled: true });
    return new Promise((resolve) => {
      const current = { resolve };
      this.currentUtterance = current;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = rate || settings.speechRate || 0.88;
        utterance.volume = settings.volume ?? 0.85;
        current.utterance = utterance;
        utterance.onend = () => this.finishCurrent({ played: true }, current);
        utterance.onerror = () => this.finishCurrent({ played: false, fallback: true }, current);
        window.speechSynthesis.speak(utterance);
      } catch {
        this.finishCurrent({ played: false, fallback: true }, current);
      }
    });
  }

  finishCurrent(result, expected = this.currentUtterance) {
    if (!expected || this.currentUtterance !== expected) return;
    this.currentUtterance = null;
    expected.resolve(result);
  }

  playWord(text, options) { return this.speak(text, options); }
  playSentence(text, options) { return this.speak(text, options); }
  playInstruction(text, options) { return this.speak(text, options); }
  playFeedback(text, options) { return this.speak(text, options); }
  stop() {
    this.finishCurrent({ played: false, cancelled: true });
    if (this.isAvailable()) {
      try { window.speechSynthesis.cancel(); } catch { /* Some devices disable speech mid-session. */ }
    }
  }
}
