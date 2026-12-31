import { grantCoins } from './progressSystem.js';
import { library, saveBook } from '../content/curriculum/library.js';
import { activeBook } from '../content/curriculum/books.js';
import { canStudy, finishStudy, mainCards, markCorrected, pendingCount, pendingTargets, recordStudyAnswer, roundKey, savePlace, studyStatus } from '../content/curriculum/studyProgress.js';

function shuffled(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createPractice(book, index, retry, mistakesOnly = false, setId, hints = true) {
  if (!canStudy(book, index, setId, retry) || (mistakesOnly && !retry)) return null;
  const lesson = book.lessons[index];
  const set = lesson.sets?.find(item => item.id === setId);
  const cards = set ? set.words : mainCards(lesson);
  const targets = mistakesOnly ? pendingTargets(book, index, set) : cards.map(w => w.en);
  if (!targets.length) return null;
  const rounds = [];
  function add(type, target, prompt = target) {
    const card = cards.find(w => w.en === target);
    const distractors = shuffled(cards.filter(w => w !== card)).slice(0, 3);
    const choices = type === 'teach' ? [] : shuffled([card, ...distractors]);
    rounds.push({ id: type + ':' + (card.id || target), type, target, card, prompt, choices });
  }
  targets.forEach(t => add('teach', t));
  const studyCards = cards.filter(w => targets.includes(w.en));
  if (set?.kind === 'reply') {
    shuffled(studyCards).forEach(w => add('reply', w.en, w.sentence));
    shuffled(studyCards).forEach(w => add('ask', w.en));
  } else if (set?.kind === 'use') {
    shuffled(studyCards).forEach(w => add('sentence', w.en, w.sentence));
    for (const word of shuffled(studyCards)) {
      if (word.example) add('letter', word.en, word.example);
      else if (hints) add('clue', word.en, word.clue);
      else add('example', word.en);
    }
  } else if (set?.kind === 'words') {
    shuffled(targets).forEach(t => add('listen', t));
    shuffled(targets).forEach(t => add('match', t));
  } else {
    // The pet's sentence also tests listening for its focus card.
    const listen = targets.filter(t => t !== lesson.focus || targets.length === 1);
    shuffled(listen).forEach(t => add('listen', t));
    if (lesson.focus) {
      shuffled(targets).forEach(t => add('match', t));
      if (targets.includes(lesson.focus)) add('pet', lesson.focus, lesson.patterns[0]);
    }
  }
  const session = { textbookId: book.textbookId, index, setId, retry, mistakesOnly, targets, rounds, step: 0, missedAgain: [] };
  const status = studyStatus(book, index, setId);
  const place = mistakesOnly ? status.correctionPlace : status.place;
  if (place?.retry !== Boolean(retry) || !Number.isInteger(place.step) || !rounds[place.step] ||
      !Array.isArray(place.order) || place.order.length !== rounds.length) return session;
  const byKey = new Map(rounds.map(r => [roundKey(r), r]));
  const byCard = new Map(cards.map(w => [w.id || w.en, w]));
  const restored = [];
  for (const [i, key] of place.order.entries()) {
    const round = byKey.get(key);
    if (!round || (i < targets.length) !== (round.type === 'teach')) return session;
    byKey.delete(key);
    const ids = place.options?.[i];
    if (Array.isArray(ids) && ids.length === round.choices.length && new Set(ids).size === ids.length) {
      const choices = ids.map(id => byCard.get(id));
      if (choices.every(Boolean) && choices.includes(round.card)) round.choices = choices;
    }
    restored.push(round);
  }
  const current = restored[place.step];
  const wrong = current.choices.find(w => w.en === place.wrong && w !== current.card);
  return { ...session, resumed: true, step: place.step, rounds: restored, hint: Boolean(place.hint),
    wrong: wrong?.en, missedAgain: targets.filter(t => place.missedAgain?.includes?.(t)) };
}

function rewardKey(book, index, setId, round) {
  const lesson = book.lessons[index];
  return setId
    ? JSON.stringify(['study', lesson.lessonId, setId, round.type === 'example' ? 'clue' : round.type, round.card.id])
    : JSON.stringify(['book', book.textbookId, lesson.lessonId || index, round.type, round.target]);
}

// Previous releases recorded each paid question but not the shuffled order.
// Recover the unanswered subset once, leaving completed groups and coins alone.
export function recoverBookPlaces(state, rewarded = []) {
  if (!Array.isArray(rewarded) || !rewarded.length) return state;
  const paid = new Set(rewarded);
  // Early versions didn't create a publicProgress entry until lesson one
  // was finished. A reward can be the only evidence that a book was opened.
  const paidBooks = new Set();
  for (const key of paid) {
    if (typeof key !== 'string' || !key.startsWith('["book",')) continue;
    try { paidBooks.add(JSON.parse(key)[1]); } catch { /* Ignore incomplete legacy keys. */ }
  }
  const activeId = state.activeId;
  let next = state;
  for (const { textbookId } of [...library, ...(state.books || [])]) {
    if (!paidBooks.has(textbookId) && !state.publicProgress?.[textbookId] &&
        !state.books?.some(b => b.textbookId === textbookId)) continue;
    let book = activeBook({ ...next, activeId: textbookId });
    if (!book) continue;
    const original = book;
    for (let i = 0; i <= book.completed && i < book.lessons.length; i++) {
      const lesson = book.lessons[i];
      for (const id of [undefined, ...(lesson.sets || []).map(s => s.id)]) {
        const status = studyStatus(book, i, id);
        if (status.place || status.done || (!id && i < book.completed)) continue;
        // Do not expose a lesson beyond a parent's limit. Its data is kept
        // here so the place will be available when the range is widened.
        const available = { ...book, location: Math.max(i, book.location) };
        const run = createPractice(available, i, false, false, id);
        if (!run) continue;
        const answered = [], remaining = [];
        for (const round of run.rounds) {
          if (round.type === 'teach') continue;
          (paid.has(rewardKey(book, i, id, round)) ? answered : remaining).push(round);
        }
        if (!answered.length || !remaining.length) continue;
        run.rounds = [...run.rounds.slice(0, run.targets.length), ...answered, ...remaining];
        const last = Math.max(0, ...Object.values(status.answers || {}).map(a => a.lastAt || 0));
        book = { ...savePlace(available, run, run.targets.length + answered.length, last), location: book.location };
      }
    }
    if (book !== original) next = saveBook({ ...next, activeId: textbookId }, book);
  }
  return next === state ? state : { ...next, activeId };
}

function validSession(book, session) {
  return book && book.textbookId === session.textbookId && canStudy(book, session.index, session.setId, session.retry);
}

export function completePractice(book, session) {
  if (!validSession(book, session) || session.step !== session.rounds.length - 1) return book;
  return finishStudy(book, session);
}

// Keep the original main-lesson reward keys for existing saves. Optional groups
// use their own stable IDs so a shuffled round or an interrupted run can't repay.
export function scoreBookAnswer(snapshot, session, now = Date.now()) {
  const { textbook, progress, wallet } = snapshot;
  const book = activeBook(textbook);
  const { index, retry, step, rounds, setId } = session;
  const round = rounds[step];
  if (!validSession(book, session) || !round || round.type === 'teach') return null;
  if (textbook.mode === 'review' && (!retry || index >= book.completed)) return null;

  const finished = step === rounds.length - 1;
  const corrected = recordStudyAnswer(markCorrected(book, session), session, now);
  const updated = finished ? completePractice(corrected, session) : savePlace(corrected, session, step + 1, now);
  const lesson = book.lessons[index];
  const key = ['book', book.textbookId, lesson.lessonId || index];
  const questionId = rewardKey(book, index, setId, round);
  const reviewId = JSON.stringify([...key, 'mistakes']);
  const newAnswer = !retry && !progress.rewardedQuestionIds.includes(questionId);
  const clearedMistakes = retry && finished && pendingCount(book, index) > 0 && pendingCount(updated, index) === 0;
  const reviewBonus = clearedMistakes && !progress.claimedLessonRewards.includes(reviewId);
  const bonus = updated.completed > book.completed ? 8 : reviewBonus ? 2 : 0;
  const amount = Number(newAnswer) + bonus;
  const feedback = [];
  if (newAnswer) feedback.push('答对了 +1 金币');
  if (bonus) feedback.push((retry ? '错题复习' : '首通') + ' +' + bonus + ' 金币');
  if (!feedback.length) feedback.push(retry ? '复习答对了' : '答对了 · 本题已领过金币');
  return {
    message: feedback.join(' · '),
    snapshot: {
      ...snapshot,
      textbook: updated !== book ? saveBook(textbook, updated) : textbook,
      wallet: amount ? grantCoins(wallet, amount, now).wallet : wallet,
      progress: {
        ...progress,
        rewardedQuestionIds: newAnswer ? [...progress.rewardedQuestionIds, questionId] : progress.rewardedQuestionIds,
        claimedLessonRewards: reviewBonus ? [...progress.claimedLessonRewards, reviewId] : progress.claimedLessonRewards,
      },
    },
  };
}
