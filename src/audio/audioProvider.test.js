import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioProvider } from './audioProvider.js';

describe('audio provider', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses the visual fallback if a device exposes speech but rejects playback', async () => {
    vi.stubGlobal('SpeechSynthesisUtterance', class {});
    const fail = () => { throw new Error('Device speech is disabled'); };
    vi.stubGlobal('speechSynthesis', { cancel: vi.fn(), speak: fail });
    const provider = new AudioProvider();
    await expect(provider.speak('Cat')).resolves.toEqual({ played: false, fallback: true });
    expect(provider.currentUtterance).toBeNull();
    window.speechSynthesis.cancel = fail;
    await expect(provider.speak('Dog')).resolves.toEqual({ played: false, fallback: true });
    expect(() => provider.stop()).not.toThrow();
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
