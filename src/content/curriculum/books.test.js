// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { activeBook, allowed, recordMiss, reviewTargets, finishReview, confirmBook, fields, prepareBook } from './books.js';

const lesson = {
  lessonId: 'A', title: '测试', sourcePage: '3-5', goal: '听辨',
  words: ['cat', 'ball', 'fish'].map(en => ({ en, zh: '测试' })),
  patterns: [], phonics: [], activities: [], reviewTags: [],
  listeningTask: '听', interactionTask: '选', petTask: '说', practice: ['cat', 'school', 'I like school.'],
};
const pack = {
  ...Object.fromEntries(Object.keys(fields).map(key => [key, '测试'])), isbn: '9780306406157',
  units: ['U1','U2'].map(unitId => ({ unitId, title: unitId, lessons: [lesson] })),
};
const draft = prepareBook(pack, 'other');
describe('textbook gates', () => {
  it('requires sources and confirmation', () => {
    expect(activeBook({ draft })).toBeUndefined();
    expect(allowed(draft, 0, false)).toBe(false);
    for (const key of Object.keys(fields)) expect(() => prepareBook({ ...pack, [key]: '' }, 'other')).toThrow();
    expect(() => prepareBook({ ...pack, title: 'Little Steps' }, 'other')).toThrow();
  });
  it('quarantines unlisted prompts and preserves provenance', () => {
    expect(draft.extensions.map(x => x.prompt)).toEqual(['school', 'I like school.', 'school', 'I like school.']);
    expect(draft.lessons[0]).toMatchObject({ unitId:'U1', lessonId:'A', sourcePage:'3-5', targets:['cat','ball','fish'] });
  });
  it('never jumps to the school position or opens a future review', () => {
    const book = activeBook(confirmBook({}, draft));
    book.location = 1;
    expect(allowed(book, 1, false)).toBe(false);
    expect(allowed(book, 0, true)).toBe(false);
    book.completed = 1;
    expect(allowed(book, 0, true)).toBe(true);
    expect(allowed(book, 1, false)).toBe(true);
    expect(allowed(book, 1, true)).toBe(false);
  });
  it('isolates editions and preserves progress on reimport', () => {
    const state = confirmBook({}, draft);
    activeBook(state).completed = 1;
    const updated = confirmBook(state, prepareBook({ ...pack, edition: '第二版' }, 'other'));
    expect(updated.books).toHaveLength(2);
    expect(activeBook(updated).completed).toBe(0);
    expect(activeBook(confirmBook(updated, draft)).completed).toBe(1);
  });
});

it('keeps only missed targets, excludes future lessons and carries errors across editions independently', () => {
  const state = confirmBook({}, draft);
  const book = activeBook(state);
  expect(recordMiss(book, 1, 'cat')).toBe(book);
  const missed = recordMiss(recordMiss(book, 0, 'ball'), 0, 'ball');
  expect(reviewTargets(missed, 0)).toEqual([]);
  const learned = { ...missed, completed: 1 };
  expect(reviewTargets(learned, 0)).toEqual(['ball']);
  expect(reviewTargets(finishReview(learned, 0, ['ball'], ['ball']), 0)).toEqual(['ball']);
  const saved = { ...state, books: [learned] };
  const switched = confirmBook(saved, prepareBook({ ...pack, edition: '新版本' }, 'other'));
  expect(reviewTargets(activeBook(switched), 0)).toEqual([]);
  const restored = activeBook(confirmBook(switched, draft));
  expect(reviewTargets(restored, 0)).toEqual(['ball']);
  expect(finishReview(restored, 0, ['ball'], []).mistakes).toEqual([]);
});
