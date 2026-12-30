import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ParentGate, ParentPage } from './Parents.jsx';
import { initialCourse, library } from '../content/curriculum/library.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('parent space', () => {
  let root;
  let container;

  afterEach(async () => {
    if (root) await act(async () => { root.unmount(); });
    container?.remove();
  });

  it('starts with preschool and offers all volumes without a file or confirmation gate', async () => {
    const now = new Date();
    const todayKey = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    await act(async () => { root.render(<ParentPage snapshot={{ settings: {}, dailySeconds: { [todayKey]: 660 }, progress: { completedLessonIds: [], mistakes: [] }, textbook: {} }} summary={{ practicing: 2, mastered: 1, due: 1 }} storageHealth={{ backend: 'localStorage' }} onSetting={() => {}} />); });

    expect(container.textContent).toContain('11 分钟');
    expect(container.querySelector('.book-settings select').value).toBe('preschool');
    expect(container.querySelectorAll('.book-settings optgroup')).toHaveLength(4);
    expect(container.querySelectorAll('.book-settings optgroup option')).toHaveLength(8);
    expect(container.querySelector('input[type=file]')).toBeNull();
    expect(container.textContent).not.toMatch(/等待家长|导入教材|核验前/);
    expect(container.querySelectorAll('.preschool-order > div')).toHaveLength(4);
    expect(container.querySelector('[aria-pressed="true"]')?.textContent).toContain('普通');
  });

  it('browses locked lessons in another edition without changing the selected course or progress', async () => {
    const onTextbook = vi.fn();
    const textbook = { ...initialCourse(), mode: 'review' };
    const id = library[1].textbookId;
    const second = library[1].lessons[0];
    const item = second.words[0];
    textbook.publicProgress = {
      [textbook.activeId]: { completed: 1, location: 1 },
      [id]: { completed: 1, location: 0, missedTargets: { 0: [item.en] } },
    };
    const before = JSON.stringify(textbook);
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    const find = selector => container.querySelector(selector);
    const click = async selector => act(async () => { find(selector).click(); });
    await act(async () => { root.render(<ParentPage snapshot={{ textbook, progress: {} }} onTextbook={onTextbook} />); });
    expect(find('.lr-current').textContent).toContain('仅复习');
    expect(find('.lr-metrics [data-level=learned]')).toBeTruthy();
    await click('.lr-browse');
    expect(container.querySelectorAll('.lr-volume')).toHaveLength(10);
    await click('.lr-review-only input');
    expect(container.querySelectorAll('.lr-volume')).toHaveLength(1);
    expect(find('.lr-volume').dataset.course).toBe(id);
    await click('.lr-volume');
    expect(find('.lr-tools select').value).toBe('review');
    await click('.lr-lesson > summary');
    await act(async () => { find('.lr-lesson').dispatchEvent(new Event('toggle')); });
    expect(find('.lr-item').textContent).toContain(item.en);
    expect(find('.lr-item').textContent).toContain('待复习');
    await click('.lr-count button');
    expect(container.querySelectorAll('.lr-lesson')).toHaveLength(library[1].lessons.length);
    await click('.lr-lesson:last-child > summary');
    await act(async () => { find('.lr-lesson:last-child').dispatchEvent(new Event('toggle')); });
    expect(find('.lr-lesson:last-child').textContent).toContain(library[1].lessons.at(-1).sets.at(-1).words[0].sentence);
    expect(find('.lr-lesson:last-child').textContent).toContain('尚未开放');
    await click('.lr-home');
    expect(find('.book-settings select').value).toBe(textbook.activeId);
    expect(onTextbook).not.toHaveBeenCalled();
    expect(JSON.stringify(textbook)).toBe(before);
  });

  it('keeps reset available in parent settings and passes actions through their callbacks', async () => {
    const onSetting = vi.fn();
    const onExport = vi.fn();
    const onReset = vi.fn();
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    await act(async () => { root.render(<ParentPage snapshot={{ settings: { muted: false, chineseHints: true, invitesEnabled: true, remindersEnabled: true, microphoneEnabled: false, dailyMinutes: 20, speechRate: 0.88 }, dailySeconds: {}, progress: { completedLessonIds: [], mistakes: [] }, textbook: {} }} onSetting={onSetting} onExport={onExport} onReset={onReset} />); });

    const advanced = [...container.querySelectorAll('.parent-difficulty-options button')].find((button) => button.textContent.includes('加强'));
    await act(async () => { advanced.click(); });
    expect(onSetting).toHaveBeenCalledWith('difficulty', 'advanced');

    const mute = [...container.querySelectorAll('[role="switch"]')].find((button) => button.textContent.includes('英语语音'));
    await act(async () => { mute.click(); });
    expect(onSetting).toHaveBeenCalledWith('muted', true);

    const resetButton = container.querySelector('.parent-settings-card .parent-reset-button');
    expect(resetButton?.textContent).toContain('重置游戏');
    expect(container.querySelector('.parent-reset-setting')?.textContent).toContain('清除本设备上的宠物、学习记录和设置');

    await act(async () => {
      [...container.querySelectorAll('button')].find((button) => button.textContent.includes('导出存档')).click();
      resetButton.click();
    });
    expect(onExport).toHaveBeenCalledOnce();
    expect(onReset).toHaveBeenCalledOnce();
  });

  it('uses the existing parent gate callbacks and numeric answer field', async () => {
    const onUnlock = vi.fn();
    const onBack = vi.fn();
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    await act(async () => { root.render(<ParentGate answer="7" setAnswer={() => {}} onUnlock={onUnlock} unlocked={false} onBack={onBack} />); });
    expect(container.querySelector('[aria-label="加法答案"]')?.value).toBe('7');
    await act(async () => { [...container.querySelectorAll('button')].find((button) => button.textContent.includes('回到宠物屋')).click(); });
    expect(onBack).toHaveBeenCalledOnce();
  });
});
