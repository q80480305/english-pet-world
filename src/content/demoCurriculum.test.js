import { describe, expect, it } from 'vitest';
import { demoCurriculum, validateContent } from './demoCurriculum.js';

describe('demo curriculum validation', () => {
  it('keeps every lesson within the supported question count and covers each new word in two types', () => {
    expect(validateContent()).toMatchObject({ valid: true, lessonCount: 4, questionCount: 32 });
    for (const lesson of demoCurriculum.lessons) {
      const lessonQuestions = demoCurriculum.questions.filter((question) => question.lessonId === lesson.id);
      expect(lessonQuestions.length).toBeGreaterThanOrEqual(5);
      expect(lessonQuestions.length).toBeLessThanOrEqual(8);
      for (const wordId of lesson.newVocabularyIds) {
        const types = new Set(lessonQuestions
          .filter((question) => question.vocabularyIds.includes(wordId))
          .map((question) => question.type));
        expect(types.size, lesson.id + ':' + wordId).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('reports a lesson with fewer than five questions', () => {
    const content = structuredClone(demoCurriculum);
    const lesson = content.lessons[0];
    const removedIds = new Set(lesson.questionIds.slice(0, 4));
    content.questions = content.questions.filter((question) => !removedIds.has(question.id));
    lesson.questionIds = lesson.questionIds.slice(4);

    expect(validateContent(content).errors).toContain('Lesson must have five to eight questions ' + lesson.id);
  });

  it('reports a new word with fewer than two question types', () => {
    const content = structuredClone(demoCurriculum);
    const question = content.questions.find((item) => item.id === 'L1U1-Q013');
    question.vocabularyIds = ['table'];

    expect(validateContent(content).errors).toContain('New vocabulary needs at least two question types L1-U1-L01:chair');
  });
});
