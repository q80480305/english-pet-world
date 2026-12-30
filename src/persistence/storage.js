const DATABASE_NAME = 'english-pet-world';
const DATABASE_VERSION = 1;
const SAVE_SCHEMA_VERSION = 2;
const SAVE_KEY = 'current';
const FALLBACK_KEY = 'english-pet-world:save:v1';
const FALLBACK_BACKUP_KEY = 'english-pet-world:recovery-backup';

let databasePromise;
let pendingWrite = Promise.resolve();
let submittedWrite;
let queuedGameSave;
let recoveryRequired = false;
let health = {
  backend: 'uninitialized',
  status: 'idle',
  message: '',
  savedAt: null,
};

export class StorageError extends Error {
  constructor(message, code, cause) {
    super(message);
    this.name = 'StorageError';
    this.code = code;
    this.cause = cause;
  }
}

export function getStorageHealth() {
  return { ...health };
}

function updateHealth(patch) {
  health = { ...health, ...patch };
}

function hasIndexedDB() {
  try {
    return typeof globalThis.indexedDB !== 'undefined';
  } catch {
    return false;
  }
}

function localStore() {
  try {
    const storage = globalThis.localStorage;
    if (!storage) throw new Error('localStorage unavailable');
    return storage;
  } catch (error) {
    throw new StorageError('浏览器暂时无法保存游戏，请在家长区导出存档。', 'STORAGE_UNAVAILABLE', error);
  }
}

function openDatabase() {
  if (!hasIndexedDB()) return Promise.resolve(null);
  if (databasePromise) return databasePromise;

  databasePromise = new Promise((resolve, reject) => {
    let request;
    let blocked = false;
    try {
      request = globalThis.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    } catch (error) {
      reject(error);
      return;
    }

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains('saves')) database.createObjectStore('saves');
      if (!database.objectStoreNames.contains('backups')) database.createObjectStore('backups', { keyPath: 'id' });
    };
    request.onsuccess = () => {
      const database = request.result;
      if (blocked) {
        database.close();
        return;
      }
      database.onversionchange = () => {
        database.close();
        databasePromise = undefined;
      };
      resolve(database);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      blocked = true;
      reject(new StorageError('请关闭其它游戏标签页后重新载入，以完成存档升级。', 'UPGRADE_BLOCKED'));
    };
  }).catch((error) => {
    databasePromise = undefined;
    if (['SecurityError', 'NotSupportedError', 'InvalidStateError'].includes(error?.name)) return null;
    throw error;
  });
  return databasePromise;
}

async function backend() {
  try {
    const database = await openDatabase();
    updateHealth({ backend: database ? 'indexeddb' : 'localStorage' });
    return database;
  } catch (error) {
    const failure = error instanceof StorageError
      ? error
      : new StorageError('存档数据库暂时无法打开，请在家长区检查并导出存档。', 'DATABASE_OPEN_FAILED', error);
    updateHealth({ status: 'error', message: failure.message });
    throw failure;
  }
}

