import { create } from 'zustand';
import { calculateLevelStars, useProgressStore } from '../../store/useProgressStore';
import {
  buildInitialProgress,
  computeFoundationScore,
  evaluateAnalogy,
  evaluateCircuitToggle,
  evaluateMatchPairs,
  evaluateSequenceOrder,
  evaluateSpotThePart,
  moveSequenceItem,
} from './evaluator';
import {
  FOUNDATION_LEVELS,
  getFoundationLevelById,
  getNextFoundationLevel,
} from './levels';
import type {
  FoundationChallengeProgress,
  FoundationFeedback,
  FoundationLevelDefinition,
} from './types';

export interface FoundationResultSummary {
  readonly levelId: string;
  readonly title: string;
  readonly conceptSummary: string;
  readonly timeSec: number;
  readonly score: number;
  readonly maxScore: number;
  readonly mistakes: number;
  readonly stars: 1 | 2 | 3;
  readonly hasNextLevel: boolean;
}

interface FoundationsStoreState {
  level: FoundationLevelDefinition;
  progress: FoundationChallengeProgress;
  feedback: FoundationFeedback | null;
  tutorialStepIndex: number;
  elapsedTimeMs: number;
  winProgress: number;
  victoryAchieved: boolean;
  resultSummary: FoundationResultSummary | null;

  tick: (dtMs?: number) => void;
  loadLevel: (levelId: string) => void;
  nextLevel: () => void;
  resetLevel: () => void;
  skipTutorialStep: () => void;

  setSliderValue: (sliderId: string, value: number) => void;
  selectQuickCheck: (optionId: string) => void;
  toggleCircuitItem: (itemId: string) => void;
  selectMatchLeft: (leftId: string) => void;
  selectMatchRight: (rightId: string) => void;
  moveSequenceStep: (index: number, direction: -1 | 1) => void;
  validateSequence: () => void;
  clickSpotTarget: (targetId: string) => void;
}

function finalizeIfWon(
  state: FoundationsStoreState,
  nextProgress: FoundationChallengeProgress,
  won: boolean,
  winProgress: number,
  feedback: FoundationFeedback | null,
  tutorialStepIndex = state.tutorialStepIndex
): Partial<FoundationsStoreState> {
  if (!won || state.victoryAchieved) {
    return {
      progress: nextProgress,
      winProgress,
      feedback,
      tutorialStepIndex,
    };
  }

  const timeSec = Math.max(1, Math.round(state.elapsedTimeMs / 1000));
  const score = computeFoundationScore(state.level.maxScore, nextProgress.mistakes);
  const stars = calculateLevelStars({
    score,
    maxScore: state.level.maxScore,
    timeSec,
    parTimeSec: state.level.parTimeSec,
    shortCircuits: nextProgress.mistakes,
    energizedContinuityErrors: 0,
    unnecessaryReplacements: 0,
  });

  useProgressStore.getState().recordCompletion({
    equipmentId: 'foundations',
    levelId: state.level.id,
    timeSec,
    score,
    stars,
  });

  return {
    progress: nextProgress,
    winProgress: 1,
    victoryAchieved: true,
    feedback: feedback ?? { kind: 'success', message: 'Fase concluída com sucesso!' },
    tutorialStepIndex,
    resultSummary: {
      levelId: state.level.id,
      title: state.level.title,
      conceptSummary: state.level.conceptSummary,
      timeSec,
      score,
      maxScore: state.level.maxScore,
      mistakes: nextProgress.mistakes,
      stars,
      hasNextLevel: getNextFoundationLevel(state.level.id) !== null,
    },
  };
}

const firstLevel = FOUNDATION_LEVELS[0];

