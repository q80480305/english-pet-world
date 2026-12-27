import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioProvider } from './audioProvider.js';

describe('audio provider', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('settles cancelled speech before starting the next utterance', async () => {
    const utterances = [];
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      constructor(text) { this.text = text; utterances.push(this); }
    });
    vi.stubGlobal('speechSynthesis', { cancel: vi.fn(), speak: vi.fn() });
    const provider = new AudioProvider();

    const first = provider.speak('Cat');
    const second = provider.speak('Dog');
    await expect(first).resolves.toMatchObject({ cancelled: true });
    utterances[0].onend();
    utterances[1].onend();
    await expect(second).resolves.toMatchObject({ played: true });
  });
});
