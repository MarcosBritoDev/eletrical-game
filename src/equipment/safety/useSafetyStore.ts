import { create } from 'zustand';
import { calculateLevelStars, useProgressStore } from '../../store/useProgressStore';
import { getNextSafetyLevel, getSafetyLevelById, SAFETY_LEVELS } from './levels';
import {
  createInitialSafetyState,
  evaluateSafetyState,
  performSafetyMeasurement,
  repairSafetyState,
} from './solver';
import type {
  SafetyDiagMode,
  SafetyFaultType,
  SafetyLevelDefinition,
  SafetySimulationState,
} from './types';

export type SafetyLogKind = 'info' | 'warning' | 'error' | 'success';

export interface SafetyLogEntry {
  readonly id: number;
  readonly timeMs: number;
  readonly kind: SafetyLogKind;
  readonly message: string;
}

export interface SafetyResultSummary {
  readonly levelId: string;
  readonly title: string;
  readonly conceptSummary: string;
  readonly timeSec: number;
  readonly score: number;
  readonly maxScore: number;
  readonly stars: 1 | 2 | 3;
  readonly hasNextLevel: boolean;
}

interface SafetyStoreState {
  level: SafetyLevelDefinition;
  sim: SafetySimulationState;
  diagMode: SafetyDiagMode;
  tutorialStepIndex: number;
  logs: SafetyLogEntry[];
  nextLogId: number;
  victoryAchieved: boolean;
  winMessage: string;
  winProgress: number;
  resultSummary: SafetyResultSummary | null;

  tick: (dtMs: number) => void;
  setDiagMode: (mode: SafetyDiagMode) => void;
  toggleEStop: () => void;
  toggleDoor: () => void;
  toggleLightCurtain: () => void;
  setResetPressed: (pressed: boolean) => void;
  toggleCh1Fault: () => void;
  toggleWire: (wireId: string) => void;
  measureTarget: (target: string) => void;
  repairFault: () => void;
  submitDiagnosis: (fault: SafetyFaultType) => void;
  skipTutorialStep: () => void;
  loadLevel: (levelId: string) => void;
  nextLevel: () => void;
  resetLevel: () => void;
}

const MAX_LOGS = 16;

function appendLog(
  logs: readonly SafetyLogEntry[],
  nextId: number,
  timeMs: number,
  kind: SafetyLogKind,
  message: string
): { logs: SafetyLogEntry[]; nextLogId: number } {
  return {
    logs: [{ id: nextId, timeMs, kind, message }, ...logs].slice(0, MAX_LOGS),
    nextLogId: nextId + 1,
  };
}

function advanceTutorial(
  level: SafetyLevelDefinition,
  idx: number,
  sim: SafetySimulationState
): number {
  const steps = level.tutorialSteps;
  if (!steps || idx >= steps.length) return idx;
  let cur = idx;
  while (cur < steps.length && steps[cur].validate(sim)) {
    cur += 1;
  }
  return cur;
}

function buildSim(level: SafetyLevelDefinition): SafetySimulationState {
  let pickedFault: SafetyFaultType = level.initialFault ?? 'NONE';
  if (level.blindFaultPool && level.blindFaultPool.length > 0) {
    pickedFault =
      level.blindFaultPool[Math.floor(Math.random() * level.blindFaultPool.length)];
  }
  return createInitialSafetyState({
    initialPower24vOk: level.initialPower24vOk,
    initialEStopPressed: level.initialEStopPressed,
    initialDoorOpen: level.initialDoorOpen,
    initialLightCurtainBlocked: level.initialLightCurtainBlocked,
    hasDoorDevice: level.hasDoorDevice,
    hasLightCurtain: level.hasLightCurtain,
    requireEdm: level.requireEdm,
    requireRedundancyK2: level.requireRedundancyK2,
    initialSr1OutClosed: level.initialSr1OutClosed,
    initialWires: level.initialWires,
    initialFault: pickedFault,
    blindFaultPool: level.blindFaultPool,
  });
}

