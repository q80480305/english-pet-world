// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { library } from '../content/curriculum/library.js';
import { mainCards, questionNames } from '../content/curriculum/studyProgress.js';
import { questions } from '../content/demoCurriculum.js';
import { createPractice } from './bookPractice.js';
import { explanationLines, focusRange, studyGuide } from './studyGuide.js';

describe('explanations for missed questions', () => {
  it('locates the focus word without highlighting inside an unrelated word', () => {
    expect(focusRange('I hear with my ears.', 'ear')).toEqual([15, 19]);
    expect(focusRange('Show a chair.', 'hair')).toBeNull();
    expect(focusRange('Playing with toys.', 'play')).toEqual([0, 7]);
    expect(focusRange('Find my red hat.', 'red hat')).toEqual([8, 15]);
    expect(focusRange('fox', 'X', 'letter')).toEqual([2, 3]);
    expect(focusRange('xylophone', 'X', 'letter')).toBeNull();
  });

  it('checks the focus, prompt direction and speech of every exercise with hints on and off', () => {
    const seen = new Set(), errors = [];
    let count = 0, comparisons = 0;
    for (const volume of library) {
      for (const [index, lesson] of volume.lessons.entries()) {
        const book = { ...volume, completed: index, location: index };
        for (const set of [undefined, ...lesson.sets]) {
          const cards = set?.words || mainCards(lesson);
          for (const hints of [true, false]) {
            const session = createPractice(book, index, false, false, set?.id, hints);
            for (const round of session.rounds) {
              const { type, card, prompt } = round;
              if (type === 'teach') continue;
              seen.add(type);
              count++;
              // Cover every eligible distractor independently of the shuffle.
              for (const choice of cards) {
                if (choice.en === card.en) continue;
                comparisons++;
                const guide = studyGuide(card, choice, type, prompt, hints);
                const lines = explanationLines(guide, card, choice, hints);
                const reverse = ['ask', 'example'].includes(type);
                if (guide.target !== (reverse ? card.sentence : card.en) ||
                    guide.selected !== (reverse ? choice.sentence : choice.en) ||
                    !guide.reason || !guide.line || !guide.selected || guide.selected === guide.target ||
                    (guide.focus && !focusRange(guide.line, guide.focus, type)) ||
                    (type === 'pet' && guide.line !== prompt) ||
                    lines.some(l => !l.en) ||
                    (!hints && /[一-龥]/.test([guide.line, guide.reason, ...lines.map(l => l.en)].join(''))) ||
                    /undefined|null/.test(JSON.stringify([guide, lines]))) {
                  errors.push([volume.textbookId, index, round.id, choice.id, hints]);
                }
              }
            }
          }
        }
      }
    }
    expect(errors.slice(0, 5)).toEqual([]);
    expect([...seen].sort()).toEqual(Object.keys(questionNames).sort());
    expect(count).toBe(3866 * 2);
    expect(comparisons).toBe(19656);
  });

  it('plays both conversations in speaking order even when the child selects the question', () => {
    const [a, b] = library[0].lessons[0].sets.find(s => s.kind === 'reply').words;
    const guide = studyGuide(a, b, 'ask', a.en, false);
    expect(guide.line).toBe(a.en);
    expect(explanationLines(guide, a, b, false).map(l => l.en))
      .toEqual([a.sentence, a.en, b.sentence, b.en]);
  });

  it('does not invent missing examples or meanings for local text-only courses', () => {
    const a = { en: 'open', zh: 'open' }, b = { en: 'close', zh: 'close' };
    const guide = studyGuide(a, b, 'listen', a.en);
    expect(guide.reason).not.toContain('undefined');
    expect(explanationLines(guide, a, b, true)).toEqual([{ en: 'open' }, { en: 'close' }]);
  });

  it('has a bilingual hint and readable labels for all preschool questions', () => {
    for (const question of questions) {
      expect(question.hint.zh).toMatch(/[一-龥]/);
      expect(question.hint.en).toMatch(/[a-z]/i);
      expect(question.options.every(word => word.en && word.label)).toBe(true);
      expect([question.prompt.zh, question.hint.zh, question.hint.en].join(' '))
        .not.toMatch(/听一听|再听|先听|听开头|听到的物品|listen for/i);
    }
  });
});
