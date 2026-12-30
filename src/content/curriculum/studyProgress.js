import { allowed, finishReview, recordMiss, reviewTargets } from './books.js';

export const questionNames = {
  listen: '听词选图', match: '看图选音', pet: '听短句选图', sentence: '听例句选图',
  clue: '听线索选图', example: '看图选例句', letter: '听词找字母',
  reply: '选择回应', ask: '找出问句',
};

export function studyStatus(book, index, setId = 'main') {
  return book.practice?.[index]?.[setId] || {};
}

export function canStudy(book, index, setId, retry) {
  if (!setId) return allowed(book, index, retry);
  const available = allowed(book, index, false) || allowed(book, index, true);
  return available && book.lessons[index].sets?.some(set => set.id === setId) &&
    Boolean(studyStatus(book, index, setId).done) === Boolean(retry);
}

export function pendingTargets(book, index, set) {
  if (!set) return reviewTargets(book, index);
  const { missed } = studyStatus(book, index, set.id);
  return Array.isArray(missed) ? set.words.map(w => w.en).filter(en => missed.includes(en)) : [];
}

export function pendingCount(book, index) {
  const sets = book.lessons[index].sets || [];
  return reviewTargets(book, index).length +
    sets.reduce((count, set) => count + pendingTargets(book, index, set).length, 0);
}

export function learnedCards(book, index) {
  const lesson = book.lessons[index];
  if (!lesson.sets) return index < book.completed ? lesson.targets.map(en => ({ en })) : [];
  const cards = new Map();
  if (index < book.completed) {
    for (const word of lesson.words) cards.set(word.id || word.en, word);
  }
  for (const set of lesson.sets || []) {
    if (set.kind === 'reply' || !studyStatus(book, index, set.id).done) continue;
    for (const word of set.words) cards.set(word.id, word);
  }
  return [...cards.values()];
}

function saveStatus(book, index, setId = 'main', status) {
  const lesson = { ...book.practice?.[index], [setId]: status };
  return { ...book, practice: { ...book.practice, [index]: lesson } };
}

// Store the last choice and count per question, never copies of the card library.
export function recordStudyMiss(book, session, answer, hinted, now = Date.now()) {
  const { index, setId, step, rounds, retry } = session;
  const round = rounds[step];
  if (session.textbookId !== book.textbookId || !canStudy(book, index, setId, retry) ||
      !round || answer === round.target || !round.choices.some(w => w.en === answer)) return book;
  const updated = setId ? book : recordMiss(book, index, round.target);
  if (!book.lessons[index].sets) return updated;
  const status = studyStatus(book, index, setId);
  const previous = status.errors?.[round.id];
  const detail = {
    type: round.type, target: round.target, answer, hinted, wrongAt: now,
    count: (previous?.count || 0) + 1, corrected: false,
  };
  const next = { ...status, errors: { ...status.errors, [round.id]: detail } };
  if (setId) {
    const missed = Array.isArray(status.missed) ? status.missed : [];
    next.missed = [...new Set([...missed, round.target])];
  }
  return saveStatus(updated, index, setId, next);
}

export function markCorrected(book, session) {
  const { index, setId, step, rounds } = session;
  const status = studyStatus(book, index, setId);
  const key = rounds[step].id;
  const detail = status.errors?.[key];
  if (!detail || detail.corrected) return book;
  const errors = { ...status.errors, [key]: { ...detail, corrected: true } };
  return saveStatus(book, index, setId, { ...status, errors });
}

export function finishStudy(book, session) {
  const { index, setId, retry, targets, missedAgain } = session;
  if (!setId) {
    return retry ? finishReview(book, index, targets, missedAgain) : { ...book, completed: index + 1 };
  }
  const status = studyStatus(book, index, setId);
  const missed = Array.isArray(status.missed)
    ? status.missed.filter(target => !retry || !targets.includes(target) || missedAgain.includes(target)) : [];
  return saveStatus(book, index, setId, { ...status, done: true, missed });
}

export function lessonErrors(book, index) {
  const lesson = book.lessons[index];
  const errors = [];
  for (const group of [lesson, ...(lesson.sets || [])]) {
    const status = studyStatus(book, index, group.id);
    const missed = group === lesson ? book.missedTargets?.[index] : status.missed;
    for (const detail of Object.values(status.errors || {})) {
      if (!detail || !Object.hasOwn(questionNames, detail.type)) continue;
      const card = group.words.find(w => w.en === detail.target);
      const choice = group.words.find(w => w.en === detail.answer);
      if (!card || !choice) continue;
      const prompts = {
        pet: lesson.patterns[0], sentence: card.sentence, clue: card.clue, reply: card.sentence,
        letter: card.example, match: card.zh, example: card.zh,
      };
      errors.push({ ...detail, card, choice, title: group.title, prompt: prompts[detail.type] || card.en,
        pending: Array.isArray(missed) && missed.includes(card.en) });
    }
  }
  return errors.sort((a, b) => b.wrongAt - a.wrongAt);
}
