import { useCallback, useEffect, useState } from 'react';
import type { VisualMode } from './backdropRegistry';

export const VISUAL_MODE_STORAGE_KEY = 'sim:visualMode';
export const DEFAULT_VISUAL_MODE: VisualMode = 'REALISTIC';
const VISUAL_MODE_EVENT = 'sim:visual-mode-change';

function isVisualMode(value: unknown): value is VisualMode {
  return value === 'REALISTIC' || value === 'FOCUS';
}

function getSafeStorage(): Storage | null {
  if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) {
    return null;
  }
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function getVisualMode(): VisualMode {
  const storage = getSafeStorage();
  if (!storage) {
    return DEFAULT_VISUAL_MODE;
  }
  try {
    const raw = storage.getItem(VISUAL_MODE_STORAGE_KEY);
    return isVisualMode(raw) ? raw : DEFAULT_VISUAL_MODE;
  } catch {
    return DEFAULT_VISUAL_MODE;
  }
}

export function setVisualMode(mode: VisualMode): void {
  const storage = getSafeStorage();
  if (storage) {
    try {
      storage.setItem(VISUAL_MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent<VisualMode>(VISUAL_MODE_EVENT, { detail: mode }));
  }
}

export function useVisualMode(): readonly [VisualMode, (mode: VisualMode) => void, () => void] {
  const [mode, setModeState] = useState<VisualMode>(() => getVisualMode());

  useEffect(() => {
    const handleCustomChange = (event: Event): void => {
      const custom = event as CustomEvent<VisualMode>;
      if (isVisualMode(custom.detail)) {
        setModeState(custom.detail);
      } else {
        setModeState(getVisualMode());
      }
    };

    const handleStorageChange = (event: StorageEvent): void => {
      if (event.key === VISUAL_MODE_STORAGE_KEY || event.key === null) {
        setModeState(getVisualMode());
      }
    };

    window.addEventListener(VISUAL_MODE_EVENT, handleCustomChange);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener(VISUAL_MODE_EVENT, handleCustomChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const updateMode = useCallback((nextMode: VisualMode): void => {
    setVisualMode(nextMode);
    setModeState(nextMode);
  }, []);

  const toggleMode = useCallback((): void => {
    const current = getVisualMode();
    const next: VisualMode = current === 'REALISTIC' ? 'FOCUS' : 'REALISTIC';
    setVisualMode(next);
    setModeState(next);
  }, []);

  return [mode, updateMode, toggleMode] as const;
}
