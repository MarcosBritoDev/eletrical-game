import { create } from 'zustand';
import { calculateLevelStars, useProgressStore } from '../../store/useProgressStore';
import { getNextVfdLevel, getVfdLevelById, VFD_LEVELS } from './levels';
import {
  clamp,
  createInitialVfdState,
  resetVfdFault,
  stepVfdSimulation,
} from './solver';
import type {
  VfdDigitalInputs,
  VfdFaultCode,
  VfdLevelDefinition,
  VfdParameterCode,
  VfdParameters,
  VfdRelayMode,
  VfdSimulationState,
  VfdUIState,
} from './types';

export interface VfdLogEntry {
  readonly id: number;
  readonly timeMs: number;
  readonly kind: 'info' | 'warning' | 'error' | 'success';
  readonly message: string;
}

export interface VfdResultSummary {
  readonly levelId: string;
  readonly title: string;
  readonly conceptSummary: string;
  readonly timeSec: number;
  readonly score: number;
  readonly maxScore: number;
  readonly stars: 1 | 2 | 3;
  readonly hasNextLevel: boolean;
}

interface VfdStoreState {
  level: VfdLevelDefinition;
  sim: VfdSimulationState;

  // Navegação da IHM
  ihmMode: 'MONITOR' | 'PARAM';
  selectedParam: VfdParameterCode;
  draftParamValue: number | string | null;

  // Estado de progresso da UI
  ui: VfdUIState;
  tutorialStepIndex: number;
  elapsedTimeMs: number;
  victoryAchieved: boolean;
  winMessage: string;
  winProgress: number;
  resultSummary: VfdResultSummary | null;
  logs: VfdLogEntry[];
  nextLogId: number;

  // Ações
  tick: (dtMs?: number) => void;
  loadLevel: (levelId: string) => void;
  nextLevel: () => void;
  resetLevel: () => void;
  skipTutorialStep: () => void;

  // Teclas da IHM
  pressRun: () => void;
  pressStop: () => void;
  pressFwdRev: () => void;
  pressReset: () => void;
  setIhmMode: (mode: 'MONITOR' | 'PARAM') => void;
  selectParam: (code: VfdParameterCode) => void;
  adjustFreqOrDraft: (delta: number) => void;
  setDraftParamValue: (value: number | string | null) => void;
  confirmParam: () => void;
  setParameterValue: <K extends VfdParameterCode>(code: K, value: VfdParameters[K]) => void;

  // Bornes de campo e relé
  setDigitalInput: (pin: keyof VfdDigitalInputs, active: boolean) => void;
  toggleDigitalInput: (pin: keyof VfdDigitalInputs) => void;
  setAi1Voltage: (volts: number) => void;
  setAi2Current: (milliamps: number) => void;
  setRelayMode: (mode: VfdRelayMode) => void;

  // Ações de manutenção (Módulo 4)
  restoreGridVoltage: () => void;
  restoreMissingPhase: () => void;
  serviceCoolingFilter: () => void;
  replaceFaultyMotor: () => void;
}

const INITIAL_UI_STATE: VfdUIState = {
  startedOnce: false,
  stoppedOnce: false,
  reached30Hz: false,
  reached60Hz: false,
  reversedOnce: false,
  observedFwd: false,
  observedRev: false,
  editedParams: [],
  savedParamOnce: false,
  faultResetCount: 0,
  clearedFaults: [],
  testedMsIndices: [],
  toggledDi: [],
  adjustedAi1: false,
  adjustedAi2: false,
  relayActivatedOnRun: false,
  relayActivatedOnFault: false,
  gridRestored: false,
  phaseRestored: false,
  coolingServiced: false,
  motorReplaced: false,
  holdAtTargetMs: 0,
  smoothStopCompleted: false,
  jogUsed: false,
  highAccelRunCompleted: false,
};

function appendLog(
  logs: readonly VfdLogEntry[],
  nextLogId: number,
  timeMs: number,
  kind: VfdLogEntry['kind'],
  message: string
): { logs: VfdLogEntry[]; nextLogId: number } {
  const entry: VfdLogEntry = { id: nextLogId, timeMs, kind, message };
  return { logs: [entry, ...logs].slice(0, 18), nextLogId: nextLogId + 1 };
}

