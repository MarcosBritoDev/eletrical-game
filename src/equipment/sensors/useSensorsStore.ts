import { create } from 'zustand';
import { calculateLevelStars, useProgressStore } from '../../store/useProgressStore';
import { getNextSensorLevel, getSensorLevelById, SENSOR_LEVELS } from './levels';
import {
  hasSensorContinuity,
  isSensorPairEnergized,
  measureSensorVac,
  measureSensorVdc,
  stepSensorSimulation,
} from './solver';
import {
  areSensorTerminalsEqual,
  SENSOR_WIRE_COLORS,
  type SensorComponent,
  type SensorLevelDefinition,
  type SensorMultimeterMode,
  type SensorSimulationState,
  type SensorTerminalRef,
  type SensorToolMode,
  type SensorUIState,
  type SensorWire,
  type TargetDistance,
  type TargetMaterial,
} from './types';

export interface SensorLogEntry {
  readonly id: number;
  readonly timeMs: number;
  readonly kind: 'info' | 'warning' | 'error' | 'success';
  readonly message: string;
}

export interface SensorResultSummary {
  readonly levelId: string;
  readonly title: string;
  readonly conceptSummary: string;
  readonly timeSec: number;
  readonly shortCircuits: number;
  readonly energizedContinuityErrors: number;
  readonly unnecessaryReplacements: number;
  readonly score: number;
  readonly maxScore: number;
  readonly stars: 1 | 2 | 3;
  readonly hasNextLevel: boolean;
}

interface SensorsStoreState {
  level: SensorLevelDefinition;
  sim: SensorSimulationState;
  toolMode: SensorToolMode;
  selectedColorHex: string;
  pendingFrom: SensorTerminalRef | null;
  multimeterMode: SensorMultimeterMode;
  probeRed: SensorTerminalRef | null;
  probeBlack: SensorTerminalRef | null;
  lastVdcReading: number | null;
  lastVacReading: number | null;
  lastContinuityReading: boolean | null;
  testedMaterials: TargetMaterial[];
  testedNearOff: boolean;
  testedFar: boolean;
  measuredDcSourceOk: boolean;
  measuredSensorFault: boolean;
  testedContinuityOff: boolean;
  replacedComponents: string[];
  tutorialStepIndex: number;
  elapsedTimeMs: number;
  shortCircuits: number;
  energizedContinuityErrors: number;
  unnecessaryReplacements: number;
  victoryAchieved: boolean;
  winMessage: string;
  winProgress: number;
  resultSummary: SensorResultSummary | null;
  logs: SensorLogEntry[];
  nextLogId: number;
  nextWireSeq: number;

  tick: (dtMs?: number) => void;
  loadLevel: (levelId: string) => void;
  nextLevel: () => void;
  resetLevel: () => void;
  setToolMode: (mode: SensorToolMode) => void;
  setSelectedColorHex: (hex: string) => void;
  setPendingFrom: (ref: SensorTerminalRef | null) => void;
  setMultimeterMode: (mode: SensorMultimeterMode) => void;
  setProbeTerminal: (ref: SensorTerminalRef) => void;
  clearProbes: () => void;
  setTargetMaterial: (material: TargetMaterial) => void;
  setTargetDistance: (distance: TargetDistance) => void;
  setTargetNear: (near: boolean) => void;
  toggleTargetNear: () => void;
  toggleAcSupply: () => void;
  connectWire: (from: SensorTerminalRef, to: SensorTerminalRef) => boolean;
  removeWire: (wireId: string) => void;
  replaceComponent: (componentId: string) => void;
  skipTutorialStep: () => void;
}

function buildInitialSim(level: SensorLevelDefinition): SensorSimulationState {
  const faultMap = new Map<string, SensorComponent['fault']>();
  for (const spec of level.faults ?? []) {
    faultMap.set(spec.componentId, spec.fault);
  }

  const components: SensorComponent[] = level.components.map((comp) => ({
    ...comp,
    fault: faultMap.get(comp.id) ?? comp.fault ?? null,
  }));

  const targetDistance: TargetDistance =
    level.initialTargetDistance ?? (level.initialTargetNear ? 'NEAR' : 'FAR');

  const initial: SensorSimulationState = {
    components,
    wires: level.initialWires.map((wire) => ({ ...wire })),
    targetMaterial: level.initialTargetMaterial ?? 'NONE',
    targetDistance,
    targetNear: targetDistance === 'NEAR',
    acSupplyOn: level.initialAcSupplyOn ?? true,
    shortCircuit: false,
    shortMessage: '',
    simTimeMs: 0,
    potentials: {},
  };

  return stepSensorSimulation(initial, 0);
}

