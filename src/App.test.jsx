import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoCurriculum, getLessonQuestions } from './content/demoCurriculum.js';
import App from './App.jsx';
import { defaultVolumeId, initialCourse, chooseCourse } from './content/curriculum/library.js';
import { createPet } from './game/petSystem.js';
import { loadGame, resetGameStorage, saveGame } from './persistence/storage.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// jsdom has no canvas context. Keep routing tests independent of the Phaser
// renderer, which runs in the mobile browser checks.
vi.mock('./game/IslandSceneCanvas.jsx', () => ({ IslandSceneCanvas: () => null }));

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

  async function usePreschool() {
    await act(async () => { root.unmount(); });
    await saveGame({ textbook: chooseCourse(initialCourse(), 'preschool') });
    root = createRoot(container);
    await act(async () => { root.render(<App />); });
    await waitForElement(container, '.welcome-screen');
  }

  it('opens real textbook content without a pet, parent data or an uploaded book', async () => {
    await click(container.querySelector('.welcome-books'));
    expect(container.querySelector('.book-switch select').value).toBe(defaultVolumeId);
    expect(container.querySelector('.book-feature').textContent).toContain('Unit 1 · Making friends');
    expect(container.querySelector('.book-opening').textContent).toContain('Nice to meet you!');
    expect(container.querySelectorAll('.book-switch option')).toHaveLength(8);
    expect(container.querySelectorAll('.book-unit .book-row:enabled')).toHaveLength(1);
    await click(container.querySelector('.book-feature .book-action'));
    expect(container.querySelector('.book-stage').textContent).toContain('Hello! My name is Pip.');
    await click(container.querySelector('.scene-practice .book-action'));
    expect(container.querySelector('.book-stage').textContent).toContain('ear');
    expect(container.textContent).not.toContain('我的小教室');
  });

  it('gives guests the same saved cards while respecting review-only scope', async () => {
    await act(async () => { root.unmount(); });
    const textbook = { ...initialCourse(), mode: 'review', publicProgress: {
      [defaultVolumeId]: { completed: 1, location: 1, practice: {
        0: { 'words-cheek-chin-eyebrow-tongue': { done: true, missed: ['chin'] } },
      } },
    } };
    await saveGame({ textbook });
    root = createRoot(container);
    await act(async () => { root.render(<App />); });
    await click(await waitForElement(container, '.welcome-books'));
    expect(container.querySelector('.book-switch select')).toBeNull();
    await click(buttonWithText(container, '本册词卡'));
    expect(container.querySelectorAll('.card-unit')).toHaveLength(1);
    expect(container.querySelectorAll('.course-cards button')).toHaveLength(8);
    expect(buttonWithText(container, 'chin').textContent).toContain('再练一练');
    expect(buttonWithText(container, 'cheek').querySelector('img').src).toContain('original/cheek.svg');
    expect(container.querySelector('.book-guest-nav')).toBeTruthy();
    await click(buttonWithText(container, '补充词卡'));
    expect(container.querySelectorAll('.course-cards button')).toHaveLength(4);
    expect(container.querySelector('.card-unit').textContent).not.toContain('ear');
    await click(buttonWithText(container, '再练一练'));
    expect(container.querySelectorAll('.course-cards button')).toHaveLength(1);
    expect(container.querySelector('.course-cards strong').textContent).toBe('chin');
    await click(buttonWithText(container, '回到教材'));
    expect(container.querySelector('.book-feature')).toBeNull();
    expect(container.querySelectorAll('.study-start')).toHaveLength(1);
    expect((await loadGame()).textbook).toEqual(textbook);
  });

  it('credits textbook answers immediately, then pays the lesson and correction bonuses once', async () => {
    const find = selector => container.querySelector(selector);
    const balance = () => Number(find('.coin-pill').textContent);
    async function answer(wrong = false) {
      if (find('.book-hint')) await click(find('.book-hint'));
      const label = find('.book-model [aria-label]').getAttribute('aria-label');
      const choice = [...container.querySelectorAll('.book-choice')].find(button =>
        (button.getAttribute('aria-label') === label) !== wrong);
      await click(choice);
      if (find('.book-choice[aria-pressed=true]')) await click(find('.book-stage .book-action'));
    }
    await click(find('.welcome-books'));
    await click(find('.book-feature .book-action'));
    await click(find('.scene-practice .book-action'));
    for (let i = 0; i < 4; i++) await click(find('.book-stage .book-action'));
    await answer(true);
    expect(balance()).toBe(0);
    for (const expected of [1, 2, 3, 4, 5, 6, 7, 16]) {
      await answer();
      expect(balance()).toBe(expected);
      expect((await loadGame()).wallet.coins).toBe(expected);
    }
    await click(find('.book-retry'));
    await click(find('.book-stage .book-action'));
    for (let i = 0; i < 2; i++) await answer();
    expect(balance()).toBe(18);
    expect(find('.book-retry')).toBeNull();
    await click(find('.book-unit.done .book-row'));
    await click(find('.scene-practice .book-action'));
    for (let i = 0; i < 4; i++) await click(find('.book-stage .book-action'));
    for (let i = 0; i < 8; i++) await answer();
    expect(balance()).toBe(18);
  });

  it('routes the first invitation and the collection to the same new textbook', async () => {
    await click(buttonWithText(container, '开始玩'));
    await click(buttonWithText(container, '和它一起开始'));
    await click(container.querySelector('.dialogue-options button'));
    expect(container.querySelector('.book-feature').textContent).toContain('Making friends');
    const select = container.querySelector('.book-switch select');
    await act(async () => { select.selectedIndex = 6; select.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(container.querySelector('.book-feature').textContent).toContain('Letters in Our Life');
    await click(buttonWithText(container, '本册词卡'));
    expect(container.querySelector('.card-unit').textContent).toContain('Letters in Our Life');
    expect(container.querySelectorAll('.course-cards button')).toHaveLength(3);
    expect(container.textContent).not.toContain('我的小教室');
    expect(container.textContent).not.toContain('Colour a Keyboard');
  });

  it('lets a child adopt a pet, learn, retry a gentle hint, earn coins, and restore the save', async () => {
    await usePreschool();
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

    const questions = [...getLessonQuestions(lesson.id)];
    for (const [index, question] of questions.entries()) {
      if (index === 0) {
        const wrong = question.options.find((option) => option.id !== question.correctOptionId);
        await click(container.querySelector('.answer-option[data-option-id="' + wrong.id + '"]'));
        expect(container.querySelector('.answer-feedback.gentle')).toBeTruthy();
        const relatedRetry = demoCurriculum.questions.find((item) => item.id === 'L1U1-Q005');
        const existingRetryIndex = questions.findIndex((item) => item.id === relatedRetry.id);
        if (existingRetryIndex >= 0) questions.splice(existingRetryIndex, 1);
        questions.splice(index + 1, 0, relatedRetry);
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

  it('restores the current teaching word after a reload without counting a new session', async () => {
    await usePreschool();
    await click(buttonWithText(container, '开始玩'));
    await click(buttonWithText(container, 'Puppy'));
    await click(buttonWithText(container, '和它一起开始'));
    await waitForElement(container, '.dialogue-card');
    await click(container.querySelector('.dialogue-options button'));
    await waitForElement(container, '.teaching-overlay');
    await click(buttonWithText(container, '下一个词'));
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 450)); });

    const saved = await loadGame();
    expect(saved.progress.currentSession).toMatchObject({ lessonId: demoCurriculum.lessons[0].id, stage: 'teaching', wordIndex: 1 });
    expect(saved.progress.sessionId).toBe(1);
    expect(Object.keys(saved.progress.vocabulary)).toEqual(['book', 'ball']);

    await act(async () => { root.unmount(); });
    root = createRoot(container);
    await act(async () => { root.render(<App />); });
    await waitForElement(container, '.teaching-overlay');
    expect(container.querySelector('.lesson-count-pill')?.textContent).toContain('2');
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 450)); });
    expect((await loadGame()).progress.sessionId).toBe(1);
  });

  it('enters the parent report from welcome, returns home and locks the gate again', async () => {
    await click(container.querySelector('.welcome-parent'));
    const input = container.querySelector('[aria-label="加法答案"]');
    async function submit(answer) {
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, answer);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await click(container.querySelector('.parent-gate-submit'));
    }
    await submit('6');
    expect(container.querySelector('.parent-gate-card [role=alert]')).toBeTruthy();
    expect(container.querySelector('.lr-current')).toBeNull();
    await submit('7');
    expect(container.querySelector('.lr-current').textContent).toContain('人教版 PEP');
    expect(container.querySelector('.parent-back').textContent).toContain('返回首页');
    await click(container.querySelector('.parent-back'));
    await click(container.querySelector('.welcome-parent'));
    expect(container.querySelector('[aria-label="加法答案"]').value).toBe('');
    expect(container.querySelector('.lr-current')).toBeNull();
  });

  it('opens the locked parent gate from the pet selection screen', async () => {
    await click(buttonWithText(container, '开始玩'));
    expect(container.querySelector('.adopt-panel')).toBeTruthy();
    await click(buttonWithText(container, '家长入口'));
    await waitForElement(container, '.parent-gate-page');
    expect(container.querySelector('[aria-label="加法答案"]')).toBeTruthy();
    expect(container.querySelector('.adopt-panel')).toBeNull();
  });

  it('shows only purchased hats and keeps the selected hat on the pet preview', async () => {
    const pet = createPet('puppy', 'Puppy', 0);
    const pets = [pet, ...['cat', 'rabbit', 'hamster', 'turtle', 'bird'].map((species) => createPet(species, species, 0))];
    await saveGame({
      appVersion: 1,
      pets,
      activePetId: pet.id,
      wallet: { coins: 40, earnedTotal: 40, spentTotal: 0, dayKey: null, todayEarned: 0 },
      inventory: { items: [] },
      progress: {},
      settings: {},
      firstVisitPending: false,
    });

    await act(async () => { root.unmount(); });
    root = createRoot(container);
    await act(async () => { root.render(<App />); });
    await waitForElement(container, '.home-page');

    await click(buttonWithText(container, '小商店'));
    const blueCard = [...container.querySelectorAll('.shop-item')].find((card) => card.querySelector('h3')?.textContent.includes('蓝色帽子'));
    expect(blueCard).toBeTruthy();
    expect(buttonWithText(blueCard, '选一个')).toBeTruthy();
    await click(buttonWithText(blueCard, '选一个'));
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 350)); });
    expect((await loadGame()).inventory.items).toContain('hat-blue');

    await click(buttonWithText(container, '衣柜'));
    let blueItem = [...container.querySelectorAll('.wardrobe-item')].find((item) => item.textContent.includes('蓝色帽子'));
    expect(blueItem).toBeTruthy();
    await click(blueItem);
    expect(blueItem.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('.wardrobe-pet .pet-portrait-accessory')?.getAttribute('data-asset-key')).toBe('blue-hat');

    expect((await loadGame()).pets[0].equippedCosmetics).toEqual(['hat-blue']);
    await click(blueItem);
    expect(blueItem.getAttribute('aria-pressed')).toBe('false');
    expect(container.querySelector('.wardrobe-pet .pet-portrait-accessory')).toBeNull();
    expect((await loadGame()).pets[0].equippedCosmetics).toEqual([]);

    await click(blueItem);
    expect(blueItem.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('.wardrobe-pet .pet-portrait-accessory')?.getAttribute('data-asset-key')).toBe('blue-hat');

    await click(buttonWithText(container, '小商店'));
    const redCard = [...container.querySelectorAll('.shop-item')].find((card) => card.querySelector('h3')?.textContent.includes('红色帽子'));
    await click(buttonWithText(redCard, '选一个'));
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 350)); });
    expect((await loadGame()).inventory.items).toContain('hat-red');

    await click(buttonWithText(container, '衣柜'));
    let redItem = [...container.querySelectorAll('.wardrobe-item')].find((item) => item.textContent.includes('红色帽子'));
    await click(redItem);
    expect(redItem.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('.wardrobe-pet .pet-portrait-accessory')?.getAttribute('data-asset-key')).toBe('red-hat');

    blueItem = [...container.querySelectorAll('.wardrobe-item')].find((item) => item.textContent.includes('蓝色帽子'));
    await click(blueItem);
    expect(blueItem.getAttribute('aria-pressed')).toBe('true');
    expect(redItem.getAttribute('aria-pressed')).toBe('false');
    expect(container.querySelector('.wardrobe-pet .pet-portrait-accessory')?.getAttribute('data-asset-key')).toBe('blue-hat');

    for (const species of ['cat', 'rabbit', 'hamster', 'turtle', 'bird']) {
      await click(buttonWithText(container.querySelector('.pet-selector'), species));
      expect(container.querySelector('.wardrobe-pet')?.getAttribute('data-species')).toBe(species);
      const purchasedBlueHat = [...container.querySelectorAll('.wardrobe-item')].find((item) => item.textContent.includes('蓝色帽子'));
      await click(purchasedBlueHat);
      expect(container.querySelector('.wardrobe-pet .pet-portrait-accessory')?.getAttribute('data-asset-key')).toBe('blue-hat');
    }
  });
});
