import { hasContinuity } from '../engine/simulator';
import type { IecSimulationState, IecTimerComponent } from '../engine/types';
import { getContactor, getLamp } from './helpers';
import type { LevelDefinition } from './types';

function getTimer(state: IecSimulationState, id: string): IecTimerComponent | undefined {
  return state.components.find((c): c is IecTimerComponent => c.kind === 'TIMER' && c.id === id);
}

function isK2DrivenByTimer(state: IecSimulationState): boolean {
  const timerOpenState: IecSimulationState = {
    ...state,
    components: state.components.map((component) =>
      component.kind === 'TIMER' && component.id === 'KT1'
        ? { ...component, energized: true, contactClosed: false }
        : component
    ),
  };

  return (
    hasContinuity(state, 'KT1:18', 'K2:A1') &&
    !hasContinuity(timerOpenState, 'Q1:T1', 'K2:A1')
  );
}

export const m3PartidaSequencial: LevelDefinition = {
  id: 'm3-partida-sequencial',
  module: 3,
  order: 21,
  title: 'Partida Sequencial (Esteira + Alimentador)',
  difficulty: 'AVANCADO',
  briefing:
    'Ao pulsar S1, K1 (Esteira M1 / H1) deve ligar imediatamente com selo e energizar KT1. Após 3 segundos, KT1:15–18 deve acionar K2 (Alimentador M2 / H2) automaticamente.',
  conceptSummary:
    'Na partida sequencial temporizada, o primeiro contator (K1) entra com selo e alimenta o temporizador KT1, garantindo que o segundo estágio (K2) só entre depois do tempo de estabilização.',
  components: [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      label: 'Rede 380/220V',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    { id: 'Q1', kind: 'BREAKER', label: 'Disjuntor Geral', state: 'closed' },
    { id: 'S0', kind: 'PUSHBUTTON', label: 'Desliga (NF)', contactType: 'NC', pressed: false },
    { id: 'S1', kind: 'PUSHBUTTON', label: 'Liga (NA)', contactType: 'NO', pressed: false },
    { id: 'K1', kind: 'CONTACTOR', label: 'Esteira (M1)', energized: false },
    { id: 'K2', kind: 'CONTACTOR', label: 'Alimentador (M2)', energized: false },
    {
      id: 'KT1',
      kind: 'TIMER',
      label: 'Temporizador Sequencial',
      delayMs: 3000,
      elapsedMs: 0,
      energized: false,
      contactClosed: false,
    },
    { id: 'H1', kind: 'LAMP', label: 'Esteira M1', lit: false },
    { id: 'H2', kind: 'LAMP', label: 'Alimentador M2', lit: false },
  ],
  initialWires: [
    { id: 'w-src-q1', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'wc-q1-s0', from: 'Q1:T1', to: 'S0:1', color: '#ef4444' },
    { id: 'wc-s0-s1', from: 'S0:2', to: 'S1:3', color: '#ef4444' },
    { id: 'wc-s0-k1-13', from: 'S0:2', to: 'K1:13', color: '#ef4444' },
    { id: 'wc-s1-k1-a1', from: 'S1:4', to: 'K1:A1', color: '#ef4444' },
    { id: 'wc-k1-n', from: 'K1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-k2-n', from: 'K2:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-kt1-n', from: 'KT1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-h1-x1', from: 'K1:A1', to: 'H1:X1', color: '#ef4444' },
    { id: 'wc-h1-x2', from: 'H1:X2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-h2-x1', from: 'K2:A1', to: 'H2:X1', color: '#ef4444' },
    { id: 'wc-h2-x2', from: 'H2:X2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 'hint-seal-k1',
      instruction: 'Feche o selo de K1 ligando K1:14 até K1:A1.',
      highlightTerminals: ['K1:14', 'K1:A1'],
      validate: (state) => hasContinuity(state, 'K1:14', 'K1:A1'),
    },
    {
      id: 'hint-kt1-parallel',
      instruction: 'Energize KT1 junto com K1 (K1:A1→KT1:A1) e alimente KT1:15.',
      highlightTerminals: ['K1:A1', 'KT1:A1', 'KT1:15'],
      validate: (state) =>
        hasContinuity(state, 'K1:A1', 'KT1:A1') &&
        (hasContinuity(state, 'K1:A1', 'KT1:15') ||
          hasContinuity(state, 'S0:2', 'KT1:15') ||
          hasContinuity(state, 'Q1:T1', 'KT1:15')),
    },
    {
      id: 'hint-kt1-k2',
      instruction: 'Ligue KT1:18 até K2:A1 para partir o alimentador 3s após a esteira.',
      highlightTerminals: ['KT1:18', 'K2:A1'],
      validate: (state) => isK2DrivenByTimer(state),
    },
    {
      id: 'hint-run-sequence',
      instruction: 'Pulse S1 e observe K1 (H1) entrar primeiro e K2 (H2) entrar após 3s.',
      validate: (state) => {
        const k1 = getContactor(state, 'K1');
        const k2 = getContactor(state, 'K2');
        const kt1 = getTimer(state, 'KT1');
        return Boolean(k1?.energized && kt1?.contactClosed && k2?.energized);
      },
    },
  ],
  winCondition: (state) => {
    const k1 = getContactor(state, 'K1');
    const k2 = getContactor(state, 'K2');
    const kt1 = getTimer(state, 'KT1');
    const h1 = getLamp(state, 'H1');
    const h2 = getLamp(state, 'H2');

    const sealClosed = hasContinuity(state, 'K1:14', 'K1:A1');
    const timerWithK1 = hasContinuity(state, 'K1:A1', 'KT1:A1');
    const k2FromTimer = isK2DrivenByTimer(state);

    if (!sealClosed || !timerWithK1 || !k2FromTimer) {
      const done = Number(sealClosed) + Number(timerWithK1) + Number(k2FromTimer);
      return {
        won: false,
        progress: done * 0.2,
        message: 'Feche K1:14→K1:A1, ligue K1:A1→KT1:A1, alimente KT1:15 e conecte KT1:18→K2:A1.',
      };
    }

    if (k1?.energized && h1?.lit && kt1?.energized && kt1.contactClosed && k2?.energized && h2?.lit) {
      return {
        won: true,
        progress: 1,
        message: 'Partida sequencial validada: Esteira (K1) e Alimentador (K2) após 3s!',
      };
    }

    if (k1?.energized && kt1?.energized && !kt1.contactClosed) {
      const ratio = kt1.elapsedMs / Math.max(1, kt1.delayMs);
      return {
        won: false,
        progress: 0.6 + ratio * 0.35,
        message: `Esteira K1 ativa! Aguardando KT1: ${(kt1.elapsedMs / 1000).toFixed(1)}s / ${(kt1.delayMs / 1000).toFixed(1)}s`,
      };
    }

    return {
      won: false,
      progress: 0.6,
      message: 'Pulse S1 para ligar K1 com selo e iniciar a contagem de KT1.',
    };
  },
  maxScore: 1700,
  penalties: {
    shortCircuit: 350,
    energizedContinuity: 150,
    unnecessaryReplacement: 150,
  },
  parTimeSec: 150,
};