function appendLog(
  logs: readonly SensorLogEntry[],
  nextLogId: number,
  timeMs: number,
  kind: SensorLogEntry['kind'],
  message: string
): { logs: SensorLogEntry[]; nextLogId: number } {
  const entry: SensorLogEntry = { id: nextLogId, timeMs, kind, message };
  return { logs: [entry, ...logs].slice(0, 14), nextLogId: nextLogId + 1 };
}

function makeUiSnapshot(state: SensorsStoreState): SensorUIState {
  return {
    toolMode: state.toolMode,
    multimeterMode: state.multimeterMode,
    probeRed: state.probeRed,
    probeBlack: state.probeBlack,
    lastVdcReading: state.lastVdcReading,
    lastVacReading: state.lastVacReading,
    lastContinuityReading: state.lastContinuityReading,
    testedMaterials: state.testedMaterials,
    testedNearOff: state.testedNearOff,
    testedFar: state.testedFar,
    replacedComponents: state.replacedComponents,
    pendingFrom: state.pendingFrom,
    measuredDcSourceOk: state.measuredDcSourceOk,
    measuredSensorFault: state.measuredSensorFault,
    testedContinuityOff: state.testedContinuityOff,
    holdMs: 0,
  };
}

function computeReadings(
  sim: SensorSimulationState,
  mode: SensorMultimeterMode,
  red: SensorTerminalRef | null,
  black: SensorTerminalRef | null
): {
  vdc: number | null;
  vac: number | null;
  cont: boolean | null;
  energizedContViolation: boolean;
  dcSourceOk: boolean;
} {
  if (!red || !black || mode === 'OFF') {
    return { vdc: null, vac: null, cont: null, energizedContViolation: false, dcSourceOk: false };
  }
  if (mode === 'VDC') {
    const vdc = measureSensorVdc(sim, red, black);
    const pairIsPsu =
      (red.terminal === '+24V' && black.terminal === '0V') ||
      (red.terminal === '0V' && black.terminal === '+24V');
    const dcSourceOk = pairIsPsu && Math.abs(Math.abs(vdc) - 24) < 0.5;
    return { vdc, vac: null, cont: null, energizedContViolation: false, dcSourceOk };
  }
  if (mode === 'VAC') {
    return {
      vdc: null,
      vac: measureSensorVac(sim, red, black),
      cont: null,
      energizedContViolation: false,
      dcSourceOk: false,
    };
  }
  const energized = isSensorPairEnergized(sim, red, black);
  return {
    vdc: null,
    vac: null,
    cont: hasSensorContinuity(sim, red, black),
    energizedContViolation: energized,
    dcSourceOk: false,
  };
}

function computeScore(
  level: SensorLevelDefinition,
  shortCircuits: number,
  energizedContErrors: number,
  unnecessaryReplacements: number
): number {
  const penalty =
    shortCircuits * level.penalties.shortCircuit +
    energizedContErrors * level.penalties.energizedContinuity +
    unnecessaryReplacements * level.penalties.unnecessaryReplacement;
  return Math.max(0, level.maxScore - penalty);
}

const firstLevel = SENSOR_LEVELS[0];

