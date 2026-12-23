import { create } from 'zustand';
import { calculateLevelStars, useProgressStore } from '../../store/useProgressStore';
import { getNextPlcLevel, getPlcLevelById, PLC_LEVELS } from './levels';
import {
  advancePlcScanStep,
  createInitialPlcState,
  detectDoubleCoils,
  stepPlcScan,
} from './solver';
import type {
  LadderBranch,
  LadderComparatorNode,
  LadderConditionNode,
  LadderOutputNode,
  LadderRung,
  PlcComparatorOp,
  PlcContactKind,
  PlcFaultSpec,
  PlcInputAddress,
  PlcLevelDefinition,
  PlcRunMode,
  PlcSimulationState,
  PlcUIState,
} from './types';

export interface PlcLogEntry {
  readonly id: number;
  readonly timeMs: number;
  readonly kind: 'info' | 'warning' | 'error' | 'success';
  readonly message: string;
}

export interface PlcResultSummary {
  readonly levelId: string;
  readonly title: string;
  readonly conceptSummary: string;
  readonly timeSec: number;
  readonly score: number;
  readonly maxScore: number;
  readonly stars: 1 | 2 | 3;
  readonly hasNextLevel: boolean;
}

interface PlcStoreState {
  level: PlcLevelDefinition;
  sim: PlcSimulationState;
  toolMode: 'run' | 'edit' | 'diagnose';
  pressedHistory: PlcInputAddress[];
  toggledRunMode: boolean;
  scanStepsExecuted: number;
  repairedFaults: string[];
  identifiedAddresses: string[];
  observedQ00On: boolean;
  observedQ00Off: boolean;
  observedQ01On: boolean;
  observedMemoryOn: boolean;
  maxCounterCv: number;
  minCounterCvAfterInc: number;
  timerReachedDone: boolean;
  blinkCyclesObserved: number;
  flipFlopToggles: number;
  holdMs: number;
  tutorialStepIndex: number;
  elapsedTimeMs: number;
  victoryAchieved: boolean;
  winMessage: string;
  winProgress: number;
  resultSummary: PlcResultSummary | null;
  logs: PlcLogEntry[];
  nextLogId: number;
  nextNodeSeq: number;

  tick: (dtMs?: number) => void;
  loadLevel: (levelId: string) => void;
  nextLevel: () => void;
  resetLevel: () => void;
  setToolMode: (mode: 'run' | 'edit' | 'diagnose') => void;
  setRunMode: (mode: PlcRunMode) => void;
  toggleRunMode: () => void;
  setStepMode: (enabled: boolean) => void;
  scanStepOnce: () => void;
  setFieldInputPressed: (address: PlcInputAddress, pressed: boolean) => void;
  toggleFieldInput: (address: PlcInputAddress) => void;
  markAddressIdentified: (address: string) => void;
  repairFault: (faultId: string) => void;
  skipTutorialStep: () => void;

  // Edição do Ladder
  addRung: (output?: LadderOutputNode) => void;
  deleteRung: (rungId: string) => void;
  moveRung: (rungId: string, direction: 'up' | 'down') => void;
  addBranch: (rungId: string) => void;
  deleteBranch: (rungId: string, branchId: string) => void;
  addConditionNode: (rungId: string, branchId: string, node: LadderConditionNode) => void;
  updateContactNode: (
    rungId: string,
    branchId: string,
    nodeId: string,
    patch: { kind?: PlcContactKind; address?: string }
  ) => void;
  updateComparatorNode: (
    rungId: string,
    branchId: string,
    nodeId: string,
    patch: { sourceId?: string; op?: PlcComparatorOp; value?: number }
  ) => void;
  deleteConditionNode: (rungId: string, branchId: string, nodeId: string) => void;
  updateRungOutput: (rungId: string, output: LadderOutputNode) => void;
  updateTimerPt: (rungId: string, ptMs: number) => void;
  updateCounterPv: (rungId: string, pv: number) => void;
}

