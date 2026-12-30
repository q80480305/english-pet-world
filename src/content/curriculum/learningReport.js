import { careActivities, demoCurriculum } from '../demoCurriculum.js';
import { library, publicBook, courseTitle } from './library.js';
import { learnedCards, lessonErrors, mainCards, needsWholeReview, pendingTargets, studyStatus } from './studyProgress.js';

export const levelNames = {
  review: '待复习', practicing: '练习中', mastered: '初步掌握', learned: '已学待确认', fresh: '未练习',
};

function countLevels(items) {
  const counts = { review: 0, practicing: 0, mastered: 0, learned: 0, fresh: 0 };
  for (const item of items) counts[item.level]++;
  return counts;
}

// One item is one target in a particular lesson and practice group. Listening,
// using a word in a sentence and replying in a conversation have separate records.
function textbookGroup(book, index, errors, set) {
  const lesson = book.lessons[index];
  const id = set?.id || 'main';
  const status = studyStatus(book, index, id);
  const done = set ? Boolean(status.done) : index < book.completed;
  const pending = pendingTargets(book, index, set);
  const words = set ? set.words : mainCards(lesson);
  const items = words.map(word => {
    const record = status.answers?.[word.id || word.en];
    const mistakes = errors.filter(e => e.groupId === id && e.target === word.en);
    // A child may leave immediately after a miss, before the first correct answer.
    const answer = mistakes.length ? {
      correct: 0, ...record, wrong: mistakes.reduce((total, e) => total + e.count, 0),
      lastAt: Math.max(record?.lastAt || 0, mistakes[0].wrongAt || 0),
    } : record;
    const missed = pending.includes(word.en);
    const level = missed ? 'review'
      : done && answer?.clean?.length >= 2 ? 'mastered'
      : record ? 'practicing' : done ? 'learned' : 'fresh';
    return { word, level, answer };
  });
  return { id, title: set?.title || '主课', kind: set?.kind || 'main', done, items };
}

function lessonReport(index, title, subtitle, groups, extra) {
  const items = groups.flatMap(group => group.items);
  const counts = countLevels(items);
  return { index, title, subtitle, groups, counts, done: groups[0].done,
    started: items.length > counts.fresh, ...extra };
}

function summarize(report) {
  const groups = report.lessons.flatMap(lesson => lesson.groups);
  const items = groups.flatMap(group => group.items);
  const optional = groups.filter(group => group.kind !== 'main');
  const counts = countLevels(items);
  return {
    ...report, counts, practiced: items.length - counts.fresh,
    completed: report.lessons.filter(l => l.done).length,
    reviewLessons: report.lessons.filter(l => l.reviewLesson).length,
    groups: optional.length, completedGroups: optional.filter(group => group.done).length,
    lastAt: items.reduce((time, item) => Math.max(time, item.answer?.lastAt || 0), 0),
  };
}

function textbookReport(book) {
  const lessons = book.lessons.map((lesson, index) => {
    const errors = lessonErrors(book, index);
    const groups = [textbookGroup(book, index, errors),
      ...(lesson.sets || []).map(set => textbookGroup(book, index, errors, set))];
    const title = lesson.opening?.title || lesson.title;
    return lessonReport(index, title, [courseTitle(lesson), lesson.section].filter(Boolean).join(' · '), groups, {
      source: lesson, errors,
      current: index === book.completed, limited: index > book.location && index >= book.completed,
      // Older saves can flag a whole lesson without identifying a particular word.
      reviewLesson: needsWholeReview(book, index),
    });
  });
  const cards = book.lessons.flatMap((_, i) => learnedCards(book, i));
  const units = new Set(book.lessons.slice(0, book.completed).map(l => l.unitId)
    .filter(id => !['W', 'R'].includes(id) && !book.lessons.slice(book.completed).some(l => l.unitId === id)));
  return summarize({
    id: book.textbookId, kind: book.sourceStatus === 'PUBLIC_TOPIC_PRACTICE' ? 'public' : 'local',
    title: book.metadata.title, subtitle: book.metadata.bookLevel, book, lessons,
    cards: new Set(cards.map(w => w.id || w.en)).size, units: units.size,
  });
}

