import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_EQUIPMENT_ID, type EquipmentId } from '../equipment/registry';

export interface LevelOrderRef {
  readonly id: string;
  readonly order: number;
}

export interface LevelProgressRecord {
  readonly completed: boolean;
  readonly bestTimeSec: number | null;
  readonly stars: 0 | 1 | 2 | 3;
  readonly bestScore: number;
  readonly attempts: number;
}

const EQUIPMENT_KEY_SEPARATOR = ':';

export function makeProgressKey(equipmentId: EquipmentId, levelId: string): string {
  return `${equipmentId}${EQUIPMENT_KEY_SEPARATOR}${levelId}`;
}

export function getLevelRecord(
  records: Readonly<Record<string, LevelProgressRecord>>,
  equipmentId: EquipmentId,
  levelId: string
): LevelProgressRecord | undefined {
  const scoped = records[makeProgressKey(equipmentId, levelId)];
  if (scoped) {
    return scoped;
  }
  if (equipmentId === DEFAULT_EQUIPMENT_ID) {
    return records[levelId];
  }
  return undefined;
}

export function getEquipmentCompletedCount(
  records: Readonly<Record<string, LevelProgressRecord>>,
  equipmentId: EquipmentId,
  levels: readonly LevelOrderRef[]
): number {
  return levels.filter((lvl) => getLevelRecord(records, equipmentId, lvl.id)?.completed).length;
}

function isKeyForEquipment(key: string, equipmentId: EquipmentId): boolean {
  const prefix = `${equipmentId}${EQUIPMENT_KEY_SEPARATOR}`;
  if (key.startsWith(prefix)) {
    return true;
  }
  if (equipmentId === DEFAULT_EQUIPMENT_ID && !key.includes(EQUIPMENT_KEY_SEPARATOR)) {
    return true;
  }
  return false;
}

interface ProgressStoreState {
  records: Record<string, LevelProgressRecord>;
  recordCompletion: (params: {
    equipmentId?: EquipmentId;
    levelId: string;
    timeSec: number;
    score: number;
    stars: 1 | 2 | 3;
  }) => void;
  resetProgress: (equipmentId?: EquipmentId) => void;
}

export function calculateLevelStars(params: {
  score: number;
  maxScore: number;
  timeSec: number;
  parTimeSec: number;
  shortCircuits: number;
  energizedContinuityErrors: number;
  unnecessaryReplacements: number;
}): 1 | 2 | 3 {
  const ratio = params.maxScore > 0 ? params.score / params.maxScore : 0;
  const totalErrors =
    params.shortCircuits + params.energizedContinuityErrors + params.unnecessaryReplacements;

  if (totalErrors === 0 && ratio >= 0.85 && params.timeSec <= params.parTimeSec * 1.6) {
    return 3;
  }
  if (totalErrors <= 1 && ratio >= 0.6) {
    return 2;
  }
  return 1;
}

export function isLevelUnlocked(
  level: LevelOrderRef,
  allLevels: readonly LevelOrderRef[],
  records: Readonly<Record<string, LevelProgressRecord>>,
  equipmentId: EquipmentId = DEFAULT_EQUIPMENT_ID
): boolean {
  const sorted = [...allLevels].sort((a, b) => a.order - b.order);
  const index = sorted.findIndex((item) => item.id === level.id);
  if (index <= 0) {
    return true;
  }
  const prev = sorted[index - 1];
  return Boolean(getLevelRecord(records, equipmentId, prev.id)?.completed);
}

export const useProgressStore = create<ProgressStoreState>()(
  persist(
    (set) => ({
      records: {},
      recordCompletion: ({ equipmentId = DEFAULT_EQUIPMENT_ID, levelId, timeSec, score, stars }) => {
        set((state) => {
          const storageKey = makeProgressKey(equipmentId, levelId);
          const prev = getLevelRecord(state.records, equipmentId, levelId);
          const bestTimeSec =
            prev?.bestTimeSec === null || prev?.bestTimeSec === undefined
              ? timeSec
              : Math.min(prev.bestTimeSec, timeSec);
          const bestScore = prev ? Math.max(prev.bestScore, score) : score;
          const bestStars = (prev ? Math.max(prev.stars, stars) : stars) as 0 | 1 | 2 | 3;

          return {
            records: {
              ...state.records,
              [storageKey]: {
                completed: true,
                bestTimeSec,
                stars: bestStars,
                bestScore,
                attempts: (prev?.attempts ?? 0) + 1,
              },
            },
          };
        });
      },
      resetProgress: (equipmentId) => {
        if (!equipmentId) {
          set({ records: {} });
          return;
        }
        set((state) => {
          const nextRecords: Record<string, LevelProgressRecord> = {};
          for (const [key, value] of Object.entries(state.records)) {
            if (!isKeyForEquipment(key, equipmentId)) {
              nextRecords[key] = value;
            }
          }
          return { records: nextRecords };
        });
      },
    }),
    {
      name: 'eletrolab-iec-progress-v1',
    }
  )
);