function appendLog(
  logs: readonly PlcLogEntry[],
  nextLogId: number,
  timeMs: number,
  kind: PlcLogEntry['kind'],
  message: string
): { logs: PlcLogEntry[]; nextLogId: number } {
  const entry: PlcLogEntry = { id: nextLogId, timeMs, kind, message };
  return { logs: [entry, ...logs].slice(0, 16), nextLogId: nextLogId + 1 };
}

function pickInitialFaults(level: PlcLevelDefinition): readonly PlcFaultSpec[] {
  if (level.randomFaultPool && level.randomFaultPool.length > 0) {
    const idx = Math.floor(Math.random() * level.randomFaultPool.length);
    return [level.randomFaultPool[idx]];
  }
  return level.initialFaults ?? [];
}

function buildInitialState(level: PlcLevelDefinition): PlcSimulationState {
  const faults = pickInitialFaults(level);
  return createInitialPlcState({
    rungs: level.initialRungs,
    fieldInputs: level.fieldInputs,
    runMode: level.initialRunMode ?? 'RUN',
    faults,
    stepMode: false,
  });
}

function makeUiSnapshot(state: PlcStoreState): PlcUIState {
  return {
    pressedHistory: state.pressedHistory,
    toggledRunMode: state.toggledRunMode,
    scanStepsExecuted: state.scanStepsExecuted,
    repairedFaults: state.repairedFaults,
    identifiedAddresses: state.identifiedAddresses,
    observedQ00On: state.observedQ00On,
    observedQ00Off: state.observedQ00Off,
    observedQ01On: state.observedQ01On,
    observedMemoryOn: state.observedMemoryOn,
    maxCounterCv: state.maxCounterCv,
    minCounterCvAfterInc: state.minCounterCvAfterInc,
    timerReachedDone: state.timerReachedDone,
    blinkCyclesObserved: state.blinkCyclesObserved,
    flipFlopToggles: state.flipFlopToggles,
    holdMs: state.holdMs,
    toolMode: state.toolMode,
  };
}

function refreshPowerFlowDoubleCoils(sim: PlcSimulationState): PlcSimulationState {
  return {
    ...sim,
    powerFlow: {
      ...sim.powerFlow,
      doubleCoilAddresses: detectDoubleCoils(sim.rungs),
    },
  };
}

function deriveTracking(state: PlcStoreState, nextSim: PlcSimulationState, dtMs: number) {
  const q00 = nextSim.physicalOutputs['Q0.0'];
  const prevQ00 = state.sim.physicalOutputs['Q0.0'];
  const q01 = nextSim.physicalOutputs['Q0.1'];
  const anyMemOn =
    nextSim.memories['M0.0'] ||
    nextSim.memories['M0.1'] ||
    nextSim.memories['M0.2'] ||
    nextSim.memories['M0.3'];

  const observedQ00On = state.observedQ00On || q00;
  const observedQ00Off = state.observedQ00Off || (state.observedQ00On && !q00);
  const observedQ01On = state.observedQ01On || q01;
  const observedMemoryOn = state.observedMemoryOn || anyMemOn;

  let maxCounterCv = state.maxCounterCv;
  let minCounterCvAfterInc = state.minCounterCvAfterInc;
  for (const c of Object.values(nextSim.counters)) {
    if (c.cv > maxCounterCv) {
      maxCounterCv = c.cv;
    }
    if (maxCounterCv > 0 && c.cv < minCounterCvAfterInc) {
      minCounterCvAfterInc = c.cv;
    }
  }

  let timerReachedDone = state.timerReachedDone;
  for (const t of Object.values(nextSim.timers)) {
    if (t.q && t.ptMs >= 1000) {
      timerReachedDone = true;
    }
  }

  const blinkCyclesObserved = Math.min(nextSim.q00RisingEdges, nextSim.q00FallingEdges);
  const flipFlopToggles =
    state.flipFlopToggles + (q00 !== prevQ00 ? 1 : 0);

  return {
    observedQ00On,
    observedQ00Off,
    observedQ01On,
    observedMemoryOn,
    maxCounterCv,
    minCounterCvAfterInc: maxCounterCv === 0 ? 999 : minCounterCvAfterInc,
    timerReachedDone,
    blinkCyclesObserved,
    flipFlopToggles,
    holdMs: q00 ? state.holdMs + dtMs : 0,
  };
}

