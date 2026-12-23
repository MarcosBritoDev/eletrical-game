export interface Rng {
  next(): number;
  int(min: number, max: number): number;
  pick<T>(items: readonly T[]): T;
  chance(probability: number): boolean;
}

/**
 * Gerador pseudoaleatório determinístico baseado no algoritmo Mulberry32.
 */
export function createRng(seed: number): Rng {
  let state = seed >>> 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (min: number, max: number): number => {
    const low = Math.ceil(Math.min(min, max));
    const high = Math.floor(Math.max(min, max));
    return low + Math.floor(next() * (high - low + 1));
  };

  const pick = <T,>(items: readonly T[]): T => {
    const index = Math.floor(next() * items.length);
    return items[Math.min(index, Math.max(0, items.length - 1))];
  };

  const chance = (probability: number): boolean => {
    if (probability <= 0) {
      return false;
    }
    if (probability >= 1) {
      return true;
    }
    return next() < probability;
  };

  return { next, int, pick, chance };
}

export function generateDisplaySeed(): number {
  return 1000 + Math.floor(Math.random() * 9000);
}
