import { create } from 'zustand';
import { buildElectricalGraph, getTerminalPotentials } from '../engine/graph';
import {
  DEFAULT_SIMULATION_TICK_MS,
  hasContinuity,
  measureVoltage,
  stepSimulation,
} from '../engine/simulator';
import type {
  IecComponent,
  IecMotorComponent,
  IecPushbuttonComponent,
  IecSimulationState,
  IecWire,
  TerminalRef,
} from '../engine/types';
import {
  DEFAULT_EQUIPMENT_ID,
  getNextEquipmentLevel,
  type EquipmentId,
} from '../equipment/registry';
import {
  getIndustrialLevelById,
  INDUSTRIAL_LEVELS,
  type LevelDefinition,
  type MultimeterDialMode,
  type ToolMode,
  type UIState,
} from '../levels';
import { soundEngine } from '../audio/soundEngine';
import { calculateLevelStars, useProgressStore } from './useProgressStore';

export type WireToolMode = ToolMode;

export interface IndustrialWireColorOption {
  readonly id: 'R' | 'S' | 'T' | 'N' | 'PE' | 'CMD';
  readonly label: string;
  readonly shortLabel: string;
  readonly hex: string;
}

export const INDUSTRIAL_WIRE_COLORS: readonly IndustrialWireColorOption[] = [
  { id: 'R', label: 'Preto (Fase R)', shortLabel: 'R', hex: '#18181b' },
  { id: 'S', label: 'Cinza (Fase S)', shortLabel: 'S', hex: '#64748b' },
  { id: 'T', label: 'Marrom (Fase T)', shortLabel: 'T', hex: '#854d27' },
  { id: 'N', label: 'Azul-claro (Neutro)', shortLabel: 'N', hex: '#38bdf8' },
  { id: 'PE', label: 'Verde (Terra PE)', shortLabel: 'PE', hex: '#22c55e' },
  { id: 'CMD', label: 'Vermelho (Comando)', shortLabel: 'CMD', hex: '#ef4444' },
];

export type EventLogKind = 'info' | 'warning' | 'error' | 'success';

export interface EventLogEntry {
  readonly id: number;
  readonly timeMs: number;
  readonly kind: EventLogKind;
  readonly message: string;
}

export interface LevelResultSummary {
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

export type AppView = 'hub' | 'workspace' | 'inspection-desk' | 'plantao-geral';

interface IndustrialStore {
  activeView: AppView;
  activeEquipmentId: EquipmentId;
  browsingEquipmentId: EquipmentId;
  level: LevelDefinition;
  sim: IecSimulationState;
  running: boolean;
  toolMode: ToolMode;
  selectedColorHex: string;
  pendingFrom: TerminalRef | null;

  multimeterMode: MultimeterDialMode;
  probeRed: TerminalRef | null;
  probeBlack: TerminalRef | null;
  lastVoltageReading: number | null;
  lastContinuityReading: boolean | null;

  tutorialStepIndex: number;
  tutorialDismissed: boolean;

  logs: EventLogEntry[];
  nextLogId: number;
  nextWireSeq: number;

  sealHoldMs: number;
  testedCw: boolean;
  testedCcw: boolean;
  elapsedTimeMs: number;
  shortCircuits: number;
  energizedContinuityErrors: number;
  unnecessaryReplacements: number;
  replacedComponents: string[];

  victoryAchieved: boolean;
  winMessage: string;
  winProgress: number;
  resultSummary: LevelResultSummary | null;
  levelSelectOpen: boolean;
  equipmentSelectOpen: boolean;
  shortFlashToken: number;
  soundEnabled: boolean;

