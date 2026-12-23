import { hasContinuity } from '../engine/simulator';
import type { IecTimerComponent } from '../engine/types';
import { getContactor, getLamp } from './helpers';
import type { LevelDefinition } from './types';

function getTimer(state: Parameters<typeof getContactor>[0], id: string): IecTimerComponent | undefined {
  return state.components.find((c): c is IecTimerComponent => c.kind === 'TIMER' && c.id === id);
}

export const m3TemporizadorOnDelay: LevelDefinition = {
  id: 'm3-temporizador-ondelay',
  module: 3,
  order: 20,
  title: 'Temporizador On-Delay (KT1)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Ligue a bobina do temporizador KT1:A1–A2 em paralelo com K1 e utilize o contato NA temporizado KT1:15–18 para acender H2 automaticamente 3 segundos após K1 energizar.',
  conceptSummary:
    'No relé temporizador On-Delay (retardo na energização), a contagem começa quando A1–A2 recebe alimentação. Ao atingir o tempo ajustado, o contato 15–18 fecha automaticamente.',
  components: [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      label: 'Rede 380/220V',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    { id: 'Q1', kind: 'BREAKER', label: 'Disjuntor Geral', state: 'closed' },
    { id: 'S1', kind: 'PUSHBUTTON', label: 'Liga (NA)', contactType: 'NO', pressed: false },
    { id: 'K1', kind: 'CONTACTOR', label: 'Contator Auxiliar', energized: false },
    {
      id: 'KT1',
      kind: 'TIMER',
      label: 'Temporizador On-Delay',
      delayMs: 3000,
      elapsedMs: 0,
      energized: false,
      contactClosed: false,
    },
    { id: 'H1', kind: 'LAMP', label: 'Sinal Imediato', lit: false },
    { id: 'H2', kind: 'LAMP', label: 'Sinal Temporizado (3s)', lit: false },
  ],
  initialWires: [
    { id: 'w-src-q1', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'wc-q1-s1', from: 'Q1:T1', to: 'S1:3', color: '#ef4444' },
    { id: 'wc-s1-k1', from: 'S1:4', to: 'K1:A1', color: '#ef4444' },
    { id: 'wc-k1-n', from: 'K1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-kt1-n', from: 'KT1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-h1-x1', from: 'K1:A1', to: 'H1:X1', color: '#ef4444' },
    { id: 'wc-h1-x2', from: 'H1:X2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-h2-x2', from: 'H2:X2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 'hint-kt1-coil',
      instruction: 'Ligue KT1:A1 em paralelo com K1:A1 (S1:4 ou K1:A1 → KT1:A1).',
      highlightTerminals: ['K1:A1', 'KT1:A1'],
      validate: (state) => hasContinuity(state, 'K1:A1', 'KT1:A1'),
    },
    {
      id: 'hint-kt1-contact',
      instruction: 'Alimente KT1:15 (ex.: Q1:T1→KT1:15) e ligue KT1:18 até H2:X1.',
      highlightTerminals: ['Q1:T1', 'KT1:15', 'KT1:18', 'H2:X1'],
      validate: (state) =>
        hasContinuity(state, 'KT1:18', 'H2:X1') &&
        (hasContinuity(state, 'Q1:T1', 'KT1:15') || hasContinuity(state, 'K1:A1', 'KT1:15')),
    },
    {
      id: 'hint-hold-s1',
      instruction: 'Segure S1: H1 acende imediatamente e H2 acende após 3 segundos.',
      validate: (state) => {
        const kt1 = getTimer(state, 'KT1');
        const h1 = getLamp(state, 'H1');
        const h2 = getLamp(state, 'H2');
        return Boolean(h1?.lit && kt1?.contactClosed && h2?.lit);
      },
    },
  ],
  winCondition: (state) => {
    const k1 = getContactor(state, 'K1');
    const kt1 = getTimer(state, 'KT1');
    const h1 = getLamp(state, 'H1');
    const h2 = getLamp(state, 'H2');

    const coilInParallel = hasContinuity(state, 'K1:A1', 'KT1:A1');
    const h2FromTimer = hasContinuity(state, 'KT1:18', 'H2:X1');

    if (!coilInParallel || !h2FromTimer) {
      return {
        won: false,
        progress: (Number(coilInParallel) + Number(h2FromTimer)) * 0.25,
        message: 'Ligue K1:A1→KT1:A1, alimente KT1:15 e conecte KT1:18→H2:X1.',
      };
    }

    if (h1?.lit && k1?.energized && kt1?.energized && kt1.contactClosed && h2?.lit) {
      return {
        won: true,
        progress: 1,
        message: 'Temporizador On-Delay KT1 validado: H1 imediato e H2 após 3s!',
      };
    }

    if (kt1?.energized && h1?.lit && !kt1.contactClosed) {
      const ratio = kt1.elapsedMs / Math.max(1, kt1.delayMs);
      return {
        won: false,
        progress: 0.5 + ratio * 0.45,
        message: `H1 aceso! Aguardando KT1: ${(kt1.elapsedMs / 1000).toFixed(1)}s / ${(kt1.delayMs / 1000).toFixed(1)}s`,
      };
    }

    return {
      won: false,
      progress: 0.5,
      message: 'Mantenha S1 pressionada para acender H1 e aguardar os 3s de KT1.',
    };
  },
  maxScore: 1500,
  penalties: {
    shortCircuit: 300,
    energizedContinuity: 150,
    unnecessaryReplacement: 150,
  },
  parTimeSec: 120,
};
