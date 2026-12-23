import { create } from 'zustand';
import { calculateLevelStars, useProgressStore } from '../../store/useProgressStore';
import {
  getNextPneumaticsLevel,
  getPneumaticsLevelById,
  PNEUMATICS_LEVELS,
} from './levels';
import {
  createInitialPneumaticsState,
  performPneumaticsMeasurement,
  repairPneumaticsState,
  stepPneumaticsSimulation,
} from './solver';
import type {
  CylinderId,
  PneumaticsDiagMode,
  PneumaticsFaultType,
  PneumaticsLevelDefinition,
  PneumaticsSimulationState,
} from './types';

export type PneumaticsLogKind = 'info' | 'warning' | 'error' | 'success';

export interface PneumaticsLogEntry {
  readonly id: number;
  readonly timeMs: number;
  readonly kind: PneumaticsLogKind;
  readonly message: string;
}

export interface PneumaticsResultSummary {
  readonly levelId: string;
  readonly title: string;
  readonly conceptSummary: string;
  readonly timeSec: number;
  readonly score: number;
  readonly maxScore: number;
  readonly stars: 1 | 2 | 3;
  readonly hasNextLevel: boolean;
}

interface PneumaticsStoreState {
  level: PneumaticsLevelDefinition;
  sim: PneumaticsSimulationState;
  diagMode: PneumaticsDiagMode;
  tutorialStepIndex: number;
  logs: PneumaticsLogEntry[];
  nextLogId: number;
  victoryAchieved: boolean;
  winMessage: string;
  winProgress: number;
  resultSummary: PneumaticsResultSummary | null;

  tick: (dtMs: number) => void;
  setDiagMode: (mode: PneumaticsDiagMode) => void;
  toggleAirMain: () => void;
  setFrlBar: (bar: number) => void;
  setFlowPct: (cylinderId: CylinderId, which: 'extend' | 'retract', pct: number) => void;
  setValveOverride: (valveId: string, pressed: boolean) => void;
  setButtonPressed: (btn: 'S1' | 'S2' | 'S0', pressed: boolean) => void;
  toggleWire: (wireId: string) => void;
  togglePlcOutput: (out: 'Q00' | 'Q01') => void;
  measureTarget: (target: string) => void;
  repairFault: () => void;
  submitDiagnosis: (fault: PneumaticsFaultType) => void;
  skipTutorialStep: () => void;
  loadLevel: (levelId: string) => void;
  nextLevel: () => void;
  resetLevel: () => void;
}

const MAX_LOGS = 16;

function appendLog(
  logs: readonly PneumaticsLogEntry[],
  nextId: number,
  timeMs: number,
  kind: PneumaticsLogKind,
  message: string
): { logs: PneumaticsLogEntry[]; nextLogId: number } {
  return {
    logs: [{ id: nextId, timeMs, kind, message }, ...logs].slice(0, MAX_LOGS),
    nextLogId: nextId + 1,
  };
}

function advanceTutorial(
  level: PneumaticsLevelDefinition,
  idx: number,
  sim: PneumaticsSimulationState
): number {
  const steps = level.tutorialSteps;
  if (!steps || idx >= steps.length) return idx;
  let cur = idx;
  while (cur < steps.length && steps[cur].validate(sim)) {
    cur += 1;
  }
  return cur;
}

function buildSim(level: PneumaticsLevelDefinition): PneumaticsSimulationState {
  let pickedFault: PneumaticsFaultType = level.initialFault ?? 'NONE';
  if (level.blindFaultPool && level.blindFaultPool.length > 0) {
    pickedFault =
      level.blindFaultPool[Math.floor(Math.random() * level.blindFaultPool.length)];
  }
  return createInitialPneumaticsState({
    initialAirMainOn: level.initialAirMainOn,
    initialFrlBar: level.initialFrlBar,
    initialControlMode: level.initialControlMode,
    initialCylinders: level.initialCylinders,
    initialValves: level.initialValves,
    initialWires: level.initialWires,
    initialFault: pickedFault,
    blindFaultPool: level.blindFaultPool,
  });
}

function finalizeVictory(
  level: PneumaticsLevelDefinition,
  sim: PneumaticsSimulationState
): PneumaticsResultSummary {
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
    equipmentId: 'pneumatics',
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
    hasNextLevel: getNextPneumaticsLevel(level.id) !== null,
  };
}

