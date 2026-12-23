import { getButton, getLamp, hasWireBetween } from './helpers';
import type { LevelDefinition } from './types';

export const l05BotoeiraNf: LevelDefinition = {
  id: 'l05-botoeira-nf',
  module: 1,
  order: 5,
  title: 'Botão NF (Desliga)',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue o botão vermelho S0 (NF) no caminho de H1. A lâmpada já vai acender; segure S0 para apagar.',
  conceptSummary:
    'Um botão NF (Normalmente Fechado) já nasce conduzindo energia (bornes 1 e 2). Quando você aperta, ele abre o caminho e desliga a carga.',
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
      id: 'S0',
      kind: 'PUSHBUTTON',
      label: 'Desliga (NF)',
      contactType: 'NC',
      pressed: false,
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
    { id: 'w-h1-n', from: 'H1:X2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 's1-q1-to-s0',
      instruction: 'Ligue a FASE de Q1:T1 até a entrada do botão NF (S0:1).',
      highlightTerminals: ['Q1:T1', 'S0:1'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'Q1:T1', 'S0:1'),
    },
    {
      id: 's2-s0-to-h1',
      instruction: 'Ligue a saída do botão (S0:2) até H1:X1 e veja H1 acender sozinha!',
      highlightTerminals: ['S0:2', 'H1:X1'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'S0:2', 'H1:X1'),
    },
    {
      id: 's3-press-s0',
      instruction: 'Agora segure S0 na Porta do Painel para abrir o NF e apagar H1.',
      validate: (state) => Boolean(getButton(state, 'S0')?.pressed && !getLamp(state, 'H1')?.lit),
    },
  ],
  winCondition: (state) => {
    const s0 = getButton(state, 'S0');
    const h1 = getLamp(state, 'H1');
    const wiredIn = hasWireBetween(state, 'Q1:T1', 'S0:1');
    const wiredOut = hasWireBetween(state, 'S0:2', 'H1:X1');

    if (wiredIn && wiredOut && s0?.pressed && h1?.lit === false) {
      return { won: true, progress: 1, message: 'Excelente! S0 (NF) apagou H1 ao ser pressionado.' };
    }

    return {
      won: false,
      progress: (Number(wiredIn) + Number(wiredOut)) * 0.4,
      message: 'Ligue Q1:T1→S0:1, S0:2→H1:X1 e segure S0 para apagar H1.',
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
