const ACTIVE_STAGES = new Set(['teaching', 'question', 'paused']);

function placeKey(session) {
  return session.reviewVocabularyId ? 'review' : session.lessonId;
}

// Keep the existing currentSession for automatic reload. Other lessons and
// the short vocabulary review can be resumed independently from the list.
export function lessonPlaces(progress) {
  const places = { ...progress.lessonPlaces };
  const current = progress.currentSession;
  if (current) {
    // Older reviews embedded the interrupted lesson in the review itself.
    const previous = current.returnSession;
    if (previous?.lessonId && !previous.reviewVocabularyId) places[previous.lessonId] = previous;
    places[placeKey(current)] = current;
  }
  return places;
}

export function saveLessonSession(progress, session, { finished = false } = {}) {
  const places = lessonPlaces(progress);
  if (finished && progress.currentSession) delete places[placeKey(progress.currentSession)];
  if (session) delete places[placeKey(session)];
  return {
    ...progress, lessonPlaces: places,
    currentSession: session, currentLessonId: session?.lessonId || null,
  };
}

export function latestLessonSession(progress) {
  return progress.currentSession || Object.values(lessonPlaces(progress))
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
}

export function answeredCount(session) {
  const stage = session?.stage === 'paused' ? session.stageBeforePause : session?.stage;
  return stage === 'question' ? session.questionIndex + Number(Boolean(session.answered)) : 0;
}

function boundedIndex(value, length) {
  if (!Number.isFinite(value) || length <= 0) return 0;
  return Math.max(0, Math.min(length - 1, Math.floor(value)));
}

/** Return the small, JSON-safe part of an in-progress lesson that belongs in a save. */
export function createLessonSession(activity, now = Date.now()) {
  if (!activity || activity.kind !== 'lesson' || !activity.lessonId || !ACTIVE_STAGES.has(activity.stage)) return null;
  return {
    version: 1,
    lessonId: activity.lessonId,
    stage: activity.stage,
    wordIndex: Math.max(0, Math.floor(Number(activity.wordIndex) || 0)),
    questionIndex: Math.max(0, Math.floor(Number(activity.questionIndex) || 0)),
    hinted: Boolean(activity.hinted),
    answered: Boolean(activity.answered),
    feedback: typeof activity.feedback === 'string' ? activity.feedback : '',
    ...(activity.wrongOptionId && !activity.answered ? { wrongOptionId: activity.wrongOptionId } : {}),
    ...(activity.answered && activity.coinFeedback ? { coinFeedback: activity.coinFeedback } : {}),
    ...(Array.isArray(activity.questionIds) ? { questionIds: [...activity.questionIds] } : {}),
    ...(typeof activity.reviewVocabularyId === 'string' ? { reviewVocabularyId: activity.reviewVocabularyId } : {}),
    ...(activity.returnLessonId ? { returnLessonId: activity.returnLessonId } : {}),
    stageBeforePause: ACTIVE_STAGES.has(activity.stageBeforePause) ? activity.stageBeforePause : null,
    updatedAt: now,
  };
}

/** Validate saved activity against current content before restoring it to React state. */
export function resumeLessonSession(session, lesson, questionCount, validQuestionIds = null) {
  if (!session || session.version !== 1 || !lesson || session.lessonId !== lesson.id) return null;
  if (!ACTIVE_STAGES.has(session.stage)) return null;

  const questionIds = Array.isArray(session.questionIds)
    ? session.questionIds.filter((id) => !Array.isArray(validQuestionIds) || validQuestionIds.includes(id))
    : null;
  if (questionIds && questionIds.length === 0) return null;

  const stageBeforePause = ACTIVE_STAGES.has(session.stageBeforePause) && session.stageBeforePause !== 'paused'
    ? session.stageBeforePause
    : 'teaching';

  return {
    kind: 'lesson',
    lessonId: lesson.id,
    stage: session.stage,
    wordIndex: boundedIndex(session.wordIndex, lesson.teachingWords?.length || 0),
    questionIndex: boundedIndex(session.questionIndex, questionIds?.length || questionCount),
    hinted: Boolean(session.hinted),
    answered: Boolean(session.answered),
    feedback: typeof session.feedback === 'string' ? session.feedback : '',
    ...(!session.answered && typeof session.wrongOptionId === 'string' ? { wrongOptionId: session.wrongOptionId } : {}),
    ...(session.answered && typeof session.coinFeedback === 'string' ? { coinFeedback: session.coinFeedback } : {}),
    ...(questionIds ? { questionIds } : {}),
    ...(typeof session.reviewVocabularyId === 'string' ? { reviewVocabularyId: session.reviewVocabularyId } : {}),
    ...(session.returnLessonId || session.returnSession?.lessonId
      ? { returnLessonId: session.returnLessonId || session.returnSession.lessonId } : {}),
    ...(session.stage === 'paused' ? { stageBeforePause } : {}),
  };
}
