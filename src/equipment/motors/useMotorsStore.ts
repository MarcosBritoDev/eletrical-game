import { create } from 'zustand';
import { calculateLevelStars, useProgressStore } from '../../store/useProgressStore';
import { getMotorsLevelById, getNextMotorsLevel, MOTORS_LEVELS } from './levels';
import {
  buildDefaultHealth,
  calculateCoilVoltage,
  createInitialMotorState,
  detectClosingType,
  evaluateMotorEnergization,
  getQuickClosingBridges,
  performMotorMeasurement,
  toggleBridgeInList,
} from './solver';
import type {
  MotorClosingType,
  MotorFaultType,
  MotorInstrumentMode,
  MotorLevelDefinition,
  MotorSimulationState,
  MotorTerminalId,
  MotorVerdict,
  SupplyPhaseId,
} from './types';

export type MotorLogKind = 'info' | 'warning' | 'error' | 'success';

export interface MotorLogEntry {
  readonly id: number;
  readonly timeMs: number;
  readonly kind: MotorLogKind;
  readonly message: string;
}

export interface MotorResultSummary {
  readonly levelId: string;
  readonly title: string;
  readonly conceptSummary: string;
  readonly timeSec: number;
  readonly score: number;
  readonly maxScore: number;
  readonly stars: 1 | 2 | 3;
  readonly hasNextLevel: boolean;
}

interface MotorsStoreState {
  level: MotorLevelDefinition;
  sim: MotorSimulationState;
  instrumentMode: MotorInstrumentMode;
  pendingTerminal: MotorTerminalId | null;
  selectedSupplyPhase: SupplyPhaseId;
  probeA: MotorTerminalId | null;
  probeB: MotorTerminalId | null;
  numericLabels: boolean;
  tutorialStepIndex: number;
  logs: MotorLogEntry[];
  nextLogId: number;
  errorsCount: number;
  victoryAchieved: boolean;
  winMessage: string;
  winProgress: number;
  resultSummary: MotorResultSummary | null;

  tick: (dtMs: number) => void;
  setInstrumentMode: (mode: MotorInstrumentMode) => void;
  setSelectedSupplyPhase: (phase: SupplyPhaseId) => void;
  setMegVoltage: (voltage: 500 | 1000) => void;
  toggleNumericLabels: () => void;
  clickTerminal: (terminal: MotorTerminalId) => void;
  removeBridge: (bridgeId: string) => void;
  clearBridges: () => void;
  applyQuickClosing: (closing: MotorClosingType) => void;
  swapPhasesL1L3: () => void;
  togglePeGround: () => void;
  toggleDisconnectedFromPanel: () => void;
  dischargeAfterMeg: () => void;
  energize: () => void;
  deEnergize: () => void;
  dryInOven: () => void;
  replaceMotor: () => void;
  submitVerdict: (verdict: MotorVerdict) => void;
  inspectItem: (itemId: string) => void;
  toggleNameplateField: (fieldId: string) => void;
  skipTutorialStep: () => void;
  loadLevel: (levelId: string) => void;
  nextLevel: () => void;
  resetLevel: () => void;
}

const MAX_LOGS = 16;

function appendLog(
  logs: readonly MotorLogEntry[],
  nextId: number,
  timeMs: number,
  kind: MotorLogKind,
  message: string
): { logs: MotorLogEntry[]; nextLogId: number } {
  return {
    logs: [{ id: nextId, timeMs, kind, message }, ...logs].slice(0, MAX_LOGS),
    nextLogId: nextId + 1,
  };
}

function advanceTutorial(
  level: MotorLevelDefinition,
  idx: number,
  sim: MotorSimulationState
): number {
  const steps = level.tutorialSteps;
  if (!steps || idx >= steps.length) return idx;
  let cur = idx;
  while (cur < steps.length && steps[cur].validate(sim)) {
    cur += 1;
  }
  return cur;
}

