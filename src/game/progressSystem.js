import { questions as demoQuestions } from '../content/demoCurriculum.js';

const REVIEW_INTERVALS_MS = [0, 15 * 60 * 1000, 24 * 60 * 60 * 1000, 3 * 24 * 60 * 60 * 1000, 7 * 24 * 60 * 60 * 1000, 14 * 24 * 60 * 60 * 1000];
const QUESTION_EASE_ORDER = {
  listen_pick: 0, look_listen: 0, speak_repeat: 0,
  match: 1, find_it: 1, action_game: 1,
  sort: 2, count_choose: 2, odd_one_out: 2, sentence_builder: 2, phonics_sound: 2,
  story_check: 3,
};
export const DAILY_COIN_CAP = 70;
export const CARE_REWARD_COOLDOWN_MS = 15 * 60 * 1000;

export function createInitialProgress() {
  return {
    completedLessonIds: [],
    claimedLessonRewards: [],
    rewardedQuestionIds: [],
    currentLessonId: null,
    currentSession: null,
    vocabulary: {},
    mistakes: [],
    reviewQueue: [],
    sessionId: 0,
    questionAttempts: {},
    careRewardAt: {},
    skillPerformance: {},
  };
}

export function beginLearningSession(progress) {
  const next = structuredClone(progress);
  next.sessionId = (Number(next.sessionId) || 0) + 1;
  return next;
}

export function grantCoins(wallet, amount, now = Date.now()) {
  const dayKey = new Date(now).toISOString().slice(0, 10);
  const todayEarned = wallet.dayKey === dayKey ? Number(wallet.todayEarned || 0) : 0;
  const earned = Math.max(0, Math.min(Math.floor(amount), DAILY_COIN_CAP - todayEarned));
  return {
    earned,
    wallet: {
      ...wallet,
      coins: (Number(wallet.coins) || 0) + earned,
      earnedTotal: (Number(wallet.earnedTotal) || 0) + earned,
      dayKey,
      todayEarned: todayEarned + earned,
    },
  };
}

export function recordAnswer(progress, question, { correct, hinted = false, selectedOption = null, now = Date.now() }) {
  const next = structuredClone(progress);
  const vocabularyIds = question.vocabularyIds?.length ? question.vocabularyIds : [question.id];
  for (const vocabularyId of vocabularyIds) {
    const current = next.vocabulary[vocabularyId] || {
      id: vocabularyId, state: 'new', correctCount: 0, wrongCount: 0,
      correctSessions: [], questionTypes: [], promptedCorrectCount: 0,
      reviewLevel: 0, nextReviewAt: now, lastSeenAt: now,
    };
    current.lastSeenAt = now;
    current.questionTypes = [...new Set([...current.questionTypes, question.type])];

    if (correct) {
      current.correctCount += 1;
      if (!hinted) current.promptedCorrectCount += 1;
      current.correctSessions = [...new Set([...current.correctSessions, next.sessionId])];
      current.reviewLevel = Math.min(5, current.reviewLevel + 1);
      current.nextReviewAt = now + REVIEW_INTERVALS_MS[current.reviewLevel];
      current.state = current.correctCount >= 3 && current.correctSessions.length >= 2 && current.questionTypes.length >= 2 && current.promptedCorrectCount >= 1
        ? 'mastered'
        : current.correctCount >= 2 ? 'practicing' : 'learning';
    } else {
      current.wrongCount += 1;
      current.reviewLevel = 0;
      current.nextReviewAt = now;
      current.state = current.correctCount > 0 ? 'practicing' : 'learning';
    }
    next.vocabulary[vocabularyId] = current;
  }

  if (correct) {
    const targetIds = new Set(vocabularyIds);
    const resolvedVocabularyIds = new Set(vocabularyIds);
    for (const mistake of next.mistakes) {
      if (mistake.resolved || !mistake.vocabularyIds?.some((id) => targetIds.has(id))) continue;
      Object.assign(mistake, { resolved: true, resolvedAt: now, reviewLevel: 1, nextReviewAt: now + REVIEW_INTERVALS_MS[1] });
      for (const id of mistake.vocabularyIds || []) resolvedVocabularyIds.add(id);
    }
    const stillMistakenVocabularyIds = new Set(next.mistakes.filter((mistake) => !mistake.resolved).flatMap((mistake) => mistake.vocabularyIds || []));
    next.reviewQueue = next.reviewQueue.filter((item) => !resolvedVocabularyIds.has(item.vocabularyId) || stillMistakenVocabularyIds.has(item.vocabularyId));
  } else {
    const existing = next.mistakes.find((item) => item.questionId === question.id && !item.resolved);
    const record = {
      questionId: question.id, vocabularyIds, errorType: question.skillTags?.[0] || question.type,
      type: question.type, wrongAt: now, attemptCount: (existing?.attemptCount || 0) + 1,
      reviewLevel: 0, nextReviewAt: now, hinted, resolved: false,
    };
    if (existing) Object.assign(existing, record);
    else next.mistakes.push(record);
    for (const vocabularyId of vocabularyIds) {
      if (!next.reviewQueue.some((item) => item.vocabularyId === vocabularyId)) next.reviewQueue.push({ vocabularyId, nextReviewAt: now, level: 0 });
    }
  }
  next.questionAttempts[question.id] = (next.questionAttempts[question.id] || 0) + 1;
  const performance = next.skillPerformance[question.type] || { correct: 0, incorrect: 0 };
  next.skillPerformance[question.type] = correct
    ? { ...performance, correct: performance.correct + 1 }
    : { ...performance, incorrect: performance.incorrect + 1 };
  if (!correct) {
    const mistake = next.mistakes.find((item) => item.questionId === question.id && !item.resolved);
    if (mistake) {
      mistake.prompt = question.prompt?.en || question.prompt || question.id;
      mistake.selectedAnswer = selectedOption?.label || selectedOption?.en || selectedOption?.id || '未记录';
      mistake.expectedAnswer = question.options?.find((option) => option.id === question.correctOptionId)?.label || question.correctOptionId;
    }
  }
  return next;
}

