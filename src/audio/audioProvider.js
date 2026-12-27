export class AudioProvider {
  constructor({ getSettings = () => ({}) } = {}) {
    this.getSettings = getSettings;
    this.currentUtterance = null;
  }

  isAvailable() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  speak(text, { rate, lang = 'en-US' } = {}) {
    if (!text || !this.isAvailable()) return Promise.resolve({ played: false, fallback: true });
    const settings = this.getSettings();
    if (settings.muted) return Promise.resolve({ played: false, muted: true });
    this.finishCurrent({ played: false, cancelled: true });
    window.speechSynthesis.cancel();
    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate || settings.speechRate || 0.88;
      utterance.volume = settings.volume ?? 0.85;
      const current = { utterance, resolve };
      utterance.onend = () => this.finishCurrent({ played: true }, current);
      utterance.onerror = () => this.finishCurrent({ played: false, fallback: true }, current);
      this.currentUtterance = current;
      window.speechSynthesis.speak(utterance);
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
    if (this.isAvailable()) window.speechSynthesis.cancel();
  }
}