function buildInitialState(level: VfdLevelDefinition): {
  sim: VfdSimulationState;
  injectedFault: VfdFaultCode | null;
} {
  let pickedFault: VfdFaultCode | null = level.initialFault ?? null;
  let paramsPatch: Partial<VfdParameters> = { ...level.initialParams };
  let envPatch = { ...(level.initialEnv ?? {}) };
  let initialMotorTempC = level.initialMotorTempC;

  if (level.randomFaultPool && level.randomFaultPool.length > 0) {
    const idx = Math.floor(Math.random() * level.randomFaultPool.length);
    pickedFault = level.randomFaultPool[idx];

    switch (pickedFault) {
      case 'OC':
        paramsPatch = { ...paramsPatch, P100: 0.5 };
        break;
      case 'OV':
        paramsPatch = { ...paramsPatch, P101: 0.5 };
        envPatch = { ...envPatch, inertiaFactor: 2.5 };
        break;
      case 'OL':
        paramsPatch = { ...paramsPatch, P401: 3.5 };
        break;
      case 'UV':
        envPatch = { ...envPatch, gridVoltageV: 280 };
        break;
      case 'OH':
        envPatch = { ...envPatch, coolingBlocked: true };
        initialMotorTempC = 92;
        break;
      case 'PF':
        envPatch = { ...envPatch, gridPhaseMissing: true };
        break;
      case 'GF':
        envPatch = { ...envPatch, groundFaultPresent: true };
        break;
    }
  }

  return {
    injectedFault: pickedFault,
    sim: createInitialVfdState({
      params: paramsPatch,
      env: envPatch,
      di: level.initialDi,
      ai: level.initialAi,
      ihmRunning: level.initialIhmRunning,
      relayMode: level.initialRelayMode,
      initialFault: pickedFault,
      initialMotorTempC,
    }),
  };
}

function deriveUiTracking(
  prevUi: VfdUIState,
  prevSim: VfdSimulationState,
  nextSim: VfdSimulationState,
  dtMs: number
): VfdUIState {
  const reached30Hz = prevUi.reached30Hz || (nextSim.outputFreqHz >= 28 && nextSim.outputFreqHz <= 32.5);
  const reached60Hz = prevUi.reached60Hz || nextSim.outputFreqHz >= 58;
  const observedFwd = prevUi.observedFwd || (nextSim.outputFreqHz >= 5 && nextSim.activeDirection === 'FWD');
  const observedRev = prevUi.observedRev || (nextSim.outputFreqHz >= 5 && nextSim.activeDirection === 'REV');

  let testedMsIndices = prevUi.testedMsIndices;
  if (
    nextSim.params.P221 === 'MULTISPEED' &&
    nextSim.activeCommandRun &&
    nextSim.outputFreqHz >= 5
  ) {
    const msIdx = (nextSim.di.DI2 ? 1 : 0) | (nextSim.di.DI3 ? 2 : 0);
    if (!testedMsIndices.includes(msIdx)) {
      testedMsIndices = [...testedMsIndices, msIdx];
    }
  }

  const relayActivatedOnRun =
    prevUi.relayActivatedOnRun ||
    (nextSim.relay.mode === 'RUNNING' && nextSim.relay.active);
  const relayActivatedOnFault =
    prevUi.relayActivatedOnFault ||
    (nextSim.relay.mode === 'FAULT' && nextSim.relay.active);

  const jogUsed =
    prevUi.jogUsed ||
    (nextSim.params.P220 === 'REMOTE_DI' &&
      nextSim.params.P264 === 'JOG' &&
      nextSim.di.DI2 &&
      !nextSim.di.DI1 &&
      nextSim.outputFreqHz >= 5);

  const highAccelRunCompleted =
    prevUi.highAccelRunCompleted ||
    (nextSim.params.P100 >= 5.0 && nextSim.outputFreqHz >= 58);

  const smoothStopCompleted =
    prevUi.smoothStopCompleted ||
    (prevUi.stoppedOnce &&
      prevUi.reached30Hz &&
      prevSim.outputFreqHz > 1 &&
      nextSim.outputFreqHz <= 1.0);

  const nearTarget =
    nextSim.activeCommandRun &&
    Math.abs(nextSim.outputFreqHz - nextSim.targetFreqHz) <= 1.5;

  return {
    ...prevUi,
    reached30Hz,
    reached60Hz,
    observedFwd,
    observedRev,
    testedMsIndices,
    relayActivatedOnRun,
    relayActivatedOnFault,
    jogUsed,
    highAccelRunCompleted,
    smoothStopCompleted,
    holdAtTargetMs: nearTarget ? prevUi.holdAtTargetMs + dtMs : 0,
  };
}