export function findRelatedRetryQuestion(question, questionBank = demoQuestions) {
  if (!question?.vocabularyIds?.length) return null;
  const currentEase = QUESTION_EASE_ORDER[question.type] ?? 1;
  const currentDifficulty = Number(question.difficulty) || 1;
  const targetVocabularyIds = new Set(question.vocabularyIds);
  return (questionBank || [])
    .filter((candidate) => candidate.id !== question.id && candidate.lessonId === question.lessonId)
    .filter((candidate) => candidate.vocabularyIds?.some((id) => targetVocabularyIds.has(id)))
    .filter((candidate) => {
      const candidateDifficulty = Number(candidate.difficulty) || 1;
      const candidateEase = QUESTION_EASE_ORDER[candidate.type] ?? 1;
      const fewerOptions = (candidate.options?.length || 0) < (question.options?.length || 0);
      return candidateDifficulty <= currentDifficulty && candidateEase <= currentEase
        && (candidateDifficulty < currentDifficulty || candidateEase < currentEase || fewerOptions);
    })
    .sort((first, second) => {
      const easeDifference = (QUESTION_EASE_ORDER[first.type] ?? 1) - (QUESTION_EASE_ORDER[second.type] ?? 1);
      if (easeDifference) return easeDifference;
      return (Number(first.difficulty) || 1) - (Number(second.difficulty) || 1);
    })[0] || null;
}

export function markVocabularyIntroduced(progress, vocabularyIds, now = Date.now()) {
  const next = structuredClone(progress);
  for (const id of vocabularyIds) {
    if (next.vocabulary[id]) continue;
    next.vocabulary[id] = {
      id, state: 'learning', correctCount: 0, wrongCount: 0,
      correctSessions: [], questionTypes: [], promptedCorrectCount: 0,
      reviewLevel: 0, nextReviewAt: null, introducedAt: now, lastSeenAt: now,
    };
  }
  return next;
}

export function completeLesson(progress, lesson, now = Date.now()) {
  const next = structuredClone(progress);
  if (!next.completedLessonIds.includes(lesson.id)) next.completedLessonIds.push(lesson.id);
  const rewardCoins = next.claimedLessonRewards.includes(lesson.id) ? 0 : lesson.rewardCoins;
  if (rewardCoins) next.claimedLessonRewards.push(lesson.id);
  next.lastLessonCompletedAt = now;
  return { progress: next, rewardCoins };
}

function getReviewableVocabularyIds(questionBank = demoQuestions) {
  return new Set((questionBank || []).flatMap((question) => question.vocabularyIds || []));
}

export function enqueueReviewVocabulary(progress, vocabularyIds, now = Date.now(), questionBank = demoQuestions) {
  const reviewableIds = getReviewableVocabularyIds(questionBank);
  const next = structuredClone(progress);
  next.reviewQueue = (next.reviewQueue || []).filter((item) => reviewableIds.has(item.vocabularyId));
  for (const vocabularyId of vocabularyIds || []) {
    if (!reviewableIds.has(vocabularyId)) continue;
    const existing = next.reviewQueue.find((item) => item.vocabularyId === vocabularyId);
    if (existing) continue;
    next.reviewQueue.push({ vocabularyId, nextReviewAt: now, level: 0 });
  }
  return next;
}

export function getDueReviewIds(progress, now = Date.now(), questionBank = demoQuestions) {
  const reviewableIds = getReviewableVocabularyIds(questionBank);
  const vocabularyIds = Object.entries(progress.vocabulary || {})
    .filter(([id, item]) => reviewableIds.has(id) && item.state !== 'mastered' && Number.isFinite(item.nextReviewAt) && item.nextReviewAt <= now)
    .map(([id]) => id);
  const queuedIds = (progress.reviewQueue || [])
    .filter((item) => reviewableIds.has(item.vocabularyId) && Number.isFinite(item.nextReviewAt) && item.nextReviewAt <= now)
    .map((item) => item.vocabularyId);
  return [...new Set([...vocabularyIds, ...queuedIds])];
}

export function getLearningSummary(progress) {
  const values = Object.values(progress.vocabulary || {});
  const reviewableIds = getReviewableVocabularyIds();
  return {
    mastered: values.filter((item) => item.state === 'mastered').length,
    practicing: values.filter((item) => ['learning', 'practicing'].includes(item.state)).length,
    due: (progress.reviewQueue || []).filter((item) => reviewableIds.has(item.vocabularyId)).length,
    mistakes: (progress.mistakes || []).filter((item) => !item.resolved).length,
  };
}

export const reviewIntervals = REVIEW_INTERVALS_MS;
