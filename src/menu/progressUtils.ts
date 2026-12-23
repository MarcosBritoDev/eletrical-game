import {
  EQUIPMENT_TRACKS,
  type EquipmentId,
} from '../equipment/registry';
import {
  getEquipmentCompletedCount,
  useProgressStore,
  type LevelProgressRecord,
} from '../store/useProgressStore';

export const PROGRESS_STORAGE_KEY = 'eletrolab-iec-progress-v1';
export const LAST_SESSION_STORAGE_KEY = 'sim:lastSession';
export const BACKUP_VERSION = 1;
export const BACKUP_FILENAME = 'progresso-simulador.json';

export interface GlobalProgressSummary {
  readonly completedLevels: number;
  readonly totalLevels: number;
  readonly percentage: number;
}

export interface LastPlayedSession {
  readonly equipmentId: EquipmentId;
  readonly levelId: string;
  readonly levelTitle: string;
  readonly updatedAt: string;
}

export interface ProgressBackupPayload {
  readonly version: 1;
  readonly exportedAt: string;
  readonly data: Record<string, string>;
}

export interface ImportBackupResult {
  readonly ok: boolean;
  readonly restoredKeys: number;
  readonly error?: string;
}

const VALID_EQUIPMENT_IDS = new Set<string>(EQUIPMENT_TRACKS.map((t) => t.id));

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      return globalThis.localStorage;
    }
    return null;
  } catch {
    return null;
  }
}

function isSimulatorStorageKey(key: string): boolean {
  return (
    key === PROGRESS_STORAGE_KEY ||
    key === LAST_SESSION_STORAGE_KEY ||
    key.startsWith('sim:') ||
    key.startsWith('eletrolab-')
  );
}

export function getGlobalProgressSummary(
  records?: Readonly<Record<string, LevelProgressRecord>>
): GlobalProgressSummary {
  const source = records ?? useProgressStore.getState().records;
  let completedLevels = 0;
  let totalLevels = 0;

  for (const track of EQUIPMENT_TRACKS) {
    totalLevels += track.totalLevels;
    completedLevels += getEquipmentCompletedCount(source, track.id, track.levels);
  }

  const percentage =
    totalLevels > 0 ? Math.min(100, Math.round((completedLevels / totalLevels) * 100)) : 0;

  return {
    completedLevels,
    totalLevels,
    percentage,
  };
}

export function getLastPlayedSession(): LastPlayedSession | null {
  const storage = getSafeStorage();
  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(LAST_SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed)) {
      return null;
    }
    const { equipmentId, levelId, levelTitle, updatedAt } = parsed;
    if (
      typeof equipmentId !== 'string' ||
      !VALID_EQUIPMENT_IDS.has(equipmentId) ||
      typeof levelId !== 'string' ||
      levelId.trim().length === 0 ||
      typeof levelTitle !== 'string' ||
      levelTitle.trim().length === 0 ||
      typeof updatedAt !== 'string'
    ) {
      return null;
    }
    return {
      equipmentId: equipmentId as EquipmentId,
      levelId,
      levelTitle,
      updatedAt,
    };
  } catch {
    return null;
  }
}

export function setLastPlayedSession(
  session: Omit<LastPlayedSession, 'updatedAt'> & { readonly updatedAt?: string }
): void {
  const storage = getSafeStorage();
  if (!storage) {
    return;
  }

  const payload: LastPlayedSession = {
    equipmentId: session.equipmentId,
    levelId: session.levelId,
    levelTitle: session.levelTitle,
    updatedAt: session.updatedAt ?? new Date().toISOString(),
  };

  try {
    storage.setItem(LAST_SESSION_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

export function buildProgressBackup(): ProgressBackupPayload {
  const storage = getSafeStorage();
  const data: Record<string, string> = {};

  if (storage) {
    for (let i = 0; i < storage.length; i += 1) {
      const key = storage.key(i);
      if (!key || !isSimulatorStorageKey(key)) {
        continue;
      }
      const value = storage.getItem(key);
      if (typeof value === 'string') {
        data[key] = value;
      }
    }
  }

  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function exportProgressBackup(): ProgressBackupPayload {
  const payload = buildProgressBackup();

  if (typeof document !== 'undefined' && typeof URL !== 'undefined') {
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = BACKUP_FILENAME;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return payload;
}

function syncProgressStoreFromRaw(raw: string): void {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed)) {
      return;
    }
    const stateCandidate = isPlainRecord(parsed.state) ? parsed.state : parsed;
    if (isPlainRecord(stateCandidate.records)) {
      const nextRecords: Record<string, LevelProgressRecord> = {};
      for (const [key, value] of Object.entries(stateCandidate.records)) {
        if (isPlainRecord(value) && typeof value.completed === 'boolean') {
          const starsRaw = typeof value.stars === 'number' ? value.stars : 0;
          const stars = (starsRaw >= 3 ? 3 : starsRaw === 2 ? 2 : starsRaw === 1 ? 1 : 0) as
            | 0
            | 1
            | 2
            | 3;
          nextRecords[key] = {
            completed: value.completed,
            bestTimeSec: typeof value.bestTimeSec === 'number' ? value.bestTimeSec : null,
            stars,
            bestScore: typeof value.bestScore === 'number' ? value.bestScore : 0,
            attempts: typeof value.attempts === 'number' ? value.attempts : 0,
          };
        }
      }
      useProgressStore.setState({ records: nextRecords });
    }
  } catch {
    // Keep localStorage restored value even if runtime sync fails
  }
}

export function importProgressBackup(fileContent: string): ImportBackupResult {
  const storage = getSafeStorage();
  if (!storage) {
    return {
      ok: false,
      restoredKeys: 0,
      error: 'Armazenamento local (localStorage) indisponível neste ambiente.',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(fileContent);
  } catch {
    return {
      ok: false,
      restoredKeys: 0,
      error: 'Arquivo JSON inválido. Verifique se o backup não está corrompido.',
    };
  }

  if (!isPlainRecord(parsed)) {
    return {
      ok: false,
      restoredKeys: 0,
      error: 'Formato de backup inválido: era esperado um objeto JSON.',
    };
  }

  if (parsed.version !== BACKUP_VERSION) {
    return {
      ok: false,
      restoredKeys: 0,
      error: `Versão de backup não suportada (esperada v${BACKUP_VERSION}).`,
    };
  }

  if (!isPlainRecord(parsed.data)) {
    return {
      ok: false,
      restoredKeys: 0,
      error: 'Estrutura de backup inválida: campo "data" ausente ou incorreto.',
    };
  }

  const entries = Object.entries(parsed.data);
  for (const [key, value] of entries) {
    if (typeof key !== 'string' || key.length === 0 || typeof value !== 'string') {
      return {
        ok: false,
        restoredKeys: 0,
        error: 'Estrutura de backup inválida: todas as chaves e valores em "data" devem ser texto.',
      };
    }
  }

  let restoredKeys = 0;
  try {
    for (const [key, value] of entries) {
      if (!isSimulatorStorageKey(key)) {
        continue;
      }
      storage.setItem(key, value as string);
      restoredKeys += 1;
      if (key === PROGRESS_STORAGE_KEY) {
        syncProgressStoreFromRaw(value as string);
      }
    }
  } catch {
    return {
      ok: false,
      restoredKeys,
      error: 'Não foi possível gravar os dados no localStorage.',
    };
  }

  return { ok: true, restoredKeys };
}