function evaluateProgressAndVictory(
  state: PlcStoreState,
  nextSim: PlcSimulationState,
  tracking: ReturnType<typeof deriveTracking>,
  elapsedTimeMs: number,
  logs: PlcLogEntry[],
  nextLogId: number
) {
  const uiSnap: PlcUIState = {
    ...makeUiSnapshot(state),
    ...tracking,
  };

  let tutorialStepIndex = state.tutorialStepIndex;
  const steps = state.level.tutorialSteps ?? [];
  if (tutorialStepIndex < steps.length && steps[tutorialStepIndex].validate(nextSim, uiSnap)) {
    tutorialStepIndex += 1;
  }

  const winResult = state.level.winCondition(nextSim, uiSnap);
  let victoryAchieved = state.victoryAchieved;
  let resultSummary = state.resultSummary;

  if (!victoryAchieved && winResult.won) {
    victoryAchieved = true;
    const timeSec = Math.max(1, Math.round(elapsedTimeMs / 1000));
    const score = state.level.maxScore;
    const stars = calculateLevelStars({
      score,
      maxScore: state.level.maxScore,
      timeSec,
      parTimeSec: state.level.parTimeSec,
      shortCircuits: 0,
      energizedContinuityErrors: 0,
      unnecessaryReplacements: 0,
    });

    useProgressStore.getState().recordCompletion({
      equipmentId: 'plc',
      levelId: state.level.id,
      timeSec,
      score,
      stars,
    });

    resultSummary = {
      levelId: state.level.id,
      title: state.level.title,
      conceptSummary: state.level.conceptSummary,
      timeSec,
      score,
      maxScore: state.level.maxScore,
      stars,
      hasNextLevel: getNextPlcLevel(state.level.id) !== null,
    };

    const logged = appendLog(
      logs,
      nextLogId,
      nextSim.simTimeMs,
      'success',
      winResult.message ?? 'Fase concluída com sucesso!'
    );
    logs = logged.logs;
    nextLogId = logged.nextLogId;
  }

  return {
    tutorialStepIndex,
    victoryAchieved,
    winMessage: winResult.message ?? '',
    winProgress: winResult.progress ?? (winResult.won ? 1 : 0),
    resultSummary,
    logs,
    nextLogId,
  };
}

const firstLevel = PLC_LEVELS[0];

