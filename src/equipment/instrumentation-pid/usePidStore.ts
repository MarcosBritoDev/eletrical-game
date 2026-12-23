import { create } from 'zustand';
import { calculateLevelStars, useProgressStore } from '../../store/useProgressStore';
import { getNextPidLevel, getPidLevelById, PID_LEVELS } from './levels';
import {
  clamp,
  computeElectricalMeasurements,
  createInitialPidState,
  stepPidSimulation,
} from './solver';
import type {
  CalibratorMode,
  ControllerAction,
  ControllerMode,
  PidFaultType,
  PidLevelDefinition,
  PidSimulationState,
  Pt100WiringMode,
  TransmitterConfig,
} from './types';

export type PidLogKind = 'info' | 'warning' | 'error' | 'success';

export interface PidLogEntry {
  readonly id: number;
  readonly timeMs: number;
  readonly kind: PidLogKind;
  readonly message: string;
}

export interface PidResultSummary {
  readonly levelId: string;
  readonly title: string;
  readonly conceptSummary: string;
  readonly timeSec: number;
  readonly score: number;
  readonly maxScore: number;
  readonly stars: 1 | 2 | 3;
  readonly hasNextLevel: boolean;
}

interface PidStoreState {
  level: PidLevelDefinition;
  sim: PidSimulationState;
  tutorialStepIndex: number;
  logs: PidLogEntry[];
  nextLogId: number;
  victoryAchieved: boolean;
  winMessage: string;
  winProgress: number;
  resultSummary: PidResultSummary | null;

  tick: (dtMs: number) => void;
  setSp: (sp: number) => void;
  setGains: (patch: { kp?: number; ki?: number; kd?: number }) => void;
  setMode: (mode: ControllerMode) => void;
  setAction: (action: ControllerAction) => void;
  setManualMv: (mv: number) => void;
  setUseDigitalMode: (useDigital: boolean) => void;
  setDigitalValveOn: (on: boolean) => void;
  toggleDisturbance: () => void;
  setCalibratorMode: (mode: CalibratorMode) => void;
  setSimulatedMa: (ma: number) => void;
  toggleInjectMa: () => void;
  updateTransmitter: (patch: Partial<TransmitterConfig>) => void;
  repairLoopWire: () => void;
  setPt100Wiring: (wiring: Pt100WiringMode) => void;
  togglePolarity: () => void;
  submitDiagnosis: (fault: PidFaultType) => void;
  skipTutorialStep: () => void;
  loadLevel: (levelId: string) => void;
  nextLevel: () => void;
  resetLevel: () => void;
}

const MAX_LOGS = 18;

function appendLog(
  logs: readonly PidLogEntry[],
  nextId: number,
  timeMs: number,
  kind: PidLogKind,
  message: string
): { logs: PidLogEntry[]; nextLogId: number } {
  return {
    logs: [{ id: nextId, timeMs, kind, message }, ...logs].slice(0, MAX_LOGS),
    nextLogId: nextId + 1,
  };
}

function advanceTutorial(
  level: PidLevelDefinition,
  idx: number,
  sim: PidSimulationState
): number {
  const steps = level.tutorialSteps;
  if (!steps || idx >= steps.length) return idx;
  let cur = idx;
  while (cur < steps.length && steps[cur].validate(sim)) {
    cur += 1;
  }
  return cur;
}

function applyBlindFault(
  level: PidLevelDefinition,
  fault: PidFaultType
): Pick<PidLevelDefinition, 'transmitter' | 'pid'> {
  const tx = { ...level.transmitter };
  const pid = { ...level.pid };

  switch (fault) {
    case 'BROKEN_4_20MA_LOOP':
      return {
        transmitter: { ...tx, loopWireConnected: false },
        pid,
      };
    case 'WRONG_SCALING_SPAN':
      return {
        transmitter: { ...tx, plcLrv: tx.lrv, plcUrv: tx.urv * 2 },
        pid,
      };
    case 'INVERTED_PID_ACTION':
      return {
        transmitter: tx,
        pid: { ...pid, action: 'DIRECT' },
      };
    case 'OSCILLATING_PID_KP':
      return {
        transmitter: tx,
        pid: { ...pid, kp: 12, ki: 0.2, kd: 0 },
      };
    case 'STEADY_STATE_OFFSET':
      return {
        transmitter: tx,
        pid: { ...pid, kp: 1.5, ki: 0, kd: 0 },
      };
    default:
      return { transmitter: tx, pid };
  }
}