function evaluateProgress(
  state: Pick<
    PneumaticsStoreState,
    'level' | 'tutorialStepIndex' | 'victoryAchieved' | 'winMessage' | 'winProgress' | 'resultSummary'
  >,
  nextSim: PneumaticsSimulationState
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

const initialLevel = PNEUMATICS_LEVELS[0];
const initialSim = buildSim(initialLevel);

export const usePneumaticsStore = create<PneumaticsStoreState>((set, get) => ({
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
    const nextSim = stepPneumaticsSimulation(s.sim, dtMs);
    set(evaluateProgress(s, nextSim));
  },

  setDiagMode: (mode) => set({ diagMode: mode }),

  toggleAirMain: () => {
    const s = get();
    const nextOn = !s.sim.airMainOn;
    const nextSim: PneumaticsSimulationState = {
      ...s.sim,
      airMainOn: nextOn,
      lineBar: nextOn ? s.sim.frlBar : 0,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        nextOn ? 'success' : 'warning',
        nextOn ? 'Registro geral de ar ABERTO.' : 'Registro geral de ar FECHADO (rede aliviada).'
      ),
    });
  },

  setFrlBar: (bar) => {
    const s = get();
    const clamped = Math.min(8, Math.max(0, Number(bar.toFixed(1))));
    const nextSim: PneumaticsSimulationState = {
      ...s.sim,
      frlBar: clamped,
    };
    set(evaluateProgress(s, nextSim));
  },

  setFlowPct: (cylinderId, which, pct) => {
    const s = get();
    const clamped = Math.min(100, Math.max(0, Math.round(pct)));
    const nextSim: PneumaticsSimulationState = {
      ...s.sim,
      cylinders: s.sim.cylinders.map((c) =>
        c.id !== cylinderId
          ? c
          : which === 'extend'
            ? { ...c, flowExtendPct: clamped }
            : { ...c, flowRetractPct: clamped }
      ),
    };
    set(evaluateProgress(s, nextSim));
  },

  setValveOverride: (valveId, pressed) => {
    const s = get();
    const nextSim: PneumaticsSimulationState = {
      ...s.sim,
      overrideTested: s.sim.overrideTested || pressed,
      valves: s.sim.valves.map((v) =>
        v.id === valveId ? { ...v, overridePressed: pressed } : v
      ),
    };
    set(evaluateProgress(s, nextSim));
  },

  setButtonPressed: (btn, pressed) => {
    const s = get();
    const nextSim: PneumaticsSimulationState = {
      ...s.sim,
      s1Pressed: btn === 'S1' ? pressed : s.sim.s1Pressed,
      s2Pressed: btn === 'S2' ? pressed : s.sim.s2Pressed,
      s0Pressed: btn === 'S0' ? pressed : s.sim.s0Pressed,
    };
    set(evaluateProgress(s, nextSim));
  },

  toggleWire: (wireId) => {
    const s = get();
    const nextWires = s.sim.wires.map((w) =>
      w.id === wireId ? { ...w, connected: !w.connected } : w
    );
    const nextSim: PneumaticsSimulationState = { ...s.sim, wires: nextWires };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        'info',
        `Ligação elétrica alternada (${wireId}).`
      ),
    });
  },

  togglePlcOutput: (out) => {
    const s = get();
    const nextSim: PneumaticsSimulationState = {
      ...s.sim,
      plcQ00: out === 'Q00' ? !s.sim.plcQ00 : s.sim.plcQ00,
      plcQ01: out === 'Q01' ? !s.sim.plcQ01 : s.sim.plcQ01,
    };
    set(evaluateProgress(s, nextSim));
  },

  measureTarget: (target) => {
    const s = get();
    const mode = s.diagMode === 'CONT' ? 'CONT' : 'VDC';
    const measurement = performPneumaticsMeasurement(s.sim, mode, target);
    const nextSim: PneumaticsSimulationState = {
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
    const nextSim = repairPneumaticsState(s.sim);
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        'success',
        'Reparo mecânico/elétrico aplicado! Teste o ciclo para validar.'
      ),
    });
  },

  submitDiagnosis: (fault) => {
    const s = get();
    const nextSim: PneumaticsSimulationState = {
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
        `Diagnóstico enviado: ${fault}.`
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
    const level = getPneumaticsLevelById(levelId);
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
    const next = getNextPneumaticsLevel(get().level.id);
    if (next) get().loadLevel(next.id);
  },

  resetLevel: () => {
    get().loadLevel(get().level.id);
  },
}));
