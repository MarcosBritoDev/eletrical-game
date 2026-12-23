import { getButton, getLamp, hasWireBetween } from './helpers';
import type { LevelDefinition } from './types';

export const l04BotoeiraNa: LevelDefinition = {
  id: 'l04-botoeira-na',
  module: 1,
  order: 4,
  title: 'Botão NA (Liga)',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue o botão verde S1 (NA) no caminho de H1 e segure S1 para acender a lâmpada.',
  conceptSummary:
    'Um botão NA (Normalmente Aberto) nasce desligado. Ele só fecha a passagem de energia (bornes 3 e 4) enquanto você mantém o botão pressionado.',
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
      id: 'S1',
      kind: 'PUSHBUTTON',
      label: 'Liga (NA)',
      contactType: 'NO',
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
      id: 's1-q1-to-s1',
      instruction: 'Ligue a FASE de Q1:T1 até a entrada do botão NA (S1:3).',
      highlightTerminals: ['Q1:T1', 'S1:3'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'Q1:T1', 'S1:3'),
    },
    {
      id: 's2-s1-to-h1',
      instruction: 'Agora ligue a saída do botão (S1:4) até a lâmpada (H1:X1).',
      highlightTerminals: ['S1:4', 'H1:X1'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'S1:4', 'H1:X1'),
    },
    {
      id: 's3-press-s1',
      instruction: 'Segure S1 na Porta do Painel. Repare: o NA só fecha quando você aperta!',
      validate: (state) => Boolean(getButton(state, 'S1')?.pressed && getLamp(state, 'H1')?.lit),
    },
  ],
  winCondition: (state) => {
    const s1 = getButton(state, 'S1');
    const h1 = getLamp(state, 'H1');
    const wiredIn = hasWireBetween(state, 'Q1:T1', 'S1:3');
    const wiredOut = hasWireBetween(state, 'S1:4', 'H1:X1');

    if (wiredIn && wiredOut && s1?.pressed && h1?.lit) {
      return { won: true, progress: 1, message: 'Perfeito! S1 (NA) acendeu H1 ao ser pressionado.' };
    }

    return {
      won: false,
      progress: (Number(wiredIn) + Number(wiredOut)) * 0.4,
      message: 'Ligue Q1:T1→S1:3, S1:4→H1:X1 e segure S1.',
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
