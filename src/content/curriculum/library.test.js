// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { activeBook, allowed, recordMiss, reviewTargets } from './books.js';
import { chooseCourse, defaultVolumeId, initialCourse, compileLessons, library, publicBook, saveBook, selectBook, sourceLabel } from './library.js';
import { completePractice, createPractice } from '../../game/bookPractice.js';

describe('public topic library', () => {
  it('upgrades previous defaults and preserves deliberate choices, limits and saved work', () => {
    for (const mode of ['school','preschool',undefined]) {
      expect(initialCourse({ mode }).activeId).toBe(defaultVolumeId);
    }
    const old = { mode:'school', selectedCandidateId: 'gd_gdshanghai_primary', books: [], draft: { note: 'keep' } };
    const next = initialCourse(old);
    expect(next.activeId).toBe(library[4].textbookId);
    expect(next.draft).toBe(old.draft);
    expect(initialCourse(chooseCourse(next, 'preschool')).mode).toBe('preschool');
    expect(initialCourse({ ...next, mode: 'review' }).mode).toBe('review');
    expect(initialCourse({ mode: 'extension' }).mode).toBe('extension');
    expect(library.every(book => book.lessons[0].opening.lines.length >= 2)).toBeTruthy();
  });

  it('keeps a separate edition, bibliographic record and catalogue for each volume', () => {
    expect(library.map(b => new Set(b.lessons.map(l => l.unitId)).size)).toEqual([7, 7, 7, 6, 5, 5, 9, 9]);
    expect(new Set(library.map(b => b.textbookId)).size).toBe(8);
    const all = library.flatMap(b => b.lessons);
    expect(new Set(all.map(l => l.lessonId)).size).toBe(77);
    for (const b of library) {
      expect(b.isSchoolAligned).toBe(false);
      expect(b.metadata.contents).toMatch(/^http:\/\/www\.dzkbw\.com\/books\//);
      expect(b.metadata.sources.length).toBeGreaterThanOrEqual(2);
      expect(b.metadata.editor).toBeTruthy();
      expect(b.metadata.publisher).toBeTruthy();
      expect(b.metadata.bookLevel).toMatch(/三年级[上下]册/);
      if (b.metadata.isbn) {
        expect(b.metadata.isbn).toMatch(/^978\d{10}$/);
        expect([...b.metadata.isbn].reduce((sum, n, i) => sum + Number(n) * (i % 2 ? 3 : 1), 0) % 10).toBe(0);
      }
      for (const l of b.lessons) {
        expect(l.textbookId).toBe(b.textbookId);
        expect(l.bookLevel).toBe(b.metadata.bookLevel);
        expect(l.sourcePage).toMatch(/^[1-9]\d*$/);
        expect(sourceLabel(l)).toContain('目录序页');
        expect(l.printedPage).toBeNull();
      }
    }
    expect(library[0].lessons[0].unitTitle).toBe('Making friends');
    expect(library[2].lessons[0].unitId).toBe('W');
    expect(library[5].lessons[14]).toMatchObject({ section: 'Lesson 3', sourcePage: '90' });
    expect(library[6].lessons[4]).toMatchObject({ unitTitle: 'Set a Password', sourcePage: '42' });
  });

  it('plays every activity in sequence using only introduced cards and a single model sentence', () => {
    for (const item of library) {
      let state = selectBook({}, item.textbookId);
      const learnt = new Set();
      for (const [index, lesson] of item.lessons.entries()) {
        const book = activeBook(state);
        expect(allowed(book, index, true)).toBe(false);
        expect(createPractice(book, index + 1, false)).toBeNull();
        expect(createPractice(book, index, true, true)).toBeNull();
        expect(lesson.patterns).toHaveLength(1);
        expect(lesson.phonics.length).toBeLessThanOrEqual(1);
        if (lesson.unitId === 'R') {
          expect(lesson.opening).toBeUndefined();
          expect(lesson.newVocabularyIds).toEqual([]);
          expect(lesson.words.every(w => learnt.has(w.id))).toBe(true);
        } else {
          expect(lesson.opening.lines.length).toBeGreaterThanOrEqual(2);
          expect(lesson.opening.lines.every(line => /[A-Za-z]/.test(line.en) && /[一-龥]/.test(line.zh))).toBe(true);
          expect([3, 4, 5]).toContain(lesson.newVocabularyIds.length);
          lesson.newVocabularyIds.forEach(id => learnt.add(id));
        }
        const practice = createPractice(book, index, false);
        expect(completePractice(book, practice)).toBe(book);
        for (const round of practice.rounds) {
          expect([...lesson.targets, ...lesson.patterns]).toContain(round.prompt);
          expect(round.card.image || round.card.symbol).toBeTruthy();
          if (round.type === 'teach') continue;
          expect(round.choices.length).toBeGreaterThanOrEqual(2);
          expect(round.choices.length).toBeLessThanOrEqual(4);
          expect(round.choices.filter(w => w.en === round.target)).toHaveLength(1);
          expect(round.choices.every(c => learnt.has(c.id))).toBe(true);
        }
        expect(practice.rounds.length - lesson.words.length).toBe(lesson.words.length * 2);
        expect(practice.rounds.length - lesson.words.length).toBeLessThanOrEqual(8);
        for (const target of lesson.targets) {
          expect(practice.rounds.filter(r => r.target === target).map(r => r.type)).toEqual(expect.arrayContaining(['teach', target === lesson.focus ? 'pet' : 'listen', 'match']));
        }
        practice.step = practice.rounds.length - 1;
        state = saveBook(state, completePractice(book, practice));
        expect(activeBook(state).completed).toBe(index + 1);
        expect(allowed(activeBook(state), index, true)).toBe(true);
      }
    }
  });

  it('limits access without skipping ahead, resumes across book switches and isolates mistakes', () => {
    let state = selectBook({ books: [], sourceNotes: { old: 'kept' } }, library[0].textbookId);
    const book = activeBook(state);
    const missed = recordMiss(book, 0, 'ear');
    state = saveBook(state, { ...missed, completed: 1, location: 0 });
    expect(allowed(activeBook(state), 1, false)).toBe(false);
    expect(reviewTargets(activeBook(state), 0)).toEqual(['ear']);
    state = selectBook(state, library[1].textbookId);
    expect(activeBook(state).completed).toBe(0);
    expect(activeBook(state).mistakes).toEqual([]);
    expect(state.confirmed).toBe(false);
    expect(state.sourceNotes).toEqual({ old: 'kept' });
    expect(JSON.stringify(state)).not.toContain('Making friends');
    const back = selectBook(JSON.parse(JSON.stringify(state)), book.textbookId);
    const restored = activeBook(back);
    expect(restored.location).toBe(0);
    expect(restored.completed).toBe(1);
    const retry = createPractice(restored, 0, true, true);
    expect(retry.targets).toEqual(['ear']);
    retry.step = retry.rounds.length - 1;
    expect(completePractice(restored, { ...retry, missedAgain: ['ear'] }).mistakes).toEqual([0]);
    expect(completePractice(restored, retry)).toMatchObject({ mistakes: [], completed: 1 });
    expect(publicBook({}, 'unknown')).toBeUndefined();
    expect(() => selectBook({}, 'unknown')).toThrow();
  });

  it('rejects guessed sections, future review content and unrelated sentence targets', () => {
    const lesson = ['指一指', 'eye ear mouth', 'My eye.'];
    const first = ['U1', 'Body', 7, lesson];
    const compile = (...units) => compileLessons('test', 'test', units);
    expect(() => compile()).toThrow();
    expect(() => compile(['U2','Jump', 7, lesson])).toThrow();
    expect(() => compile(first, ['R','Review', 19, lesson], ['R','Review', 25, lesson])).toThrow();
    expect(() => compile(['U1','Body', 7, ['拆课', 'eye ear hand mouth arm', 'My eye.']])).toThrow();
    expect(() => compile(['U1','Body', 7, [...lesson, 'A', 6]])).toThrow();
    expect(() => compile(first, ['R', 'Review', 19, ['提早复习', 'eye ear dog', 'My eye.']])).toThrow(/提前/);
    expect(() => compile(['U1','Body', 7, ['夹带新词', 'eye ear mouth', 'I see an elephant.']])).toThrow(/例句/);
    expect(() => compile(['U1','Body', 7, ['词过多', 'eye ear hand mouth arm leg', 'My eye.']])).toThrow();
    expect(() => compile(['U1','Body', 7, ['缺图', 'eye ear zzzz', 'My eye.']])).toThrow(/图卡/);
  });
});
