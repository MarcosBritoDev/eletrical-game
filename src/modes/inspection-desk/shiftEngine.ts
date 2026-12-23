import type { InspectionCase, RuleCategory, ShiftDay } from './types';

export type InspectMode = 'NONE' | 'SELECTING';

export type JudgmentAction = 'APPROVE' | 'BLOCK';

export type JudgmentOutcomeKind =
  | 'APPROVE_CORRECT'
  | 'BLOCK_CORRECT_EXACT'
  | 'BLOCK_PARTIAL'
  | 'FALSE_POSITIVE'
  | 'GRAVE_ACCIDENT';

export interface JudgmentResult {
  readonly outcome: JudgmentOutcomeKind;
  readonly action: JudgmentAction;
  readonly creditsDelta: number;
  readonly scoreDelta: number;
  readonly warningsDelta: number;
  readonly accidentsDelta: number;
  readonly title: string;
  readonly message: string;
  readonly expectedPair?: readonly [string, string];
}

export interface ShiftState {
  readonly day: ShiftDay;
  readonly currentIndex: number;
  readonly score: number;
  readonly credits: number;
  readonly warnings: number;
  readonly accidents: number;
  readonly correctApprovals: number;
  readonly correctBlocks: number;
  readonly timeLeftSec: number | null;
  readonly inspectMode: InspectMode;
  readonly selectedFields: readonly string[];
  readonly finished: boolean;
}

export interface ShiftProgress {
  readonly highestUnlockedDay: ShiftDay;
  readonly bestCredits: number;
}

export interface InfiniteBestRecord {
  readonly bestStreak: number;
  readonly bestCredits: number;
}

export interface TutorialCoachmarkInfo {
  readonly stepLabel: string;
  readonly instruction: string;
  readonly completed: boolean;
}

export const PROGRESS_KEY = 'inspection-desk:progress';
export const INFINITE_BEST_KEY = 'inspection-desk:infinite-best';
export const INFINITE_MAX_ACCIDENTS = 3;
export const INFINITE_STREAK_STEP = 5;
export const INFINITE_STREAK_BONUS = 100;

export const DAY_DURATION_SEC: Readonly<Record<ShiftDay, number | null>> = {
  0: null,
  1: 210,
  2: 240,
  3: 270,
  4: 285,
  5: 270,
};

export const DAY_CASE_COUNT: Readonly<Record<ShiftDay, number>> = {
  0: 3,
  1: 8,
  2: 10,
  3: 12,
  4: 14,
  5: 16,
};

export function createInitialShiftState(day: ShiftDay): ShiftState {
  return {
    day,
    currentIndex: 0,
    score: 0,
    credits: 0,
    warnings: 0,
    accidents: 0,
    correctApprovals: 0,
    correctBlocks: 0,
    timeLeftSec: DAY_DURATION_SEC[day],
    inspectMode: 'NONE',
    selectedFields: [],
    finished: false,
  };
}

export function isMatchingFieldPair(
  selected: readonly string[],
  expected: readonly [string, string]
): boolean {
  if (selected.length !== 2) {
    return false;
  }
  const [a, b] = selected;
  const [x, y] = expected;
  return (a === x && b === y) || (a === y && b === x);
}

