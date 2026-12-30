// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { activeBook } from './books.js';
import { initialCourse, library, saveBook, selectBook } from './library.js';
import { currentReport, filterLessons, learningReports } from './learningReport.js';
import { recordStudyMiss } from './studyProgress.js';
import { demoCurriculum } from '../demoCurriculum.js';
import { createPractice, scoreBookAnswer } from '../../game/bookPractice.js';
import { createInitialProgress } from '../../game/progressSystem.js';

function start() {
  return { textbook: initialCourse(), progress: createInitialProgress(), wallet: { coins: 0 } };
}

function play(snapshot, session, assisted = () => false) {
  let result = snapshot;
  for (let i = session.targets.length; i < session.rounds.length; i++) {
    result = scoreBookAnswer(result, { ...session, step: i, assisted: assisted(session.rounds[i]) }, 1500 + i).snapshot;
  }
  return JSON.parse(JSON.stringify(result));
}

function current({ textbook, progress }) {
  return currentReport(learningReports(textbook, progress), textbook);
}

describe('read-only family learning reports', () => {
  it('covers the entire library before any lesson is unlocked, without seeding a save', () => {
    const state = initialCourse();
    const before = JSON.stringify(state);
    const reports = learningReports(state);
    expect(reports.filter(r => r.kind === 'public')).toHaveLength(8);
    expect(reports.filter(r => r.book).flatMap(r => r.lessons)).toHaveLength(77);
    expect(reports.reduce((n, r) => n + r.groups, 0)).toBe(480);
    for (const r of reports.filter(r => r.book)) {
      expect(r.practiced).toBe(0);
      expect(r.lessons.map(l => l.groups.flatMap(g => g.items.map(item => item.word.en))))
        .toEqual(r.book.lessons.map(l => [...l.targets, ...l.sets.flatMap(s => s.words.map(w => w.en))]));
      const last = r.book.lessons.at(-1);
      const card = last.sets.at(-1).words[0];
      expect(filterLessons(r, card.en.toUpperCase(), 'fresh').at(-1).source).toBe(last);
      expect(filterLessons(r, card.zh).at(-1).source).toBe(last);
      const scene = r.book.lessons.find(l => l.opening);
      expect(filterLessons(r, scene.opening.lines[0].en).some(l => l.source === scene)).toBe(true);
    }
    expect(JSON.stringify(state)).toBe(before);
  });

  it('separates completion, assistance, old records and independent answers per edition', () => {
    const initial = start();
    const book = activeBook(initial.textbook);
    const run = createPractice(book, 0, false);
    const first = run.rounds[run.targets.length];
    const saved = play(initial, run, round => round.target === first.target && round.type === first.type);
    const report = current(saved);
    expect(report.completed).toBe(1);
    expect(report.completedGroups).toBe(0);
    expect(report.counts.mastered).toBe(run.targets.length - 1);
    expect(report.counts.practicing).toBe(1);
    expect(filterLessons(report, '', 'practicing')[0].groups[0].items[0].answer).toMatchObject({ correct: 2, assisted: 1 });
    const other = selectBook(saved.textbook, library[1].textbookId);
    expect(current({ textbook: other }).practiced).toBe(0);
    expect(learningReports(other)[0].counts).toEqual(report.counts);

    const old = saveBook(initial.textbook, { ...book, completed: 1, mistakes: [0] });
    const legacy = current({ textbook: old });
    expect(legacy.counts.learned).toBe(run.targets.length);
    expect(legacy.counts.mastered).toBe(0);
    expect(legacy.reviewLessons).toBe(1);
    expect(filterLessons(legacy, '', 'review')[0].reviewLesson).toBe(true);
  });

  it('reports attempts before the first correction, scoped to a single group', () => {
    const { textbook } = start();
    const book = activeBook(textbook);
    const group = 'words-cheek-chin-eyebrow-tongue';
    const run = createPractice(book, 0, false, false, group);
    const step = run.targets.length;
    const round = run.rounds[step];
    const choice = round.choices.find(w => w.en !== round.target);
    const miss = recordStudyMiss(book, { ...run, step }, choice.en, false, 200);
    const again = recordStudyMiss(miss, { ...run, step }, choice.en, true, 300);
    const report = current({ textbook: saveBook(textbook, again) });
    expect(report).toMatchObject({ practiced: 1, cards: 0, lastAt: 300, counts: { review: 1 } });
    const [{ groups }] = filterLessons(report, round.card.zh);
    expect(groups.map(g => g.id)).toEqual([group, 'use-cheek-chin-eyebrow-tongue']);
    expect(groups.flatMap(g => g.items.map(i => i.word.en))).toEqual([round.target, round.target]);
    expect(groups[0].items[0].answer).toMatchObject({ correct: 0, wrong: 2, lastAt: 300 });
    expect(groups[1].items[0].level).toBe('fresh');
    expect(groups[1].items[0].answer).toBeUndefined();
  });

  it('prefers exact bilingual card hits over mentions in the same lesson', () => {
    const report = current(start());
    for (const term of ['眉毛', 'EYEBROW', '  eyebrow ', '舌头', '下巴', '脸颊', 'apple', '苹果']) {
      const first = filterLessons(report, term).find(l => l.index === (['apple','苹果'].includes(term) ? 6 : 0));
      const words = first.groups.flatMap(g => g.items.map(i => i.word));
      expect(words).toHaveLength(2);
      expect(words.every(w => [w.zh, w.en].includes(term.trim().toLowerCase()))).toBe(true);
    }
  });

  it('does not count repeated partial runs as independent mastery, or lose incomplete mistakes', () => {
    let saved = start();
    const run = createPractice(activeBook(saved.textbook), 0, false);
    const session = { ...run, step: run.targets.length };
    for (let turn = 0; turn < 2; turn++) saved = scoreBookAnswer(saved, session).snapshot;
    const round = run.rounds[session.step];
    const record = current(saved);
    expect(record.completed).toBe(0);
    expect(record.practiced).toBe(1);
    expect(record.counts.mastered).toBe(0);
    const miss = recordStudyMiss(activeBook(saved.textbook), session, round.choices.find(w => w !== round.card).en, false);
    const pending = current({ textbook: saveBook(saved.textbook, miss) });
    expect(pending.counts.review).toBe(1);
    expect(pending.lessons[0].errors[0].pending).toBe(true);
    expect(filterLessons(pending, '', 'review')[0].groups[0].items[0].word.en).toBe(round.target);
  });

  it('keeps group mistakes pending after correction and clears them only after a successful review', () => {
    let saved = start();
    const book = activeBook(saved.textbook);
    const run = createPractice(book, 0, false, false, 'reply');
    const step = run.targets.length;
    const round = run.rounds[step];
    const distractor = round.choices.find(w => w.en !== round.target);
    const missed = recordStudyMiss(book, { ...run, step }, distractor.en, false, 1200);
    saved = play({ ...saved, textbook: saveBook(saved.textbook, missed) }, run, r => r === round);
    const report = current(saved);
    expect(report).toMatchObject({ completed: 0, completedGroups: 1, counts: { review: 1 } });
    expect(report.lessons[0].errors[0]).toMatchObject({ groupId: 'reply', pending: true, corrected: true, answer: distractor.en });
    expect(filterLessons(report, '', 'review')[0].groups.map(g => g.id)).toEqual(['reply']);
    const retry = createPractice(activeBook(saved.textbook), 0, true, true, 'reply');
    const cleared = play(saved, retry);
    const reviewed = current(cleared);
    expect(reviewed.counts).toMatchObject({ mastered: run.targets.length, review: 0 });
    expect(reviewed.lessons[0].errors[0].pending).toBe(false);
    expect(reviewed.completed).toBe(0);
    const again = createPractice(activeBook(cleared.textbook), 0, true, false, 'reply');
    const withHelp = play(cleared, again, () => true);
    expect(current(withHelp).counts.mastered).toBe(0);
    expect(withHelp.wallet.coins).toBe(cleared.wallet.coins);
  });

  it('uses preschool progress in preschool mode and keeps free activities separate', () => {
    const text = { ...initialCourse(), mode: 'preschool' };
    const first = demoCurriculum.lessons[0];
    const [a, b] = first.newVocabularyIds;
    const progress = { completedLessonIds: [first.id], vocabulary: {
      [a]: { state: 'mastered', correctCount: 4 }, [b]: { state: 'practicing' },
    }, mistakes: [{ vocabularyIds: [b], resolved: false }] };
    const reports = learningReports(text, progress);
    expect(currentReport(reports, text)).toMatchObject({ kind: 'preschool', completed: 1, counts: { mastered: 1, review: 1 } });
    expect(currentReport(reports, { ...text, mode: 'extension' })).toMatchObject({ kind: 'extension', practiced: 0 });
    expect(reports[0].practiced).toBe(0);
  });

  it('keeps verified local lessons, including phrases and phonics, separate from drafts', () => {
    const local = { textbookId: 'local', candidateId: 'family_cambridge', completed: 0, location: 0,
      metadata: { title: '本机课程', bookLevel: '第一册' }, needs_parent_verification: false, mistakes: [],
      lessons: [{ unitId: 'U1', unitTitle: '活动', title: '体验', lessonId: 'one',
        words: [{ en: 'pen', zh: '笔' }], targets: ['pen', 'a pen', 'P'], patterns: ['a pen'], phonics: ['P'] }] };
    const textbook = { books: [local, { ...local, textbookId: 'draft', needs_parent_verification: true }],
      activeId: local.textbookId, mode: 'school' };
    const records = learningReports(textbook);
    expect(records.some(r => r.id === 'draft')).toBe(false);
    expect(currentReport(records, textbook).counts.fresh).toBe(3);
    const run = createPractice(local, 0, false);
    const step = run.rounds.findIndex(r => r.type === 'listen' && r.target === 'a pen');
    const miss = recordStudyMiss(local, { ...run, step }, 'P', false, 1500);
    const record = current({ textbook: saveBook(textbook, miss) });
    expect(record.lessons[0].errors[0]).toMatchObject({
      groupId: 'main', pending: true, card: { en: 'a pen' }, choice: { en: 'P' },
    });
    const first = play({ ...start(), textbook }, run);
    expect(current(first).counts.practicing).toBe(3);
    const again = play(first, createPractice(activeBook(first.textbook), 0, true));
    expect(current(again).counts.mastered).toBe(3);
  });
});
