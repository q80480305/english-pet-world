import { grantCoins } from './progressSystem.js';
import { saveBook } from '../content/curriculum/library.js';
import { activeBook } from '../content/curriculum/books.js';
import { canStudy, finishStudy, markCorrected, pendingCount, pendingTargets } from '../content/curriculum/studyProgress.js';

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
  const cards = set ? set.words : [...new Set(lesson.targets)].map(en => lesson.words.find(w => w.en === en) || { en, zh: en });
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
  return { textbookId: book.textbookId, index, setId, retry, targets, rounds, step: 0, missedAgain: [] };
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
  const corrected = markCorrected(book, session);
  const updated = finished ? completePractice(corrected, session) : corrected;
  const lesson = book.lessons[index];
  const key = ['book', book.textbookId, lesson.lessonId || index];
  const questionId = setId
    ? JSON.stringify(['study', lesson.lessonId, setId, round.type === 'example' ? 'clue' : round.type, round.card.id])
    : JSON.stringify([...key, round.type, round.target]);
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