  tick: (dtMs?: number) => void;
  toggleRunning: () => void;
  toggleSound: () => void;
  setToolMode: (mode: ToolMode) => void;
  setSelectedColorHex: (hex: string) => void;
  setPendingFrom: (terminal: TerminalRef | null) => void;
  setMultimeterMode: (mode: MultimeterDialMode) => void;
  setProbeTerminal: (terminal: TerminalRef) => void;
  clearProbes: () => void;
  connectWire: (from: TerminalRef, to: TerminalRef) => boolean;
  removeWire: (wireId: string) => void;
  setButtonPressed: (buttonId: string, pressed: boolean) => void;
  toggleBreaker: (breakerId: string) => void;
  resetThermalRelay: (relayId: string) => void;
  replaceComponent: (componentId: string) => void;
  skipTutorialStep: () => void;
  setLevelSelectOpen: (open: boolean) => void;
  setEquipmentSelectOpen: (open: boolean) => void;
  setActiveView: (view: AppView) => void;
  openHub: () => void;
  openInspectionDesk: () => void;
  openPlantaoGeral: () => void;
  openEquipmentLevels: (equipmentId: EquipmentId) => void;
  activateEquipment: (equipmentId: EquipmentId) => void;
  loadLevel: (levelId: string, equipmentId?: EquipmentId) => void;
  nextLevel: () => void;
  resetLevel: () => void;
}

const MAX_LOG_ENTRIES = 12;

function makeLog(id: number, timeMs: number, kind: EventLogKind, message: string): EventLogEntry {
  return { id, timeMs, kind, message };
}

function appendLog(
  logs: readonly EventLogEntry[],
  nextLogId: number,
  timeMs: number,
  kind: EventLogKind,
  message: string
): { logs: EventLogEntry[]; nextLogId: number } {
  const updated = [makeLog(nextLogId, timeMs, kind, message), ...logs].slice(0, MAX_LOG_ENTRIES);
  return { logs: updated, nextLogId: nextLogId + 1 };
}

function buildInitialSimulation(level: LevelDefinition): IecSimulationState {
  const faultMap = new Map<string, IecComponent['fault']>();
  for (const item of level.faults ?? []) {
    faultMap.set(item.componentId, item.fault);
  }

  return {
    components: level.components.map((component) => {
      const cloned: IecComponent =
        component.kind === 'MOTOR'
          ? {
              ...component,
              connectedPhases: {
                U: [...component.connectedPhases.U],
                V: [...component.connectedPhases.V],
                W: [...component.connectedPhases.W],
              },
            }
          : { ...component };

      const fault = faultMap.get(cloned.id);
      if (fault) {
        return { ...cloned, fault };
      }
      return cloned;
    }),
    wires: level.initialWires.map((wire) => ({ ...wire })),
    shortCircuit: null,
    simTimeMs: 0,
    tickCount: 0,
  };
}

function makeUIState(state: {
  toolMode: ToolMode;
  multimeterMode: MultimeterDialMode;
  probeRed: TerminalRef | null;
  probeBlack: TerminalRef | null;
  lastVoltageReading: number | null;
  lastContinuityReading: boolean | null;
  replacedComponents: readonly string[];
  sealHoldMs: number;
  testedCw?: boolean;
  testedCcw?: boolean;
  pendingFrom?: TerminalRef | null;
  tutorialStepIndex?: number;
}): UIState {
  return {
    toolMode: state.toolMode,
    multimeterMode: state.multimeterMode,
    probeRed: state.probeRed,
    probeBlack: state.probeBlack,
    lastVoltageReading: state.lastVoltageReading,
    lastContinuityReading: state.lastContinuityReading,
    replacedComponents: state.replacedComponents,
    sealHoldMs: state.sealHoldMs,
    testedCw: state.testedCw ?? false,
    testedCcw: state.testedCcw ?? false,
    pendingFrom: state.pendingFrom ?? null,
    tutorialStepIndex: state.tutorialStepIndex,
  };
}

function advanceTutorialIndex(
  level: LevelDefinition,
  currentIndex: number,
  dismissed: boolean,
  sim: IecSimulationState,
  uiState: UIState
): number {
  const steps = level.tutorialSteps;
  if (!steps || dismissed || currentIndex >= steps.length) {
    return currentIndex;
  }
  let idx = currentIndex;
  while (idx < steps.length && steps[idx].validate(sim, uiState)) {
    idx += 1;
  }
  return idx;
}

function computeScore(
  level: LevelDefinition,
  shortCircuits: number,
  energizedContinuityErrors: number,
  unnecessaryReplacements: number
): number {
  const penalty =
    shortCircuits * level.penalties.shortCircuit +
    energizedContinuityErrors * level.penalties.energizedContinuity +
    unnecessaryReplacements * level.penalties.unnecessaryReplacement;
  return Math.max(100, level.maxScore - penalty);
}

function hasEnergizedPotential(
  sim: IecSimulationState,
  probeRed: TerminalRef,
  probeBlack: TerminalRef
): boolean {
  const graph = buildElectricalGraph(sim.components, sim.wires);
  const redPot = getTerminalPotentials(graph, sim.components, probeRed);
  const blackPot = getTerminalPotentials(graph, sim.components, probeBlack);
  const hasPowerRed = redPot.includes('R') || redPot.includes('S') || redPot.includes('T');
  const hasPowerBlack = blackPot.includes('R') || blackPot.includes('S') || blackPot.includes('T');
  return hasPowerRed || hasPowerBlack;
}

function recomputeReadings(
  sim: IecSimulationState,
  mode: MultimeterDialMode,
  probeRed: TerminalRef | null,
  probeBlack: TerminalRef | null
): {
  voltage: number | null;
  continuity: boolean | null;
  energizedContViolation: boolean;
} {
  if (!probeRed || !probeBlack || mode === 'OFF') {
    return { voltage: null, continuity: null, energizedContViolation: false };
  }
  if (mode === 'VAC') {
    return {
      voltage: measureVoltage(sim, probeRed, probeBlack),
      continuity: null,
      energizedContViolation: false,
    };
  }
  const energized = hasEnergizedPotential(sim, probeRed, probeBlack);
  return {
    voltage: null,
    continuity: hasContinuity(sim, probeRed, probeBlack),
    energizedContViolation: energized,
  };
}

const initialLevel = INDUSTRIAL_LEVELS[0];

export const useIndustrialStore = create<IndustrialStore>((set, get) => ({
  activeView: 'hub',
  activeEquipmentId: DEFAULT_EQUIPMENT_ID,
  browsingEquipmentId: DEFAULT_EQUIPMENT_ID,
  level: initialLevel,
  sim: buildInitialSimulation(initialLevel),
  running: true,
  toolMode: 'connect',
  selectedColorHex: '#ef4444',
  pendingFrom: null,

  multimeterMode: 'OFF',
  probeRed: null,
  probeBlack: null,
  lastVoltageReading: null,
  lastContinuityReading: null,

  tutorialStepIndex: 0,
  tutorialDismissed: false,

  logs: [makeLog(1, 0, 'info', `Fase carregada: ${initialLevel.title}.`)],
  nextLogId: 2,
  nextWireSeq: 1,

  sealHoldMs: 0,
  testedCw: false,
  testedCcw: false,
  elapsedTimeMs: 0,
  shortCircuits: 0,
  energizedContinuityErrors: 0,
  unnecessaryReplacements: 0,
  replacedComponents: [],

  victoryAchieved: false,
  winMessage: '',
  winProgress: 0,
  resultSummary: null,
  levelSelectOpen: false,
  equipmentSelectOpen: false,
  shortFlashToken: 0,
  soundEnabled: !soundEngine.isMuted(),

  tick: (dtMs = DEFAULT_SIMULATION_TICK_MS) => {
    const state = get();
    if (!state.running) {
      return;
    }

    const prevShort = Boolean(state.sim.shortCircuit?.active);
    const prevContactors = new Map(
      state.sim.components
        .filter((c) => c.kind === 'CONTACTOR')
        .map((c) => [c.id, c.energized])
    );
    const prevTrippedRelays = new Set(
      state.sim.components
        .filter((c) => c.kind === 'THERMAL_RELAY' && c.tripped)
        .map((c) => c.id)
    );

    const nextSim = stepSimulation(state.sim, dtMs);
    let logs = state.logs;
    let nextLogId = state.nextLogId;
    let shortFlashToken = state.shortFlashToken;
    let shortCircuits = state.shortCircuits;

    if (!prevShort && nextSim.shortCircuit?.active) {
      shortFlashToken += 1;
      shortCircuits += 1;
      soundEngine.playShortCircuitArc();
      const logged = appendLog(
        logs,
        nextLogId,
        nextSim.simTimeMs,
        'error',
        `${nextSim.shortCircuit.message} — disjuntor Q1 desarmado.`
      );
      logs = logged.logs;
      nextLogId = logged.nextLogId;
    }

    for (const component of nextSim.components) {
      if (component.kind === 'CONTACTOR') {
        const wasEnergized = prevContactors.get(component.id);
        if (wasEnergized !== undefined && wasEnergized !== component.energized) {
          soundEngine.playContactorClack(component.energized);
        }
      }
      if (
        component.kind === 'THERMAL_RELAY' &&
        component.tripped &&
        !prevTrippedRelays.has(component.id)
      ) {
        soundEngine.playThermalTrip();
        const logged = appendLog(
          logs,
          nextLogId,
          nextSim.simTimeMs,
          'warning',
          `Relé térmico ${component.id} desarmou por sobrecarga.`
        );
        logs = logged.logs;
        nextLogId = logged.nextLogId;
      }
    }

    const motor = nextSim.components.find(
      (c): c is IecMotorComponent => c.kind === 'MOTOR' && c.id === 'M1'
    );
    soundEngine.setMotorHum(motor?.state ?? 'STOPPED');

    const s1 = nextSim.components.find(
      (c): c is IecPushbuttonComponent => c.kind === 'PUSHBUTTON' && c.id === 'S1'
    );
    const sealHoldMs =
      motor?.state === 'RUNNING_CW' && s1 && !s1.pressed ? state.sealHoldMs + dtMs : 0;
    const testedCw = state.testedCw || (!nextSim.shortCircuit?.active && motor?.state === 'RUNNING_CW');
    const testedCcw =
      state.testedCcw || (!nextSim.shortCircuit?.active && motor?.state === 'RUNNING_CCW');

    const reading = recomputeReadings(
      nextSim,
      state.multimeterMode,
      state.probeRed,
      state.probeBlack
    );
    soundEngine.playContinuityBeep(
      state.multimeterMode === 'CONT' && reading.continuity === true
    );

    const uiState = makeUIState({
      toolMode: state.toolMode,
      multimeterMode: state.multimeterMode,
      probeRed: state.probeRed,
      probeBlack: state.probeBlack,
      lastVoltageReading: reading.voltage,
      lastContinuityReading: reading.continuity,
      replacedComponents: state.replacedComponents,
      sealHoldMs,
      testedCw,
      testedCcw,
    });

    const tutorialStepIndex = advanceTutorialIndex(
      state.level,
      state.tutorialStepIndex,
      state.tutorialDismissed,
      nextSim,
      uiState
    );
    const tutorialAdvanced = tutorialStepIndex > state.tutorialStepIndex;

    const elapsedTimeMs = state.victoryAchieved ? state.elapsedTimeMs : state.elapsedTimeMs + dtMs;
    const winResult = state.level.winCondition(nextSim, { ...uiState, tutorialStepIndex });

    let victoryAchieved = state.victoryAchieved;
    let resultSummary = state.resultSummary;

    if (!victoryAchieved && winResult.won) {
      victoryAchieved = true;
      soundEngine.playSuccessChime();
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
        equipmentId: state.activeEquipmentId,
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
        hasNextLevel: getNextEquipmentLevel(state.activeEquipmentId, state.level.id) !== null,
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
    } else if (tutorialAdvanced) {
      soundEngine.playSuccessChime();
    }

    set({
      sim: nextSim,
      logs,
      nextLogId,
      sealHoldMs,
      testedCw,
      testedCcw,
      elapsedTimeMs,
      shortCircuits,
      shortFlashToken,
      lastVoltageReading: reading.voltage,
      lastContinuityReading: reading.continuity,
      tutorialStepIndex,
      victoryAchieved,
      winMessage: winResult.message ?? '',
      winProgress: winResult.progress ?? (winResult.won ? 1 : 0),
      resultSummary,
    });
  },

  toggleRunning: () => {
    set((state) => {
      const running = !state.running;
      if (!running) {
        soundEngine.stopAllContinuous();
      }
      const logged = appendLog(
        state.logs,
        state.nextLogId,
        state.sim.simTimeMs,
        'info',
        running ? 'Simulação retomada.' : 'Simulação pausada.'
      );
      return { running, ...logged };
    });
  },

  toggleSound: () => {
    const muted = soundEngine.toggleMuted();
    if (!muted) {
      soundEngine.unlock();
    }
    set({ soundEnabled: !muted });
  },

  setToolMode: (toolMode) => {
    const state = get();
    let multimeterMode = state.multimeterMode;
    if (toolMode === 'VAC') {
      multimeterMode = 'VAC';
    } else if (toolMode === 'CONT') {
      multimeterMode = 'CONT';
    }

    const uiState = makeUIState({
      toolMode,
      multimeterMode,
      probeRed: state.probeRed,
      probeBlack: state.probeBlack,
      lastVoltageReading: state.lastVoltageReading,
      lastContinuityReading: state.lastContinuityReading,
      replacedComponents: state.replacedComponents,
      sealHoldMs: state.sealHoldMs,
    });

    const tutorialStepIndex = advanceTutorialIndex(
      state.level,
      state.tutorialStepIndex,
      state.tutorialDismissed,
      state.sim,
      uiState
    );

    set({ toolMode, multimeterMode, pendingFrom: null, tutorialStepIndex });
  },

  setSelectedColorHex: (selectedColorHex) => set({ selectedColorHex }),

  setPendingFrom: (pendingFrom) => {
    const state = get();
    const uiState = makeUIState({
      toolMode: state.toolMode,
      multimeterMode: state.multimeterMode,
      probeRed: state.probeRed,
      probeBlack: state.probeBlack,
      lastVoltageReading: state.lastVoltageReading,
      lastContinuityReading: state.lastContinuityReading,
      replacedComponents: state.replacedComponents,
      sealHoldMs: state.sealHoldMs,
      pendingFrom,
    });
    const tutorialStepIndex = advanceTutorialIndex(
      state.level,
      state.tutorialStepIndex,
      state.tutorialDismissed,
      state.sim,
      uiState
    );
    set({ pendingFrom, tutorialStepIndex });
  },

  setMultimeterMode: (multimeterMode) => {
    const state = get();
    const reading = recomputeReadings(
      state.sim,
      multimeterMode,
      state.probeRed,
      state.probeBlack
    );
    soundEngine.playContinuityBeep(multimeterMode === 'CONT' && reading.continuity === true);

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

    const uiState = makeUIState({
      toolMode: state.toolMode,
      multimeterMode,
      probeRed: state.probeRed,
      probeBlack: state.probeBlack,
      lastVoltageReading: reading.voltage,
      lastContinuityReading: reading.continuity,
      replacedComponents: state.replacedComponents,
      sealHoldMs: state.sealHoldMs,
    });

    const tutorialStepIndex = advanceTutorialIndex(
      state.level,
      state.tutorialStepIndex,
      state.tutorialDismissed,
      state.sim,
      uiState
    );

    set({
      multimeterMode,
      lastVoltageReading: reading.voltage,
      lastContinuityReading: reading.continuity,
      energizedContinuityErrors,
      logs,
      nextLogId,
      tutorialStepIndex,
    });
  },

  setProbeTerminal: (terminal) => {
    const state = get();
    const isRed = state.toolMode === 'probe_red' || state.toolMode !== 'probe_black';
    const probeRed = isRed ? terminal : state.probeRed;
    const probeBlack = isRed ? state.probeBlack : terminal;
    const effectiveMode: MultimeterDialMode =
      state.multimeterMode === 'OFF' ? 'VAC' : state.multimeterMode;

    const reading = recomputeReadings(state.sim, effectiveMode, probeRed, probeBlack);
    soundEngine.playContinuityBeep(effectiveMode === 'CONT' && reading.continuity === true);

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
        'PERIGO: Medição de continuidade com circuito energizado! Desligue Q1.'
      );
      logs = logged.logs;
      nextLogId = logged.nextLogId;
    } else {
      const logged = appendLog(
        logs,
        nextLogId,
        state.sim.simTimeMs,
        'info',
        `Ponta ${isRed ? 'vermelha' : 'preta'} posicionada em ${terminal}.`
      );
      logs = logged.logs;
      nextLogId = logged.nextLogId;
    }

    const uiState = makeUIState({
      toolMode: state.toolMode,
      multimeterMode: effectiveMode,
      probeRed,
      probeBlack,
      lastVoltageReading: reading.voltage,
      lastContinuityReading: reading.continuity,
      replacedComponents: state.replacedComponents,
      sealHoldMs: state.sealHoldMs,
    });

    const tutorialStepIndex = advanceTutorialIndex(
      state.level,
      state.tutorialStepIndex,
      state.tutorialDismissed,
      state.sim,
      uiState
    );

    set({
      multimeterMode: effectiveMode,
      probeRed,
      probeBlack,
      lastVoltageReading: reading.voltage,
      lastContinuityReading: reading.continuity,
      energizedContinuityErrors,
      logs,
      nextLogId,
      tutorialStepIndex,
    });
  },

  clearProbes: () => {
    soundEngine.playContinuityBeep(false);
    set({
      probeRed: null,
      probeBlack: null,
      lastVoltageReading: null,
      lastContinuityReading: null,
    });
  },

  connectWire: (from, to) => {
    const state = get();
    if (from === to) {
      set({ pendingFrom: null });
      return false;
    }

    const duplicate = state.sim.wires.some(
      (wire) => (wire.from === from && wire.to === to) || (wire.from === to && wire.to === from)
    );
    if (duplicate) {
      const logged = appendLog(
        state.logs,
        state.nextLogId,
        state.sim.simTimeMs,
        'warning',
        `Cabo duplicado ignorado entre ${from} e ${to}.`
      );
      set({ pendingFrom: null, ...logged });
      return false;
    }

    const newWire: IecWire = {
      id: `user-w-${state.nextWireSeq}`,
      from,
      to,
      color: state.selectedColorHex,
    };

    const nextSim: IecSimulationState = {
      ...state.sim,
      wires: [...state.sim.wires, newWire],
    };

    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'info',
      `Cabo conectado: ${from} ↔ ${to}.`
    );

    const uiState = makeUIState({
      toolMode: state.toolMode,
      multimeterMode: state.multimeterMode,
      probeRed: state.probeRed,
      probeBlack: state.probeBlack,
      lastVoltageReading: state.lastVoltageReading,
      lastContinuityReading: state.lastContinuityReading,
      replacedComponents: state.replacedComponents,
      sealHoldMs: state.sealHoldMs,
    });

    const tutorialStepIndex = advanceTutorialIndex(
      state.level,
      state.tutorialStepIndex,
      state.tutorialDismissed,
      nextSim,
      uiState
    );

    set({
      sim: nextSim,
      pendingFrom: null,
      nextWireSeq: state.nextWireSeq + 1,
      tutorialStepIndex,
      ...logged,
    });
    return true;
  },

