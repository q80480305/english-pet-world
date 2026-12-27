const REVIEW_INTERVALS_MS = [0, 15 * 60 * 1000, 24 * 60 * 60 * 1000, 3 * 24 * 60 * 60 * 1000, 7 * 24 * 60 * 60 * 1000, 14 * 24 * 60 * 60 * 1000];
export const DAILY_COIN_CAP = 70;
export const CARE_REWARD_COOLDOWN_MS = 15 * 60 * 1000;

export function createInitialProgress() {
  return {
    completedLessonIds: [],
    claimedLessonRewards: [],
    rewardedQuestionIds: [],
    currentLessonId: null,
    vocabulary: {},
    mistakes: [],
    reviewQueue: [],
    sessionId: 0,
    questionAttempts: {},
    careRewardAt: {},
    skillPerformance: {},
  };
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
    next.reviewQueue = next.reviewQueue.filter((item) => !vocabularyIds.includes(item.vocabularyId));
    const previousMistake = [...next.mistakes].reverse().find((item) => item.questionId === question.id && !item.resolved);
    if (previousMistake) Object.assign(previousMistake, { resolved: true, resolvedAt: now, reviewLevel: 1, nextReviewAt: now + REVIEW_INTERVALS_MS[1] });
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

export function markVocabularyIntroduced(progress, vocabularyIds, now = Date.now()) {
  const next = structuredClone(progress);
  for (const id of vocabularyIds) {
    if (next.vocabulary[id]) continue;
    next.vocabulary[id] = {
      id, state: 'learning', correctCount: 0, wrongCount: 0,
      correctSessions: [], questionTypes: [], promptedCorrectCount: 0,
      reviewLevel: 0, nextReviewAt: now, lastSeenAt: now,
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

export function getDueReviewIds(progress, now = Date.now()) {
  const vocabularyIds = Object.entries(progress.vocabulary || {})
    .filter(([, item]) => item.state !== 'mastered' && item.nextReviewAt <= now)
    .map(([id]) => id);
  const queuedIds = (progress.reviewQueue || [])
    .filter((item) => item.nextReviewAt <= now)
    .map((item) => item.vocabularyId);
  return [...new Set([...vocabularyIds, ...queuedIds])];
}

export function getLearningSummary(progress) {
  const values = Object.values(progress.vocabulary || {});
  return {
    mastered: values.filter((item) => item.state === 'mastered').length,
    practicing: values.filter((item) => ['learning', 'practicing'].includes(item.state)).length,
    due: (progress.reviewQueue || []).length,
    mistakes: (progress.mistakes || []).filter((item) => !item.resolved).length,
  };
}

export const reviewIntervals = REVIEW_INTERVALS_MS;
