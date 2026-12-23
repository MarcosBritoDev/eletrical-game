import { getButton, getContactor, hasWireBetween } from './helpers';
import type { LevelDefinition } from './types';

export const l10PrimeiraBobina: LevelDefinition = {
  id: 'l10-primeira-bobina',
  module: 1,
  order: 10,
  title: 'Sua Primeira Bobina (K1:A1–A2)',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue o botão S1 na bobina do contator K1 (A1 e A2) e segure S1 para energizar o eletroímã.',
  conceptSummary:
    'A bobina (A1–A2) de um contator é um eletroímã: ao receber FASE e NEUTRO, ela atraca os contatos de K1.',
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
      id: 'K1',
      kind: 'CONTACTOR',
      label: 'Contator K1',
      energized: false,
    },
  ],
  initialWires: [
    { id: 'w-src-q1', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'w-q1-s1', from: 'Q1:T1', to: 'S1:3', color: '#ef4444' },
  ],
  tutorialSteps: [
    {
      id: 's1-s1-to-a1',
      instruction: 'Ligue a saída de S1 (S1:4) até a entrada da bobina (K1:A1).',
      highlightTerminals: ['S1:4', 'K1:A1'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'S1:4', 'K1:A1'),
    },
    {
      id: 's2-a2-to-n',
      instruction: 'Feche o retorno ligando K1:A2 até o NEUTRO (SRC:N).',
      highlightTerminals: ['K1:A2', 'SRC:N'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'K1:A2', 'SRC:N'),
    },
    {
      id: 's3-press-s1',
      instruction: 'Segure S1 na Porta do Painel para ver a bobina de K1 energizar!',
      validate: (state) =>
        Boolean(getButton(state, 'S1')?.pressed && getContactor(state, 'K1')?.energized),
    },
  ],
  winCondition: (state) => {
    const s1 = getButton(state, 'S1');
    const k1 = getContactor(state, 'K1');
    const wiredA1 = hasWireBetween(state, 'S1:4', 'K1:A1');
    const wiredA2 = hasWireBetween(state, 'K1:A2', 'SRC:N');

    if (wiredA1 && wiredA2 && s1?.pressed && k1?.energized) {
      return { won: true, progress: 1, message: 'Bobina de K1 (A1–A2) energizada!' };
    }

    return {
      won: false,
      progress: (Number(wiredA1) + Number(wiredA2)) * 0.4,
      message: 'Ligue S1:4→K1:A1, K1:A2→SRC:N e segure S1.',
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
