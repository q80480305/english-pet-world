import { allowed, finishReview, reviewTargets } from '../content/curriculum/books.js';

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