  removeWire: (wireId) => {
    const state = get();
    const target = state.sim.wires.find((w) => w.id === wireId);
    if (!target) {
      return;
    }

    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'info',
      `Cabo removido: ${target.from} ↔ ${target.to}.`
    );

    set({
      sim: {
        ...state.sim,
        wires: state.sim.wires.filter((w) => w.id !== wireId),
      },
      ...logged,
    });
  },

  setButtonPressed: (buttonId, pressed) => {
    set((state) => ({
      sim: {
        ...state.sim,
        components: state.sim.components.map((component) =>
          component.kind === 'PUSHBUTTON' && component.id === buttonId
            ? { ...component, pressed }
            : component
        ),
      },
    }));
  },

  toggleBreaker: (breakerId) => {
    const state = get();
    const target = state.sim.components.find(
      (c) => c.kind === 'BREAKER' && c.id === breakerId
    );
    if (!target || target.kind !== 'BREAKER') {
      return;
    }

    const nextState = target.state === 'closed' ? 'open' : 'closed';
    soundEngine.playBreakerToggle();
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'info',
      target.state === 'tripped'
        ? `Disjuntor ${breakerId} religado manualmente.`
        : `Disjuntor ${breakerId} alterado para ${nextState === 'closed' ? 'LIGADO' : 'DESLIGADO'}.`
    );

    set({
      sim: {
        ...state.sim,
        components: state.sim.components.map((component) =>
          component.kind === 'BREAKER' && component.id === breakerId
            ? { ...component, state: nextState }
            : component
        ),
      },
      ...logged,
    });
  },

  resetThermalRelay: (relayId) => {
    const state = get();
    const target = state.sim.components.find(
      (c) => c.kind === 'THERMAL_RELAY' && c.id === relayId
    );
    if (!target || target.kind !== 'THERMAL_RELAY') {
      return;
    }

    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'info',
      `Relé térmico ${relayId} resetado.`
    );

    set({
      sim: {
        ...state.sim,
        components: state.sim.components.map((component) =>
          component.kind === 'THERMAL_RELAY' && component.id === relayId
            ? { ...component, tripped: false, overloadAccumMs: 0 }
            : component
        ),
      },
      ...logged,
    });
  },

  replaceComponent: (componentId) => {
    const state = get();
    const target = state.sim.components.find((c) => c.id === componentId);
    if (!target) {
      return;
    }

    const hadFault = Boolean(target.fault && target.fault !== 'NONE');
    const unnecessaryReplacements = hadFault
      ? state.unnecessaryReplacements
      : state.unnecessaryReplacements + 1;

    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      hadFault ? 'success' : 'warning',
      hadFault
        ? `${componentId} substituído com sucesso! Defeito interno eliminado.`
        : `${componentId} estava bom (troca desnecessária contabilizada).`
    );

    set({
      sim: {
        ...state.sim,
        components: state.sim.components.map((component) =>
          component.id === componentId ? { ...component, fault: 'NONE' } : component
        ),
      },
      replacedComponents: [...state.replacedComponents, componentId],
      unnecessaryReplacements,
      ...logged,
    });
  },

  skipTutorialStep: () => {
    const state = get();
    const total = state.level.tutorialSteps?.length ?? 0;
    if (total === 0) {
      return;
    }
    const nextIndex = state.tutorialStepIndex + 1;
    set({
      tutorialStepIndex: nextIndex,
      tutorialDismissed: nextIndex >= total,
    });
  },

  setLevelSelectOpen: (levelSelectOpen) =>
    set((state) => ({
      levelSelectOpen,
      browsingEquipmentId: levelSelectOpen ? state.activeEquipmentId : state.browsingEquipmentId,
      equipmentSelectOpen: levelSelectOpen ? false : state.equipmentSelectOpen,
    })),

  setEquipmentSelectOpen: (equipmentSelectOpen) =>
    set((state) => ({
      equipmentSelectOpen,
      levelSelectOpen: equipmentSelectOpen ? false : state.levelSelectOpen,
    })),

  setActiveView: (activeView) => set({ activeView }),

  openHub: () => {
    soundEngine.stopAllContinuous();
    set({
      activeView: 'hub',
      equipmentSelectOpen: false,
      levelSelectOpen: false,
    });
  },

  openInspectionDesk: () => {
    soundEngine.stopAllContinuous();
    set({
      activeView: 'inspection-desk',
      equipmentSelectOpen: false,
      levelSelectOpen: false,
    });
  },

  openPlantaoGeral: () => {
    soundEngine.stopAllContinuous();
    set({
      activeView: 'plantao-geral',
      equipmentSelectOpen: false,
      levelSelectOpen: false,
    });
  },

  openEquipmentLevels: (equipmentId) =>
    set({
      browsingEquipmentId: equipmentId,
      equipmentSelectOpen: false,
      levelSelectOpen: true,
    }),

  activateEquipment: (equipmentId) =>
    set({
      activeView: 'workspace',
      activeEquipmentId: equipmentId,
      browsingEquipmentId: equipmentId,
      equipmentSelectOpen: false,
      levelSelectOpen: false,
    }),

  loadLevel: (levelId, equipmentId) => {
    soundEngine.stopAllContinuous();
    const targetEquipmentId = equipmentId ?? get().activeEquipmentId;
    const level = getIndustrialLevelById(levelId);
    set({
      activeView: 'workspace',
      activeEquipmentId: targetEquipmentId,
      browsingEquipmentId: targetEquipmentId,
      level,
      sim: buildInitialSimulation(level),
      running: true,
      toolMode: 'connect',
      pendingFrom: null,
      multimeterMode: 'OFF',
      probeRed: null,
      probeBlack: null,
      lastVoltageReading: null,
      lastContinuityReading: null,
      tutorialStepIndex: 0,
      tutorialDismissed: false,
      logs: [makeLog(1, 0, 'info', `Fase carregada: ${level.title}.`)],
      nextLogId: 2,
      nextWireSeq: 1,
      sealHoldMs: 0,
      testedCw: false,
      testedCcw: false,
      elapsedTimeMs: 0,
      shortCircuits: 0,
      energizedContinuityErrors: 0,
      unnecessaryReplacements: 0,
      replacedComponents: [],
      victoryAchieved: false,
      winMessage: '',
      winProgress: 0,
      resultSummary: null,
      levelSelectOpen: false,
      equipmentSelectOpen: false,
    });
  },

  nextLevel: () => {
    const state = get();
    const next = getNextEquipmentLevel(state.activeEquipmentId, state.level.id);
    if (next) {
      get().loadLevel(next.id, state.activeEquipmentId);
    } else {
      set({ levelSelectOpen: true, browsingEquipmentId: state.activeEquipmentId });
    }
  },

  resetLevel: () => {
    const state = get();
    get().loadLevel(state.level.id, state.activeEquipmentId);
  },
}));