export const useSensorsStore = create<SensorsStoreState>((set, get) => ({
  level: firstLevel,
  sim: buildInitialSim(firstLevel),
  toolMode: 'connect',
  selectedColorHex: SENSOR_WIRE_COLORS[0].hex,
  pendingFrom: null,
  multimeterMode: 'OFF',
  probeRed: null,
  probeBlack: null,
  lastVdcReading: null,
  lastVacReading: null,
  lastContinuityReading: null,
  testedMaterials: [],
  testedNearOff: false,
  testedFar: false,
  measuredDcSourceOk: false,
  measuredSensorFault: false,
  testedContinuityOff: false,
  replacedComponents: [],
  tutorialStepIndex: 0,
  elapsedTimeMs: 0,
  shortCircuits: 0,
  energizedContinuityErrors: 0,
  unnecessaryReplacements: 0,
  victoryAchieved: false,
  winMessage: '',
  winProgress: 0,
  resultSummary: null,
  logs: [{ id: 1, timeMs: 0, kind: 'info', message: `Fase carregada: ${firstLevel.title}.` }],
  nextLogId: 2,
  nextWireSeq: 1,

  tick: (dtMs = 150) => {
    const state = get();
    const prevShort = state.sim.shortCircuit;
    const nextSim = stepSensorSimulation(state.sim, dtMs);
    const reading = computeReadings(nextSim, state.multimeterMode, state.probeRed, state.probeBlack);

    let shortCircuits = state.shortCircuits;
    let logs = state.logs;
    let nextLogId = state.nextLogId;
    if (nextSim.shortCircuit && !prevShort) {
      shortCircuits += 1;
      const logged = appendLog(logs, nextLogId, nextSim.simTimeMs, 'error', nextSim.shortMessage);
      logs = logged.logs;
      nextLogId = logged.nextLogId;
    }

    const elapsedTimeMs = state.victoryAchieved ? state.elapsedTimeMs : state.elapsedTimeMs + dtMs;
    const uiSnap = makeUiSnapshot({
      ...state,
      lastVdcReading: reading.vdc,
      lastVacReading: reading.vac,
      lastContinuityReading: reading.cont,
      measuredDcSourceOk: state.measuredDcSourceOk || reading.dcSourceOk,
    });

    // Avança tutorial se o passo atual for validado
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
      const score = computeScore(
        state.level,
        shortCircuits,
        state.energizedContinuityErrors,
        state.unnecessaryReplacements
      );
      const stars = calculateLevelStars({
        score,
        maxScore: state.level.maxScore,
        timeSec,
        parTimeSec: state.level.parTimeSec,
        shortCircuits,
        energizedContinuityErrors: state.energizedContinuityErrors,
        unnecessaryReplacements: state.unnecessaryReplacements,
      });

      useProgressStore.getState().recordCompletion({
        equipmentId: 'sensors',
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
        shortCircuits,
        energizedContinuityErrors: state.energizedContinuityErrors,
        unnecessaryReplacements: state.unnecessaryReplacements,
        score,
        maxScore: state.level.maxScore,
        stars,
        hasNextLevel: getNextSensorLevel(state.level.id) !== null,
      };

      const logged = appendLog(
        logs,
        nextLogId,
        nextSim.simTimeMs,
        'success',
        winResult.message ?? 'Fase concluída!'
      );
      logs = logged.logs;
      nextLogId = logged.nextLogId;
    }

    set({
      sim: nextSim,
      logs,
      nextLogId,
      shortCircuits,
      elapsedTimeMs,
      lastVdcReading: reading.vdc,
      lastVacReading: reading.vac,
      lastContinuityReading: reading.cont,
      measuredDcSourceOk: state.measuredDcSourceOk || reading.dcSourceOk,
      tutorialStepIndex,
      victoryAchieved,
      winMessage: winResult.message ?? '',
      winProgress: winResult.progress ?? (winResult.won ? 1 : 0),
      resultSummary,
    });
  },

  loadLevel: (levelId) => {
    const level = getSensorLevelById(levelId);
    set({
      level,
      sim: buildInitialSim(level),
      toolMode: 'connect',
      pendingFrom: null,
      multimeterMode: 'OFF',
      probeRed: null,
      probeBlack: null,
      lastVdcReading: null,
      lastVacReading: null,
      lastContinuityReading: null,
      testedMaterials: [],
      testedNearOff: false,
      testedFar: false,
      measuredDcSourceOk: false,
      measuredSensorFault: false,
      testedContinuityOff: false,
      replacedComponents: [],
      tutorialStepIndex: 0,
      elapsedTimeMs: 0,
      shortCircuits: 0,
      energizedContinuityErrors: 0,
      unnecessaryReplacements: 0,
      victoryAchieved: false,
      winMessage: '',
      winProgress: 0,
      resultSummary: null,
      logs: [{ id: 1, timeMs: 0, kind: 'info', message: `Fase carregada: ${level.title}.` }],
      nextLogId: 2,
      nextWireSeq: 1,
    });
  },

  nextLevel: () => {
    const next = getNextSensorLevel(get().level.id);
    if (next) {
      get().loadLevel(next.id);
    }
  },

  resetLevel: () => {
    get().loadLevel(get().level.id);
  },

  setToolMode: (toolMode) => set({ toolMode, pendingFrom: null }),

  setSelectedColorHex: (selectedColorHex) => set({ selectedColorHex }),

  setPendingFrom: (pendingFrom) => set({ pendingFrom }),

  setMultimeterMode: (multimeterMode) => {
    const state = get();
    const reading = computeReadings(state.sim, multimeterMode, state.probeRed, state.probeBlack);
    let energizedContinuityErrors = state.energizedContinuityErrors;
    let logs = state.logs;
    let nextLogId = state.nextLogId;
    if (reading.energizedContViolation) {
      energizedContinuityErrors += 1;
      const logged = appendLog(
        logs,
        nextLogId,
        state.sim.simTimeMs,
        'error',
        'Atenção! Não meça continuidade (CONT) com o circuito energizado!'
      );
      logs = logged.logs;
      nextLogId = logged.nextLogId;
    }
    set({
      multimeterMode,
      lastVdcReading: reading.vdc,
      lastVacReading: reading.vac,
      lastContinuityReading: reading.cont,
      measuredDcSourceOk: state.measuredDcSourceOk || reading.dcSourceOk,
      testedContinuityOff:
        state.testedContinuityOff || (multimeterMode === 'CONT' && !reading.energizedContViolation),
      energizedContinuityErrors,
      logs,
      nextLogId,
    });
  },

  setProbeTerminal: (ref) => {
    const state = get();
    const isRed = state.toolMode === 'probe_red';
    const probeRed = isRed ? ref : state.probeRed;
    const probeBlack = isRed ? state.probeBlack : ref;
    const reading = computeReadings(state.sim, state.multimeterMode, probeRed, probeBlack);

    let energizedContinuityErrors = state.energizedContinuityErrors;
    let logs = state.logs;
    let nextLogId = state.nextLogId;
    if (reading.energizedContViolation) {
      energizedContinuityErrors += 1;
      const logged = appendLog(
        logs,
        nextLogId,
        state.sim.simTimeMs,
        'error',
        'Atenção! Desligue a alimentação CA antes de medir continuidade (CONT)!'
      );
      logs = logged.logs;
      nextLogId = logged.nextLogId;
    }

    set({
      probeRed,
      probeBlack,
      lastVdcReading: reading.vdc,
      lastVacReading: reading.vac,
      lastContinuityReading: reading.cont,
      measuredDcSourceOk: state.measuredDcSourceOk || reading.dcSourceOk,
      testedContinuityOff:
        state.testedContinuityOff ||
        (state.multimeterMode === 'CONT' && Boolean(probeRed && probeBlack) && !reading.energizedContViolation),
      energizedContinuityErrors,
      logs,
      nextLogId,
    });
  },

  clearProbes: () =>
    set({
      probeRed: null,
      probeBlack: null,
      lastVdcReading: null,
      lastVacReading: null,
      lastContinuityReading: null,
    }),

  setTargetMaterial: (targetMaterial) => {
    const state = get();
    const nextSim = stepSensorSimulation({ ...state.sim, targetMaterial }, 0);
    const testedMaterials =
      nextSim.targetNear && targetMaterial !== 'NONE' && !state.testedMaterials.includes(targetMaterial)
        ? [...state.testedMaterials, targetMaterial]
        : state.testedMaterials;
    const testedNearOff = state.testedNearOff || targetMaterial === 'NONE';
    set({ sim: nextSim, testedMaterials, testedNearOff });
  },

  setTargetDistance: (targetDistance) => {
    const state = get();
    const targetNear = targetDistance === 'NEAR';
    const nextSim = stepSensorSimulation(
      { ...state.sim, targetDistance, targetNear },
      0
    );
    const testedMaterials =
      targetNear &&
      nextSim.targetMaterial !== 'NONE' &&
      !state.testedMaterials.includes(nextSim.targetMaterial)
        ? [...state.testedMaterials, nextSim.targetMaterial]
        : state.testedMaterials;
    const testedNearOff = state.testedNearOff || !targetNear;
    const testedFar = state.testedFar || targetDistance === 'FAR';
    set({ sim: nextSim, testedMaterials, testedNearOff, testedFar });
  },

  setTargetNear: (targetNear) => {
    get().setTargetDistance(targetNear ? 'NEAR' : 'FAR');
  },

  toggleTargetNear: () => {
    get().setTargetDistance(get().sim.targetDistance === 'NEAR' ? 'FAR' : 'NEAR');
  },

  toggleAcSupply: () => {
    const state = get();
    const acSupplyOn = !state.sim.acSupplyOn;
    const nextSim = stepSensorSimulation({ ...state.sim, acSupplyOn }, 0);
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      nextSim.simTimeMs,
      acSupplyOn ? 'info' : 'warning',
      acSupplyOn ? 'Alimentação 220 Vca LIGADA.' : 'Alimentação 220 Vca DESLIGADA (seguro para CONT).'
    );
    set({ sim: nextSim, logs: logged.logs, nextLogId: logged.nextLogId });
  },

  connectWire: (from, to) => {
    const state = get();
    if (areSensorTerminalsEqual(from, to)) {
      set({ pendingFrom: null });
      return false;
    }

    const exists = state.sim.wires.some(
      (wire) =>
        !wire.broken &&
        ((areSensorTerminalsEqual(wire.from, from) && areSensorTerminalsEqual(wire.to, to)) ||
          (areSensorTerminalsEqual(wire.from, to) && areSensorTerminalsEqual(wire.to, from)))
    );
    if (exists) {
      set({ pendingFrom: null });
      return false;
    }

    const newWire: SensorWire = {
      id: `sw-${state.nextWireSeq}`,
      from,
      to,
      colorHex: state.selectedColorHex,
    };
    const nextSim = stepSensorSimulation(
      { ...state.sim, wires: [...state.sim.wires, newWire] },
      0
    );
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      nextSim.simTimeMs,
      'info',
      `Cabo ligado: ${from.componentId}:${from.terminal} → ${to.componentId}:${to.terminal}.`
    );
    set({
      sim: nextSim,
      pendingFrom: null,
      nextWireSeq: state.nextWireSeq + 1,
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
    return true;
  },

  removeWire: (wireId) => {
    const state = get();
    const wire = state.sim.wires.find((item) => item.id === wireId);
    if (!wire) {
      return;
    }
    const nextSim = stepSensorSimulation(
      { ...state.sim, wires: state.sim.wires.filter((item) => item.id !== wireId) },
      0
    );
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      nextSim.simTimeMs,
      'warning',
      `Cabo removido: ${wire.from.componentId}:${wire.from.terminal} — ${wire.to.componentId}:${wire.to.terminal}.`
    );
    set({ sim: nextSim, logs: logged.logs, nextLogId: logged.nextLogId });
  },

  replaceComponent: (componentId) => {
    const state = get();
    if (!state.level.allowReplace) {
      return;
    }
    const comp = state.sim.components.find((c) => c.id === componentId);
    if (!comp) {
      return;
    }

    const hadFault = Boolean(comp.fault);
    const unnecessaryReplacements = hadFault
      ? state.unnecessaryReplacements
      : state.unnecessaryReplacements + 1;

    const updatedComponents = state.sim.components.map((c) =>
      c.id === componentId
        ? {
            ...c,
            fault: null,
            label: c.label.replace(' (Defeito)', ''),
          }
        : c
    );
    const nextSim = stepSensorSimulation({ ...state.sim, components: updatedComponents }, 0);
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      nextSim.simTimeMs,
      hadFault ? 'success' : 'error',
      hadFault
        ? `Componente ${componentId} substituído por unidade nova (defeito eliminado).`
        : `Troca desnecessária em ${componentId}! Penalidade de -${state.level.penalties.unnecessaryReplacement} pts.`
    );
    set({
      sim: nextSim,
      unnecessaryReplacements,
      replacedComponents: [...state.replacedComponents, componentId],
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },

  skipTutorialStep: () => {
    set((state) => ({ tutorialStepIndex: state.tutorialStepIndex + 1 }));
  },
}));
