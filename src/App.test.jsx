import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { demoCurriculum, getLessonQuestions } from './content/demoCurriculum.js';
import App from './App.jsx';
import { loadGame, resetGameStorage } from './persistence/storage.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function buttonWithText(container, text) {
  return [...container.querySelectorAll('button')].find((button) => button.textContent.includes(text));
}

async function click(element) {
  expect(element).toBeTruthy();
  await act(async () => { element.click(); });
}

async function waitForElement(container, selector) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const element = container.querySelector(selector);
    if (element) return element;
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 25)); });
  }
  throw new Error('Timed out waiting for ' + selector);
}

describe('game entry and lesson loop', () => {
  let root;
  let container;

  beforeEach(async () => {
    localStorage.clear();
    await resetGameStorage({ confirmed: true });
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    await act(async () => { root.render(<App />); });
    await waitForElement(container, '.welcome-screen');
  });

  afterEach(async () => {
    await act(async () => { root.unmount(); });
    container.remove();
  });

  it('lets a child adopt a pet, learn, retry a gentle hint, earn coins, and restore the save', async () => {
    await click(buttonWithText(container, '开始玩'));
    await click(buttonWithText(container, 'Puppy'));
    await click(buttonWithText(container, '和它一起开始'));
    await waitForElement(container, '.dialogue-card');
    await click(container.querySelector('.dialogue-options button'));
    await waitForElement(container, '.teaching-overlay');

    const lesson = demoCurriculum.lessons[0];
    for (let index = 0; index < lesson.teachingWords.length; index += 1) {
      const label = index + 1 === lesson.teachingWords.length ? '开始小挑战' : '下一个词';
      await click(buttonWithText(container, label));
    }
    await waitForElement(container, '.question-overlay');

    const questions = getLessonQuestions(lesson.id);
    for (const [index, question] of questions.entries()) {
      if (index === 0) {
        const wrong = question.options.find((option) => option.id !== question.correctOptionId);
        await click(container.querySelector('.answer-option[data-option-id="' + wrong.id + '"]'));
        expect(container.querySelector('.answer-feedback.gentle')).toBeTruthy();
      }
      const correct = question.options.find((option) => option.id === question.correctOptionId);
      if (question.type === 'find_it') {
        await click(container.querySelector('.scene-object img[src$="/' + correct.assetKey + '.svg"]')?.closest('button'));
      } else {
        await click(container.querySelector('.answer-option[data-option-id="' + correct.id + '"]'));
        if (question.type === 'match') await click(container.querySelector('.answer-option[data-option-id="' + correct.id + '"]'));
      }
      expect(container.querySelector('.answer-feedback.success'), 'answer for ' + question.id).toBeTruthy();
      await click(buttonWithText(container, index === questions.length - 1 ? '看看奖励' : '下一题'));
    }

    await waitForElement(container, '.reward-screen');
    expect(container.querySelector('.reward-coins strong')?.textContent).toBe('+8');
    await click(buttonWithText(container, '回宠物屋'));
    await waitForElement(container, '.home-page');
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 800)); });

    const saved = await loadGame();
    expect(saved.pets).toHaveLength(1);
    expect(saved.progress.completedLessonIds).toContain(lesson.id);
    expect(saved.wallet.coins).toBeGreaterThanOrEqual(16);
    expect(saved.progress.mistakes[0].resolved).toBe(true);

    await act(async () => { root.unmount(); });
    root = createRoot(container);
    await act(async () => { root.render(<App />); });
    await waitForElement(container, '.home-page');
    expect(container.textContent).toContain('Puppy');
  });
});