export function judgeCase(
  inspectionCase: InspectionCase,
  action: JudgmentAction,
  selectedFields: readonly string[]
): JudgmentResult {
  const isTutorial = inspectionCase.day === 0;

  if (action === 'APPROVE') {
    if (inspectionCase.isValid) {
      return {
        outcome: 'APPROVE_CORRECT',
        action,
        creditsDelta: isTutorial ? 0 : 150,
        scoreDelta: 100,
        warningsDelta: 0,
        accidentsDelta: 0,
        title: 'Energização Liberada Corretamente',
        message: 'Todos os documentos e parâmetros estão em conformidade com as normas.',
      };
    }

    const discrepancy = inspectionCase.discrepancy;
    return {
      outcome: 'GRAVE_ACCIDENT',
      action,
      creditsDelta: isTutorial ? 0 : -250,
      scoreDelta: 0,
      warningsDelta: 0,
      accidentsDelta: isTutorial ? 0 : 1,
      title: isTutorial
        ? 'Treinamento — Esta O.S. tinha irregularidade!'
        : 'ACIDENTE GRAVE — O.S. Irregular Aprovada!',
      message:
        discrepancy?.accidentReport ??
        'A liberação indevida causou falha grave no equipamento.',
      expectedPair: discrepancy?.fieldPair,
    };
  }

  // action === 'BLOCK'
  if (inspectionCase.isValid) {
    return {
      outcome: 'FALSE_POSITIVE',
      action,
      creditsDelta: isTutorial ? 0 : -50,
      scoreDelta: 0,
      warningsDelta: isTutorial ? 0 : 1,
      accidentsDelta: 0,
      title: isTutorial ? 'Treinamento — Falso Positivo' : 'Advertência — Falso Positivo',
      message: 'Linha parada sem necessidade. A documentação estava correta e dentro da norma.',
    };
  }

  const discrepancy = inspectionCase.discrepancy;
  if (discrepancy && isMatchingFieldPair(selectedFields, discrepancy.fieldPair)) {
    return {
      outcome: 'BLOCK_CORRECT_EXACT',
      action,
      creditsDelta: isTutorial ? 0 : 200,
      scoreDelta: 150,
      warningsDelta: 0,
      accidentsDelta: 0,
      title: 'Interdição Perfeita (Lupa Correta)!',
      message: `Divergência confirmada: ${discrepancy.description}`,
      expectedPair: discrepancy.fieldPair,
    };
  }

  return {
    outcome: 'BLOCK_PARTIAL',
    action,
    creditsDelta: isTutorial ? 0 : 50,
    scoreDelta: 50,
    warningsDelta: 0,
    accidentsDelta: 0,
    title: 'Bloqueio Correto (Sem Par Exato na Lupa)',
    message: discrepancy
      ? `A O.S. realmente tinha erro, mas a lupa não marcou o par exato. Regra: ${discrepancy.description}`
      : 'A O.S. possuía irregularidade, mas os campos exatos não foram destacados.',
    expectedPair: discrepancy?.fieldPair,
  };
}

export function applyJudgmentToShift(state: ShiftState, result: JudgmentResult): ShiftState {
  return {
    ...state,
    score: Math.max(0, state.score + result.scoreDelta),
    credits: state.credits + result.creditsDelta,
    warnings: state.warnings + result.warningsDelta,
    accidents: state.accidents + result.accidentsDelta,
    correctApprovals: state.correctApprovals + (result.outcome === 'APPROVE_CORRECT' ? 1 : 0),
    correctBlocks:
      state.correctBlocks +
      (result.outcome === 'BLOCK_CORRECT_EXACT' || result.outcome === 'BLOCK_PARTIAL' ? 1 : 0),
    inspectMode: 'NONE',
    selectedFields: [],
  };
}

export function toggleSelectedField(
  selectedFields: readonly string[],
  fieldId: string
): readonly string[] {
  if (selectedFields.includes(fieldId)) {
    return selectedFields.filter((id) => id !== fieldId);
  }
  if (selectedFields.length >= 2) {
    return [selectedFields[1], fieldId];
  }
  return [...selectedFields, fieldId];
}

export function getTutorialCoachmark(
  caseIndex: number,
  inspectMode: InspectMode,
  selectedFields: readonly string[],
  selectedCategory: RuleCategory | 'ALL'
): TutorialCoachmarkInfo {
  if (caseIndex === 0) {
    return {
      stepLabel: 'Tutorial #T01 · 1/1',
      instruction:
        'Leia a O.S., confira a Permissão LOTO assinada e a Placa do Motor (380 V / Estrela Y). Tudo certo? Clique em APROVADO!',
      completed: false,
    };
  }

  if (caseIndex === 1) {
    const hasVoltage = selectedFields.includes('os_voltage');
    const hasClosure = selectedFields.includes('motor_closure');

    if (inspectMode !== 'SELECTING' && !(hasVoltage && hasClosure)) {
      return {
        stepLabel: 'Tutorial #T02 · Passo 1/4',
        instruction:
          'Motor 220/380 V em rede 380 V está fechado em Δ (Triângulo)! Clique no botão "Lupa" para ativar o modo de marcação.',
        completed: false,
      };
    }
    if (!hasVoltage) {
      return {
        stepLabel: 'Tutorial #T02 · Passo 2/4',
        instruction: 'Agora clique no campo "Tensão da Rede" (380 V AC) na Ordem de Serviço.',
        completed: false,
      };
    }
    if (!hasClosure) {
      return {
        stepLabel: 'Tutorial #T02 · Passo 3/4',
        instruction: 'Agora clique no campo "Fechamento" (Triângulo Δ) na Placa do Motor.',
        completed: false,
      };
    }
    return {
      stepLabel: 'Tutorial #T02 · Passo 4/4',
      instruction: 'Par divergente marcado na Lupa! Agora clique no carimbo vermelho BLOQUEADO.',
      completed: true,
    };
  }

  // caseIndex === 2 (#T03)
  const hasMegger = selectedFields.includes('megger_value');
  const hasRelease = selectedFields.includes('field_release');

  if (selectedCategory !== 'MOTORS' && !(hasMegger && hasRelease)) {
    return {
      stepLabel: 'Tutorial #T03 · Passo 1/3',
      instruction:
        'Abra o filtro "Motores" no Manual de Normas à direita e confira o limite mínimo do Megômetro (≥ 5 MΩ).',
      completed: false,
    };
  }
  if (!(hasMegger && hasRelease)) {
    return {
      stepLabel: 'Tutorial #T03 · Passo 2/3',
      instruction:
        'A leitura está em 0.9 MΩ (< 5 MΩ), mas o laudo diz "Normal". Ative a "Lupa" e marque "Isolamento Fase-Terra" e "Parecer Técnico".',
      completed: false,
    };
  }
  return {
    stepLabel: 'Tutorial #T03 · Passo 3/3',
    instruction: 'Perfeito! Agora clique no carimbo vermelho BLOQUEADO para interditar a partida.',
    completed: true,
  };
}

