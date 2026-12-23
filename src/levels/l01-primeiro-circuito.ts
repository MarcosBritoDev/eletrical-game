import { getBreaker, getLamp, hasWireBetween } from './helpers';
import type { LevelDefinition } from './types';

export const l01PrimeiroCircuito: LevelDefinition = {
  id: 'l01-primeiro-circuito',
  module: 1,
  order: 1,
  title: 'Cortando o Caminho (Q1)',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue a lâmpada H1 passando pelo disjuntor Q1. Depois feche Q1 para acender e abra Q1 para apagar.',
  conceptSummary:
    'O disjuntor Q1 fica no caminho da FASE e funciona como uma chave de segurança: fechado ele deixa a energia passar; aberto ele interrompe o circuito.',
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
      state: 'open',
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
  ],
  tutorialSteps: [
    {
      id: 's1-phase-to-lamp',
      instruction: 'Ligue a saída de Q1 (Q1:T1) até a entrada da lâmpada (H1:X1).',
      highlightTerminals: ['Q1:T1', 'H1:X1'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'Q1:T1', 'H1:X1'),
    },
    {
      id: 's2-neutral-to-lamp',
      instruction: 'Feche a volta ligando H1:X2 até o NEUTRO (SRC:N).',
      highlightTerminals: ['H1:X2', 'SRC:N'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'H1:X2', 'SRC:N'),
    },
    {
      id: 's3-close-q1',
      instruction: 'Clique na alavanca de Q1 para fechar o disjuntor e ver H1 acender.',
      highlightTerminals: ['Q1:L1', 'Q1:T1'],
      validate: (state) => getBreaker(state, 'Q1')?.state === 'closed',
    },
    {
      id: 's4-open-q1',
      instruction: 'Ótimo! Agora clique em Q1 novamente para abrir e ver H1 apagar.',
      highlightTerminals: ['Q1:L1', 'Q1:T1'],
      validate: (state) => getBreaker(state, 'Q1')?.state === 'open',
    },
  ],
  winCondition: (state, ui) => {
    const q1 = getBreaker(state, 'Q1');
    const hasPhaseWire = hasWireBetween(state, 'Q1:T1', 'H1:X1');
    const hasNeutralWire = hasWireBetween(state, 'H1:X2', 'SRC:N');
    const sawCloseAndOpen = ui.tutorialStepIndex === undefined || ui.tutorialStepIndex >= 4;

    if (hasPhaseWire && hasNeutralWire && q1?.state === 'open' && sawCloseAndOpen) {
      return {
        won: true,
        progress: 1,
        message: 'Você testou Q1 ligado e desligado!',
      };
    }

    if (hasPhaseWire && hasNeutralWire && getLamp(state, 'H1')?.lit) {
      return {
        won: false,
        progress: 0.75,
        message: 'H1 acendeu! Agora abra Q1 para apagar.',
      };
    }

    return {
      won: false,
      progress: (Number(hasPhaseWire) + Number(hasNeutralWire)) * 0.25,
      message: 'Ligue Q1:T1→H1:X1 e H1:X2→SRC:N, feche Q1 e depois abra Q1.',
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
