const ACTIVE_STAGES = new Set(['teaching', 'question', 'paused']);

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
    ...(Array.isArray(activity.questionIds) ? { questionIds: [...activity.questionIds] } : {}),
    ...(typeof activity.reviewVocabularyId === 'string' ? { reviewVocabularyId: activity.reviewVocabularyId } : {}),
    ...(activity.returnSession && typeof activity.returnSession === 'object' ? { returnSession: { ...activity.returnSession } } : {}),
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
    ...(questionIds ? { questionIds } : {}),
    ...(typeof session.reviewVocabularyId === 'string' ? { reviewVocabularyId: session.reviewVocabularyId } : {}),
    ...(session.returnSession && typeof session.returnSession === 'object' ? { returnSession: { ...session.returnSession } } : {}),
    ...(session.stage === 'paused' ? { stageBeforePause } : {}),
  };
}
