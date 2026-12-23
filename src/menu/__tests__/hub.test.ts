import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EQUIPMENT_TRACKS } from '../../equipment/registry';
import type { LevelProgressRecord } from '../../store/useProgressStore';
import { HUB_ITEMS, getHubItemsBySection, getTrackCategory } from '../hubRegistry';
import {
  BACKUP_VERSION,
  LAST_SESSION_STORAGE_KEY,
  PROGRESS_STORAGE_KEY,
  buildProgressBackup,
  getGlobalProgressSummary,
  getLastPlayedSession,
  importProgressBackup,
  setLastPlayedSession,
} from '../progressUtils';

class MemoryStorage implements Storage {
  private readonly store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) ?? null) : null;
  }

  key(index: number): string | null {
    const keys = Array.from(this.store.keys());
    return keys[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

describe('Hub Registry (src/menu/hubRegistry.ts)', () => {
  it('todos os itens de HUB_ITEMS possuem id único e route válida', () => {
    const ids = new Set<string>();
    for (const item of HUB_ITEMS) {
      expect(item.id.trim().length).toBeGreaterThan(0);
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);

      expect(item.route.trim().length).toBeGreaterThan(0);
      expect(item.route).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('separa corretamente modos e ferramentas via getHubItemsBySection', () => {
    const modes = getHubItemsBySection('modes');
    const tools = getHubItemsBySection('tools');

    expect(modes.map((m) => m.id)).toEqual([
      'inspection-desk',
      'plantao-geral',
      'sandbox',
      'exam',
    ]);
    expect(modes.find((m) => m.id === 'inspection-desk')?.status).toBe('ACTIVE');
    expect(tools.map((t) => t.id)).toEqual(['glossary', 'stats', 'backup']);
    expect(tools.find((t) => t.id === 'backup')?.status).toBe('ACTIVE');
  });

  it('getTrackCategory classifica corretamente todas as 10 trilhas registradas', () => {
    expect(EQUIPMENT_TRACKS).toHaveLength(10);

    expect(getTrackCategory('foundations')).toBe('BASE');
    expect(getTrackCategory('panel')).toBe('BASE');

    expect(getTrackCategory('sensors')).toBe('AUTOMATION');
    expect(getTrackCategory('plc')).toBe('AUTOMATION');
    expect(getTrackCategory('vfd')).toBe('AUTOMATION');
    expect(getTrackCategory('hmi-networks')).toBe('AUTOMATION');

    expect(getTrackCategory('motors')).toBe('FIELD_PROCESS');
    expect(getTrackCategory('pneumatics')).toBe('FIELD_PROCESS');
    expect(getTrackCategory('safety')).toBe('FIELD_PROCESS');
    expect(getTrackCategory('instrumentation-pid')).toBe('FIELD_PROCESS');

    for (const track of EQUIPMENT_TRACKS) {
      expect(['BASE', 'AUTOMATION', 'FIELD_PROCESS']).toContain(getTrackCategory(track.id));
    }
  });
});

describe('Progress Utils (src/menu/progressUtils.ts)', () => {
  const originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: new MemoryStorage(),
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    if (originalLocalStorage) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
    } else {
      Reflect.deleteProperty(globalThis, 'localStorage');
    }
  });

  it('getGlobalProgressSummary soma fases isoladas e compatibilidade legada do panel', () => {
    const panelTrack = EQUIPMENT_TRACKS.find((t) => t.id === 'panel');
    const foundationsTrack = EQUIPMENT_TRACKS.find((t) => t.id === 'foundations');
    expect(panelTrack).toBeDefined();
    expect(foundationsTrack).toBeDefined();

    const firstPanelLevel = panelTrack!.levels[0].id;
    const secondPanelLevel = panelTrack!.levels[1].id;
    const firstFoundationLevel = foundationsTrack!.levels[0].id;

    const completedRecord: LevelProgressRecord = {
      completed: true,
      bestTimeSec: 12,
      stars: 3,
      bestScore: 1000,
      attempts: 1,
    };

    const summary = getGlobalProgressSummary({
      [firstPanelLevel]: completedRecord,
      [`panel:${secondPanelLevel}`]: completedRecord,
      [`foundations:${firstFoundationLevel}`]: completedRecord,
    });

    const expectedTotal = EQUIPMENT_TRACKS.reduce((acc, track) => acc + track.totalLevels, 0);
    expect(summary.totalLevels).toBe(expectedTotal);
    expect(summary.completedLevels).toBe(3);
    expect(summary.percentage).toBe(Math.round((3 / expectedTotal) * 100));
  });

  it('salva e recupera a última sessão jogada em sim:lastSession', () => {
    expect(getLastPlayedSession()).toBeNull();

    setLastPlayedSession({
      equipmentId: 'sensors',
      levelId: 's01',
      levelTitle: 'Primeiro Sensor Indutivo',
      updatedAt: '2026-12-23T03:00:00.000Z',
    });

    expect(getLastPlayedSession()).toEqual({
      equipmentId: 'sensors',
      levelId: 's01',
      levelTitle: 'Primeiro Sensor Indutivo',
      updatedAt: '2026-12-23T03:00:00.000Z',
    });
  });

  it('exporta e importa backup preservando todas as chaves do simulador', () => {
    const progressPayload = JSON.stringify({
      state: {
        records: {
          'panel:l00-circuito-zero': {
            completed: true,
            bestTimeSec: 25,
            stars: 3,
            bestScore: 1000,
            attempts: 1,
          },
        },
      },
      version: 0,
    });

    const sessionPayload = JSON.stringify({
      equipmentId: 'panel',
      levelId: 'l00-circuito-zero',
      levelTitle: 'Circuito Zero',
      updatedAt: '2026-12-23T03:00:00.000Z',
    });

    globalThis.localStorage.setItem(PROGRESS_STORAGE_KEY, progressPayload);
    globalThis.localStorage.setItem(LAST_SESSION_STORAGE_KEY, sessionPayload);
    globalThis.localStorage.setItem('unrelated-key', 'nao-incluir');

    const backup = buildProgressBackup();
    expect(backup.version).toBe(BACKUP_VERSION);
    expect(Object.keys(backup.data)).toContain(PROGRESS_STORAGE_KEY);
    expect(Object.keys(backup.data)).toContain(LAST_SESSION_STORAGE_KEY);
    expect(Object.keys(backup.data)).not.toContain('unrelated-key');

    globalThis.localStorage.clear();
    expect(globalThis.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();

    const result = importProgressBackup(JSON.stringify(backup));
    expect(result.ok).toBe(true);
    expect(result.restoredKeys).toBe(2);
    expect(globalThis.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(progressPayload);
    expect(globalThis.localStorage.getItem(LAST_SESSION_STORAGE_KEY)).toBe(sessionPayload);
  });

  it('rejeita JSON inválido, versão incompatível ou estrutura incorreta', () => {
    expect(importProgressBackup('{json quebrado').ok).toBe(false);
    expect(importProgressBackup('[]').ok).toBe(false);
    expect(importProgressBackup(JSON.stringify({ version: 2, data: {} })).ok).toBe(false);
    expect(importProgressBackup(JSON.stringify({ version: 1, data: null })).ok).toBe(false);
    expect(importProgressBackup(JSON.stringify({ version: 1, data: { 'sim:a': 123 } })).ok).toBe(
      false
    );
  });
});
