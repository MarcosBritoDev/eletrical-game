import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  generateInfiniteCase,
  generateShiftCases,
  generateTutorialCases,
  getAllFieldIdsInCase,
} from '../caseGenerator';
import { createRng } from '../rng';
import { getRulesForDay, RULES_CATALOG } from '../rulesCatalog';
import {
  DAY_CASE_COUNT,
  INFINITE_BEST_KEY,
  PROGRESS_KEY,
  applyJudgmentToShift,
  createInitialShiftState,
  getTutorialCoachmark,
  judgeCase,
  loadInfiniteBest,
  loadShiftProgress,
  recordInfiniteResult,
  recordShiftCompletion,
  toggleSelectedField,
} from '../shiftEngine';
import type { ShiftDay } from '../types';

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

describe('Mesa de Liberação (O.S.) — Tutorial (Dia 0)', () => {
  it('gera as 3 O.S. fixas do Tutorial sem cronômetro e sem penalidades', () => {
    const tutorialState = createInitialShiftState(0);
    expect(tutorialState.timeLeftSec).toBeNull();
    expect(DAY_CASE_COUNT[0]).toBe(3);

    const cases = generateTutorialCases();
    expect(cases).toHaveLength(3);
    expect(generateShiftCases(0, 3)).toHaveLength(3);

    // #T01 válida
    expect(cases[0].id).toBe('tutorial-t01');
    expect(cases[0].isValid).toBe(true);

    // #T02 inválida (wrong-motor-closure)
    expect(cases[1].id).toBe('tutorial-t02');
    expect(cases[1].isValid).toBe(false);
    expect(cases[1].discrepancy?.id).toBe('wrong-motor-closure');

    // #T03 inválida (low-megger)
    expect(cases[2].id).toBe('tutorial-t03');
    expect(cases[2].isValid).toBe(false);
    expect(cases[2].discrepancy?.id).toBe('low-megger');

    for (const item of cases) {
      if (!item.isValid) {
        const ids = getAllFieldIdsInCase(item);
        const [a, b] = item.discrepancy!.fieldPair;
        expect(ids.has(a)).toBe(true);
        expect(ids.has(b)).toBe(true);
      }
    }

    // Sem penalidade de dinheiro ou acidentes no Dia 0
    const falsePos = judgeCase(cases[0], 'BLOCK', []);
    expect(falsePos.creditsDelta).toBe(0);
    expect(falsePos.warningsDelta).toBe(0);

    const wrongApprove = judgeCase(cases[1], 'APPROVE', []);
    expect(wrongApprove.creditsDelta).toBe(0);
    expect(wrongApprove.accidentsDelta).toBe(0);

    // Coachmark guiado por etapas
    expect(getTutorialCoachmark(0, 'NONE', [], 'ALL').stepLabel).toContain('#T01');
    expect(getTutorialCoachmark(1, 'NONE', [], 'ALL').completed).toBe(false);
    expect(
      getTutorialCoachmark(1, 'SELECTING', ['os_voltage', 'motor_closure'], 'ALL').completed
    ).toBe(true);
    expect(
      getTutorialCoachmark(2, 'SELECTING', ['megger_value', 'field_release'], 'MOTORS').completed
    ).toBe(true);
  });
});

describe('Mesa de Liberação (O.S.) — Catálogo Expandido e Geração de Casos', () => {
  it('possui catálogo expandido cobrindo todas as 9 áreas do simulador', () => {
    expect(RULES_CATALOG.length).toBe(25);
    expect(getRulesForDay(1).length).toBe(4);
    expect(getRulesForDay(2).length).toBe(11);
    expect(getRulesForDay(3).length).toBe(17);
    expect(getRulesForDay(4).length).toBe(23);
    expect(getRulesForDay(5).length).toBe(25);
  });

  it('gera a quantidade correta (8, 10, 12, 14, 16) sem repetir regra consecutivamente', () => {
    const expectedCounts: Readonly<Record<Exclude<ShiftDay, 0>, number>> = {
      1: 8,
      2: 10,
      3: 12,
      4: 14,
      5: 16,
    };

    const days: readonly Exclude<ShiftDay, 0>[] = [1, 2, 3, 4, 5];
    for (const day of days) {
      const count = DAY_CASE_COUNT[day];
      expect(count).toBe(expectedCounts[day]);

      const cases = generateShiftCases(day, count, 2000 + day);
      expect(cases).toHaveLength(count);

      const allowedIds = new Set(getRulesForDay(day).map((r) => r.id));
      let prevInvalidRuleId: string | null = null;

      for (const item of cases) {
        expect(item.documents.length).toBeGreaterThanOrEqual(2);
        const allFieldIds = getAllFieldIdsInCase(item);

        if (item.isValid) {
          expect(item.discrepancy).toBeUndefined();
        } else {
          const ruleId = item.discrepancy!.id;
          expect(allowedIds.has(ruleId)).toBe(true);
          expect(ruleId).not.toBe(prevInvalidRuleId);
          prevInvalidRuleId = ruleId;

          const [fieldA, fieldB] = item.discrepancy!.fieldPair;
          expect(allFieldIds.has(fieldA)).toBe(true);
          expect(allFieldIds.has(fieldB)).toBe(true);
        }
      }
    }
  });

  it('todas as regras do rulesCatalog geram fieldPair válido nos documentos', () => {
    const cases = generateShiftCases(5, 300, 999);
    const verifiedRuleIds = new Set<string>();

    for (const item of cases) {
      if (!item.isValid && item.discrepancy) {
        const allFieldIds = getAllFieldIdsInCase(item);
        const [a, b] = item.discrepancy.fieldPair;
        expect(allFieldIds.has(a)).toBe(true);
        expect(allFieldIds.has(b)).toBe(true);
        verifiedRuleIds.add(item.discrepancy.id);
      }
    }

    expect(verifiedRuleIds.size).toBe(RULES_CATALOG.length);
  });
});

