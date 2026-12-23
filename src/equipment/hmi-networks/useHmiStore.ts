import { create } from 'zustand';
import { calculateLevelStars, useProgressStore } from '../../store/useProgressStore';
import { getHmiLevelById, getNextHmiLevel, HMI_LEVELS } from './levels';
import { createInitialHmiState, validateNetwork } from './solver';
import type {
  HmiFaultType,
  HmiLevelDefinition,
  HmiSimulationState,
  NetworkNode,
  Rs485BaudRate,
  Rs485Parity,
} from './types';

export type HmiLogKind = 'info' | 'warning' | 'error' | 'success';

export interface HmiLogEntry {
  readonly id: number;
  readonly timeMs: number;
  readonly kind: HmiLogKind;
  readonly message: string;
}

export interface HmiResultSummary {
  readonly levelId: string;
  readonly title: string;
  readonly conceptSummary: string;
  readonly timeSec: number;
  readonly score: number;
  readonly maxScore: number;
  readonly stars: 1 | 2 | 3;
  readonly hasNextLevel: boolean;
}

interface HmiStoreState {
  level: HmiLevelDefinition;
  sim: HmiSimulationState;
  tutorialStepIndex: number;
  logs: HmiLogEntry[];
  nextLogId: number;
  victoryAchieved: boolean;
  winMessage: string;
  winProgress: number;
  resultSummary: HmiResultSummary | null;

  tick: (dtMs: number) => void;
  setSelectedTab: (tab: 'ETHERNET' | 'RS485') => void;
  pressHmiButton: (elementId: string) => void;
  setNumericTag: (tagAddress: string, value: number) => void;
  acknowledgeAlarm: () => void;
  triggerAlarm: (active: boolean) => void;
  updateElementTag: (elementId: string, tagAddress: string) => void;
  updateNodeField: (
    nodeId: string,
    patch: Partial<
      Pick<
        NetworkNode,
        | 'ip'
        | 'subnetMask'
        | 'deviceName'
        | 'port'
        | 'linkUp'
        | 'powered'
        | 'slaveId'
        | 'baudRate'
        | 'parity'
        | 'terminator120Ohm'
        | 'abInverted'
      >
    >
  ) => void;
  submitDiagnosis: (fault: HmiFaultType) => void;
  skipTutorialStep: () => void;
  loadLevel: (levelId: string) => void;
  nextLevel: () => void;
  resetLevel: () => void;
}

const MAX_LOGS = 16;

function appendLog(
  logs: readonly HmiLogEntry[],
  nextId: number,
  timeMs: number,
  kind: HmiLogKind,
  message: string
): { logs: HmiLogEntry[]; nextLogId: number } {
  return {
    logs: [{ id: nextId, timeMs, kind, message }, ...logs].slice(0, MAX_LOGS),
    nextLogId: nextId + 1,
  };
}

function advanceTutorial(
  level: HmiLevelDefinition,
  idx: number,
  sim: HmiSimulationState
): number {
  const steps = level.tutorialSteps;
  if (!steps || idx >= steps.length) return idx;
  let cur = idx;
  while (cur < steps.length && steps[cur].validate(sim)) {
    cur += 1;
  }
  return cur;
}

function buildSim(level: HmiLevelDefinition): HmiSimulationState {
  let pickedFault: HmiFaultType = level.initialFault ?? 'NONE';
  if (level.blindFaultPool && level.blindFaultPool.length > 0) {
    pickedFault =
      level.blindFaultPool[Math.floor(Math.random() * level.blindFaultPool.length)];
  }
  return createInitialHmiState({
    protocol: level.protocol,
    initialNodes: level.initialNodes,
    initialTags: level.initialTags,
    initialElements: level.initialElements,
    initialFault: pickedFault,
    blindFaultPool: level.blindFaultPool,
  });
}

function finalizeVictory(
  level: HmiLevelDefinition,
  sim: HmiSimulationState
): HmiResultSummary {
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
    equipmentId: 'hmi-networks',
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
    hasNextLevel: getNextHmiLevel(level.id) !== null,
  };
}

