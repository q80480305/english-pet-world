import { beforeEach, describe, expect, it, vi } from 'vitest';
import { exportSave, getStorageHealth, loadGame, resetGameStorage, saveGame, storageVersions } from './storage.js';

const SAVE_KEY = 'english-pet-world:save:v1';
const BACKUP_KEY = 'english-pet-world:recovery-backup';

describe('versioned local saves', () => {
  beforeEach(async () => {
    localStorage.clear();
    await resetGameStorage({ confirmed: true });
    localStorage.clear();
  });

  it('migrates a legacy snapshot and supplies parent settings and local-day time data', async () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ appVersion: 1, settings: { muted: true }, progress: { completedLessonIds: ['L1-U1-L01'] } }));

    const snapshot = await loadGame();

    expect(storageVersions.save).toBe(2);
    expect(snapshot.settings).toMatchObject({ muted: true, difficulty: 'normal' });
    expect(snapshot.dailySeconds).toEqual({});
    expect(snapshot.progress.completedLessonIds).toEqual(['L1-U1-L01']);
    expect(getStorageHealth().status).toBe('ready');
  });

  it('migrates schema 1 records while preserving valid time and difficulty values', async () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      schemaVersion: 1,
      savedAt: '2026-12-20T10:00:00.000Z',
      data: { settings: { difficulty: 'advanced', dailyMinutes: 15 }, dailySeconds: { '2026-12-19': 360, invalid: -4, '2026-12-20': '120' } },
    }));

    const snapshot = await loadGame();

    expect(snapshot.settings).toMatchObject({ difficulty: 'advanced', dailyMinutes: 15 });
    expect(snapshot.dailySeconds).toEqual({ '2026-12-19': 360, '2026-12-20': 120 });
    expect(JSON.parse(localStorage.getItem(SAVE_KEY)).schemaVersion).toBe(2);
  });

  it('isolates queued save snapshots from later mutation and flushes before export', async () => {
    const snapshot = { settings: { difficulty: 'beginner' }, dailySeconds: { '2026-12-21': 60 }, progress: { completedLessonIds: [] } };
    const saving = saveGame(snapshot);
    snapshot.dailySeconds['2026-12-21'] = 900;
    await saving;

    const exported = JSON.parse(await exportSave());
    expect(exported.raw).toContain('"2026-12-21":60');
    const loaded = await loadGame();
    expect(loaded.dailySeconds['2026-12-21']).toBe(60);
  });

  it('keeps damaged data recoverable and includes it in a parent export until reset', async () => {
    localStorage.setItem(SAVE_KEY, '{bad-json');

    await expect(loadGame()).rejects.toMatchObject({ code: 'CORRUPT_SAVE' });
    expect(getStorageHealth().status).toBe('recovery-required');
    expect(localStorage.getItem(BACKUP_KEY)).toContain('{bad-json');
    await expect(saveGame({ settings: {}, progress: {} })).rejects.toMatchObject({ code: 'RECOVERY_REQUIRED' });

    const exported = JSON.parse(await exportSave({ settings: {}, progress: {} }));
    expect(exported.recovery.raw).toBe('{bad-json');

    await resetGameStorage({ confirmed: true });
    expect(await loadGame()).toBeNull();
  });

  it('requires explicit confirmation before clearing the saved game', async () => {
    await expect(resetGameStorage()).rejects.toMatchObject({ code: 'CONFIRMATION_REQUIRED' });
  });

  it('flushes the latest rapid answers without combining writes across a reset', async () => {
    const save = coins => saveGame({ wallet: { coins } }, { keepLatest: true });
    const first = save(1);
    expect(save(2)).toBe(first);
    expect((await loadGame()).wallet.coins).toBe(2);
    const old = save(3);
    const clear = resetGameStorage({ confirmed: true });
    const fresh = save(0);
    expect(fresh).not.toBe(old);
    await Promise.all([old, clear, fresh]);
    expect((await loadGame()).wallet.coins).toBe(0);
  });

  it('submits the latest course before a slow IndexedDB callback without jumping a reset', async () => {
    const writes = [];
    const transactions = [];
    const database = {
      close() {},
      transaction() {
        const transaction = {
          objectStore: () => ({
            put: record => writes.push(record.data.textbook.activeId),
            delete: () => writes.push('reset'),
          }),
        };
        transactions.push(transaction);
        return transaction;
      },
    };
    vi.stubGlobal('indexedDB', {
      open() {
        const request = { result: database };
        queueMicrotask(() => request.onsuccess());
        return request;
      },
    });
    const select = (activeId, flush = true) => saveGame({ textbook: { activeId } }, { keepLatest: true, flush });
    try {
      const first = select('upper');
      await vi.waitFor(() => expect(writes).toEqual(['upper']));
      const pending = select('upper', false);
      expect(select('lower')).toBe(pending);
      await vi.waitFor(() => expect(writes).toEqual(['upper', 'lower']));
      const reset = resetGameStorage({ confirmed: true });
      const fresh = select('fresh');
      transactions[0].oncomplete();
      await first;
      expect(writes).toEqual(['upper', 'lower']);
      transactions[1].oncomplete();
      await vi.waitFor(() => expect(writes).toEqual(['upper', 'lower', 'reset']));
      transactions[2].oncomplete();
      await vi.waitFor(() => expect(writes).toEqual(['upper', 'lower', 'reset', 'fresh']));
      transactions[3].oncomplete();
      await Promise.all([pending, reset, fresh]);
    } finally {
      database.onversionchange?.();
      vi.unstubAllGlobals();
    }
  });
});