export const useFoundationsStore = create<FoundationsStoreState>((set, get) => ({
  level: firstLevel,
  progress: buildInitialProgress(firstLevel),
  feedback: null,
  tutorialStepIndex: 0,
  elapsedTimeMs: 0,
  winProgress: 0,
  victoryAchieved: false,
  resultSummary: null,

  tick: (dtMs = 500) => {
    const state = get();
    if (state.victoryAchieved) {
      return;
    }
    set({ elapsedTimeMs: state.elapsedTimeMs + dtMs });
  },

  loadLevel: (levelId) => {
    const level = getFoundationLevelById(levelId);
    set({
      level,
      progress: buildInitialProgress(level),
      feedback: null,
      tutorialStepIndex: 0,
      elapsedTimeMs: 0,
      winProgress: 0,
      victoryAchieved: false,
      resultSummary: null,
    });
  },

  nextLevel: () => {
    const next = getNextFoundationLevel(get().level.id);
    if (next) {
      get().loadLevel(next.id);
    }
  },

  resetLevel: () => {
    get().loadLevel(get().level.id);
  },

  skipTutorialStep: () => {
    set((state) => ({ tutorialStepIndex: state.tutorialStepIndex + 1 }));
  },

  setSliderValue: (sliderId, value) => {
    const state = get();
    if (state.level.challenge.kind !== 'INTERACTIVE_ANALOGY') {
      return;
    }
    const nextProgress: FoundationChallengeProgress = {
      ...state.progress,
      sliderInteracted: true,
      sliderValues: {
        ...state.progress.sliderValues,
        [sliderId]: value,
      },
    };
    const ev = evaluateAnalogy(state.level.challenge, nextProgress);
    const stepIndex =
      ev.progressRatio >= 0.6 && state.tutorialStepIndex === 0 && state.level.tutorialSteps.length > 1
        ? 1
        : state.tutorialStepIndex;

    set(
      finalizeIfWon(
        state,
        nextProgress,
        ev.won,
        ev.progressRatio,
        { kind: ev.won ? 'success' : 'info', message: ev.feedback },
        stepIndex
      )
    );
  },

  selectQuickCheck: (optionId) => {
    const state = get();
    if (state.level.challenge.kind !== 'INTERACTIVE_ANALOGY') {
      return;
    }
    const option = state.level.challenge.quickChecks?.find((q) => q.id === optionId);
    if (!option) {
      return;
    }
    const mistakes = option.isCorrect ? state.progress.mistakes : state.progress.mistakes + 1;
    const nextProgress: FoundationChallengeProgress = {
      ...state.progress,
      selectedQuickCheckId: optionId,
      mistakes,
    };
    const ev = evaluateAnalogy(state.level.challenge, nextProgress);
    set(
      finalizeIfWon(state, nextProgress, ev.won, ev.progressRatio, {
        kind: option.isCorrect ? 'success' : 'error',
        message: option.explanation,
      })
    );
  },

  toggleCircuitItem: (itemId) => {
    const state = get();
    if (state.level.challenge.kind !== 'CIRCUIT_TOGGLE') {
      return;
    }
    const cfg = state.level.challenge;
    const activeToggleIds =
      cfg.selectionMode === 'SINGLE'
        ? [itemId]
        : state.progress.activeToggleIds.includes(itemId)
          ? state.progress.activeToggleIds.filter((id) => id !== itemId)
          : [...state.progress.activeToggleIds, itemId];
    const visitedToggleIds = state.progress.visitedToggleIds.includes(itemId)
      ? state.progress.visitedToggleIds
      : [...state.progress.visitedToggleIds, itemId];

    const nextProgress: FoundationChallengeProgress = {
      ...state.progress,
      activeToggleIds,
      visitedToggleIds,
    };
    const ev = evaluateCircuitToggle(cfg, nextProgress);
    const explained = cfg.explainState(activeToggleIds);

    set(
      finalizeIfWon(state, nextProgress, ev.won, ev.progressRatio, {
        kind: ev.won ? 'success' : explained.status === 'SHORT' ? 'error' : 'info',
        message: ev.won ? cfg.successMessage : explained.headline,
      })
    );
  },

  selectMatchLeft: (leftId) => {
    const state = get();
    if (state.level.challenge.kind !== 'MATCH_PAIRS') {
      return;
    }
    if (state.progress.matchedPairs[leftId]) {
      return;
    }
    set({
      progress: {
        ...state.progress,
        selectedLeftId: state.progress.selectedLeftId === leftId ? null : leftId,
      },
      feedback: {
        kind: 'info',
        message: 'Agora clique no cartão correspondente na coluna da direita.',
      },
    });
  },

  selectMatchRight: (rightId) => {
    const state = get();
    if (state.level.challenge.kind !== 'MATCH_PAIRS') {
      return;
    }
    const cfg = state.level.challenge;
    const leftId = state.progress.selectedLeftId;
    if (!leftId) {
      set({
        feedback: {
          kind: 'info',
          message: 'Primeiro selecione um item na coluna da esquerda.',
        },
      });
      return;
    }

    const isAlreadyUsed = Object.values(state.progress.matchedPairs).includes(rightId);
    if (isAlreadyUsed) {
      return;
    }

    const isCorrect = cfg.correctPairs[leftId] === rightId;
    if (isCorrect) {
      const matchedPairs = { ...state.progress.matchedPairs, [leftId]: rightId };
      const nextProgress: FoundationChallengeProgress = {
        ...state.progress,
        selectedLeftId: null,
        matchedPairs,
      };
      const ev = evaluateMatchPairs(cfg, nextProgress);
      set(
        finalizeIfWon(state, nextProgress, ev.won, ev.progressRatio, {
          kind: 'success',
          message: ev.won
            ? 'Todos os pares conectados corretamente!'
            : `Acertou! (${ev.matchedCount}/${ev.total} pares conectados)`,
        })
      );
      return;
    }

    const explanation =
      cfg.errorExplanations[leftId] ?? 'Esse par não corresponde. Tente outra opção!';
    set({
      progress: {
        ...state.progress,
        selectedLeftId: null,
        mistakes: state.progress.mistakes + 1,
      },
      feedback: {
        kind: 'error',
        message: explanation,
      },
    });
  },

  moveSequenceStep: (index, direction) => {
    const state = get();
    if (state.level.challenge.kind !== 'SEQUENCE_ORDER') {
      return;
    }
    const nextOrder = moveSequenceItem(state.progress.currentSequence, index, direction);
    set({
      progress: {
        ...state.progress,
        currentSequence: nextOrder,
      },
      feedback: null,
    });
  },

  validateSequence: () => {
    const state = get();
    if (state.level.challenge.kind !== 'SEQUENCE_ORDER') {
      return;
    }
    const cfg = state.level.challenge;
    const ev = evaluateSequenceOrder(cfg, state.progress);
    if (ev.won) {
      set(
        finalizeIfWon(state, state.progress, true, 1, {
          kind: 'success',
          message: 'Sequência segura NR-10 / LOTO correta! Energia zero garantida.',
        })
      );
      return;
    }
    set({
      progress: {
        ...state.progress,
        mistakes: state.progress.mistakes + 1,
      },
      winProgress: ev.progressRatio,
      feedback: {
        kind: 'error',
        message: `${ev.correctPositions}/${ev.total} na posição certa. ${cfg.stepHintWhenWrong}`,
      },
    });
  },

  clickSpotTarget: (targetId) => {
    const state = get();
    if (state.level.challenge.kind !== 'SPOT_THE_PART') {
      return;
    }
    const cfg = state.level.challenge;
    const target = cfg.targets.find((t) => t.id === targetId);
    if (!target) {
      return;
    }

    // Modo em rodadas sequenciais
    if (cfg.rounds && cfg.rounds.length > 0) {
      const round = cfg.rounds[state.progress.currentRoundIndex];
      if (!round) {
        return;
      }
      if (targetId === round.correctTargetId) {
        const completedRounds = [...state.progress.completedRounds, round.id];
        const nextRoundIndex = state.progress.currentRoundIndex + 1;
        const nextProgress: FoundationChallengeProgress = {
          ...state.progress,
          completedRounds,
          currentRoundIndex: nextRoundIndex,
        };
        const ev = evaluateSpotThePart(cfg, nextProgress);
        set(
          finalizeIfWon(state, nextProgress, ev.won, ev.progressRatio, {
            kind: 'success',
            message: round.explanation,
          })
        );
      } else {
        set({
          progress: {
            ...state.progress,
            mistakes: state.progress.mistakes + 1,
          },
          feedback: {
            kind: 'error',
            message: `${target.roleTitle}: ${target.description}`,
          },
        });
      }
      return;
    }

    // Modo descobrir todos os alvos (ex.: placa do motor, esteira industrial)
    if (cfg.requireAllTargets) {
      const foundTargetIds = state.progress.foundTargetIds.includes(targetId)
        ? state.progress.foundTargetIds
        : [...state.progress.foundTargetIds, targetId];
      const nextProgress: FoundationChallengeProgress = {
        ...state.progress,
        foundTargetIds,
      };
      const ev = evaluateSpotThePart(cfg, nextProgress);
      set(
        finalizeIfWon(state, nextProgress, ev.won, ev.progressRatio, {
          kind: 'success',
          message: `${target.roleTitle}: ${target.description}`,
        })
      );
      return;
    }

    // Modo escolher o alvo certo
    if (target.isCorrect) {
      const foundTargetIds = state.progress.foundTargetIds.includes(targetId)
        ? state.progress.foundTargetIds
        : [...state.progress.foundTargetIds, targetId];
      const nextProgress: FoundationChallengeProgress = {
        ...state.progress,
        foundTargetIds,
      };
      const ev = evaluateSpotThePart(cfg, nextProgress);
      set(
        finalizeIfWon(state, nextProgress, ev.won, ev.progressRatio, {
          kind: 'success',
          message: `${target.roleTitle} — ${target.description}`,
        })
      );
    } else {
      set({
        progress: {
          ...state.progress,
          mistakes: state.progress.mistakes + 1,
        },
        feedback: {
          kind: 'error',
          message: target.wrongReason ?? target.description,
        },
      });
    }
  },
}));