function evaluateProgress(
  state: Pick<
    HmiStoreState,
    'level' | 'tutorialStepIndex' | 'victoryAchieved' | 'winMessage' | 'winProgress' | 'resultSummary'
  >,
  nextSim: HmiSimulationState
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

const initialLevel = HMI_LEVELS[0];
const initialSim = buildSim(initialLevel);

export const useHmiStore = create<HmiStoreState>((set, get) => ({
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
    set({
      sim: {
        ...s.sim,
        simTimeMs: s.sim.simTimeMs + dtMs,
      },
    });
  },

  setSelectedTab: (tab) => set((s) => ({ sim: { ...s.sim, selectedTab: tab } })),

  pressHmiButton: (elementId) => {
    const s = get();
    if (!s.sim.diagnostics.hmiOnline) {
      set({
        ...appendLog(
          s.logs,
          s.nextLogId,
          s.sim.simTimeMs,
          'error',
          'IHM sem comunicação com o CLP (###)! Verifique cabo e IP.'
        ),
      });
      return;
    }

    const el = s.sim.elements.find((e) => e.id === elementId);
    if (!el) return;

    const nextTags = s.sim.tags.map((t) => {
      if (t.address === el.boundTag && t.kind === 'BOOL') {
        return { ...t, value: !t.value };
      }
      return t;
    });

    // Espelha M0.0 em Q0.0 para feedback visual imediato
    const m00 = nextTags.find((t) => t.address === 'M0.0')?.value;
    const syncedTags = nextTags.map((t) =>
      t.address === 'Q0.0' && m00 !== undefined ? { ...t, value: m00 } : t
    );

    const nextSim: HmiSimulationState = {
      ...s.sim,
      tags: syncedTags,
    };

    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        'info',
        `IHM escreveu em ${el.boundTag} (${String(syncedTags.find((t) => t.address === el.boundTag)?.value)}).`
      ),
    });
  },

  setNumericTag: (tagAddress, value) => {
    const s = get();
    if (!s.sim.diagnostics.hmiOnline) return;
    const nextTags = s.sim.tags.map((t) =>
      t.address === tagAddress ? { ...t, value } : t
    );
    const nextSim: HmiSimulationState = { ...s.sim, tags: nextTags };
    set(evaluateProgress(s, nextSim));
  },

  acknowledgeAlarm: () => {
    const s = get();
    const nextSim: HmiSimulationState = {
      ...s.sim,
      alarmAcknowledged: true,
      tags: s.sim.tags.map((t) =>
        t.address === 'ALARM_01' ? { ...t, value: false } : t
      ),
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        'success',
        'Alarme reconhecido (ACK) pelo operador.'
      ),
    });
  },

  triggerAlarm: (active) => {
    const s = get();
    const nextSim: HmiSimulationState = {
      ...s.sim,
      alarmAcknowledged: false,
      tags: s.sim.tags.map((t) =>
        t.address === 'ALARM_01' || t.address === 'I0.2' ? { ...t, value: active } : t
      ),
    };
    set(evaluateProgress(s, nextSim));
  },

  updateElementTag: (elementId, tagAddress) => {
    const s = get();
    const nextElements = s.sim.elements.map((e) =>
      e.id === elementId ? { ...e, boundTag: tagAddress } : e
    );
    const diagnostics = validateNetwork(s.sim.protocol, s.sim.nodes, nextElements);
    const nextSim: HmiSimulationState = {
      ...s.sim,
      elements: nextElements,
      diagnostics,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.simTimeMs,
        'info',
        `Tag do elemento atualizada para ${tagAddress}.`
      ),
    });
  },

  updateNodeField: (nodeId, patch) => {
    const s = get();
    const nextNodes = s.sim.nodes.map((n) =>
      n.id === nodeId
        ? {
            ...n,
            ...patch,
            baudRate: (patch.baudRate ?? n.baudRate) as Rs485BaudRate | undefined,
            parity: (patch.parity ?? n.parity) as Rs485Parity | undefined,
          }
        : n
    );
    const diagnostics = validateNetwork(s.sim.protocol, nextNodes, s.sim.elements);
    const toggledCable =
      patch.linkUp !== undefined ? true : s.sim.inspectedCableToggle;
    const nextSim: HmiSimulationState = {
      ...s.sim,
      nodes: nextNodes,
      diagnostics,
      inspectedCableToggle: toggledCable,
    };
    set(evaluateProgress(s, nextSim));
  },

  submitDiagnosis: (fault) => {
    const s = get();
    const nextSim: HmiSimulationState = {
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
    const level = getHmiLevelById(levelId);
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
    const next = getNextHmiLevel(get().level.id);
    if (next) get().loadLevel(next.id);
  },

  resetLevel: () => {
    get().loadLevel(get().level.id);
  },
}));