function readRecord(database) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('saves', 'readonly');
    const request = transaction.objectStore('saves').get(SAVE_KEY);
    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () => reject(request.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

function writeRecord(database, record) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('saves', 'readwrite');
    transaction.objectStore('saves').put(record, SAVE_KEY);
    // Start committing now, even when navigation immediately follows a tap.
    transaction.commit?.();
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

async function readRaw(database) {
  if (database) return readRecord(database);
  const stored = localStore().getItem(FALLBACK_KEY);
  return stored === null ? null : stored;
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function cloneSnapshot(snapshot) {
  if (!isRecord(snapshot)) throw new StorageError('存档格式不正确，原存档已保留。', 'INVALID_SNAPSHOT');
  try {
    const serialized = JSON.stringify(snapshot);
    const cloned = JSON.parse(serialized);
    if (!isRecord(cloned)) throw new Error('Snapshot must be an object');
    return cloned;
  } catch (error) {
    throw new StorageError('存档包含无法保存的内容，原存档已保留。', 'INVALID_SNAPSHOT', error);
  }
}

function normalizeSnapshot(snapshot) {
  const data = cloneSnapshot(snapshot);
  const settings = isRecord(data.settings) ? data.settings : {};
  data.settings = {
    ...settings,
    difficulty: ['beginner', 'normal', 'advanced'].includes(settings.difficulty) ? settings.difficulty : 'normal',
  };

  const dailySeconds = isRecord(data.dailySeconds) ? data.dailySeconds : {};
  data.dailySeconds = Object.fromEntries(Object.entries(dailySeconds).filter(([date, seconds]) =>
    /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Number(seconds)) && Number(seconds) >= 0,
  ).map(([date, seconds]) => [date, Math.floor(Number(seconds))]));
  return data;
}

function migrateRecord(raw) {
  const record = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!isRecord(record)) throw new Error('Save record must be an object');

  // Earlier development snapshots had no envelope. Preserve their fields in the current schema.
  if (record.schemaVersion === undefined) {
    return {
      schemaVersion: SAVE_SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
      data: normalizeSnapshot(record),
    };
  }
  if (record.schemaVersion > SAVE_SCHEMA_VERSION) {
    throw new StorageError('此存档来自较新版本，请使用更新后的游戏打开。', 'NEWER_SAVE_VERSION');
  }
  if (record.schemaVersion === 0) {
    return {
      schemaVersion: SAVE_SCHEMA_VERSION,
      savedAt: record.savedAt || new Date().toISOString(),
      data: normalizeSnapshot(record.data || record.state),
    };
  }
  if (record.schemaVersion < 1 || !isRecord(record.data)) {
    throw new Error('Unsupported or damaged save envelope');
  }
  return { schemaVersion: SAVE_SCHEMA_VERSION, savedAt: record.savedAt || new Date().toISOString(), data: normalizeSnapshot(record.data) };
}

