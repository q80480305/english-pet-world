// @vitest-environment node
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { activeBook } from './books.js';
import { initialCourse, library, saveBook, selectBook } from './library.js';
import { studyIcons } from './studyIcons.js';
import { learnedCards, lessonErrors, pendingCount, recordStudyMiss, studyStatus } from './studyProgress.js';
import { completePractice, createPractice, scoreBookAnswer } from '../../game/bookPractice.js';
import { createInitialProgress } from '../../game/progressSystem.js';

describe('supplemental textbook practice', () => {
  it('pairs the 32 new picture cards with usage practice in all eight volumes', () => {
    const added = new Set();
    let groups = 0;
    for (const volume of library) {
      const before = groups;
      for (const lesson of volume.lessons) {
        for (const set of lesson.sets.filter(s => s.kind === 'words')) {
          if (!studyIcons[set.words[0].id]?.[0].startsWith('original/')) continue;
          const usage = lesson.sets.find(s => s.id === set.id.replace(/^words-/, 'use-'));
          expect(usage.words).toEqual(set.words);
          expect(lesson.unitId).not.toBe('R');
          for (const word of set.words) {
            added.add(word.id);
            expect(studyIcons[word.id]).toEqual(['original/' + word.id + '.svg']);
            expect(word.sentence.toLowerCase()).toContain(word.en);
            const sentence = word.sentence.toLowerCase().split(/[^a-z-]/);
            expect(set.words.filter(w => sentence.includes(w.en))).toEqual([word]);
          }
          groups += 2;
        }
      }
      expect(groups).toBeGreaterThan(before);
    }
    expect(added.size).toBe(32);
    expect(groups).toBe(30);
  });

  it('keeps the public U1 greeting preview represented in the Cantonese-Shanghai upper volume', () => {
    const volume = library.find(item => item.textbookId === 'gd_gdshanghai_primary:3s_2024');
    const lesson = volume.lessons.find(item => item.lessonId.endsWith(':U1:1'));
    expect(lesson.sets.some(set => set.id === 'words-meet-you-today')).toBe(true);
    expect(lesson.sets.find(set => set.id === 'words-meet-you-today').words.map(word => word.en))
      .toEqual(['meet', 'you', 'today']);
  });

  it('provides usable, unambiguous cues and two scored activities for every introduced item in all volumes', () => {
    const used = new Set();
    for (const volume of library) {
      const book = activeBook(selectBook({}, volume.textbookId));
      for (const [index, lesson] of book.lessons.entries()) {
        const current = { ...book, completed: index };
        const setIds = lesson.sets.map(set => set.id);
        expect(new Set(setIds).size).toEqual(setIds.length);
        expect(setIds.includes('reply')).toBe(Boolean(lesson.opening));
        if (lesson.unitId === 'R') expect(setIds).toEqual(['use']);
        const introduced = new Set(lesson.words.map(w => w.id));
        for (const set of lesson.sets) {
          const session = createPractice(current, index, false, false, set.id);
          const options = set.words.map(word => {
            if (word.dialogue) return word.en;
            if (set.kind === 'words') {
              expect(introduced.has(word.id), word.id).toBe(false);
              introduced.add(word.id);
            }
            const icons = studyIcons[word.id];
            icons?.forEach(file => used.add(file));
            return icons?.join('/') || word.image || word.symbol;
          });
          expect(options.every(Boolean)).toBe(true);
          expect(new Set(options).size, set.id).toBe(options.length);
          expect(new Set(set.words.map(w => w.sentence)).size).toBe(set.words.length);
          expect(session.rounds.length).toBe(set.words.length * 3);
          for (const word of set.words) {
            expect(word.clue && word.sentence && word.translation && word.zh).toBeTruthy();
            const rounds = session.rounds.filter(r => r.target === word.en);
            expect(rounds[0].type).toBe('teach');
            expect(new Set(rounds.map(r => r.type)).size).toBe(3);
            for (const round of rounds.slice(1)) {
              expect(round.choices).toHaveLength(set.words.length);
              expect(round.choices.filter(w => w.en === word.en)).toHaveLength(1);
            }
          }
          const finished = completePractice(current, { ...session, step: session.rounds.length - 1 });
          expect(finished.completed).toBe(index);
          expect(studyStatus(finished, index, set.id).done).toBe(true);
          expect(createPractice(finished, index, true, false, set.id)).toBeTruthy();
        }
      }
    }
    for (const file of used) expect(existsSync('public/assets/study/' + file), file).toBe(true);
  });

  it('keeps old saves and prevents skipped lessons, stale answers, early completion and repeat payouts', () => {
    const textbook = initialCourse();
    const book = activeBook(textbook);
    const id = book.lessons[0].sets.find(s => s.kind === 'words').id;
    expect(createPractice(book, 1, false, false, 'use')).toBeNull();
    expect(createPractice({ ...book, location: -1 }, 0, false, false, id)).toBeNull();
    const run = createPractice(book, 0, false, false, id);
    expect(completePractice(book, run)).toBe(book);
    const snapshot = { textbook, progress: createInitialProgress(), wallet: { coins: 90 } };
    const answer = { ...run, step: run.targets.length };
    const other = selectBook(textbook, library[1].textbookId);
    expect(scoreBookAnswer({ ...snapshot, textbook: other }, answer)).toBeNull();
    expect(scoreBookAnswer({ ...snapshot, textbook: { ...textbook, mode: 'review' } }, answer)).toBeNull();
    let saved = scoreBookAnswer(snapshot, answer).snapshot;
    expect(saved.wallet.coins).toBe(91);
    for (let step = answer.step; step < run.rounds.length; step++) {
      saved = scoreBookAnswer(JSON.parse(JSON.stringify(saved)), { ...run, step }).snapshot;
    }
    expect(saved.wallet.coins).toBe(90 + 2 * run.targets.length);
    expect(scoreBookAnswer(saved, answer)).toBeNull();
    const restored = activeBook(saved.textbook);
    expect(restored.completed).toBe(0);
    expect(learnedCards(restored, 0).map(w => w.en)).toEqual(run.targets);
    expect(createPractice(restored, 0, false, false, id)).toBeNull();
    expect(JSON.stringify(saved.textbook)).not.toContain('sentence');
  });

  it('replays only unresolved items in their own group and stores the chosen distractor and correction', () => {
    const textbook = initialCourse();
    const book = activeBook(textbook);
    const session = createPractice(book, 0, false, false, 'reply');
    session.step = session.targets.length;
    const round = session.rounds[session.step];
    const wrong = round.choices.find(w => w !== round.card);
    const missed = recordStudyMiss(book, session, wrong.en, true, 150);
    const again = recordStudyMiss(missed, session, wrong.en, true, 151);
    const snapshot = { textbook: saveBook(textbook, again), progress: createInitialProgress(), wallet: { coins: 0 } };
    const result = scoreBookAnswer(snapshot, session).snapshot;
    const finished = completePractice(activeBook(result.textbook), { ...session, step: session.rounds.length - 1 });
    expect(lessonErrors(finished, 0)[0]).toMatchObject({
      type: 'reply', target: round.target, answer: wrong.en, count: 2, wrongAt: 151, hinted: true, corrected: true, pending: true,
    });
    expect(pendingCount(finished, 0)).toBe(1);
    const retry = createPractice(finished, 0, true, true, 'reply');
    expect(retry.targets).toEqual([round.target]);
    retry.step = retry.rounds.length - 1;
    expect(pendingCount(completePractice(finished, { ...retry, missedAgain: [round.target] }), 0)).toBe(1);
    const cleared = completePractice(finished, retry);
    expect(pendingCount(cleared, 0)).toBe(0);
    expect(lessonErrors(cleared, 0)[0].pending).toBe(false);
    expect(createPractice(cleared, 0, true, true, 'reply')).toBeNull();
  });

  it('replaces Chinese clues with English examples without allowing a second payout', () => {
    const textbook = initialCourse();
    const book = activeBook(textbook);
    const normal = createPractice(book, 0, false, false, 'use');
    const english = createPractice(book, 0, false, false, 'use', false);
    const step = normal.rounds.findIndex(r => r.type === 'clue');
    const nextStep = english.rounds.findIndex(r => r.type === 'example' && r.target === normal.rounds[step].target);
    expect(nextStep).toBeGreaterThan(0);
    const snapshot = { textbook, progress: createInitialProgress(), wallet: { coins: 0 } };
    const first = scoreBookAnswer(snapshot, { ...normal, step }).snapshot;
    expect(scoreBookAnswer(first, { ...english, step: nextStep }).snapshot.wallet.coins).toBe(1);
  });

  it('waits for interrupted main-lesson errors before paying the shared review bonus', () => {
    const initial = initialCourse();
    const group = 'words-cheek-chin-eyebrow-tongue';
    const book = { ...activeBook(initial), mistakes: [0], missedTargets: { 0: ['ear'] },
      practice: { 0: { [group]: { done: true, missed: ['chin'] } } } };
    let saved = { textbook: saveBook(initial, book), progress: createInitialProgress(), wallet: { coins: 0 } };
    function finish(run) {
      for (let step = run.targets.length; step < run.rounds.length; step++) {
        saved = scoreBookAnswer(saved, { ...run, step }).snapshot;
      }
    }
    expect(pendingCount(book, 0)).toBe(2);
    expect(createPractice(book, 0, true, true)).toBeNull();
    finish(createPractice(book, 0, true, true, group));
    expect(pendingCount(activeBook(saved.textbook), 0)).toBe(1);
    expect(saved.wallet.coins).toBe(0);
    finish(createPractice(activeBook(saved.textbook), 0, false));
    expect(saved.wallet.coins).toBe(16);
    finish(createPractice(activeBook(saved.textbook), 0, true, true));
    expect(pendingCount(activeBook(saved.textbook), 0)).toBe(0);
    expect(saved.wallet.coins).toBe(18);
    finish(createPractice(activeBook(saved.textbook), 0, true, false, group));
    expect(saved.wallet.coins).toBe(18);
  });
});
