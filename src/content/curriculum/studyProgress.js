import { allowed, finishReview, recordMiss } from './books.js';

export const questionNames = {
  listen: '听词选图', match: '看图选音', pet: '听短句选图', sentence: '听例句选图',
  clue: '听线索选图', example: '看图选例句', letter: '听词找字母',
  reply: '选择回应', ask: '找出问句',
};

export function studyStatus(book, index, setId = 'main') {
  return book.practice?.[index]?.[setId] || {};
}

// Local editions can also test a sentence or sound without a picture card.
export function mainCards(lesson) {
  return [...new Set(lesson.targets)].map(en =>
    lesson.words.find(word => word.en === en) || { en, zh: en });
}

export function canStudy(book, index, setId, retry) {
  if (!setId) return allowed(book, index, retry);
  const available = allowed(book, index, false) || allowed(book, index, true);
  return available && book.lessons[index].sets?.some(set => set.id === setId) &&
    Boolean(studyStatus(book, index, setId).done) === Boolean(retry);
}

export function pendingTargets(book, index, set) {
  // Include interrupted practice here. canStudy still gates the actual retry.
  const missed = set ? studyStatus(book, index, set.id).missed : book.missedTargets?.[index];
  if (!Array.isArray(missed) || !missed.length) return [];
  const targets = set ? set.words.map(w => w.en) : book.lessons[index].targets;
  return targets.filter(en => missed.includes(en));
}

export function needsWholeReview(book, index) {
  return Boolean(book.mistakes?.includes(index) && !book.missedTargets?.[index]?.length);
}

