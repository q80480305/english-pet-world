import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { careActivities, demoCurriculum, getLessonQuestions } from './content/demoCurriculum.js';
import App from './App.jsx';
import { defaultVolumeId, initialCourse, chooseCourse } from './content/curriculum/library.js';
import { createPet } from './game/petSystem.js';
import { createLessonSession } from './game/lessonSession.js';
import { SHOP_ITEMS } from './game/shopCatalog.js';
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

  async function restartWithSave(save, selector) {
    await act(async () => { root.unmount(); });
    if (save) await saveGame(save);
    root = createRoot(container);
    await act(async () => { root.render(<App />); });
    await waitForElement(container, selector);
  }

  function preschoolSave(index, questionIndex, extra = {}) {
    const pet = createPet('puppy');
    const lessonId = demoCurriculum.lessons[index].id;
    const completed = demoCurriculum.lessons.slice(0, index).map(l => l.id);
    return {
      pets: [pet], activePetId: pet.id, settings: { muted: true },
      textbook: chooseCourse(initialCourse(), 'preschool'),
      progress: {
        completedLessonIds: completed, claimedLessonRewards: completed, currentLessonId: lessonId,
        currentSession: createLessonSession({ kind: 'lesson', stage: 'question', lessonId, questionIndex }),
        ...extra,
      },
    };
  }

  it('accepts the first tap in a silent sound match, including after restoring the wrong answer', async () => {
    const lesson = demoCurriculum.lessons[0];
    const questions = getLessonQuestions(lesson.id);
    const index = questions.findIndex(q => q.type === 'match');
    const question = questions[index];
    const wrong = question.options.find(o => o.id !== question.correctOptionId);
    const find = selector => container.querySelector(selector);
    await restartWithSave(preschoolSave(0, index), '.question-overlay');
    expect(find('.match-source, .prompt-audio, .repeat-prompt')).toBeNull();
    await click(find('[data-option-id="' + wrong.id + '"]'));
    expect(find('.retry-picked b').textContent).toBe(wrong.en);
    await restartWithSave(null, '.question-overlay');
    await click(find('[data-option-id="' + question.correctOptionId + '"]'));
    expect(find('.retry-guide')).toBeNull();
    expect(find('.feedback-stars').textContent).toBe('+1 金币');
    expect((await loadGame()).progress.mistakes[0].resolved).toBe(true);
  });

  it('keeps the actual preschool choice on reload, then preserves only the earned reward after correction', async () => {
    const find = selector => container.querySelector(selector);
    const question = getLessonQuestions(demoCurriculum.lessons[0].id)[0];
    const wrong = question.options.find(o => o.id !== question.correctOptionId);
    const right = question.options.find(o => o.id === question.correctOptionId);
    await restartWithSave(preschoolSave(0, 0), '.question-overlay');
    await click(find('.hint-button'));
    expect(find('.retry-reason').textContent).toContain(question.hint.zh);
    expect(find('.retry-pair')).toBeNull();
    expect((await loadGame()).progress.mistakes).toHaveLength(0);
    await click(find('[data-option-id="' + wrong.id + '"]'));
    expect((await loadGame()).progress.currentSession.wrongOptionId).toBe(wrong.id);
    await restartWithSave(null, '.question-overlay');
    expect(find('.retry-picked b').textContent).toBe(wrong.en);
    expect(find('.retry-target b').textContent).toBe(right.en);
    expect(find('.retry-guide button')).toBeNull();
    expect(find('.lesson-answer-count').textContent).toContain('已完成 0 题');
    await click(find('[data-option-id="' + right.id + '"]'));
    const result = await loadGame();
    expect(result.progress.currentSession.wrongOptionId).toBeUndefined();
    expect(result.progress.currentSession.coinFeedback).toMatch(/\+\d+ 金币/);
    await restartWithSave(null, '.question-overlay');
    expect(find('.retry-guide')).toBeNull();
    expect(find('.feedback-stars').textContent).toBe(result.progress.currentSession.coinFeedback);
    expect(find('.lesson-answer-count').textContent).toContain('已完成 1 题');
    await click(find('.lesson-next-button'));
    expect(find('.retry-guide')).toBeNull();
    expect((await loadGame()).progress.currentSession.coinFeedback).toBeUndefined();
    expect((await loadGame()).wallet.coins).toBe(result.wallet.coins);
  });

  it('keeps each preschool lesson in place when replaying another one and reloading', async () => {
    await restartWithSave(preschoolSave(1, 3), '.question-overlay');
    const rows = () => container.querySelectorAll('.lesson-row');
    const directory = async () => {
      await click(container.querySelector('[aria-label="退出课堂"]'));
      await click(container.querySelector('.world-action-study'));
    };
    await directory();
    expect(rows()[1].textContent).toContain('进行中 · 3 / 8 题');
    await click(rows()[0].querySelector('button'));
    await click(container.querySelector('.lesson-next-button'));
    await restartWithSave(null, '.teaching-overlay');
    await directory();
    expect(rows()[0].textContent).toContain('已完成 · 8 / 8 题');
    expect(rows()[1].textContent).toContain('进行中 · 3 / 8 题');
    await click(rows()[1].querySelector('button'));
    expect(container.querySelector('.lesson-count-pill').textContent).toBe('4/8');
    await directory();
    await click(rows()[0].querySelector('button'));
    expect(container.querySelector('.lesson-count-pill').textContent).toContain('2/');
  });

  it('records preschool completion before leaving the last correct answer, with one reward', async () => {
    const lesson = demoCurriculum.lessons[0];
    const last = getLessonQuestions(lesson.id).at(-1);
    await restartWithSave(preschoolSave(0, 7), '.question-overlay');
    await click(container.querySelector('[data-option-id="' + last.correctOptionId + '"]'));
    const saved = await loadGame();
    expect(saved.progress.completedLessonIds).toContain(lesson.id);
    expect(saved.progress.currentSession).toBeNull();
    expect(saved.wallet.coins).toBe(lesson.rewardCoins + last.rewardCoins);
    await click(buttonWithText(container, '看看奖励'));
    expect(container.querySelector('.reward-coins strong').textContent).toBe('+' + lesson.rewardCoins);
    expect((await loadGame()).wallet.coins).toBe(saved.wallet.coins);
    await restartWithSave(null, '.home-page');
    await click(container.querySelector('.world-action-study'));
    expect(container.querySelector('.lesson-row').textContent).toContain('已完成 · 8 / 8 题');
    expect(container.querySelectorAll('.lesson-row button')[1].disabled).toBe(false);
  });

  it('keeps vocabulary review separate from the original unfinished preschool lesson', async () => {
    const lesson = demoCurriculum.lessons[0];
    const questions = getLessonQuestions(lesson.id).filter(q => q.vocabularyIds.includes('book'));
    const save = preschoolSave(0, 4, { reviewQueue: [{ vocabularyId: 'book', nextReviewAt: 0 }] });
    await restartWithSave(save, '.question-overlay');
    async function directory() {
      await click(container.querySelector('[aria-label="退出课堂"]'));
      await click(container.querySelector('.world-action-study'));
      expect(container.querySelector('.course-meter progress').value).toBe(4);
      expect(container.querySelector('.lesson-row').textContent).toContain('进行中 · 4 / 8 题');
    }
    await directory();
    await click(container.querySelector('.review-banner'));
    await click(container.querySelector('[data-option-id="' + questions[0].correctOptionId + '"]'));
    await click(container.querySelector('.lesson-next-button'));
    await restartWithSave(null, '.question-overlay');
    await directory();
    expect(container.querySelector('.review-banner').textContent).toContain('已复习 1 / 2 题');
    await click(container.querySelector('.lesson-row button'));
    expect(container.querySelector('.lesson-count-pill').textContent).toBe('5/8');
    await directory();
    await click(container.querySelector('.review-banner'));
    expect(container.querySelector('.lesson-count-pill').textContent).toBe('2/2');
    await click(container.querySelector('[data-option-id="' + questions[1].correctOptionId + '"]'));
    await click(container.querySelector('.lesson-next-button'));
    expect(container.querySelector('.lesson-count-pill').textContent).toBe('5/8');
    const saved = await loadGame();
    expect(saved.progress.lessonPlaces).toEqual({});
    expect(saved.progress.completedLessonIds).toEqual([]);
    expect(saved.progress.currentSession.questionIndex).toBe(4);
  });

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

  it('continues the most recently opened group, including its first card, across reloads', async () => {
    const find = selector => container.querySelector(selector);
    await click(find('.welcome-books'));
    await click(find('.book-feature .book-action'));
    await click(find('.scene-practice .book-action'));
    await click(find('.book-stage .book-action'));
    const second = find('.book-model strong').textContent;
    await click(find('.book-exit'));
    await click(find('.study-menu summary'));
    const group = [...container.querySelectorAll('.study-start')].find(el => el.textContent.includes('对话接龙'));
    await click(group);
    const first = find('.study-dialogue').textContent;
    await restartWithSave(null, '.welcome-screen');
    await click(find('.welcome-books'));
    expect(find('.course-continue').textContent).toContain('对话接龙');
    await click(find('.course-continue'));
    expect(find('.study-dialogue').textContent).toBe(first);
    await click(find('.book-exit'));
    await click(find('.book-feature .book-action'));
    expect(find('.book-model strong').textContent).toBe(second);
    await click(find('.book-exit'));
    expect(find('.course-continue').textContent).toContain('主课');
    expect(find('.course-meter progress').value).toBe(0);
    expect(find('.coin-pill').textContent).toBe('0');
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

  it('uses the home invitation to open a lesson or the requested care when speech is muted', async () => {
    const pet = createPet('cat');
    const saved = { pets: [pet], activePetId: pet.id, settings: { muted: true }, firstVisitPending: false };
    const bubble = () => container.querySelector('.home-world-bubble');
    await restartWithSave(saved, '.home-page');
    expect(bubble().textContent).toContain('一起学习');
    await click(bubble());
    expect(container.querySelector('.book-feature')).toBeTruthy();
    await restartWithSave({ ...saved, pets: [{ ...pet, needs: { ...pet.needs, hunger: 5 } }] }, '.home-page');
    expect(bubble().textContent).toContain('去照顾');
    await click(bubble());
    expect(container.querySelector('.care-scene-feed')).toBeTruthy();
    expect(container.querySelector('.care-scene-repeat')).toBeNull();
  });

  async function enterCare(careId) {
    const item = careActivities.find(c => c.id === careId);
    for (const _ of item.teachIds) await click(container.querySelector('.care-scene-main-button'));
    await click(container.querySelectorAll('.care-scene-option')[item.options.indexOf(item.correctAssetKey)]);
    expect(container.querySelector('.companion-controls .care-scene-main-button').disabled).toBe(true);
  }

  it('gives silent care hints and updates the comparison without awarding care for a guess', async () => {
    const pet = createPet('rabbit');
    await restartWithSave({ pets: [pet], activePetId: pet.id, settings: { muted: true, chineseHints: false },
      wallet: { coins: 7, earnedTotal: 7, spentTotal: 0 } }, '.home-page');
    const find = selector => container.querySelector(selector);
    const item = careActivities.find(c => c.id === 'hunger');
    const before = (await loadGame()).wallet.coins;
    await click(find('.world-action-care'));
    for (const _ of item.teachIds) await click(find('.care-scene-main-button'));
    await click(find('.care-scene-play-prompt'));
    expect(find('.retry-reason').textContent).toContain('pet food');
    expect(find('.retry-reason').textContent).not.toMatch(/[一-龥]/);
    expect(find('.retry-picked')).toBeNull();
    for (const word of ['water', 'book']) {
      await click(find('.care-scene-option[aria-label="' + word + '"]'));
      expect(find('.retry-picked b').textContent).toBe(word);
      expect(find('.retry-target b').textContent).toBe('pet food');
      expect(find('.retry-guide button')).toBeNull();
      expect(find('.companion-controls')).toBeNull();
    }
    await click(find('.care-scene-option.is-hinted'));
    expect(find('.retry-guide')).toBeNull();
    expect(find('.companion-speech').disabled).toBe(true);
    expect(find('.companion-speech img')).toBeNull();
    expect(find('.companion-controls .care-scene-main-button').disabled).toBe(true);
    expect((await loadGame()).wallet.coins).toBe(before);
  });

  it('links owned toys to repeatable play and saves just the chosen tool and one care reward', async () => {
    const pet = createPet('cat');
    await restartWithSave({
      pets: [pet], activePetId: pet.id, settings: { muted: true },
      wallet: { coins: 0, earnedTotal: 0, spentTotal: 0 },
      inventory: { items: ['plane', 'rocket', 'bowl-leaf'] },
    }, '.home-page');
    const find = selector => container.querySelector(selector);
    await click(find('.world-action-shop'));
    expect(container.querySelectorAll('.shop-item')).toHaveLength(28);
    expect([...container.querySelectorAll('.shop-item')].map(card => card.dataset.product))
      .toEqual(SHOP_ITEMS.map(product => product.id));
    await click(buttonWithText(find('.shop-tabs'), '已拥有'));
    expect(container.querySelectorAll('.shop-item')).toHaveLength(4);
    await click(find('[data-product="rocket"] .product-use'));
    await enterCare('play');
    expect(find('.companion-speech').textContent).toContain('Catch the rocket!');
    expect(container.querySelectorAll('.companion-tray button')).toHaveLength(3);
    const launch = find('.companion-launch');
    const finish = find('.companion-controls .care-scene-main-button');
    await click(launch);
    expect(find('.companion-performer.active')).toBeTruthy();
    expect(finish.disabled).toBe(false);
    await click(buttonWithText(find('.companion-tray'), '纸飞机'));
    expect(finish.disabled).toBe(true);
    await click(find('.companion-target'));
    await click(launch);
    expect((await loadGame()).wallet.coins).toBe(0);
    await click(finish);
    const saved = await loadGame();
    expect(saved.wallet.coins).toBe(3);
    expect(saved.inventory.preferred.play).toBe('plane');
    await restartWithSave(null, '.home-page');
    await click(find('.world-action-play'));
    await enterCare('play');
    expect(find('.companion-tray [aria-pressed=true]').textContent).toContain('纸飞机');
    await click(find('.companion-launch'));
    await click(find('.companion-controls .care-scene-main-button'));
    expect((await loadGame()).wallet.coins).toBe(3);
  });

  it('keeps free try-ons temporary, saves an owned hat per pet, and cancels unfinished feeding', async () => {
    const pet = createPet('puppy');
    const friend = createPet('bird');
    await restartWithSave({
      pets: [pet, friend], activePetId: pet.id, settings: { muted: true },
      wallet: { coins: 0, earnedTotal: 0, spentTotal: 0 },
      inventory: { items: ['hat-crown', 'bowl-star'] },
    }, '.home-page');
    const find = selector => container.querySelector(selector);
    await click(find('.world-action-care'));
    await enterCare('hunger');
    await click(buttonWithText(find('.companion-tray'), '星星食盆'));
    await click(find('.companion-launch'));
    expect(find('.companion-bowl').getAttribute('alt')).toBe('星星食盆');
    expect(container.querySelectorAll('.companion-bites i')).toHaveLength(3);
    await click(find('.care-scene-close'));
    expect((await loadGame()).wallet.coins).toBe(0);
    await click(find('.world-action-shop'));
    await click(find('[data-product="hat-crown"] .product-use'));
    await enterCare('dressUp');
    await click(find('.companion-launch'));
    expect(find('.companion-pet [data-cosmetic-id="hat-crown"]')).toBeTruthy();
    await click(find('.companion-controls .care-scene-main-button'));
    await click(find('.care-dressUp'));
    await enterCare('dressUp');
    await click(buttonWithText(find('.companion-tray'), '蓝色帽子'));
    await click(find('.companion-target'));
    expect(find('.companion-heading').textContent).toContain('试戴成功');
    expect(find('.companion-pet [data-cosmetic-id="hat-blue"]')).toBeTruthy();
    await click(find('.companion-controls .care-scene-main-button'));
    const saved = await loadGame();
    expect(saved.pets[0].equippedCosmetics).toEqual(['hat-crown']);
    expect(saved.pets[1].equippedCosmetics).toEqual([]);
    expect(saved.inventory.items).toEqual(['hat-crown', 'bowl-star']);
    expect(saved.inventory.preferred.hunger).toBeUndefined();
    expect(saved.wallet.coins).toBe(3);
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