function getSafeStorage(): Storage | null {
  try {
    return typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null;
  } catch {
    return null;
  }
}

export function loadShiftProgress(): ShiftProgress {
  const storage = getSafeStorage();
  if (!storage) {
    return { highestUnlockedDay: 1, bestCredits: 0 };
  }
  try {
    const raw = storage.getItem(PROGRESS_KEY);
    if (!raw) {
      return { highestUnlockedDay: 1, bestCredits: 0 };
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return { highestUnlockedDay: 1, bestCredits: 0 };
    }
    const candidate = parsed as Partial<ShiftProgress>;
    const rawDay = Number(candidate.highestUnlockedDay);
    const highestUnlockedDay: ShiftDay =
      rawDay === 2 || rawDay === 3 || rawDay === 4 || rawDay === 5 ? rawDay : 1;
    const bestCredits =
      typeof candidate.bestCredits === 'number' && Number.isFinite(candidate.bestCredits)
        ? candidate.bestCredits
        : 0;
    return { highestUnlockedDay, bestCredits };
  } catch {
    return { highestUnlockedDay: 1, bestCredits: 0 };
  }
}

export function saveShiftProgress(progress: ShiftProgress): void {
  const storage = getSafeStorage();
  if (!storage) {
    return;
  }
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota/storage errors safely
  }
}

export function recordShiftCompletion(day: ShiftDay, finalCredits: number): ShiftProgress {
  const current = loadShiftProgress();
  if (day === 0) {
    return current;
  }
  const nextUnlocked = Math.min(5, Math.max(current.highestUnlockedDay, day + 1)) as ShiftDay;
  const updated: ShiftProgress = {
    highestUnlockedDay: finalCredits >= 0 ? nextUnlocked : current.highestUnlockedDay,
    bestCredits: Math.max(current.bestCredits, finalCredits),
  };
  saveShiftProgress(updated);
  return updated;
}

export function loadInfiniteBest(): InfiniteBestRecord {
  const storage = getSafeStorage();
  if (!storage) {
    return { bestStreak: 0, bestCredits: 0 };
  }
  try {
    const raw = storage.getItem(INFINITE_BEST_KEY);
    if (!raw) {
      return { bestStreak: 0, bestCredits: 0 };
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return { bestStreak: 0, bestCredits: 0 };
    }
    const candidate = parsed as Partial<InfiniteBestRecord>;
    return {
      bestStreak:
        typeof candidate.bestStreak === 'number' && Number.isFinite(candidate.bestStreak)
          ? Math.max(0, Math.floor(candidate.bestStreak))
          : 0,
      bestCredits:
        typeof candidate.bestCredits === 'number' && Number.isFinite(candidate.bestCredits)
          ? candidate.bestCredits
          : 0,
    };
  } catch {
    return { bestStreak: 0, bestCredits: 0 };
  }
}

export function saveInfiniteBest(record: InfiniteBestRecord): void {
  const storage = getSafeStorage();
  if (!storage) {
    return;
  }
  try {
    storage.setItem(INFINITE_BEST_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage errors safely
  }
}

export function recordInfiniteResult(
  streak: number,
  finalCredits: number
): InfiniteBestRecord {
  const current = loadInfiniteBest();
  const updated: InfiniteBestRecord = {
    bestStreak: Math.max(current.bestStreak, streak),
    bestCredits: Math.max(current.bestCredits, finalCredits),
  };
  saveInfiniteBest(updated);
  return updated;
}