function buildSim(level: PidLevelDefinition): PidSimulationState {
  let pickedFault: PidFaultType = level.initialFault ?? 'NONE';
  let transmitter = level.transmitter;
  let pid = level.pid;

  if (level.blindFaultPool && level.blindFaultPool.length > 0) {
    pickedFault =
      level.blindFaultPool[Math.floor(Math.random() * level.blindFaultPool.length)];
    const patched = applyBlindFault(level, pickedFault);
    transmitter = patched.transmitter;
    pid = patched.pid;
  }

  return createInitialPidState({
    process: level.process,
    transmitter,
    pid,
    initialCalibratorMode: level.initialCalibratorMode,
    initialFault: pickedFault,
    blindFaultPool: level.blindFaultPool,
  });
}

function finalizeVictory(
  level: PidLevelDefinition,
  sim: PidSimulationState
): PidResultSummary {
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
    equipmentId: 'instrumentation-pid',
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
    hasNextLevel: getNextPidLevel(level.id) !== null,
  };
}

function evaluateProgress(
  state: Pick<
    PidStoreState,
    'level' | 'tutorialStepIndex' | 'victoryAchieved' | 'winMessage' | 'winProgress' | 'resultSummary'
  >,
  nextSim: PidSimulationState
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

function refreshMeasurements(sim: PidSimulationState): PidSimulationState {
  const measurements = computeElectricalMeasurements(
    sim.truePv,
    sim.transmitter,
    sim.calibrator.injectActive,
    sim.calibrator.simulatedMa
  );
  return {
    ...sim,
    measurements,
    measuredPv: measurements.displayedPv,
  };
}

const initialLevel = PID_LEVELS[0];
const initialSim = buildSim(initialLevel);

export const usePidStore = create<PidStoreState>((set, get) => ({
  level: initialLevel,
  sim: initialSim,
  tutorialStepIndex: 0,
  logs: [{ id: 1, timeMs: 0, kind: 'info', message: `Fase carregada: ${initialLevel.title}` }],
  nextLogId: 2,
  victoryAchieved: false,
  winMessage: '',
  winProgress: 0,
  resultSummary: null,

  tick: (dtMs) => {
    const s = get();
    const nextSim = stepPidSimulation(s.sim, dtMs);
    set(evaluateProgress(s, nextSim));
  },

  setSp: (sp) => {
    const s = get();
    const clampedSp = clamp(sp, s.sim.process.minPv, s.sim.process.maxPv);
    const nextSim: PidSimulationState = {
      ...s.sim,
      pid: { ...s.sim.pid, sp: clampedSp },
    };
    set(evaluateProgress(s, nextSim));
  },

  setGains: (patch) => {
    const s = get();
    const nextSim: PidSimulationState = {
      ...s.sim,
      pid: {
        ...s.sim.pid,
        kp: patch.kp !== undefined ? clamp(patch.kp, 0, 20) : s.sim.pid.kp,
        ki: patch.ki !== undefined ? clamp(patch.ki, 0, 5) : s.sim.pid.ki,
        kd: patch.kd !== undefined ? clamp(patch.kd, 0, 10) : s.sim.pid.kd,
      },
      integral: patch.ki === 0 ? 0 : s.sim.integral,
    };
    set(evaluateProgress(s, nextSim));
  },

  setMode: (mode) => {
    const s = get();
    const bumplessDelta =
      mode === 'AUTO' ? Math.abs(s.sim.pid.sp - s.sim.measuredPv) : s.sim.bumplessDelta;
    const nextSim: PidSimulationState = {
      ...s.sim,
      pid: {
        ...s.sim.pid,
        mode,
        manualMv: mode === 'MAN' ? s.sim.mv : s.sim.pid.manualMv,
      },
      manualModeUsed: s.sim.manualModeUsed || mode === 'MAN',
      autoModeUsed: s.sim.autoModeUsed || mode === 'AUTO',
      bumplessDelta,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        'info',
        `Controlador alterado para modo ${mode}.`
      ),
    });
  },

  setAction: (action) => {
    const s = get();
    const nextSim: PidSimulationState = {
      ...s.sim,
      pid: { ...s.sim.pid, action },
      integral: 0,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        'info',
        `Ação do controlador definida como ${action}.`
      ),
    });
  },

  setManualMv: (mv) => {
    const s = get();
    const clamped = clamp(mv, 0, 100);
    const nextSim: PidSimulationState = {
      ...s.sim,
      pid: { ...s.sim.pid, manualMv: clamped },
      mv: s.sim.pid.mode === 'MAN' ? clamped : s.sim.mv,
    };
    set(evaluateProgress(s, nextSim));
  },

  setUseDigitalMode: (useDigital) => {
    const s = get();
    const nextSim: PidSimulationState = {
      ...s.sim,
      pid: { ...s.sim.pid, useDigitalMode: useDigital },
      digitalModeToggled: true,
    };
    set(evaluateProgress(s, nextSim));
  },

  setDigitalValveOn: (on) => {
    const s = get();
    const nextSim: PidSimulationState = {
      ...s.sim,
      pid: { ...s.sim.pid, digitalValveOn: on },
    };
    set(evaluateProgress(s, nextSim));
  },

  toggleDisturbance: () => {
    const s = get();
    const active = !s.sim.process.disturbanceActive;
    const nextSim: PidSimulationState = {
      ...s.sim,
      process: { ...s.sim.process, disturbanceActive: active },
      disturbanceToggled: true,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        active ? 'warning' : 'success',
        active ? 'Distúrbio aplicado (carga/dreno aberto)!' : 'Distúrbio removido.'
      ),
    });
  },

  setCalibratorMode: (mode) => {
    const s = get();
    const nextSim: PidSimulationState = {
      ...s.sim,
      calibrator: { ...s.sim.calibrator, mode },
    };
    set(evaluateProgress(s, nextSim));
  },

  setSimulatedMa: (ma) => {
    const s = get();
    const clampedMa = clamp(ma, 0, 22);
    const visited = s.sim.simulatedValuesVisited.includes(clampedMa)
      ? s.sim.simulatedValuesVisited
      : [...s.sim.simulatedValuesVisited, clampedMa];
    const nextSim = refreshMeasurements({
      ...s.sim,
      calibrator: { ...s.sim.calibrator, simulatedMa: clampedMa },
      simulatedValuesVisited: visited,
    });
    set(evaluateProgress(s, nextSim));
  },

  toggleInjectMa: () => {
    const s = get();
    const injectActive = !s.sim.calibrator.injectActive;
    const visited =
      injectActive && !s.sim.simulatedValuesVisited.includes(s.sim.calibrator.simulatedMa)
        ? [...s.sim.simulatedValuesVisited, s.sim.calibrator.simulatedMa]
        : s.sim.simulatedValuesVisited;
    const nextSim = refreshMeasurements({
      ...s.sim,
      calibrator: { ...s.sim.calibrator, injectActive },
      simulatedValuesVisited: visited,
    });
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        injectActive ? 'warning' : 'info',
        injectActive
          ? `Calibrador injetando ${s.sim.calibrator.simulatedMa.toFixed(1)} mA na entrada do CLP.`
          : 'Injeção de mA desativada — transmissor reconectado.'
      ),
    });
  },

  updateTransmitter: (patch) => {
    const s = get();
    const nextSim = refreshMeasurements({
      ...s.sim,
      transmitter: { ...s.sim.transmitter, ...patch },
    });
    set(evaluateProgress(s, nextSim));
  },

  repairLoopWire: () => {
    const s = get();
    const nextSim = refreshMeasurements({
      ...s.sim,
      transmitter: { ...s.sim.transmitter, loopWireConnected: true },
    });
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        'success',
        'Cabo do loop 4–20 mA reparado e reconectado!'
      ),
    });
  },

  setPt100Wiring: (wiring) => {
    const s = get();
    const nextSim = refreshMeasurements({
      ...s.sim,
      transmitter: { ...s.sim.transmitter, pt100Wiring: wiring },
    });
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        'info',
        `Ligação PT100 alterada para ${wiring.replace('_', ' ')}.`
      ),
    });
  },

  togglePolarity: () => {
    const s = get();
    const polarityReversed = !s.sim.transmitter.polarityReversed;
    const nextSim = refreshMeasurements({
      ...s.sim,
      transmitter: { ...s.sim.transmitter, polarityReversed },
    });
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        polarityReversed ? 'warning' : 'success',
        polarityReversed ? 'Polaridade do termopar invertida (-mV).' : 'Polaridade corrigida (+mV).'
      ),
    });
  },

  submitDiagnosis: (fault) => {
    const s = get();
    const nextSim: PidSimulationState = {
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
    const level = getPidLevelById(levelId);
    const sim = buildSim(level);
    set({
      level,
      sim,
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
    const next = getNextPidLevel(get().level.id);
    if (next) get().loadLevel(next.id);
  },

  resetLevel: () => {
    get().loadLevel(get().level.id);
  },
}));
