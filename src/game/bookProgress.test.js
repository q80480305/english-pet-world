// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { activeBook } from '../content/curriculum/books.js';
import { initialCourse, library, publicBook, saveBook, selectBook } from '../content/curriculum/library.js';
import { lessonErrors, questionProgress, recordStudyMiss, roundKey, savePlace, studyStatus } from '../content/curriculum/studyProgress.js';
import { createInitialProgress } from './progressSystem.js';
import { createPractice, recoverBookPlaces, scoreBookAnswer } from './bookPractice.js';

const reload = data => JSON.parse(JSON.stringify(data));
const signature = run => run.rounds.map(round => [roundKey(round), round.choices.map(w => w.en)]);
const snapshot = textbook => ({ textbook, progress: createInitialProgress(), wallet: { coins: 0 } });

describe('saved question positions', () => {
  it.each([true, false])('corrects a resumed clue or example after switching Chinese hints from %s', hints => {
    const textbook = initialCourse();
    const book = activeBook(textbook);
    const run = createPractice(book, 0, false, false, 'use', hints);
    const type = hints ? 'clue' : 'example';
    run.step = run.rounds.findIndex(r => r.type === type);
    const round = run.rounds[run.step];
    run.wrong = round.choices.find(w => w !== round.card).en;
    const failed = recordStudyMiss(book, run, run.wrong, false);
    const reloaded = reload(saveBook(textbook, savePlace(failed, run)));
    const next = createPractice(activeBook(reloaded), 0, false, false, 'use', !hints);
    expect(next).toMatchObject({ resumed: true, wrong: run.wrong, step: run.step });
    expect(next.rounds[next.step].type).toBe(hints ? 'example' : 'clue');
    expect(signature(next)).toEqual(signature(run));
    const result = scoreBookAnswer(snapshot(reloaded), { ...next, assisted: true }).snapshot;
    expect(result.wallet.coins).toBe(1);
    expect(lessonErrors(activeBook(result.textbook), 0)).toMatchObject([
      { type, answer: run.wrong, target: round.target, corrected: true, pending: true, count: 1 },
    ]);
  });

  it('restores each main lesson and group with its exact shuffled questions and choices', () => {
    let questions = 0;
    for (const volume of library) {
      for (const [index, lesson] of volume.lessons.entries()) {
        const book = { ...volume, completed: index, location: index };
        for (const set of [undefined, ...lesson.sets]) {
          const run = createPractice(book, index, false, false, set?.id);
          const step = run.targets.length + 1;
          const saved = reload(savePlace(book, run, step).practice);
          const loaded = { ...book, practice: saved };
          const progress = questionProgress(loaded, index, set);
          expect(progress).toMatchObject({
            total: run.rounds.length - run.targets.length, completed: 1, resumable: true, done: false,
          });
          questions += progress.total;
          const next = createPractice(loaded, index, false, false, set?.id);
          expect(next.step).toBe(step);
          expect(signature(next)).toEqual(signature(run));
        }
      }
    }
    expect(questions).toBe(3866);
  });

  it('recovers older first-lesson saves that only recorded paid questions, even in another book', () => {
    const textbook = initialCourse();
    const first = activeBook(textbook);
    const run = createPractice(first, 0, false);
    const step = run.targets.length;
    const paid = scoreBookAnswer(snapshot(textbook), { ...run, step }).snapshot;
    const switched = selectBook(textbook, library[1].textbookId);
    expect(switched.publicProgress?.[first.textbookId]).toBeUndefined();
    const recovered = recoverBookPlaces(switched, paid.progress.rewardedQuestionIds);
    expect(recovered.activeId).toBe(switched.activeId);
    expect(questionProgress(activeBook(recovered), 0).completed).toBe(0);
    const restored = publicBook(recovered, first.textbookId);
    expect(questionProgress(restored, 0).completed).toBe(1);
    const next = createPractice(restored, 0, false);
    expect(next.step).toBe(step + 1);
    expect(roundKey(next.rounds[step])).toBe(roundKey(run.rounds[step]));
    expect(recoverBookPlaces(recovered, paid.progress.rewardedQuestionIds)).toBe(recovered);
    expect(paid.wallet.coins).toBe(1);
  });

  it('keeps a hidden group under a parent limit, including the hint and wrong choice', () => {
    const textbook = initialCourse();
    const book = { ...activeBook(textbook), completed: 1, location: 1 };
    const set = book.lessons[1].sets[0];
    const run = createPractice(book, 1, false, false, set.id);
    run.step = run.targets.length;
    run.hint = true;
    const round = run.rounds[run.step];
    run.wrong = round.choices.find(w => w !== round.card).en;
    const missed = recordStudyMiss(book, run, run.wrong, true);
    const stored = saveBook(textbook, { ...savePlace(missed, run), location: 0 });
    const loaded = activeBook(reload(stored));
    expect(createPractice(loaded, 1, false, false, set.id)).toBeNull();
    const next = createPractice({ ...loaded, location: 1 }, 1, false, false, set.id);
    expect(next).toMatchObject({ step: run.step, wrong: run.wrong, hint: true, resumed: true });
    expect(questionProgress(loaded, 1, set).completed).toBe(0);
  });

  it('continues full and short reviews independently without lowering completed counts', () => {
    const textbook = initialCourse();
    const book = { ...activeBook(textbook), completed: 1, mistakes: [0] };
    book.missedTargets = { 0: [book.lessons[0].targets[0]] };
    const full = createPractice(book, 0, true);
    const paused = savePlace(book, full, full.targets.length + 1);
    const correction = createPractice(paused, 0, true, true);
    const saved = savePlace(paused, correction, correction.rounds.length - 1);
    const restored = activeBook(reload(saveBook(textbook, saved)));
    const short = createPractice(restored, 0, true, true);
    expect(short.step).toBe(correction.rounds.length - 1);
    const result = scoreBookAnswer(snapshot(saveBook(textbook, restored)), short).snapshot;
    const updated = activeBook(result.textbook);
    expect(result.wallet.coins).toBe(2);
    expect(studyStatus(updated, 0).correctionPlace).toBeUndefined();
    expect(questionProgress(updated, 0)).toMatchObject({ done: true, completed: 8, answered: 1 });
    const next = createPractice(updated, 0, true);
    expect(signature(next)).toEqual(signature(full));
    expect(next.step).toBe(full.targets.length + 1);
  });
});