function evaluateProgressAndVictory(
  state: VfdStoreState,
  nextSim: VfdSimulationState,
  nextUi: VfdUIState,
  elapsedTimeMs: number,
  logs: VfdLogEntry[],
  nextLogId: number
) {
  let tutorialStepIndex = state.tutorialStepIndex;
  const steps = state.level.tutorialSteps ?? [];
  if (tutorialStepIndex < steps.length && steps[tutorialStepIndex].validate(nextSim, nextUi)) {
    tutorialStepIndex += 1;
  }

  const winResult = state.level.winCondition(nextSim, nextUi);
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
      equipmentId: 'vfd',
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
      hasNextLevel: getNextVfdLevel(state.level.id) !== null,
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

const firstLevel = VFD_LEVELS[0];
const firstBuilt = buildInitialState(firstLevel);

export const useVfdStore = create<VfdStoreState>((set, get) => ({
  level: firstLevel,
  sim: firstBuilt.sim,
  ihmMode: firstLevel.options.allowParamsEdit ? 'PARAM' : 'MONITOR',
  selectedParam: firstLevel.options.allowedParams?.[0] ?? 'P100',
  draftParamValue: null,
  ui: INITIAL_UI_STATE,
  tutorialStepIndex: 0,
  elapsedTimeMs: 0,
  victoryAchieved: false,
  winMessage: '',
  winProgress: 0,
  resultSummary: null,
  logs: [{ id: 1, timeMs: 0, kind: 'info', message: `Fase carregada: ${firstLevel.title}.` }],
  nextLogId: 2,

  tick: (dtMs = 150) => {
    const state = get();
    const nextSim = stepVfdSimulation(state.sim, dtMs);
    let logs = state.logs;
    let nextLogId = state.nextLogId;

    if (nextSim.activeFault && nextSim.activeFault !== state.sim.activeFault) {
      const logged = appendLog(
        logs,
        nextLogId,
        nextSim.simTimeMs,
        'error',
        `FALHA DETECTADA: ${nextSim.activeFault}! Motor em parada por inércia.`
      );
      logs = logged.logs;
      nextLogId = logged.nextLogId;
    }

    const nextUi = deriveUiTracking(state.ui, state.sim, nextSim, dtMs);
    const elapsedTimeMs = state.victoryAchieved ? state.elapsedTimeMs : state.elapsedTimeMs + dtMs;
    const prog = evaluateProgressAndVictory(
      state,
      nextSim,
      nextUi,
      elapsedTimeMs,
      logs,
      nextLogId
    );

    set({
      sim: nextSim,
      ui: nextUi,
      elapsedTimeMs,
      ...prog,
    });
  },

  loadLevel: (levelId) => {
    const level = getVfdLevelById(levelId);
    const { sim, injectedFault } = buildInitialState(level);
    const defaultParam = level.options.allowedParams?.[0] ?? 'P100';
    const initialMsg = injectedFault
      ? `Fase carregada: ${level.title}. Falha ativa: ${injectedFault}.`
      : `Fase carregada: ${level.title}.`;
    set({
      level,
      sim,
      ihmMode: level.options.allowParamsEdit ? 'PARAM' : 'MONITOR',
      selectedParam: defaultParam,
      draftParamValue: null,
      ui: INITIAL_UI_STATE,
      tutorialStepIndex: 0,
      elapsedTimeMs: 0,
      victoryAchieved: false,
      winMessage: '',
      winProgress: 0,
      resultSummary: null,
      logs: [{ id: 1, timeMs: 0, kind: injectedFault ? 'error' : 'info', message: initialMsg }],
      nextLogId: 2,
    });
  },

  nextLevel: () => {
    const next = getNextVfdLevel(get().level.id);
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

  pressRun: () => {
    const state = get();
    if (state.sim.activeFault) {
      const logged = appendLog(
        state.logs,
        state.nextLogId,
        state.sim.simTimeMs,
        'error',
        `Bloqueado por falha ativa (${state.sim.activeFault}). Corrija e pressione RESET.`
      );
      set({ logs: logged.logs, nextLogId: logged.nextLogId });
      return;
    }
    if (state.sim.params.P220 === 'REMOTE_DI') {
      const logged = appendLog(
        state.logs,
        state.nextLogId,
        state.sim.simTimeMs,
        'warning',
        'Comando em REMOTE_DI (P220). O botão RUN da IHM está ignorado; use DI1.'
      );
      set({ logs: logged.logs, nextLogId: logged.nextLogId });
      return;
    }
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'success',
      `RUN acionado pela IHM (alvo: ${state.sim.targetFreqHz.toFixed(1)} Hz).`
    );
    set({
      sim: { ...state.sim, ihmRunning: true },
      ui: { ...state.ui, startedOnce: true },
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },

  pressStop: () => {
    const state = get();
    if (state.sim.params.P220 === 'REMOTE_DI') {
      const logged = appendLog(
        state.logs,
        state.nextLogId,
        state.sim.simTimeMs,
        'warning',
        'Comando em REMOTE_DI (P220). Use DI1 para parar.'
      );
      set({ logs: logged.logs, nextLogId: logged.nextLogId });
      return;
    }
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'info',
      `STOP acionado (rampa P101 = ${state.sim.params.P101.toFixed(1)}s).`
    );
    set({
      sim: { ...state.sim, ihmRunning: false },
      ui: { ...state.ui, stoppedOnce: true },
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },

  pressFwdRev: () => {
    const state = get();
    if (state.sim.params.P220 === 'REMOTE_DI') {
      const logged = appendLog(
        state.logs,
        state.nextLogId,
        state.sim.simTimeMs,
        'warning',
        'Em REMOTE_DI, o sentido de giro é controlado por DI2 (P264 = FWD_REV).'
      );
      set({ logs: logged.logs, nextLogId: logged.nextLogId });
      return;
    }
    const nextDir = state.sim.ihmDirection === 'FWD' ? 'REV' : 'FWD';
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'info',
      `Sentido de giro alterado para ${nextDir}.`
    );
    set({
      sim: { ...state.sim, ihmDirection: nextDir },
      ui: { ...state.ui, reversedOnce: true },
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },

  pressReset: () => {
    const state = get();
    if (!state.sim.activeFault) {
      return;
    }
    const prevFault = state.sim.activeFault;
    const { state: nextSim, resetOk } = resetVfdFault(state.sim);
    if (!resetOk) {
      const logged = appendLog(
        state.logs,
        state.nextLogId,
        state.sim.simTimeMs,
        'error',
        `RESET recusado: a causa raiz da falha ${prevFault} ainda persiste!`
      );
      set({ logs: logged.logs, nextLogId: logged.nextLogId });
      return;
    }
    const clearedFaults = state.ui.clearedFaults.includes(prevFault)
      ? state.ui.clearedFaults
      : [...state.ui.clearedFaults, prevFault];
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'success',
      `Falha ${prevFault} resetada com sucesso!`
    );
    set({
      sim: nextSim,
      ui: {
        ...state.ui,
        faultResetCount: state.ui.faultResetCount + 1,
        clearedFaults,
      },
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },

  setIhmMode: (mode) => set({ ihmMode: mode, draftParamValue: null }),

  selectParam: (code) => {
    set({ selectedParam: code, draftParamValue: null, ihmMode: 'PARAM' });
  },

  adjustFreqOrDraft: (delta) => {
    const state = get();
    if (state.ihmMode === 'MONITOR') {
      const minHz = state.sim.params.P133;
      const maxHz = state.sim.params.P134;
      const nextHz = clamp(state.sim.params.P001 + delta * 5, minHz, maxHz);
      set({
        sim: {
          ...state.sim,
          params: { ...state.sim.params, P001: nextHz },
        },
      });
      return;
    }
    const current =
      typeof state.draftParamValue === 'number'
        ? state.draftParamValue
        : state.sim.params[state.selectedParam];
    if (typeof current === 'number') {
      const step =
        state.selectedParam === 'P100' ||
        state.selectedParam === 'P101' ||
        state.selectedParam === 'P401'
          ? 0.5
          : state.selectedParam === 'P402'
            ? 10
            : 5;
      const nextVal = Number((current + delta * step).toFixed(1));
      set({ draftParamValue: Math.max(0, nextVal) });
    }
  },

  setDraftParamValue: (value) => set({ draftParamValue: value }),

  confirmParam: () => {
    const state = get();
    if (state.draftParamValue === null) {
      return;
    }
    get().setParameterValue(
      state.selectedParam,
      state.draftParamValue as VfdParameters[typeof state.selectedParam]
    );
    set({ draftParamValue: null });
  },

  setParameterValue: (code, value) => {
    const state = get();
    const nextParams = { ...state.sim.params, [code]: value };
    const editedParams = state.ui.editedParams.includes(code)
      ? state.ui.editedParams
      : [...state.ui.editedParams, code];
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'info',
      `Parâmetro ${code} salvo = ${String(value)}.`
    );
    set({
      sim: { ...state.sim, params: nextParams },
      ui: { ...state.ui, editedParams, savedParamOnce: true },
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },

  setDigitalInput: (pin, active) => {
    const state = get();
    const toggledDi = state.ui.toggledDi.includes(pin)
      ? state.ui.toggledDi
      : [...state.ui.toggledDi, pin];
    set({
      sim: {
        ...state.sim,
        di: { ...state.sim.di, [pin]: active },
      },
      ui: { ...state.ui, toggledDi },
    });
  },

  toggleDigitalInput: (pin) => {
    const state = get();
    get().setDigitalInput(pin, !state.sim.di[pin]);
  },

  setAi1Voltage: (volts) => {
    const state = get();
    set({
      sim: {
        ...state.sim,
        ai: { ...state.sim.ai, AI1: Number(clamp(volts, 0, 10).toFixed(1)) },
      },
      ui: { ...state.ui, adjustedAi1: true },
    });
  },

  setAi2Current: (milliamps) => {
    const state = get();
    set({
      sim: {
        ...state.sim,
        ai: { ...state.sim.ai, AI2: Number(clamp(milliamps, 4, 20).toFixed(1)) },
      },
      ui: { ...state.ui, adjustedAi2: true },
    });
  },

  setRelayMode: (mode) => {
    const state = get();
    const active =
      mode === 'FAULT'
        ? state.sim.activeFault !== null
        : state.sim.outputFreqHz > 0.5 && !state.sim.activeFault;
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'info',
      `Saída a relé RL1 configurada para ${mode}.`
    );
    set({
      sim: { ...state.sim, relay: { mode, active } },
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },

  restoreGridVoltage: () => {
    const state = get();
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'success',
      `Tensão da rede restabelecida para ${state.sim.env.nominalGridVoltageV}V.`
    );
    set({
      sim: {
        ...state.sim,
        env: { ...state.sim.env, gridVoltageV: state.sim.env.nominalGridVoltageV },
      },
      ui: { ...state.ui, gridRestored: true },
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },

  restoreMissingPhase: () => {
    const state = get();
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'success',
      'Fase faltante da rede trifásica restabelecida.'
    );
    set({
      sim: {
        ...state.sim,
        env: { ...state.sim.env, gridPhaseMissing: false },
      },
      ui: { ...state.ui, phaseRestored: true },
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },

  serviceCoolingFilter: () => {
    const state = get();
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'success',
      'Filtro limpo e ventilador do inversor normalizado! Aguarde a temperatura cair.'
    );
    set({
      sim: {
        ...state.sim,
        env: { ...state.sim.env, coolingBlocked: false },
      },
      ui: { ...state.ui, coolingServiced: true },
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },

  replaceFaultyMotor: () => {
    const state = get();
    const logged = appendLog(
      state.logs,
      state.nextLogId,
      state.sim.simTimeMs,
      'success',
      'Motor/cabo defeituoso isolado e substituído com isolação íntegra.'
    );
    set({
      sim: {
        ...state.sim,
        env: { ...state.sim.env, groundFaultPresent: false },
      },
      ui: { ...state.ui, motorReplaced: true },
      logs: logged.logs,
      nextLogId: logged.nextLogId,
    });
  },
}));