function finalizeVictory(
  level: SafetyLevelDefinition,
  sim: SafetySimulationState
): SafetyResultSummary {
  const timeSec = Math.max(1, Math.round(sim.simTimeMs / 1000));
  const score = level.maxScore;
  const stars = calculateLevelStars({
    score,
    maxScore: level.maxScore,
    timeSec,
    parTimeSec: level.parTimeSec,
    shortCircuits: 0,
    energizedContinuityErrors: 0,
    unnecessaryReplacements: 0,
  });

  useProgressStore.getState().recordCompletion({
    equipmentId: 'safety',
    levelId: level.id,
    timeSec,
    score,
    stars,
  });

  return {
    levelId: level.id,
    title: level.title,
    conceptSummary: level.conceptSummary,
    timeSec,
    score,
    maxScore: level.maxScore,
    stars,
    hasNextLevel: getNextSafetyLevel(level.id) !== null,
  };
}

function evaluateProgress(
  state: Pick<
    SafetyStoreState,
    'level' | 'tutorialStepIndex' | 'victoryAchieved' | 'winMessage' | 'winProgress' | 'resultSummary'
  >,
  nextSim: SafetySimulationState
) {
  const tutorialStepIndex = advanceTutorial(state.level, state.tutorialStepIndex, nextSim);
  if (state.victoryAchieved) {
    return {
      sim: nextSim,
      tutorialStepIndex,
      victoryAchieved: true,
      winMessage: state.winMessage,
      winProgress: 1,
      resultSummary: state.resultSummary,
    };
  }
  const check = state.level.checkWin(nextSim);
  if (check.won) {
    return {
      sim: nextSim,
      tutorialStepIndex,
      victoryAchieved: true,
      winMessage: check.message,
      winProgress: 1,
      resultSummary: finalizeVictory(state.level, nextSim),
    };
  }
  return {
    sim: nextSim,
    tutorialStepIndex,
    victoryAchieved: false,
    winMessage: check.message,
    winProgress: check.progress,
    resultSummary: null,
  };
}

const initialLevel = SAFETY_LEVELS[0];
const initialSim = buildSim(initialLevel);