describe('Mesa de Liberação (O.S.) — Motor de Julgamento e Progresso', () => {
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

  it('julga corretamente os 4 desfechos principais (+ bloqueio parcial sem lupa)', () => {
    const cases = generateShiftCases(4, 14, 42);
    const validCase = cases.find((c) => c.isValid)!;
    const invalidCase = cases.find((c) => !c.isValid)!;
    const [pairA, pairB] = invalidCase.discrepancy!.fieldPair;

    const okApprove = judgeCase(validCase, 'APPROVE', []);
    expect(okApprove.outcome).toBe('APPROVE_CORRECT');
    expect(okApprove.creditsDelta).toBe(150);

    const okBlock = judgeCase(invalidCase, 'BLOCK', [pairB, pairA]);
    expect(okBlock.outcome).toBe('BLOCK_CORRECT_EXACT');
    expect(okBlock.creditsDelta).toBe(200);

    const partialBlock = judgeCase(invalidCase, 'BLOCK', []);
    expect(partialBlock.outcome).toBe('BLOCK_PARTIAL');
    expect(partialBlock.creditsDelta).toBe(50);

    const falsePositive = judgeCase(validCase, 'BLOCK', []);
    expect(falsePositive.outcome).toBe('FALSE_POSITIVE');
    expect(falsePositive.creditsDelta).toBe(-50);
    expect(falsePositive.warningsDelta).toBe(1);

    const graveError = judgeCase(invalidCase, 'APPROVE', []);
    expect(graveError.outcome).toBe('GRAVE_ACCIDENT');
    expect(graveError.creditsDelta).toBe(-250);
    expect(graveError.accidentsDelta).toBe(1);

    const s0 = createInitialShiftState(4);
    const s1 = applyJudgmentToShift(s0, okApprove);
    const s2 = applyJudgmentToShift(s1, okBlock);
    expect(s2.credits).toBe(350);
    expect(s2.score).toBe(250);
  });

  it('toggleSelectedField mantém no máximo 2 campos e permite desmarcar', () => {
    let selected: readonly string[] = [];
    selected = toggleSelectedField(selected, 'a');
    selected = toggleSelectedField(selected, 'b');
    selected = toggleSelectedField(selected, 'c');
    expect(selected).toEqual(['b', 'c']);
    selected = toggleSelectedField(selected, 'b');
    expect(selected).toEqual(['c']);
  });

  it('persiste maior dia desbloqueado e recorde sem sobrescrever pelo Tutorial (Dia 0)', () => {
    expect(loadShiftProgress()).toEqual({ highestUnlockedDay: 1, bestCredits: 0 });
    expect(recordShiftCompletion(0, 0)).toEqual({ highestUnlockedDay: 1, bestCredits: 0 });

    const p1 = recordShiftCompletion(1, 500);
    expect(p1).toEqual({ highestUnlockedDay: 2, bestCredits: 500 });
    expect(globalThis.localStorage.getItem(PROGRESS_KEY)).not.toBeNull();
  });

  it('persiste recorde de sequência e maior saldo no modo infinito', () => {
    expect(loadInfiniteBest()).toEqual({ bestStreak: 0, bestCredits: 0 });

    const r1 = recordInfiniteResult(7, 1150);
    expect(r1).toEqual({ bestStreak: 7, bestCredits: 1150 });
    expect(globalThis.localStorage.getItem(INFINITE_BEST_KEY)).not.toBeNull();

    const r2 = recordInfiniteResult(4, 1400);
    expect(r2).toEqual({ bestStreak: 7, bestCredits: 1400 });
  });
});

describe('Mesa de Liberação (O.S.) — Modo Infinito e RNG Determinístico', () => {
  it('mesma seed gera exatamente a mesma O.S.', () => {
    const rngA = createRng(4821);
    const rngB = createRng(4821);

    const caseA = generateInfiniteCase(rngA, 0, [], 4821);
    const caseB = generateInfiniteCase(rngB, 0, [], 4821);

    expect(caseA).toEqual(caseB);
    expect(caseA.seed).toBe(4821);
  });

  it('em 50 casos gerados, nunca repete regra consecutivamente e todo fieldPair é válido', () => {
    const rng = createRng(9001);
    let recentRuleIds: string[] = [];
    let prevInvalidRuleId: string | null = null;

    for (let i = 0; i < 50; i += 1) {
      const item = generateInfiniteCase(rng, i, recentRuleIds, 9001);
      expect(item.seed).toBe(9001);
      expect(item.documents.length).toBeGreaterThanOrEqual(2);

      if (!item.isValid && item.discrepancy) {
        const ruleId = item.discrepancy.id;
        expect(ruleId).not.toBe(prevInvalidRuleId);
        expect(recentRuleIds).not.toContain(ruleId);
        prevInvalidRuleId = ruleId;
        recentRuleIds = [...recentRuleIds.slice(-2), ruleId];

        const fieldIds = getAllFieldIdsInCase(item);
        const [a, b] = item.discrepancy.fieldPair;
        expect(fieldIds.has(a)).toBe(true);
        expect(fieldIds.has(b)).toBe(true);
      }
    }
  });
});
