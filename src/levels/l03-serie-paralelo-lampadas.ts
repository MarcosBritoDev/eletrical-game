import { getLamp, hasWireBetween } from './helpers';
import type { LevelDefinition } from './types';

export const l03SerieParaleloLampadas: LevelDefinition = {
  id: 'l03-serie-paralelo-lampadas',
  module: 1,
  order: 3,
  title: 'Duas Lâmpadas: Paralelo',
  difficulty: 'INICIANTE',
  briefing:
    'H1 já está ligada. Ligue H2 em paralelo para que as duas lâmpadas acendam juntas em 220V.',
  conceptSummary:
    'Na ligação em paralelo, cada lâmpada recebe FASE e NEUTRO de forma independente, garantindo tensão cheia (220V) nas duas.',
  components: [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      label: 'Rede 380/220V',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    {
      id: 'Q1',
      kind: 'BREAKER',
      label: 'Disjuntor Geral',
      state: 'closed',
    },
    {
      id: 'H1',
      kind: 'LAMP',
      label: 'Lâmpada 1',
      lit: false,
    },
    {
      id: 'H2',
      kind: 'LAMP',
      label: 'Lâmpada 2',
      lit: false,
    },
  ],
  initialWires: [
    { id: 'w-src-q1-r', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'w-q1-h1-x1', from: 'Q1:T1', to: 'H1:X1', color: '#ef4444' },
    { id: 'w-h1-n', from: 'H1:X2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 's1-phase-h2',
      instruction: 'Leve a FASE até a segunda lâmpada ligando Q1:T1 até H2:X1.',
      highlightTerminals: ['Q1:T1', 'H2:X1'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'Q1:T1', 'H2:X1'),
    },
    {
      id: 's2-neutral-h2',
      instruction: 'Agora ligue a volta de H2:X2 até o NEUTRO (SRC:N).',
      highlightTerminals: ['H2:X2', 'SRC:N'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'H2:X2', 'SRC:N'),
    },
  ],
  winCondition: (state) => {
    const h1 = getLamp(state, 'H1');
    const h2 = getLamp(state, 'H2');
    const hasH2Phase = hasWireBetween(state, 'Q1:T1', 'H2:X1');
    const hasH2Neutral = hasWireBetween(state, 'H2:X2', 'SRC:N');

    if (h1?.lit && h2?.lit && hasH2Phase && hasH2Neutral) {
      return {
        won: true,
        progress: 1,
        message: 'H1 e H2 acesas em paralelo com 220V cada!',
      };
    }

    return {
      won: false,
      progress: (Number(hasH2Phase) + Number(hasH2Neutral)) * 0.45,
      message: 'Ligue Q1:T1→H2:X1 e H2:X2→SRC:N para acender H2 em paralelo.',
    };
  },
  maxScore: 1000,
  penalties: {
    shortCircuit: 250,
    energizedContinuity: 150,
    unnecessaryReplacement: 100,
  },
  parTimeSec: 60,
};