export const useSafetyStore = create<SafetyStoreState>((set, get) => ({
  level: initialLevel,
  sim: initialSim,
  diagMode: 'OPERATE',
  tutorialStepIndex: 0,
  logs: [{ id: 1, timeMs: 0, kind: 'info', message: `Fase carregada: ${initialLevel.title}` }],
  nextLogId: 2,
  victoryAchieved: false,
  winMessage: '',
  winProgress: 0,
  resultSummary: null,

  tick: (dtMs) => {
    const s = get();
    set({
      sim: {
        ...s.sim,
        simTimeMs: s.sim.simTimeMs + dtMs,
      },
    });
  },

  setDiagMode: (mode) => set({ diagMode: mode }),

  toggleEStop: () => {
    const s = get();
    const nextPressed = !s.sim.eStopPressed;
    const nextSim = evaluateSafetyState({
      ...s.sim,
      eStopPressed: nextPressed,
      eStopTestedOnce: s.sim.eStopTestedOnce || nextPressed,
      eStopReleasedOnce: s.sim.eStopReleasedOnce || (s.sim.eStopTestedOnce && !nextPressed),
    });
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        nextPressed ? 'warning' : 'info',
        nextPressed ? 'E-STOP acionado! Canais CH1 e CH2 abertos.' : 'E-STOP destravado. Aguardando RESET manual.'
      ),
    });
  },

  toggleDoor: () => {
    const s = get();
    const nextOpen = !s.sim.doorOpen;
    const nextSim = evaluateSafetyState({
      ...s.sim,
      doorOpen: nextOpen,
      doorTestedOnce: s.sim.doorTestedOnce || nextOpen,
    });
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        nextOpen ? 'warning' : 'info',
        nextOpen ? 'Grade de proteção ABERTA — motor bloqueado.' : 'Grade de proteção fechada.'
      ),
    });
  },

  toggleLightCurtain: () => {
    const s = get();
    const nextBlocked = !s.sim.lightCurtainBlocked;
    const nextSim = evaluateSafetyState({
      ...s.sim,
      lightCurtainBlocked: nextBlocked,
      curtainTestedOnce: s.sim.curtainTestedOnce || nextBlocked,
    });
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        nextBlocked ? 'warning' : 'info',
        nextBlocked ? 'Feixe da cortina interrompido! OSSD1/OSSD2 em 0 V.' : 'Feixe da cortina livre.'
      ),
    });
  },

  setResetPressed: (pressed) => {
    const s = get();
    const nextSim = evaluateSafetyState({
      ...s.sim,
      resetPressed: pressed,
      heldResetTestedOnce: s.sim.heldResetTestedOnce || pressed,
    });
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        nextSim.leds.err ? 'error' : nextSim.leds.out && !s.sim.leds.out ? 'success' : 'info',
        nextSim.errReason
          ? nextSim.errReason
          : nextSim.leds.out && !s.sim.leds.out
            ? 'SR1 armado em borda de descida! Saídas 13–14 e 23–24 fechadas.'
            : pressed
              ? 'S_RESET pressionado — solte para armar SR1.'
              : 'S_RESET solto.'
      ),
    });
  },

  toggleCh1Fault: () => {
    const s = get();
    const nextSim = evaluateSafetyState({
      ...s.sim,
      ch1OpenFault: !s.sim.ch1OpenFault,
    });
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        nextSim.ch1OpenFault ? 'error' : 'info',
        nextSim.ch1OpenFault
          ? 'Falha simulada: CH1 (S11–S12) aberto! SR1 bloqueado por discrepância.'
          : 'Canal CH1 restaurado.'
      ),
    });
  },

  toggleWire: (wireId) => {
    const s = get();
    const nextWires = s.sim.wires.map((w) =>
      w.id === wireId ? { ...w, connected: !w.connected } : w
    );
    const nextSim = evaluateSafetyState({
      ...s.sim,
      wires: nextWires,
    });
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(s.logs, s.nextLogId, s.sim.simTimeMs, 'info', `Ligação alternada: ${wireId}`),
    });
  },

  measureTarget: (target) => {
    const s = get();
    const mode = s.diagMode === 'CONT' ? 'CONT' : 'VDC';
    const measurement = performSafetyMeasurement(s.sim, mode, target);
    const nextSim: SafetySimulationState = {
      ...s.sim,
      lastMeasurement: measurement,
      measurementsHistory: [measurement, ...s.sim.measurementsHistory].slice(0, 20),
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        measurement.quality === 'FAIL' ? 'error' : 'info',
        `${mode} em ${target}: ${measurement.display} — ${measurement.note}`
      ),
    });
  },

  repairFault: () => {
    const s = get();
    const nextSim = evaluateSafetyState(repairSafetyState(s.sim));
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        'success',
        'Falha reparada! Agora pulse e solte o botão azul S_RESET para armar SR1.'
      ),
    });
  },

  submitDiagnosis: (fault) => {
    const s = get();
    const nextSim: SafetySimulationState = {
      ...s.sim,
      submittedDiagnosis: fault,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        fault === s.sim.fault ? 'success' : 'warning',
        `Diagnóstico registrado: ${fault}.`
      ),
    });
  },

  skipTutorialStep: () => {
    const s = get();
    const total = s.level.tutorialSteps?.length ?? 0;
    if (s.tutorialStepIndex >= total) return;
    set({ tutorialStepIndex: s.tutorialStepIndex + 1 });
  },

  loadLevel: (levelId) => {
    const level = getSafetyLevelById(levelId);
    const sim = buildSim(level);
    set({
      level,
      sim,
      diagMode: 'OPERATE',
      tutorialStepIndex: 0,
      victoryAchieved: false,
      winMessage: '',
      winProgress: 0,
      resultSummary: null,
      logs: [{ id: 1, timeMs: 0, kind: 'info', message: `Fase carregada: ${level.title}` }],
      nextLogId: 2,
    });
  },

  nextLevel: () => {
    const next = getNextSafetyLevel(get().level.id);
    if (next) get().loadLevel(next.id);
  },

  resetLevel: () => {
    get().loadLevel(get().level.id);
  },
}));