export function pendingCount(book, index) {
  const sets = book.lessons[index].sets || [];
  return pendingTargets(book, index).length + Number(needsWholeReview(book, index)) +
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

// The English-only variant of a clue occupies the same slot in a practice.
export function roundKey(round) {
  return (round.type === 'example' ? 'clue' : round.type) + ':' + (round.card.id || round.target);
}

// Keep only references to this edition's cards. Review never replaces the
// original completion, and a short error review has its own place marker.
export function savePlace(book, session, step = session.step, now = Date.now()) {
  const { index, setId, retry, rounds, mistakesOnly, missedAgain } = session;
  if (session.textbookId !== book.textbookId || !canStudy(book, index, setId, retry) || !rounds[step]) return book;
  const status = studyStatus(book, index, setId);
  const place = {
    step, retry: Boolean(retry), updatedAt: now,
    order: rounds.map(roundKey),
    options: rounds.map(r => r.choices.map(w => w.id || w.en)),
    missedAgain, hint: step === session.step && Boolean(session.hint),
    wrong: step === session.step ? session.wrong : undefined,
  };
  return saveStatus(book, index, setId, {
    ...status, [mistakesOnly ? 'correctionPlace' : 'place']: place,
  });
}

export function questionProgress(book, index, set) {
  const lesson = book.lessons[index];
  const status = studyStatus(book, index, set?.id);
  const done = set ? Boolean(status.done) : index < book.completed;
  const cards = set ? set.words.length : new Set(lesson.targets).size;
  const total = cards * (set || lesson.focus ? 2 : 1);
  const place = status.place;
  const resumable = place?.retry === done && place.order?.length === cards + total &&
    Number.isInteger(place.step) && place.step >= 0 && place.step < cards + total;
  const answered = resumable ? Math.max(0, place.step - cards) : 0;
  return { done, resumable, answered, completed: done ? total : answered, total,
    label: done ? '已完成' : resumable ? '进行中' : '未完成' };
}

// Keep evidence in the same edition / lesson / group as the exercise, never in
// the coin ledger. A hint or correction still counts as practice.
export function recordStudyAnswer(book, session, now) {
  const { index, setId, rounds, step, assisted } = session;
  const { card, target, type } = rounds[step];
  const status = studyStatus(book, index, setId);
  const key = card.id || target;
  const previous = status.answers?.[key];
  const clean = previous?.clean || [];
  const answer = {
    correct: (previous?.correct || 0) + 1,
    assisted: (previous?.assisted || 0) + Number(Boolean(assisted)),
    // Imported lessons only have one question type, once per practice.
    clean: assisted ? [] : book.lessons[index].sets
      ? [...new Set([...clean, type])] : [...clean, type].slice(-2),
    lastAt: now,
  };
  return saveStatus(book, index, setId, {
    ...status, answers: { ...status.answers, [key]: answer },
  });
}

// Store the last choice and count per question, never copies of the card library.
export function recordStudyMiss(book, session, answer, hinted, now = Date.now()) {
  const { index, setId, step, rounds, retry } = session;
  const round = rounds[step];
  if (session.textbookId !== book.textbookId || !canStudy(book, index, setId, retry) ||
      !round || answer === round.target || !round.choices.some(w => w.en === answer)) return book;
  const updated = setId ? book : recordMiss(book, index, round.target);
  const status = studyStatus(book, index, setId);
  const previous = status.errors?.[round.id];
  const detail = {
    type: round.type, target: round.target, answer, hinted, wrongAt: now,
    count: (previous?.count || 0) + 1, corrected: false,
  };
  const next = { ...status, errors: { ...status.errors, [round.id]: detail } };
  const key = round.card.id || round.target;
  if (status.answers?.[key]) {
    next.answers = { ...status.answers, [key]: { ...status.answers[key], clean: [] } };
  }
  if (setId) {
    const missed = Array.isArray(status.missed) ? status.missed : [];
    next.missed = [...new Set([...missed, round.target])];
  }
  return saveStatus(updated, index, setId, next);
}

export function markCorrected(book, session) {
  const { index, setId, step, rounds } = session;
  const status = studyStatus(book, index, setId);
  if (!status.errors) return book;
  const round = rounds[step];
  // A parent can switch hints after a miss. Both variants share a saved
  // question, but each record must retain its actual prompt and selection.
  const keys = ['clue', 'example'].includes(round.type)
    ? [roundKey(round), 'example:' + round.card.id]
    : [round.id];
  const pending = keys.filter(key => status.errors[key] && !status.errors[key].corrected);
  if (!pending.length) return book;
  const errors = { ...status.errors };
  for (const key of pending) errors[key] = { ...errors[key], corrected: true };
  return saveStatus(book, index, setId, { ...status, errors });
}

export function finishStudy(book, session) {
  const { index, setId, retry, targets, missedAgain } = session;
  const status = { ...studyStatus(book, index, setId) };
  if (!session.mistakesOnly) delete status.place;
  // A full review can change which targets are eligible for a short retry.
  delete status.correctionPlace;
  book = saveStatus(book, index, setId, status);
  if (!setId) {
    return retry ? finishReview(book, index, targets, missedAgain) : { ...book, completed: index + 1 };
  }
  const missed = Array.isArray(status.missed)
    ? status.missed.filter(target => !retry || !targets.includes(target) || missedAgain.includes(target)) : [];
  return saveStatus(book, index, setId, { ...status, done: true, missed });
}

export function lessonErrors(book, index) {
  const lesson = book.lessons[index];
  const errors = [];
  for (const group of [lesson, ...(lesson.sets || [])]) {
    const groupId = group === lesson ? 'main' : group.id;
    const status = studyStatus(book, index, groupId);
    if (!status.errors) continue;
    const choices = group === lesson ? mainCards(lesson) : group.words;
    const missed = group === lesson ? book.missedTargets?.[index] : status.missed;
    for (const detail of Object.values(status.errors)) {
      if (!detail || !Object.hasOwn(questionNames, detail.type)) continue;
      const card = choices.find(w => w.en === detail.target);
      const choice = choices.find(w => w.en === detail.answer);
      if (!card || !choice) continue;
      const prompts = {
        pet: lesson.patterns[0], sentence: card.sentence, clue: card.clue, reply: card.sentence,
        letter: card.example, match: card.zh, example: card.zh,
      };
      errors.push({ ...detail, groupId,
        card, choice, title: group.title, prompt: prompts[detail.type] || card.en,
        pending: Array.isArray(missed) && missed.includes(card.en) });
    }
  }
  return errors.sort((a, b) => b.wrongAt - a.wrongAt);
}