async function backupDamagedRecord(database, raw, reason) {
  const backup = {
    id: `recovery-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    reason,
    raw,
  };
  if (!database) {
    localStore().setItem(FALLBACK_BACKUP_KEY, JSON.stringify(backup));
    return backup.id;
  }
  await new Promise((resolve, reject) => {
    const transaction = database.transaction('backups', 'readwrite');
    transaction.objectStore('backups').put(backup);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
  return backup.id;
}

export async function loadGame() {
  await pendingWrite;
  const database = await backend();
  let raw;
  try {
    raw = await readRaw(database);
  } catch (error) {
    const failure = new StorageError('游戏存档读取失败，请在家长区导出存档后重试。', 'READ_FAILED', error);
    updateHealth({ status: 'error', message: failure.message });
    throw failure;
  }

  if (raw === null) {
    recoveryRequired = false;
    updateHealth({ status: 'empty', message: '', savedAt: null });
    return null;
  }

  let record;
  try {
    record = migrateRecord(raw);
  } catch (error) {
    recoveryRequired = true;
    let backupId = null;
    try {
      backupId = await backupDamagedRecord(database, raw, error.message);
    } catch (backupError) {
      const failure = new StorageError('存档暂时无法读取，原始数据仍保留，请先导出再处理。', 'RECOVERY_BACKUP_FAILED', backupError);
      updateHealth({ status: 'recovery-required', message: failure.message, backupId });
      throw failure;
    }
    const failure = new StorageError('已保留存档备份，请由家长导出数据或确认重置。', error.code || 'CORRUPT_SAVE', error);
    updateHealth({ status: 'recovery-required', message: failure.message, backupId });
    throw failure;
  }

  let migrationError;
  let sourceRecord;
  try {
    sourceRecord = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (JSON.stringify(sourceRecord) !== JSON.stringify(record)) {
      if (database) await writeRecord(database, record);
      else localStore().setItem(FALLBACK_KEY, JSON.stringify(record));
    }
  } catch (error) {
    migrationError = new StorageError('存档已读取，升级保存稍后重试。原存档仍然保留。', 'MIGRATION_WRITE_FAILED', error);
  }

  recoveryRequired = false;
  updateHealth({
    status: migrationError ? 'error' : 'ready',
    message: migrationError?.message || '',
    savedAt: record.savedAt,
  });
  return record.data;
}

export function saveGame(snapshot, { keepLatest = false, flush = false } = {}) {
  let data;
  try {
    data = normalizeSnapshot(snapshot);
  } catch (error) {
    return Promise.reject(error);
  }
  // App snapshots contain the entire game. While the preceding transaction is
  // committing, keep only the latest pending state. Never replace a write in flight.
  if (keepLatest && queuedGameSave) {
    queuedGameSave.data = data;
    if (flush) queuedGameSave.flush?.();
    return queuedGameSave.result;
  }
  const job = { data };
  queuedGameSave = keepLatest ? job : undefined;
  const save = async () => {
    if (queuedGameSave === job) queuedGameSave = undefined;
    if (recoveryRequired) {
      throw new StorageError('请先由家长处理原存档，再保存新的游戏进度。', 'RECOVERY_REQUIRED');
    }
    const database = await backend();
    const savedAt = new Date().toISOString();
    const record = { schemaVersion: SAVE_SCHEMA_VERSION, savedAt, data: job.data };
    try {
      if (database) {
        const transaction = writeRecord(database, record);
        submittedWrite = finished;
        await transaction;
      } else localStore().setItem(FALLBACK_KEY, JSON.stringify(record));
      updateHealth({ status: 'ready', message: '', savedAt });
      return { backend: health.backend, savedAt };
    } catch (error) {
      const failure = new StorageError('本次保存失败，之前的存档仍保留。请在家长区导出当前进度。', 'WRITE_FAILED', error);
      updateHealth({ status: 'error', message: failure.message });
      throw failure;
    }
  };
  // IndexedDB serializes writes to the same store. Once the preceding write
  // has been submitted, a course change can be committed before a reload
  // without waiting for its completion callback. Never jump a queued reset.
  const previous = pendingWrite;
  let ready = previous;
  if (keepLatest && previous === submittedWrite) {
    ready = new Promise(resolve => {
      job.flush = resolve;
      previous.then(resolve);
    });
    if (flush) job.flush();
  }
  const result = ready.then(save);
  job.result = result;
  const finished = Promise.allSettled([previous, result]).then(() => undefined);
  pendingWrite = finished;
  return result;
}

export async function exportSave(snapshot) {
  if (snapshot !== undefined) {
    const data = normalizeSnapshot(snapshot);
    if (!recoveryRequired) {
      await pendingWrite;
      return JSON.stringify({ schemaVersion: SAVE_SCHEMA_VERSION, exportedAt: new Date().toISOString(), data }, null, 2);
    }
    await pendingWrite;
    const database = await backend();
    const raw = await readRaw(database);
    return JSON.stringify({
      schemaVersion: SAVE_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      data,
      recovery: { databaseVersion: DATABASE_VERSION, raw },
    }, null, 2);
  }
  await pendingWrite;
  const database = await backend();
  const raw = await readRaw(database);
  return JSON.stringify({ databaseVersion: DATABASE_VERSION, exportedAt: new Date().toISOString(), raw }, null, 2);
}

export function resetGameStorage({ confirmed = false } = {}) {
  if (!confirmed) return Promise.reject(new StorageError('重置游戏需要家长明确确认。', 'CONFIRMATION_REQUIRED'));
  queuedGameSave = undefined;
  const reset = async () => {
    const database = await backend();
    if (database) {
      await new Promise((resolve, reject) => {
        const transaction = database.transaction('saves', 'readwrite');
        transaction.objectStore('saves').delete(SAVE_KEY);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
      });
    } else {
      localStore().removeItem(FALLBACK_KEY);
    }
    recoveryRequired = false;
    updateHealth({ status: 'empty', message: '', savedAt: null });
  };
  const result = pendingWrite.then(reset);
  pendingWrite = result.catch(() => undefined);
  return result;
}

export const storageVersions = Object.freeze({ database: DATABASE_VERSION, save: SAVE_SCHEMA_VERSION });
