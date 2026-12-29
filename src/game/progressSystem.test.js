import { describe, expect, it } from 'vitest';
import { demoCurriculum, validateContent } from '../content/demoCurriculum.js';
import { beginLearningSession, completeLesson, createInitialProgress, enqueueReviewVocabulary, findRelatedRetryQuestion, getDueReviewIds, getLearningSummary, grantCoins, markVocabularyIntroduced, recordAnswer } from './progressSystem.js';
import { createLessonSession, resumeLessonSession } from './lessonSession.js';

describe('demo curriculum', () => {
  it('has unique, answerable questions and four short lessons', () => {
    const result = validateContent();
    expect(result.valid).toBe(true);
    expect(result.questionCount).toBe(32);
    expect(result.lessonCount).toBe(4);
    expect(new Set(demoCurriculum.questions.map((question) => question.type)).size).toBeGreaterThanOrEqual(6);
    expect(demoCurriculum.lessons.every((lesson) => lesson.newVocabularyIds.length <= 5)).toBe(true);
    expect(demoCurriculum.sourceStatus).toBe('DEMO_NOT_SCHOOL_ALIGNED');
  });
});

describe('learning progress', () => {
  it('records a gentle correction and makes the vocabulary due for review', () => {
    const question = demoCurriculum.questions[0];
    const now = 1_000_000;
    const wrongOption = question.options.find((option) => option.id !== question.correctOptionId);
    const wrong = recordAnswer(createInitialProgress(), question, { correct: false, selectedOption: wrongOption, now });
    expect(wrong.mistakes).toHaveLength(1);
    expect(wrong.mistakes[0].resolved).toBe(false);
    expect(wrong.mistakes[0].selectedAnswer).toBe(wrongOption.label);
    expect(wrong.mistakes[0].expectedAnswer).toBe(question.options.find((option) => option.id === question.correctOptionId).label);
    expect(wrong.skillPerformance[question.type].incorrect).toBe(1);
    expect(getDueReviewIds(wrong, now)).toContain(question.vocabularyIds[0]);

    const retried = recordAnswer(wrong, question, { correct: true, hinted: true, now: now + 1000 });
    expect(retried.mistakes[0].resolved).toBe(true);
    expect(retried.reviewQueue).toHaveLength(0);
    expect(retried.vocabulary[question.vocabularyIds[0]].correctCount).toBe(1);
    expect(retried.skillPerformance[question.type].correct).toBe(1);
  });

  it('finds a simpler related question and resolves the mistake after that retry', () => {
    const question = demoCurriculum.questions.find((item) => item.id === 'L1U1-Q001');
    const lessonQuestions = demoCurriculum.questions.filter((item) => item.lessonId === question.lessonId);
    const retryQuestion = findRelatedRetryQuestion(question, lessonQuestions);
    expect(retryQuestion?.id).toBe('L1U1-Q005');

    const now = 2000;
    const wrong = recordAnswer(createInitialProgress(), question, { correct: false, now });
    const retried = recordAnswer(wrong, retryQuestion, { correct: true, now: now + 1000 });
    expect(retried.mistakes.find((item) => item.questionId === question.id)?.resolved).toBe(true);
    expect(retried.reviewQueue.some((item) => item.vocabularyId === 'book')).toBe(false);
  });

  it('marks mastery only after varied, repeated practice across sessions', () => {
    const firstQuestion = { id: 'q-a', vocabularyIds: ['book'], type: 'listen_pick', skillTags: ['listening'] };
    const otherQuestion = { id: 'q-b', vocabularyIds: ['book'], type: 'look_listen', skillTags: ['picture'] };
    let progress = markVocabularyIntroduced(createInitialProgress(), ['book'], 100);
    expect(progress.vocabulary.book.state).toBe('learning');
    progress = recordAnswer(progress, firstQuestion, { correct: true, hinted: true, now: 200 });
    progress = recordAnswer(progress, firstQuestion, { correct: true, now: 300 });
    expect(progress.vocabulary.book.state).toBe('practicing');
    progress.sessionId = 2;
    progress = recordAnswer(progress, otherQuestion, { correct: true, now: 400 });
    expect(progress.vocabulary.book.state).toBe('mastered');
  });

  it('does not mark newly introduced words due before the child practices them', () => {
    const now = 5000;
    const progress = markVocabularyIntroduced(createInitialProgress(), ['book', 'ball'], now);
    expect(progress.vocabulary.book.nextReviewAt).toBeNull();
    expect(getDueReviewIds(progress, now)).toEqual([]);
    expect(beginLearningSession(progress).sessionId).toBe(1);
  });

  it('keeps care-only extension words out of classroom review routing', () => {
    const now = 50_000;
    const progress = createInitialProgress();
    progress.reviewQueue = [
      { vocabularyId: 'pet-food', nextReviewAt: now, level: 0 },
      { vocabularyId: 'soap', nextReviewAt: now, level: 0 },
      { vocabularyId: 'ball', nextReviewAt: now, level: 0 },
    ];

    expect(getDueReviewIds(progress, now)).toEqual(['ball']);
    expect(getLearningSummary(progress).due).toBe(1);

    const queued = enqueueReviewVocabulary(progress, ['towel', 'jump'], now);
    expect(queued.reviewQueue.map((item) => item.vocabularyId)).toEqual(['ball', 'jump']);
  });

  it('saves and safely restores the exact lesson stage and cursor', () => {
    const lesson = demoCurriculum.lessons[0];
    const activity = {
      kind: 'lesson', lessonId: lesson.id, stage: 'question', wordIndex: 2,
      questionIndex: 3, hinted: true, answered: false, feedback: 'Good try!',
    };
    const session = createLessonSession(activity, 1234);
    expect(resumeLessonSession(session, lesson, 7)).toMatchObject({
      lessonId: lesson.id, stage: 'question', wordIndex: 2,
      questionIndex: 3, hinted: true, answered: false, feedback: 'Good try!',
    });
    expect(resumeLessonSession({ ...session, questionIndex: 100 }, lesson, 7).questionIndex).toBe(6);
    expect(resumeLessonSession({ ...session, lessonId: 'missing' }, lesson, 7)).toBeNull();
  });

  it('pays full rewards across and beyond 70 coins with an existing daily counter', () => {
    const now = Date.UTC(2026, 11, 29, 12);
    const wallet = { coins: 49, earnedTotal: 169, spentTotal: 120, todayEarned: 69, dayKey: '2026-12-29' };
    const lesson = grantCoins(wallet, 9, now);
    expect(lesson.earned).toBe(9);
    const review = grantCoins(lesson.wallet, 2, now);
    const care = grantCoins(review.wallet, 3, now);
    expect(care.wallet).toEqual({ ...wallet, coins: 63, earnedTotal: 183, todayEarned: 83 });
    const nextDay = grantCoins(care.wallet, 1, now + 86400000);
    expect(nextDay.wallet).toMatchObject({ coins: 64, earnedTotal: 184, todayEarned: 1 });
  });

  it('claims a lesson reward once', () => {
    const lesson = demoCurriculum.lessons[0];
    const first = completeLesson(createInitialProgress(), lesson);
    const second = completeLesson(first.progress, lesson);
    expect(first.rewardCoins).toBe(lesson.rewardCoins);
    expect(second.rewardCoins).toBe(0);
  });
});