export const usePlcStore = create<PlcStoreState>((set, get) => ({
  level: firstLevel,
  sim: buildInitialState(firstLevel),
  toolMode: firstLevel.palette.allowEdit ? 'edit' : 'run',
  pressedHistory: [],
  toggledRunMode: false,
  scanStepsExecuted: 0,
  repairedFaults: [],
  identifiedAddresses: [],
  observedQ00On: false,
  observedQ00Off: false,
  observedQ01On: false,
  observedMemoryOn: false,
  maxCounterCv: 0,
  minCounterCvAfterInc: 999,
  timerReachedDone: false,
  blinkCyclesObserved: 0,
  flipFlopToggles: 0,
  holdMs: 0,
  tutorialStepIndex: 0,
  elapsedTimeMs: 0,
  victoryAchieved: false,
  winMessage: '',
  winProgress: 0,
  resultSummary: null,
  logs: [{ id: 1, timeMs: 0, kind: 'info', message: `Fase carregada: ${firstLevel.title}.` }],
  nextLogId: 2,
  nextNodeSeq: 1,

  tick: (dtMs = 150) => {
    const state = get();
    if (state.sim.scan.stepMode) {
      return;
    }
    const nextSim = stepPlcScan(state.sim, state.level.fieldInputs, dtMs);
    const tracking = deriveTracking(state, nextSim, dtMs);
    const elapsedTimeMs = state.victoryAchieved ? state.elapsedTimeMs : state.elapsedTimeMs + dtMs;
    const prog = evaluateProgressAndVictory(
      state,
      nextSim,
      tracking,
      elapsedTimeMs,
      state.logs,
      state.nextLogId
    );
    set({
      sim: nextSim,
      ...tracking,
      elapsedTimeMs,
      ...prog,
    });
  },

  loadLevel: (levelId) => {
    const level = getPlcLevelById(levelId);
    const sim = buildInitialState(level);
    const faultMsg =
      level.randomFaultPool && sim.activeFaults.length > 0
        ? ' Defeito aleatório injetado no plantão.'
        : '';
    set({
      level,
      sim,
      toolMode: level.palette.allowEdit ? 'edit' : 'run',
      pressedHistory: [],
      toggledRunMode: false,
      scanStepsExecuted: 0,
      repairedFaults: [],
      identifiedAddresses: [],
      observedQ00On: false,
      observedQ00Off: false,
      observedQ01On: false,
      observedMemoryOn: false,
      maxCounterCv: 0,
      minCounterCvAfterInc: 999,
      timerReachedDone: false,
      blinkCyclesObserved: 0,
      flipFlopToggles: 0,
      holdMs: 0,
      tutorialStepIndex: 0,
      elapsedTimeMs: 0,
      victoryAchieved: false,
      winMessage: '',
      winProgress: 0,
      resultSummary: null,
      logs: [{ id: 1, timeMs: 0, kind: 'info', message: `Fase carregada: ${level.title}.${faultMsg}` }],
      nextLogId: 2,
      nextNodeSeq: 1,
    });
  },

  nextLevel: () => {
    const next = getNextPlcLevel(get().level.id);
    if (next) {
      get().loadLevel(next.id);
    }
  },

  resetLevel: () => {
    get().loadLevel(get().level.id);
  },

  setToolMode: (toolMode) => set({ toolMode }),

  setRunMode: (mode) => {
    const state = get();
    if (state.sim.runMode === mode) {
      return;
    }
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      mode === 'RUN' ? 'success' : 'warning',
      `CPU alterada para modo ${mode}.`
    );
    set({
      sim: { ...state.sim, runMode: mode },
      toggledRunMode: true,
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },

  toggleRunMode: () => {
    const next: PlcRunMode = get().sim.runMode === 'RUN' ? 'STOP' : 'RUN';
    get().setRunMode(next);
  },

  setStepMode: (enabled) => {
    const state = get();
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'info',
      enabled
        ? 'Modo SCAN Passo a Passo ativado.'
        : 'Modo SCAN contínuo retomado.'
    );
    set({
      sim: {
        ...state.sim,
        scan: {
          ...state.sim.scan,
          stepMode: enabled,
          phase: 'IDLE',
          activeRungIndex: -1,
        },
      },
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },

  scanStepOnce: () => {
    const state = get();
    const nextSim = advancePlcScanStep(
      {
        ...state.sim,
        scan: { ...state.sim.scan, stepMode: true },
      },
      state.level.fieldInputs,
      150
    );
    const tracking = deriveTracking(state, nextSim, 0);
    const scanStepsExecuted = state.scanStepsExecuted + 1;
    const prog = evaluateProgressAndVictory(
      { ...state, scanStepsExecuted },
      nextSim,
      tracking,
      state.elapsedTimeMs,
      state.logs,
      state.nextLogId
    );
    set({
      sim: nextSim,
      ...tracking,
      scanStepsExecuted,
      ...prog,
    });
  },

  setFieldInputPressed: (address, pressed) => {
    const state = get();
    if (state.sim.fieldPressed[address] === pressed) {
      return;
    }
    const pressedHistory =
      pressed && !state.pressedHistory.includes(address)
        ? [...state.pressedHistory, address]
        : state.pressedHistory;

    set({
      sim: {
        ...state.sim,
        fieldPressed: {
          ...state.sim.fieldPressed,
          [address]: pressed,
        },
      },
      pressedHistory,
    });
  },

  toggleFieldInput: (address) => {
    const state = get();
    get().setFieldInputPressed(address, !state.sim.fieldPressed[address]);
  },

  markAddressIdentified: (address) => {
    const state = get();
    if (state.identifiedAddresses.includes(address)) {
      return;
    }
    const identifiedAddresses = [...state.identifiedAddresses, address];
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'info',
      `Endereço ${address} verificado no Monitor Online.`
    );
    const nextSim = state.sim;
    const tracking = deriveTracking(state, nextSim, 0);
    const prog = evaluateProgressAndVictory(
      { ...state, identifiedAddresses },
      nextSim,
      tracking,
      state.elapsedTimeMs,
      logged.logs,
      logged.nextLogId
    );
    set({
      identifiedAddresses,
      ...prog,
    });
  },

  repairFault: (faultId) => {
    const state = get();
    const fault = state.sim.activeFaults.find((f) => f.id === faultId);
    if (!fault) {
      return;
    }
    const activeFaults = state.sim.activeFaults.filter((f) => f.id !== faultId);
    const repairedFaults = state.repairedFaults.includes(fault.kind)
      ? state.repairedFaults
      : [...state.repairedFaults, fault.kind];

    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'success',
      `Falha ${fault.kind} em ${fault.target} corrigida em campo!`
    );
    const nextSim = { ...state.sim, activeFaults };
    const tracking = deriveTracking(state, nextSim, 0);
    const prog = evaluateProgressAndVictory(
      { ...state, repairedFaults },
      nextSim,
      tracking,
      state.elapsedTimeMs,
      logged.logs,
      logged.nextLogId
    );
    set({
      sim: nextSim,
      repairedFaults,
      ...prog,
    });
  },

  skipTutorialStep: () => {
    set((state) => ({ tutorialStepIndex: state.tutorialStepIndex + 1 }));
  },

  addRung: (output) => {
    const state = get();
    const id = `r-u-${state.nextNodeSeq}`;
    const newRung: LadderRung = {
      id,
      comment: `Rung ${state.sim.rungs.length + 1}`,
      branches: [
        {
          id: `b-u-${state.nextNodeSeq}`,
          nodes: [
            {
              id: `n-u-${state.nextNodeSeq}`,
              kind: 'NO_CONTACT',
              address: 'I0.0',
            },
          ],
        },
      ],
      output: output ?? { kind: 'COIL', address: 'Q0.0' },
    };
    const nextRungs = [...state.sim.rungs, newRung];
    set({
      sim: refreshPowerFlowDoubleCoils({ ...state.sim, rungs: nextRungs }),
      nextNodeSeq: state.nextNodeSeq + 1,
    });
  },

  deleteRung: (rungId) => {
    const state = get();
    const target = state.sim.rungs.find((r) => r.id === rungId);
    if (!target || target.locked) {
      return;
    }
    const nextRungs = state.sim.rungs.filter((r) => r.id !== rungId);
    set({
      sim: refreshPowerFlowDoubleCoils({ ...state.sim, rungs: nextRungs }),
    });
  },

  moveRung: (rungId, direction) => {
    const state = get();
    const idx = state.sim.rungs.findIndex((r) => r.id === rungId);
    if (idx === -1) {
      return;
    }
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= state.sim.rungs.length) {
      return;
    }
    const nextRungs = [...state.sim.rungs];
    const tmp = nextRungs[idx];
    nextRungs[idx] = nextRungs[swapIdx];
    nextRungs[swapIdx] = tmp;
    set({
      sim: refreshPowerFlowDoubleCoils({ ...state.sim, rungs: nextRungs }),
    });
  },

  addBranch: (rungId) => {
    const state = get();
    const seq = state.nextNodeSeq;
    const newBranch: LadderBranch = {
      id: `b-u-${seq}`,
      nodes: [
        {
          id: `n-u-${seq}`,
          kind: 'NO_CONTACT',
          address: 'I0.1',
        },
      ],
    };
    const nextRungs = state.sim.rungs.map((r) =>
      r.id === rungId ? { ...r, branches: [...r.branches, newBranch] } : r
    );
    set({
      sim: { ...state.sim, rungs: nextRungs },
      nextNodeSeq: seq + 1,
    });
  },

  deleteBranch: (rungId, branchId) => {
    const state = get();
    const nextRungs = state.sim.rungs.map((r) => {
      if (r.id !== rungId || r.branches.length <= 1) {
        return r;
      }
      return { ...r, branches: r.branches.filter((b) => b.id !== branchId) };
    });
    set({ sim: { ...state.sim, rungs: nextRungs } });
  },

  addConditionNode: (rungId, branchId, node) => {
    const state = get();
    const seq = state.nextNodeSeq;
    const nodeWithId: LadderConditionNode = { ...node, id: `n-u-${seq}` };
    const nextRungs = state.sim.rungs.map((r) =>
      r.id === rungId
        ? {
            ...r,
            branches: r.branches.map((b) =>
              b.id === branchId ? { ...b, nodes: [...b.nodes, nodeWithId] } : b
            ),
          }
        : r
    );
    set({
      sim: { ...state.sim, rungs: nextRungs },
      nextNodeSeq: seq + 1,
    });
  },

  updateContactNode: (rungId, branchId, nodeId, patch) => {
    const state = get();
    const nextRungs = state.sim.rungs.map((r) =>
      r.id === rungId
        ? {
            ...r,
            branches: r.branches.map((b) =>
              b.id === branchId
                ? {
                    ...b,
                    nodes: b.nodes.map((n) =>
                      n.id === nodeId && n.kind !== 'CMP'
                        ? {
                            ...n,
                            kind: patch.kind ?? n.kind,
                            address: patch.address ?? n.address,
                          }
                        : n
                    ),
                  }
                : b
            ),
          }
        : r
    );
    set({ sim: { ...state.sim, rungs: nextRungs } });
  },

  updateComparatorNode: (rungId, branchId, nodeId, patch) => {
    const state = get();
    const nextRungs = state.sim.rungs.map((r) =>
      r.id === rungId
        ? {
            ...r,
            branches: r.branches.map((b) =>
              b.id === branchId
                ? {
                    ...b,
                    nodes: b.nodes.map((n) => {
                      if (n.id !== nodeId || n.kind !== 'CMP') {
                        return n;
                      }
                      const cmpNode: LadderComparatorNode = {
                        ...n,
                        sourceId: patch.sourceId ?? n.sourceId,
                        op: patch.op ?? n.op,
                        value: patch.value ?? n.value,
                      };
                      return cmpNode;
                    }),
                  }
                : b
            ),
          }
        : r
    );
    set({ sim: { ...state.sim, rungs: nextRungs } });
  },

  deleteConditionNode: (rungId, branchId, nodeId) => {
    const state = get();
    const nextRungs = state.sim.rungs.map((r) =>
      r.id === rungId
        ? {
            ...r,
            branches: r.branches.map((b) => {
              if (b.id !== branchId || b.nodes.length <= 1) {
                return b;
              }
              return { ...b, nodes: b.nodes.filter((n) => n.id !== nodeId) };
            }),
          }
        : r
    );
    set({ sim: { ...state.sim, rungs: nextRungs } });
  },

  updateRungOutput: (rungId, output) => {
    const state = get();
    const nextRungs = state.sim.rungs.map((r) =>
      r.id === rungId ? { ...r, output } : r
    );
    set({
      sim: refreshPowerFlowDoubleCoils({ ...state.sim, rungs: nextRungs }),
    });
  },

  updateTimerPt: (rungId, ptMs) => {
    const state = get();
    const clamped = Math.max(0, Math.min(30000, ptMs));
    const nextRungs = state.sim.rungs.map((r) => {
      if (r.id !== rungId) {
        return r;
      }
      if (r.output.kind === 'TON' || r.output.kind === 'TOF' || r.output.kind === 'TP') {
        return { ...r, output: { ...r.output, ptMs: clamped } };
      }
      return r;
    });
    set({ sim: { ...state.sim, rungs: nextRungs } });
  },

  updateCounterPv: (rungId, pv) => {
    const state = get();
    const clamped = Math.max(1, Math.min(99, Math.round(pv)));
    const nextRungs = state.sim.rungs.map((r) => {
      if (r.id !== rungId) {
        return r;
      }
      if (r.output.kind === 'CTU' || r.output.kind === 'CTUD') {
        return { ...r, output: { ...r.output, pv: clamped } };
      }
      return r;
    });
    set({ sim: { ...state.sim, rungs: nextRungs } });
  },
}));
