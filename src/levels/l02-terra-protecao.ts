import { getLamp, hasWireBetween } from './helpers';
import type { LevelDefinition } from './types';

export const l02TerraProtecao: LevelDefinition = {
  id: 'l02-terra-protecao',
  module: 1,
  order: 2,
  title: 'Fio de Proteção (Terra PE)',
  difficulty: 'INICIANTE',
  briefing:
    'Teste ligar H1:X2 no borne verde SRC:PE e veja o que acontece. Depois troque para o NEUTRO (SRC:N).',
  conceptSummary:
    'O fio verde (TERRA / PE) é exclusivo para segurança e aterramento de carcaças metálicas. Ele não substitui o NEUTRO (SRC:N) para fazer uma lâmpada acender.',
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
      label: 'Lâmpada',
      lit: false,
    },
  ],
  initialWires: [
    { id: 'w-src-q1-r', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'w-q1-h1-x1', from: 'Q1:T1', to: 'H1:X1', color: '#ef4444' },
  ],
  tutorialSteps: [
    {
      id: 's1-try-pe',
      instruction: 'Ligue H1:X2 no borne verde SRC:PE e observe: a lâmpada H1 continua apagada!',
      highlightTerminals: ['H1:X2', 'SRC:PE'],
      highlightTool: 'connect',
      validate: (state) =>
        hasWireBetween(state, 'H1:X2', 'SRC:PE') || hasWireBetween(state, 'H1:X2', 'SRC:N'),
    },
    {
      id: 's2-remove-pe-use-n',
      instruction: 'PE é só proteção (TERRA). Remova o fio de SRC:PE e ligue H1:X2 até o NEUTRO (SRC:N).',
      highlightTerminals: ['H1:X2', 'SRC:N'],
      highlightTool: 'remove',
      validate: (state) =>
        !hasWireBetween(state, 'H1:X2', 'SRC:PE') && hasWireBetween(state, 'H1:X2', 'SRC:N'),
    },
  ],
  winCondition: (state) => {
    const h1 = getLamp(state, 'H1');
    const usesNeutral = hasWireBetween(state, 'H1:X2', 'SRC:N');
    const usesPe = hasWireBetween(state, 'H1:X2', 'SRC:PE');

    if (h1?.lit && usesNeutral && !usesPe) {
      return {
        won: true,
        progress: 1,
        message: 'Correto! H1 acendeu no NEUTRO (SRC:N), mantendo o PE livre para segurança.',
      };
    }

    if (usesPe) {
      return {
        won: false,
        progress: 0.5,
        message: 'Viu? No TERRA (SRC:PE) H1 não acende. Remova e ligue em SRC:N.',
      };
    }

    return {
      won: false,
      progress: 0,
      message: 'Teste SRC:PE primeiro e depois ligue H1:X2 ao NEUTRO (SRC:N).',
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