function preschoolReport(progress) {
  const missed = new Set((progress.mistakes || []).filter(m => !m.resolved).flatMap(m => m.vocabularyIds || []));
  const queued = new Set((progress.reviewQueue || []).map(q => q.vocabularyId));
  const lessons = demoCurriculum.lessons.map((lesson, index) => {
    const done = Boolean(progress.completedLessonIds?.includes(lesson.id));
    const items = lesson.teachingWords.map(word => {
      const record = progress.vocabulary?.[word.id];
      const level = missed.has(word.id) || queued.has(word.id) ? 'review'
        : record?.state === 'mastered' ? 'mastered'
        : record ? 'practicing' : done ? 'learned' : 'fresh';
      const answer = record && {
        correct: record.correctCount || 0, wrong: record.wrongCount || 0, lastAt: record.lastSeenAt,
      };
      return { word, level, answer };
    });
    return lessonReport(index, lesson.titleZh, lesson.title, [{ id: 'main', title: '启蒙词卡', kind: 'main', done, items }], {
      source: lesson, questions: demoCurriculum.questions.filter(q => q.lessonId === lesson.id),
    });
  });
  return summarize({ id: 'preschool', kind: 'preschool', title: '学前听说预备', subtitle: '3–6 岁', lessons });
}

function extensionReport() {
  const items = Object.values(demoCurriculum.vocabulary).filter(word => word.isExtension)
    .map(word => ({ word, level: 'fresh' }));
  const group = { id: 'main', kind: 'main', title: '拓展词卡', items };
  return summarize({ id: 'extension', kind: 'extension', title: '宠物拓展', subtitle: '自由探索',
    lessons: [lessonReport(0, '宠物照护与装扮', '拓展词卡与互动', [group], { activities: careActivities })] });
}

// Read from every edition's own save. Browsing must never call selectBook/saveBook.
export function learningReports(state = {}, progress = {}) {
  const books = library.map(b => publicBook(state, b.textbookId));
  const local = (state.books || []).filter(b => b.needs_parent_verification === false &&
    b.lessons?.length && !books.some(publicEdition => publicEdition.textbookId === b.textbookId));
  return [...books, ...local].map(textbookReport).concat(preschoolReport(progress), extensionReport());
}

export function currentReport(reports, state = {}) {
  const id = ['preschool', 'extension'].includes(state.mode) ? state.mode : state.activeId;
  return reports.find(report => report.id === id) || reports.find(report => report.kind === 'preschool');
}

function matches(values, query) {
  return values.some(value => typeof value === 'string' && value.toLowerCase().includes(query));
}

function exactWord(word, query) {
  return word.en.toLowerCase() === query || word.zh?.toLowerCase() === query;
}

// Keep the complete lesson context for a heading match, and just the matching
// targets for a word/phrase search. Filters apply to items, not completion flags.
export function filterLessons(report, search = '', level = '') {
  const query = search.trim().toLowerCase();
  if (!query && !level) return report.lessons;
  return report.lessons.flatMap(lesson => {
    const { source } = lesson;
    // A word also appears in generated group titles, dialogues and other
    // cards' clues. Prefer the actual card within a matching lesson.
    const exact = query && lesson.groups.some(g => g.items.some(i => exactWord(i.word, query)));
    const wholeLesson = !query || matches([lesson.title, lesson.subtitle, source?.title, source?.unitId,
      source?.pattern, ...(source?.patterns || []), ...(source?.phonics || []), source?.phonicsTarget,
      ...(source?.opening?.lines || []).flatMap(line => [line.en, line.zh]),
      ...(lesson.questions || []).flatMap(q => [q.prompt.en, q.prompt.zh]),
      ...(lesson.activities || []).flatMap(a => [a.en, a.zh, a.line, a.prompt, a.actionPrompt, a.response])], query);
    const groups = lesson.groups.flatMap(group => {
      const all = wholeLesson || matches([group.title.split(' · ')[0]], query);
      const items = group.items.filter(({ level: status, word }) =>
        (!level || status === level) && (exact ? exactWord(word, query) : all || matches([word.en, word.zh, word.sentence,
          word.translation, word.example, word.clue], query)));
      return items.length ? [{ ...group, items }] : [];
    });
    return groups.length || (level === 'review' && lesson.reviewLesson && wholeLesson)
      ? [{ ...lesson, groups }] : [];
  });
}
