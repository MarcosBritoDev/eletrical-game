import { hasContinuity } from '../engine/simulator';
import type { IecSimulationState, IecTimerComponent } from '../engine/types';
import { getContactor, getLamp } from './helpers';
import type { LevelDefinition } from './types';

function getTimer(state: IecSimulationState, id: string): IecTimerComponent | undefined {
  return state.components.find((c): c is IecTimerComponent => c.kind === 'TIMER' && c.id === id);
}

function isH2DrivenByTimer(state: IecSimulationState): boolean {
  const timerOpenState: IecSimulationState = {
    ...state,
    components: state.components.map((component) =>
      component.kind === 'TIMER' && component.id === 'KT1'
        ? { ...component, energized: true, contactClosed: false }
        : component
    ),
  };

  return (
    hasContinuity(state, 'KT1:18', 'H2:X1') &&
    !hasContinuity(timerOpenState, 'Q1:T1', 'H2:X1')
  );
}

export const m3CicloTemporizado: LevelDefinition = {
  id: 'm3-ciclo-temporizado',
  module: 3,
  order: 22,
  title: 'Ciclo Temporizado de Drenagem',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Complete o selo de K1 e ligue KT1 (4s) em paralelo com a bobina. Use o contato NA temporizado KT1:15–18 para acender H2 (Ciclo Concluído) após 4 segundos enquanto a bomba (K1/H1) permanece ligada.',
  conceptSummary:
    'Em ciclos temporizados de processo, o selo mantém K1 e KT1 ativos após um único pulso em S1. Ao expirar o retardo On-Delay, o contato KT1:15–18 sinaliza a conclusão do ciclo sem interromper a bomba.',
  components: [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      label: 'Rede 380/220V',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    { id: 'Q1', kind: 'BREAKER', label: 'Disjuntor Geral', state: 'closed' },
    { id: 'S1', kind: 'PUSHBUTTON', label: 'Inicia Ciclo (NA)', contactType: 'NO', pressed: false },
    { id: 'K1', kind: 'CONTACTOR', label: 'Bomba de Drenagem', energized: false },
    {
      id: 'KT1',
      kind: 'TIMER',
      label: 'Temporizador de Ciclo (4s)',
      delayMs: 4000,
      elapsedMs: 0,
      energized: false,
      contactClosed: false,
    },
    { id: 'H1', kind: 'LAMP', label: 'Bomba Ligada', lit: false },
    { id: 'H2', kind: 'LAMP', label: 'Ciclo Concluído', lit: false },
  ],
  initialWires: [
    { id: 'w-src-q1', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'wc-q1-s1', from: 'Q1:T1', to: 'S1:3', color: '#ef4444' },
    { id: 'wc-q1-k1-13', from: 'Q1:T1', to: 'K1:13', color: '#ef4444' },
    { id: 'wc-s1-k1-a1', from: 'S1:4', to: 'K1:A1', color: '#ef4444' },
    { id: 'wc-k1-n', from: 'K1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-kt1-n', from: 'KT1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-h1-x1', from: 'K1:A1', to: 'H1:X1', color: '#ef4444' },
    { id: 'wc-h1-x2', from: 'H1:X2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-h2-x2', from: 'H2:X2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 'hint-seal-k1',
      instruction: 'Feche o selo de K1 ligando K1:14 até K1:A1 para manter a bomba ligada após o pulso.',
      highlightTerminals: ['K1:14', 'K1:A1'],
      validate: (state) => hasContinuity(state, 'K1:14', 'K1:A1'),
    },
    {
      id: 'hint-kt1-coil',
      instruction: 'Ligue KT1:A1 em paralelo com K1:A1.',
      highlightTerminals: ['K1:A1', 'KT1:A1'],
      validate: (state) => hasContinuity(state, 'K1:A1', 'KT1:A1'),
    },
    {
      id: 'hint-kt1-h2',
      instruction: 'Alimente KT1:15 (Q1:T1 ou K1:A1) e conecte KT1:18 até H2:X1.',
      highlightTerminals: ['Q1:T1', 'KT1:15', 'KT1:18', 'H2:X1'],
      validate: (state) =>
        isH2DrivenByTimer(state) &&
        (hasContinuity(state, 'Q1:T1', 'KT1:15') || hasContinuity(state, 'K1:A1', 'KT1:15')),
    },
    {
      id: 'hint-pulse-s1',
      instruction: 'Pulse S1 e aguarde os 4s: K1/H1 permanecem ativos e H2 acende ao final do ciclo.',
      validate: (state) => {
        const k1 = getContactor(state, 'K1');
        const kt1 = getTimer(state, 'KT1');
        const h2 = getLamp(state, 'H2');
        return Boolean(k1?.energized && kt1?.contactClosed && h2?.lit);
      },
    },
  ],
  winCondition: (state) => {
    const k1 = getContactor(state, 'K1');
    const kt1 = getTimer(state, 'KT1');
    const h1 = getLamp(state, 'H1');
    const h2 = getLamp(state, 'H2');

    const sealClosed = hasContinuity(state, 'K1:14', 'K1:A1');
    const coilInParallel = hasContinuity(state, 'K1:A1', 'KT1:A1');
    const h2FromTimer = isH2DrivenByTimer(state);

    if (!sealClosed || !coilInParallel || !h2FromTimer) {
      const done = Number(sealClosed) + Number(coilInParallel) + Number(h2FromTimer);
      return {
        won: false,
        progress: done * 0.2,
        message: 'Feche K1:14→K1:A1, ligue K1:A1→KT1:A1, alimente KT1:15 e conecte KT1:18→H2:X1.',
      };
    }

    if (k1?.energized && h1?.lit && kt1?.energized && kt1.contactClosed && h2?.lit) {
      return {
        won: true,
        progress: 1,
        message: 'Ciclo temporizado validado: K1 ativo e H2 sinalizando término após 4s!',
      };
    }

    if (k1?.energized && kt1?.energized && !kt1.contactClosed) {
      const ratio = kt1.elapsedMs / Math.max(1, kt1.delayMs);
      return {
        won: false,
        progress: 0.6 + ratio * 0.35,
        message: `Bomba K1 ativa! Aguardando KT1: ${(kt1.elapsedMs / 1000).toFixed(1)}s / ${(kt1.delayMs / 1000).toFixed(1)}s`,
      };
    }

    return {
      won: false,
      progress: 0.6,
      message: 'Pulse S1 para iniciar o ciclo de drenagem e aguardar os 4s de KT1.',
    };
  },
  maxScore: 1600,
  penalties: {
    shortCircuit: 300,
    energizedContinuity: 150,
    unnecessaryReplacement: 150,
  },
  parTimeSec: 140,
};
