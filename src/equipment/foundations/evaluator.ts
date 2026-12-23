import type {
  FoundationAnalogyConfig,
  FoundationChallengeProgress,
  FoundationCircuitToggleConfig,
  FoundationLevelDefinition,
  FoundationMatchPairsConfig,
  FoundationSequenceOrderConfig,
  FoundationSpotThePartConfig,
} from './types';

export function buildInitialProgress(level: FoundationLevelDefinition): FoundationChallengeProgress {
  const sliderValues: Record<string, number> = {};
  let activeToggleIds: string[] = [];
  let currentSequence: string[] = [];

  if (level.challenge.kind === 'INTERACTIVE_ANALOGY') {
    for (const s of level.challenge.sliders) {
      sliderValues[s.id] = s.initialValue;
    }
  } else if (level.challenge.kind === 'CIRCUIT_TOGGLE') {
    activeToggleIds = level.challenge.toggles
      .filter((t) => Boolean(t.initialOn))
      .map((t) => t.id);
  } else if (level.challenge.kind === 'SEQUENCE_ORDER') {
    currentSequence = [...level.challenge.initialOrder];
  }

  return {
    sliderValues,
    sliderInteracted: false,
    selectedQuickCheckId: null,
    activeToggleIds,
    visitedToggleIds: [...activeToggleIds],
    selectedLeftId: null,
    matchedPairs: {},
    currentSequence,
    foundTargetIds: [],
    currentRoundIndex: 0,
    completedRounds: [],
    mistakes: 0,
  };
}

export function formatMetricValue(
  value: number,
  format: 'fixed1' | 'fixed2' | 'integer'
): string {
  if (!Number.isFinite(value)) {
    return '0';
  }
  switch (format) {
    case 'integer':
      return String(Math.round(value));
    case 'fixed1':
      return value.toFixed(1);
    case 'fixed2':
      return value.toFixed(2);
  }
}

export function computeFoundationScore(
  maxScore: number,
  mistakes: number
): number {
  const penalty = mistakes * 60;
  return Math.max(Math.round(maxScore * 0.4), maxScore - penalty);
}

export function evaluateAnalogy(
  config: FoundationAnalogyConfig,
  progress: FoundationChallengeProgress
): { won: boolean; progressRatio: number; feedback: string } {
  const goal = config.validateGoal(progress.sliderValues);
  const interactionOk = !config.requireInteraction || progress.sliderInteracted;
  const quickCheckOk =
    !config.quickChecks ||
    config.quickChecks.length === 0 ||
    config.quickChecks.some(
      (q) => q.id === progress.selectedQuickCheckId && q.isCorrect
    );

  const won = goal.reached && interactionOk && quickCheckOk;
  let ratio = goal.progress;
  if (config.quickChecks && config.quickChecks.length > 0) {
    ratio = goal.reached ? (quickCheckOk ? 1 : 0.7) : goal.progress * 0.6;
  }
  return {
    won,
    progressRatio: Math.max(0, Math.min(1, ratio)),
    feedback: goal.feedback,
  };
}

export function evaluateCircuitToggle(
  config: FoundationCircuitToggleConfig,
  progress: FoundationChallengeProgress
): { won: boolean; progressRatio: number; visitedCount: number } {
  const visitedSet = new Set(progress.visitedToggleIds);
  const required = config.requiredStateIds;
  const hitCount = required.filter((id) => visitedSet.has(id)).length;
  const progressRatio = required.length > 0 ? hitCount / required.length : 1;
  return {
    won: required.length > 0 ? hitCount === required.length : true,
    progressRatio,
    visitedCount: hitCount,
  };
}

export function evaluateMatchPairs(
  config: FoundationMatchPairsConfig,
  progress: FoundationChallengeProgress
): { won: boolean; progressRatio: number; matchedCount: number; total: number } {
  const total = config.leftItems.length;
  const matchedCount = config.leftItems.filter(
    (item) => progress.matchedPairs[item.id] === config.correctPairs[item.id]
  ).length;
  return {
    won: total > 0 && matchedCount === total,
    progressRatio: total > 0 ? matchedCount / total : 1,
    matchedCount,
    total,
  };
}

export function evaluateSequenceOrder(
  config: FoundationSequenceOrderConfig,
  progress: FoundationChallengeProgress
): { won: boolean; correctPositions: number; total: number; progressRatio: number } {
  const total = config.correctOrder.length;
  let correctPositions = 0;
  for (let i = 0; i < total; i += 1) {
    if (progress.currentSequence[i] === config.correctOrder[i]) {
      correctPositions += 1;
    }
  }
  return {
    won: total > 0 && correctPositions === total,
    correctPositions,
    total,
    progressRatio: total > 0 ? correctPositions / total : 1,
  };
}

export function evaluateSpotThePart(
  config: FoundationSpotThePartConfig,
  progress: FoundationChallengeProgress
): { won: boolean; progressRatio: number; foundCount: number; total: number } {
  if (config.rounds && config.rounds.length > 0) {
    const total = config.rounds.length;
    const foundCount = progress.completedRounds.length;
    return {
      won: foundCount >= total,
      progressRatio: total > 0 ? foundCount / total : 1,
      foundCount,
      total,
    };
  }
  if (config.requireAllTargets) {
    const total = config.targets.length;
    const foundCount = progress.foundTargetIds.length;
    return {
      won: total > 0 && foundCount >= total,
      progressRatio: total > 0 ? foundCount / total : 1,
      foundCount,
      total,
    };
  }
  const correctIds = config.targets.filter((t) => t.isCorrect).map((t) => t.id);
  const foundCount = correctIds.filter((id) => progress.foundTargetIds.includes(id)).length;
  const total = Math.max(1, correctIds.length);
  return {
    won: foundCount >= total,
    progressRatio: foundCount / total,
    foundCount,
    total,
  };
}

export function computeOhmCurrentA(voltageV: number, resistanceOhm: number): number {
  if (resistanceOhm <= 0) {
    return 0;
  }
  return voltageV / resistanceOhm;
}

export function computePowerW(voltageV: number, currentA: number): number {
  return voltageV * currentA;
}

export function computePowerCv(watts: number): number {
  return watts / 735.5;
}

export function moveSequenceItem(
  items: readonly string[],
  index: number,
  direction: -1 | 1
): string[] {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= items.length) {
    return [...items];
  }
  const next = [...items];
  const temp = next[index];
  next[index] = next[targetIndex];
  next[targetIndex] = temp;
  return next;
}