function buildSimForLevel(level: MotorLevelDefinition): MotorSimulationState {
  let pickedFault: MotorFaultType = level.initialFault ?? 'NONE';
  if (level.blindFaultPool && level.blindFaultPool.length > 0) {
    const idx = Math.floor(Math.random() * level.blindFaultPool.length);
    pickedFault = level.blindFaultPool[idx];
  }

  return createInitialMotorState({
    terminalCount: level.terminalCount,
    lineVoltageV: level.lineVoltageV,
    nameplate: level.nameplate,
    initialBridges: level.initialBridges,
    initialSupply: level.initialSupply,
    initialFault: pickedFault,
    initialHealth: level.initialHealth,
    initialDisconnectedFromPanel: level.initialDisconnectedFromPanel,
    initialMegVoltageV: level.initialMegVoltageV,
    blindFaultPool: level.blindFaultPool,
  });
}

function finalizeVictory(
  level: MotorLevelDefinition,
  sim: MotorSimulationState,
  errorsCount: number
): MotorResultSummary {
  const timeSec = Math.max(1, Math.round(sim.elapsedTimeMs / 1000));
  const score = Math.max(100, level.maxScore - errorsCount * 100);
  const stars = calculateLevelStars({
    score,
    maxScore: level.maxScore,
    timeSec,
    parTimeSec: level.parTimeSec,
    shortCircuits: errorsCount,
    energizedContinuityErrors: 0,
    unnecessaryReplacements: 0,
  });

  useProgressStore.getState().recordCompletion({
    equipmentId: 'motors',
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
    hasNextLevel: getNextMotorsLevel(level.id) !== null,
  };
}

function evaluateProgress(
  state: Pick<
    MotorsStoreState,
    'level' | 'tutorialStepIndex' | 'errorsCount' | 'victoryAchieved' | 'winMessage' | 'winProgress' | 'resultSummary'
  >,
  nextSim: MotorSimulationState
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
      resultSummary: finalizeVictory(state.level, nextSim, state.errorsCount),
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

const initialLevel = MOTORS_LEVELS[0];
const initialSim = buildSimForLevel(initialLevel);

export const useMotorsStore = create<MotorsStoreState>((set, get) => ({
  level: initialLevel,
  sim: initialSim,
  instrumentMode: initialLevel.initialInstrumentMode ?? 'BRIDGE',
  pendingTerminal: null,
  selectedSupplyPhase: 'L1',
  probeA: null,
  probeB: null,
  numericLabels: false,
  tutorialStepIndex: 0,
  logs: [
    {
      id: 1,
      timeMs: 0,
      kind: 'info',
      message: `Fase carregada: ${initialLevel.title}`,
    },
  ],
  nextLogId: 2,
  errorsCount: 0,
  victoryAchieved: false,
  winMessage: '',
  winProgress: 0,
  resultSummary: null,

  tick: (dtMs) => {
    const s = get();
    if (s.victoryAchieved) return;
    set({
      sim: {
        ...s.sim,
        elapsedTimeMs: s.sim.elapsedTimeMs + dtMs,
      },
    });
  },

  setInstrumentMode: (mode) => {
    set({
      instrumentMode: mode,
      pendingTerminal: null,
      probeA: null,
      probeB: null,
    });
  },

  setSelectedSupplyPhase: (phase) => set({ selectedSupplyPhase: phase }),

  setMegVoltage: (voltage) => {
    const s = get();
    const nextSim: MotorSimulationState = {
      ...s.sim,
      megVoltageV: voltage,
    };
    const nextMode: MotorInstrumentMode =
      s.instrumentMode === 'MEG_500' || s.instrumentMode === 'MEG_1000'
        ? voltage === 500
          ? 'MEG_500'
          : 'MEG_1000'
        : s.instrumentMode;
    set({
      instrumentMode: nextMode,
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        'info',
        `Tensão do megômetro selecionada: ${voltage} V CC.`
      ),
    });
  },

  toggleNumericLabels: () => set((s) => ({ numericLabels: !s.numericLabels })),

  clickTerminal: (terminal) => {
    const s = get();
    const mode = s.instrumentMode;

    // Modo Ponte (jumpers)
    if (mode === 'BRIDGE') {
      if (s.sim.isEnergized) {
        set({
          errorsCount: s.errorsCount + 1,
          ...appendLog(
            s.logs,
            s.nextLogId,
            s.sim.elapsedTimeMs,
            'error',
            'Desenergize o motor antes de alterar as pontes da caixa!'
          ),
        });
        return;
      }
      if (terminal === 'PE') {
        get().togglePeGround();
        return;
      }
      if (!s.pendingTerminal) {
        set({ pendingTerminal: terminal });
        return;
      }
      if (s.pendingTerminal === terminal) {
        set({ pendingTerminal: null });
        return;
      }

      const nextBridges = toggleBridgeInList(s.sim.bridges, s.pendingTerminal, terminal);
      const detectedClosing = detectClosingType(s.sim.terminalCount, nextBridges);
      const coilVoltageV = calculateCoilVoltage(s.sim.lineVoltageV, detectedClosing);
      const nextSim: MotorSimulationState = {
        ...s.sim,
        bridges: nextBridges,
        detectedClosing,
        coilVoltageV,
        simulationFault: null,
        faultMessage: null,
      };
      set({
        pendingTerminal: null,
        ...evaluateProgress(s, nextSim),
        ...appendLog(
          s.logs,
          s.nextLogId,
          s.sim.elapsedTimeMs,
          'info',
          `Ponte alternada entre ${s.pendingTerminal} e ${terminal}.`
        ),
      });
      return;
    }

    // Modo Alimentação (L1, L2, L3, PE)
    if (mode === 'FEED') {
      if (s.sim.isEnergized) {
        set({
          errorsCount: s.errorsCount + 1,
          ...appendLog(
            s.logs,
            s.nextLogId,
            s.sim.elapsedTimeMs,
            'error',
            'Desenergize o motor antes de mover os cabos de alimentação!'
          ),
        });
        return;
      }
      if (s.selectedSupplyPhase === 'PE' || terminal === 'PE') {
        get().togglePeGround();
        return;
      }
      const nextSupply = {
        ...s.sim.supply,
        [s.selectedSupplyPhase]:
          s.sim.supply[s.selectedSupplyPhase] === terminal ? null : terminal,
      };
      const nextSim: MotorSimulationState = {
        ...s.sim,
        supply: nextSupply,
        isDisconnectedFromPanel:
          !nextSupply.L1 && !nextSupply.L2 && !nextSupply.L3,
        simulationFault: null,
        faultMessage: null,
      };
      set({
        ...evaluateProgress(s, nextSim),
        ...appendLog(
          s.logs,
          s.nextLogId,
          s.sim.elapsedTimeMs,
          'info',
          `Fase ${s.selectedSupplyPhase} conectada em ${terminal}.`
        ),
      });
      return;
    }

    // Modos de medição (OHM, CONT, MEG_500, MEG_1000)
    if (!s.probeA) {
      set({ probeA: terminal, probeB: null });
      return;
    }
    const probeA = s.probeA;
    const probeB = terminal;
    const measMode =
      mode === 'MEG_500' || mode === 'MEG_1000'
        ? s.sim.megVoltageV === 1000
          ? 'MEG_1000'
          : 'MEG_500'
        : mode;

    const measurement = performMotorMeasurement(s.sim, measMode, probeA, probeB);
    const nextSim: MotorSimulationState = {
      ...s.sim,
      lastMeasurement: measurement,
      measurementsHistory: [measurement, ...s.sim.measurementsHistory].slice(0, 30),
    };

    const logKind: MotorLogKind =
      measurement.quality === 'DANGER' || measurement.quality === 'FAIL'
        ? 'error'
        : measurement.quality === 'WARN'
          ? 'warning'
          : 'success';

    set({
      probeA: null,
      probeB: null,
      errorsCount: measurement.quality === 'DANGER' ? s.errorsCount + 1 : s.errorsCount,
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        logKind,
        `${probeA} ↔ ${probeB}: ${measurement.display} — ${measurement.note}`
      ),
    });
  },

  removeBridge: (bridgeId) => {
    const s = get();
    if (s.sim.isEnergized) return;
    const nextBridges = s.sim.bridges.filter((b) => b.id !== bridgeId);
    const detectedClosing = detectClosingType(s.sim.terminalCount, nextBridges);
    const nextSim: MotorSimulationState = {
      ...s.sim,
      bridges: nextBridges,
      detectedClosing,
      coilVoltageV: calculateCoilVoltage(s.sim.lineVoltageV, detectedClosing),
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(s.logs, s.nextLogId, s.sim.elapsedTimeMs, 'info', 'Ponte removida.'),
    });
  },

  clearBridges: () => {
    const s = get();
    if (s.sim.isEnergized) return;
    const nextSim: MotorSimulationState = {
      ...s.sim,
      bridges: [],
      detectedClosing: null,
      coilVoltageV: null,
    };
    set({
      pendingTerminal: null,
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        'info',
        'Todas as pontes da caixa foram abertas.'
      ),
    });
  },

  applyQuickClosing: (closing) => {
    const s = get();
    if (s.sim.isEnergized) return;
    const nextBridges = getQuickClosingBridges(s.sim.terminalCount, closing);
    const detectedClosing = detectClosingType(s.sim.terminalCount, nextBridges);
    const coilVoltageV = calculateCoilVoltage(s.sim.lineVoltageV, detectedClosing);
    const nextSim: MotorSimulationState = {
      ...s.sim,
      bridges: nextBridges,
      detectedClosing,
      coilVoltageV,
      simulationFault: null,
      faultMessage: null,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        'info',
        `Fechamento rápido aplicado: ${closing} (${coilVoltageV ?? '-'} V na bobina).`
      ),
    });
  },

  swapPhasesL1L3: () => {
    const s = get();
    if (s.sim.isEnergized) {
      set({
        ...appendLog(
          s.logs,
          s.nextLogId,
          s.sim.elapsedTimeMs,
          'error',
          'Desenergize antes de inverter L1 e L3!'
        ),
      });
      return;
    }
    const nextSupply = {
      ...s.sim.supply,
      L1: s.sim.supply.L3,
      L3: s.sim.supply.L1,
    };
    const nextSim: MotorSimulationState = {
      ...s.sim,
      supply: nextSupply,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        'info',
        'Fases L1 e L3 invertidas na alimentação.'
      ),
    });
  },

  togglePeGround: () => {
    const s = get();
    const nextPe = !s.sim.supply.PE;
    const nextSim: MotorSimulationState = {
      ...s.sim,
      supply: { ...s.sim.supply, PE: nextPe },
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        nextPe ? 'success' : 'warning',
        nextPe ? 'Carcaça aterrada (PE conectado).' : 'Aterramento PE desconectado.'
      ),
    });
  },

  toggleDisconnectedFromPanel: () => {
    const s = get();
    const nextDisc = !s.sim.isDisconnectedFromPanel;
    const nextSim: MotorSimulationState = {
      ...s.sim,
      isDisconnectedFromPanel: nextDisc,
      isEnergized: nextDisc ? false : s.sim.isEnergized,
      rotation: nextDisc ? 'STOPPED' : s.sim.rotation,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        nextDisc ? 'success' : 'warning',
        nextDisc
          ? 'Motor desconectado do painel e isolado com segurança.'
          : 'Motor reconectado aos cabos do painel.'
      ),
    });
  },

  dischargeAfterMeg: () => {
    const s = get();
    const nextSim: MotorSimulationState = {
      ...s.sim,
      isDischargedAfterMeg: true,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        'success',
        'Enrolamentos descarregados à terra após o teste com megômetro.'
      ),
    });
  },

  energize: () => {
    const s = get();
    const res = evaluateMotorEnergization(s.sim);
    const nextSim: MotorSimulationState = {
      ...s.sim,
      isEnergized: true,
      detectedClosing: res.detectedClosing,
      coilVoltageV: res.coilVoltageV,
      simulationFault: res.simulationFault,
      faultMessage: res.faultMessage,
      rotation: res.rotation,
      currentA: res.currentA,
      temperatureC: res.temperatureC,
    };

    const isError = res.simulationFault !== null;
    set({
      errorsCount:
        isError && s.level.initialFault !== 'WRONG_TERMINAL_CONNECTION' && s.level.id !== 'm06-erro-triangulo-em-380'
          ? s.errorsCount + 1
          : s.errorsCount,
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        isError ? 'error' : 'success',
        isError
          ? `FALHA AO ENERGIZAR: ${res.faultMessage}`
          : `Motor energizado em ${res.detectedClosing} (${res.coilVoltageV} V na bobina) — giro ${res.rotation}.`
      ),
    });
  },

  deEnergize: () => {
    const s = get();
    const nextSim: MotorSimulationState = {
      ...s.sim,
      isEnergized: false,
      rotation: 'STOPPED',
      currentA: 0,
      temperatureC: 28,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(s.logs, s.nextLogId, s.sim.elapsedTimeMs, 'info', 'Motor desenergizado.'),
    });
  },

  dryInOven: () => {
    const s = get();
    if (s.sim.isEnergized) return;
    const isWet = s.sim.fault === 'WET_INSULATION';
    const nextSim: MotorSimulationState = {
      ...s.sim,
      driedInOven: true,
      health: isWet ? buildDefaultHealth('NONE') : s.sim.health,
      simulationFault: null,
      faultMessage: null,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        isWet ? 'success' : 'warning',
        isWet
          ? 'Secagem em estufa concluída! Meça novamente no megômetro para confirmar > 100 MΩ.'
          : 'Motor passou pela estufa, mas a falha original não é apenas umidade.'
      ),
    });
  },

  replaceMotor: () => {
    const s = get();
    if (s.sim.isEnergized) return;
    const nextSim: MotorSimulationState = {
      ...s.sim,
      motorReplaced: true,
      health: buildDefaultHealth('NONE'),
      simulationFault: null,
      faultMessage: null,
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        'success',
        'Motor substituído por unidade nova! Valide as medições e energize.'
      ),
    });
  },

  submitVerdict: (verdict) => {
    const s = get();
    const nextSim: MotorSimulationState = {
      ...s.sim,
      submittedVerdict: verdict,
    };
    const labelMap: Record<MotorVerdict, string> = {
      APPROVE: 'APROVADO para partida',
      DRYING: 'Encaminhar para SECAGEM em estufa',
      CONDEMN: 'CONDENADO / SUBSTITUIR motor',
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        'info',
        `Laudo técnico registrado: ${labelMap[verdict]}.`
      ),
    });
  },

  inspectItem: (itemId) => {
    const s = get();
    if (s.sim.inspectedItems.includes(itemId)) return;
    const nextSim: MotorSimulationState = {
      ...s.sim,
      inspectedItems: [...s.sim.inspectedItems, itemId],
    };
    set({
      ...evaluateProgress(s, nextSim),
      ...appendLog(
        s.logs,
        s.nextLogId,
        s.sim.elapsedTimeMs,
        'success',
        `Item inspecionado: ${itemId}.`
      ),
    });
  },

  toggleNameplateField: (fieldId) => {
    const s = get();
    const exists = s.sim.selectedNameplateFields.includes(fieldId);
    const nextFields = exists
      ? s.sim.selectedNameplateFields.filter((f) => f !== fieldId)
      : [...s.sim.selectedNameplateFields, fieldId];
    const nextSim: MotorSimulationState = {
      ...s.sim,
      selectedNameplateFields: nextFields,
    };
    set({
      ...evaluateProgress(s, nextSim),
    });
  },

  skipTutorialStep: () => {
    const s = get();
    const total = s.level.tutorialSteps?.length ?? 0;
    if (s.tutorialStepIndex >= total) return;
    set({ tutorialStepIndex: s.tutorialStepIndex + 1 });
  },

  loadLevel: (levelId) => {
    const level = getMotorsLevelById(levelId);
    const sim = buildSimForLevel(level);
    set({
      level,
      sim,
      instrumentMode: level.initialInstrumentMode ?? 'BRIDGE',
      pendingTerminal: null,
      selectedSupplyPhase: 'L1',
      probeA: null,
      probeB: null,
      tutorialStepIndex: 0,
      errorsCount: 0,
      victoryAchieved: false,
      winMessage: '',
      winProgress: 0,
      resultSummary: null,
      logs: [{ id: 1, timeMs: 0, kind: 'info', message: `Fase carregada: ${level.title}` }],
      nextLogId: 2,
    });
  },

  nextLevel: () => {
    const next = getNextMotorsLevel(get().level.id);
    if (next) {
      get().loadLevel(next.id);
    }
  },

  resetLevel: () => {
    get().loadLevel(get().level.id);
  },
}));
