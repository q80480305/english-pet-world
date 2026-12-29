import { grantCoins } from './progressSystem.js';
import { saveBook } from '../content/curriculum/library.js';
import { activeBook, allowed, finishReview, reviewTargets } from '../content/curriculum/books.js';

function shuffled(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createPractice(book, index, retry, mistakesOnly = false) {
  if (!allowed(book, index, retry)) return null;
  const lesson = book.lessons[index];
  const targets = [...new Set(mistakesOnly ? reviewTargets(book, index) : lesson.targets)];
  if (!targets.length) return null;
  const cards = [...new Set(lesson.targets)].map(en => lesson.words.find(w => w.en === en) || { en, zh: en });
  const rounds = [];
  function add(type, target, prompt = target) {
    const card = cards.find(w => w.en === target);
    const distractors = shuffled(cards.filter(w => w !== card)).slice(0, 3);
    rounds.push({ type, target, card, prompt, choices: type === 'teach' ? [] : shuffled([card, ...distractors]) });
  }
  targets.forEach(t => add('teach', t));
  // The pet's sentence also tests listening for its focus card.
  const listen = targets.filter(t => t !== lesson.focus || targets.length === 1);
  shuffled(listen).forEach(t => add('listen', t));
  if (lesson.focus) {
    shuffled(targets).forEach(t => add('match', t));
    if (targets.includes(lesson.focus)) add('pet', lesson.focus, lesson.patterns[0]);
  }
  return { index, retry, targets, rounds, step: 0, missedAgain: [] };
}

export function completePractice(book, session) {
  const { index, step, rounds, retry, targets, missedAgain } = session;
  if (!allowed(book, index, retry) || step !== rounds.length - 1) return book;
  return retry ? finishReview(book, index, targets, missedAgain) : { ...book, completed: index + 1 };
}

// An answer's identity must survive shuffled questions and choices, even after a reload.
export function scoreBookAnswer(snapshot, session, now = Date.now()) {
  const { textbook, progress, wallet } = snapshot;
  const book = activeBook(textbook);
  const { index, retry, step, rounds } = session;
  const round = rounds[step];
  if (!book || !allowed(book, index, retry) || !round || round.type === 'teach') return null;

  const finished = step === rounds.length - 1;
  const updated = finished ? completePractice(book, session) : book;
  const lesson = book.lessons[index];
  const key = ['book', book.textbookId, lesson.lessonId || index];
  const questionId = JSON.stringify([...key, round.type, round.target]);
  const reviewId = JSON.stringify([...key, 'mistakes']);
  const newAnswer = !retry && !progress.rewardedQuestionIds.includes(questionId);
  const clearedMistakes = retry && finished && reviewTargets(book, index).length > 0 &&
    reviewTargets(updated, index).length === 0;
  const reviewBonus = clearedMistakes && !progress.claimedLessonRewards.includes(reviewId);
  const bonus = updated.completed > book.completed ? 8 : reviewBonus ? 2 : 0;
  const amount = Number(newAnswer) + bonus;
  const grant = grantCoins(wallet, amount, now);
  const answerCoins = newAnswer && grant.earned ? 1 : 0;
  const bonusCoins = grant.earned - answerCoins;
  const feedback = [];
  if (answerCoins) feedback.push('答对了 +1 金币');
  if (bonusCoins) feedback.push((retry ? '错题复习' : '首通') + ' +' + bonusCoins + ' 金币');
  if (grant.earned < amount) feedback.push('今天的金币已领满');
  if (!feedback.length) feedback.push(retry ? '复习答对了' : '答对了 · 本题已领过金币');
  return {
    message: feedback.join(' · '),
    snapshot: {
      ...snapshot,
      textbook: finished ? saveBook(textbook, updated) : textbook,
      wallet: grant.earned ? grant.wallet : wallet,
      progress: {
        ...progress,
        rewardedQuestionIds: answerCoins ? [...progress.rewardedQuestionIds, questionId] : progress.rewardedQuestionIds,
        claimedLessonRewards: reviewBonus && bonusCoins ? [...progress.claimedLessonRewards, reviewId] : progress.claimedLessonRewards,
      },
    },
  };
}
