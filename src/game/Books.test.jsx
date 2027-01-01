import React, { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { activeBook, reviewTargets } from '../content/curriculum/books.js';
import { library, selectBook } from '../content/curriculum/library.js';
import { BookSettings } from './BookSettings.jsx';
import { BookPlayer } from './Books.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('choosing and playing a public course', () => {
  let host, root, state;
  const click = async element => { await act(async () => { element.click(); }); };
  const find = selector => host.querySelector(selector);
  const all = selector => [...host.querySelectorAll(selector)];

  async function mount(play, settings) {
    function Family() {
      const [selection, save] = useState({ mode: 'preschool', books: [] });
      state = selection;
      return <>
        <BookSettings state={selection} save={save} />
        {selection.mode !== 'preschool' && <BookPlayer state={selection} play={play} save={save} settings={settings} />}
      </>;
    }
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    await act(async () => { root.render(<Family />); });
  }
  async function choose(id) {
    const select = find('.book-settings select');
    await act(async () => {
      select.value = id;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
  afterEach(async () => {
    await act(async () => { root.unmount(); });
    host.remove();
  });

  it('always exposes a clear continue-learning action for the first unfinished lesson', async () => {
    await mount(vi.fn(async () => ({ played: false })));
    await choose(library[0].textbookId);
    const continueButton = find('.course-continue');
    expect(continueButton).toBeTruthy();
    expect(continueButton.getAttribute('aria-label')).toContain('继续学习');
    expect(continueButton.textContent).toContain('第 1 课');
    expect(continueButton.textContent).toContain('0 / 8 题');
    await click(continueButton);
    expect(find('.scene-practice')).toBeTruthy();
  });

  it('uses the selected book for spoken prompts, records a miss and restricts review to completed lessons', async () => {
    const play = vi.fn(async () => ({ played: true }));
    const spoken = () => play.mock.calls.at(-1)[0];
    const book = library[0];
    const lesson = book.lessons[0];
    const byVoice = target => find('.book-choice[aria-label="' + lesson.words.find(w => w.en === target).zh + '"]');
    await mount(play);
    await choose(book.textbookId);
    expect(state.confirmed).toBe(false);
    expect(find('.book-modes button:last-child').disabled).toBe(true);
    expect(all('.book-row:enabled')).toHaveLength(1);
    await click(find('.book-unit.current button'));
    expect(find('.scene-practice')).toBeTruthy();
    await click(find('.scene-practice .book-action'));
    for (const word of lesson.words) {
      expect(spoken()).toBe(word.en);
      await click(find('.book-stage .book-action'));
    }
    const missed = spoken();
    await click(all('.book-choice').find(e => e !== byVoice(missed)));
    expect(spoken()).toBe(missed);
    expect(find('.book-feedback').textContent).toMatch(/再听/);
    for (let i = 0; i < lesson.words.length - 1; i++) await click(byVoice(spoken()));
    for (let i = 0; i < lesson.words.length; i++) {
      const label = find('.book-model [aria-label]').getAttribute('aria-label');
      const correct = lesson.words.find(w => w.zh === label).en;
      expect(find('.book-action:disabled')).toBeTruthy();
      for (const choice of all('.book-choice')) {
        await click(choice);
        if (spoken() === correct) break;
      }
      expect(spoken()).toBe(correct);
      await click(find('.book-stage .book-action'));
    }
    expect(spoken()).toBe(lesson.patterns[0]);
    await click(byVoice(lesson.focus));
    expect(activeBook(state).completed).toBe(1);
    expect(reviewTargets(activeBook(state), 0)).toEqual([missed]);
    for (const [text, options] of play.mock.calls) {
      if (options?.lang !== 'zh-CN') expect([...lesson.targets, ...lesson.patterns, ...lesson.opening.lines.map(line => line.en)]).toContain(text);
    }
    await click(find('.book-modes button:last-child'));
    expect(all('.book-row')).toHaveLength(1);
    await click(find('.book-retry'));
    expect(spoken()).toBe(missed);
    await click(find('.book-exit'));
    await choose(library[1].textbookId);
    expect(activeBook(state).completed).toBe(0);
    await choose(book.textbookId);
    expect(activeBook(state).completed).toBe(1);
    expect(find('.book-retry')).toBeTruthy();
  });

  it('stops a pending dialogue when moving on to a word or leaving the lesson', async () => {
    let resolveVoice;
    const play = vi.fn(() => new Promise(resolve => { resolveVoice = resolve; }));
    await mount(play);
    await choose(library[0].textbookId);
    await click(find('.book-feature .book-action'));
    const finishLine = resolveVoice;
    expect(play.mock.calls[0][0]).toBe('Hello! My name is Pip.');
    await click(find('.scene-practice .book-action'));
    await act(async () => finishLine({ played: true }));
    expect(play.mock.calls.map(c => c[0])).toEqual(['Hello! My name is Pip.', 'ear']);
    await click(find('.book-exit'));
    await click(find('.book-feature .book-action'));
    await click(find('.book-exit'));
    await act(async () => resolveVoice({ played: true }));
    expect(play).toHaveBeenCalledTimes(3);
    expect(activeBook(state).completed).toBe(0);
  });

  it('uses pictures without speech and keeps all external resources in the parent area', async () => {
    await mount(async () => ({ played: false, fallback: true }));
    await choose(library[2].textbookId);
    expect(all('.book-info a').length).toBeGreaterThanOrEqual(2);
    expect(all('.book-info a').every(a => a.rel.includes('noreferrer'))).toBe(true);
    await click(find('.book-unit.current button'));
    expect(find('.scene-practice')).toBeTruthy();
    expect(find('.book-opening button:enabled')).toBeNull();
    expect(find('.book-opening').textContent).toContain('看对话');
    expect(find('.book-stage .book-repeat')).toBeNull();
    await click(find('.scene-practice .book-action'));
    expect(find('.book-stage h2').textContent).toBe('看一看，试着说');
    for (let i = 0; i < 3; i++) await click(find('.book-stage .book-action'));
    expect(find('.book-stage').textContent).toContain('看图配对');
    expect(find('.book-page a')).toBeNull();
    expect(find('.book-model img')).toBeTruthy();
    await click(find('.book-exit'));
    expect(activeBook(state).completed).toBe(0);
  });

  it('keeps the two comparisons aligned with the choices through exit and resume, without autoplay in silent mode', async () => {
    const play = vi.fn();
    await mount(play, { muted: true });
    await choose(library[0].textbookId);
    expect(find('.course-cards button:enabled')).toBeNull();
    expect(find('.book-feature [alt="听一听"]')).toBeNull();
    await click(find('.book-feature .book-action'));
    await click(find('.scene-practice .book-action'));
    for (const _ of library[0].lessons[0].words) await click(find('.book-stage .book-action'));
    const label = find('.book-model [aria-label]').getAttribute('aria-label');
    const wrong = all('.book-choice').find(el => el.getAttribute('aria-label') !== label);
    await click(wrong);
    const pair = () => all('.study-explain > div [aria-label]').map(e => e.getAttribute('aria-label'));
    const order = all('.book-choice').map(e => e.getAttribute('aria-label'));
    expect(order).toHaveLength(2);
    expect(pair()).toEqual(order);
    await click(find('.book-exit'));
    await click(find('.course-continue'));
    expect(pair()).toEqual(order);
    expect(find('.study-other [aria-label]').getAttribute('aria-label')).toBe(wrong.getAttribute('aria-label'));
    await click(find('.book-choice[aria-label="' + label + '"]'));
    expect(find('.study-explain')).toBeNull();
    expect(find('.question-meter small').textContent).toContain('已完成 1 / 8');
    expect(play).not.toHaveBeenCalled();
  });

  it('contrasts the actual mistake with its target, reads the explanation, and restores it in the parent record', async () => {
    const play = vi.fn(async () => ({ played: true }));
    await mount(play);
    await choose(library[0].textbookId);
    await click(find('.study-menu summary'));
    await click(find('.study-start'));
    for (let i = 0; i < 4; i++) await click(find('.book-stage .book-action'));
    const words = library[0].lessons[0].words;
    const correct = words.find(word => word.sentence === find('.book-sentence').textContent);
    const other = words.find(word => word !== correct);
    await click(find('.book-choice[aria-label="' + other.zh + '"]'));
    const reason = find('.study-reason [role=status]').textContent;
    expect(find('.guide-line').textContent).toBe(correct.sentence);
    expect(find('.guide-line mark').textContent.toLowerCase()).toContain(correct.en);
    expect(reason).toContain(other.en);
    expect(find('.study-right').textContent).toContain(correct.clue);
    expect(find('.study-other').textContent).toContain(other.sentence);
    expect(all('.book-choice')).toHaveLength(2);
    play.mockClear();
    await click(find('.study-explain .book-repeat'));
    expect(play.mock.calls.map(call => call[0])).toEqual([
      correct.en, correct.zh + '。' + correct.clue, other.en, other.zh + '。' + other.clue, correct.sentence, correct.translation,
    ]);
    expect(play.mock.calls[1][1]).toMatchObject({ lang: 'zh-CN' });
    await click(find('.book-choice[aria-label="' + correct.zh + '"]'));
    expect(find('.study-explain')).toBeNull();
    await click(find('.book-exit'));
    await choose(library[1].textbookId);
    expect(find('.study-records')).toBeNull();
    await choose(library[0].textbookId);
    expect(find('.study-records').textContent).toContain('已改对');
    expect(find('.study-records').textContent).toContain(other.en);
    expect(find('.study-records').textContent).toContain(correct.sentence);
    expect(find('.study-record-reason').textContent).toBe(reason);
  });

  it('compares the actual full sentences for a silent English-only example round and resumes it unchanged', async () => {
    const play = vi.fn(async () => ({ played: false, muted: true }));
    await mount(play, { muted: true, chineseHints: false });
    await choose(library[0].textbookId);
    await click(find('.study-start'));
    const words = library[0].lessons[0].sets[0].words;
    for (const _ of words) await click(find('.book-stage .book-action'));
    for (const _ of words) {
      const word = words.find(w => w.sentence === find('.book-sentence').textContent);
      await click(find('.book-choice[aria-label="' + word.zh + '"]'));
    }
    const correct = words.find(w => w.zh === find('.book-model [aria-label]').getAttribute('aria-label'));
    const wrong = words.find(w => w !== correct);
    const option = w => all('.book-choice').find(el => el.textContent === w.sentence);
    await click(option(wrong));
    await click(find('.book-stage .book-action'));
    expect(find('.study-right .study-read').textContent).toBe(correct.sentence);
    expect(find('.study-other .study-read').textContent).toBe(wrong.sentence);
    expect(find('.study-explain button')).toBeNull();
    expect(find('.study-reason').textContent).not.toMatch(/[一-龥]/);
    await click(find('.book-exit'));
    await click(find('.course-continue'));
    expect(all('.book-choice')).toHaveLength(2);
    expect(find('.study-other .study-read').textContent).toBe(wrong.sentence);
    expect(find('.book-stage .book-action').disabled).toBe(true);
    await click(option(correct));
    await click(find('.book-stage .book-action'));
    expect(find('.study-explain')).toBeNull();
    expect(find('.study-records').textContent).toContain('已改对');
    expect(play).not.toHaveBeenCalled();
  });

  it('keeps Chinese clues off when requested and hides unplayed groups in review mode', async () => {
    const play = vi.fn(async () => ({ played: true }));
    await mount(play, { chineseHints: false });
    await choose(library[0].textbookId);
    await click(find('.study-start'));
    for (let i = 0; i < 4; i++) await click(find('.book-stage .book-action'));
    const words = library[0].lessons[0].words;
    for (let i = 0; i < 4; i++) {
      const card = words.find(word => word.sentence === find('.book-sentence').textContent);
      await click(find('.book-choice[aria-label="' + card.zh + '"]'));
    }
    expect(find('.book-stage h2').textContent).toContain('选一句');
    expect(play.mock.calls.every(([text]) => !/[一-龥]/.test(text))).toBe(true);
    await click(find('.book-exit'));
    await click(find('.book-feature .book-action'));
    await click(find('.scene-practice .book-action'));
    for (let i = 0; i < 4; i++) await click(find('.book-stage .book-action'));
    for (let i = 0; i < 8; i++) {
      await click(find('.book-hint'));
      const label = find('.book-model [aria-label]').getAttribute('aria-label');
      await click(find('.book-choice[aria-label="' + label + '"]'));
      if (find('.book-choice[aria-pressed=true]')) await click(find('.book-stage .book-action'));
    }
    await click(find('.book-modes button:last-child'));
    expect(find('.study-start')).toBeNull();
    expect(find('.book-feature')).toBeNull();
  });
});
