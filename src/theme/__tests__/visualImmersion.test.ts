import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RealisticBackdrop } from '../../components/RealisticBackdrop';
import { EQUIPMENT_TRACKS } from '../../equipment/registry';
import {
  BACKDROP_REGISTRY,
  getBackdropConfig,
  type BackdropId,
  type SurfaceTexture,
} from '../backdropRegistry';
import {
  DEFAULT_VISUAL_MODE,
  VISUAL_MODE_STORAGE_KEY,
  getVisualMode,
  setVisualMode,
} from '../visualSettings';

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
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

const VALID_TEXTURES: readonly SurfaceTexture[] = [
  'METAL',
  'BRUSHED',
  'ESD_DESK',
  'CONTROL_ROOM',
  'NONE',
];

describe('Backdrop Registry (src/theme/backdropRegistry.ts)', () => {
  it('contém todas as 10 trilhas + hub + inspection-desk + plantao-geral', () => {
    const requiredIds: BackdropId[] = [
      'hub',
      ...EQUIPMENT_TRACKS.map((track) => track.id),
      'inspection-desk',
      'plantao-geral',
    ];

    expect(EQUIPMENT_TRACKS).toHaveLength(10);

    for (const id of requiredIds) {
      const config = BACKDROP_REGISTRY[id];
      expect(config).toBeDefined();
      expect(config.id).toBe(id);
      expect(config.imagePath).toMatch(/^\/backdrops\/[a-z0-9-]+\.webp$/);
      expect(config.opacity).toBeGreaterThanOrEqual(0.18);
      expect(config.opacity).toBeLessThanOrEqual(0.28);
      expect(config.blurPx).toBeGreaterThanOrEqual(2);
      expect(config.blurPx).toBeLessThanOrEqual(4);
      expect(config.fallbackGradient.length).toBeGreaterThan(20);
      expect(VALID_TEXTURES).toContain(config.surfaceTexture);
    }
  });

  it('getBackdropConfig retorna a configuração exata para cada ID', () => {
    expect(getBackdropConfig('hub').imagePath).toBe('/backdrops/factory-hub.webp');
    expect(getBackdropConfig('inspection-desk').surfaceTexture).toBe('ESD_DESK');
    expect(getBackdropConfig('plantao-geral').imagePath).toBe('/backdrops/plantao-geral.webp');
  });
});

describe('Visual Settings (src/theme/visualSettings.ts)', () => {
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

  it('retorna REALISTIC por padrão quando não há valor salvo', () => {
    expect(DEFAULT_VISUAL_MODE).toBe('REALISTIC');
    expect(getVisualMode()).toBe('REALISTIC');
  });

  it('persiste e recupera REALISTIC / FOCUS em localStorage (sim:visualMode)', () => {
    setVisualMode('FOCUS');
    expect(globalThis.localStorage.getItem(VISUAL_MODE_STORAGE_KEY)).toBe('FOCUS');
    expect(getVisualMode()).toBe('FOCUS');

    setVisualMode('REALISTIC');
    expect(globalThis.localStorage.getItem(VISUAL_MODE_STORAGE_KEY)).toBe('REALISTIC');
    expect(getVisualMode()).toBe('REALISTIC');
  });

  it('retorna REALISTIC caso localStorage contenha um valor inválido', () => {
    globalThis.localStorage.setItem(VISUAL_MODE_STORAGE_KEY, 'INVALID_MODE');
    expect(getVisualMode()).toBe('REALISTIC');
  });
});

describe('RealisticBackdrop fallback e modo Foco', () => {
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

  it('renderiza fallbackGradient e camada de imagem em modo REALISTIC', () => {
    setVisualMode('REALISTIC');
    const html = renderToStaticMarkup(
      createElement(RealisticBackdrop, {
        id: 'panel',
        children: createElement('span', null, 'Conteúdo'),
      })
    );

    expect(html).toContain('data-visual-mode="REALISTIC"');
    expect(html).toContain('data-backdrop-id="panel"');
    expect(html).toContain('src="/backdrops/panel.webp"');
    expect(html).toContain('background-image:');
    expect(html).toContain('Conteúdo');
  });

  it('remove imagem e gradiente quando visualMode === FOCUS', () => {
    setVisualMode('FOCUS');
    const html = renderToStaticMarkup(
      createElement(RealisticBackdrop, {
        id: 'panel',
        children: createElement('span', null, 'Modo Limpo'),
      })
    );

    expect(html).toContain('data-visual-mode="FOCUS"');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('/backdrops/panel.webp');
    expect(html).toContain('Modo Limpo');
  });
});
