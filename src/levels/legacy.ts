import { level1 } from './level1';
import { level2 } from './level2';
import type { LegacyLevelDefinition } from './legacyTypes';

export const LEGACY_LEVELS: LegacyLevelDefinition[] = [level1, level2];

export function getLegacyLevelById(id: string): LegacyLevelDefinition {
  return LEGACY_LEVELS.find((l) => l.id === id) ?? LEGACY_LEVELS[0];
}
