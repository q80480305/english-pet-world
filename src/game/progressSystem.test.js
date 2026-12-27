import { describe, expect, it } from 'vitest';
import { demoCurriculum, validateContent } from '../content/demoCurriculum.js';
import { completeLesson, createInitialProgress, getDueReviewIds, markVocabularyIntroduced, recordAnswer } from './progressSystem.js';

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

  it('claims a lesson reward once', () => {
    const lesson = demoCurriculum.lessons[0];
    const first = completeLesson(createInitialProgress(), lesson);
    const second = completeLesson(first.progress, lesson);
    expect(first.rewardCoins).toBe(lesson.rewardCoins);
    expect(second.rewardCoins).toBe(0);
  });
});
