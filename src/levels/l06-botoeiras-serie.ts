import { getButton, getLamp, hasWireBetween } from './helpers';
import type { LevelDefinition } from './types';

export const l06BotoeirasSerie: LevelDefinition = {
  id: 'l06-botoeiras-serie',
  module: 1,
  order: 6,
  title: 'Lógica "E": S0 + S1 em Série',
  difficulty: 'INICIANTE',
  briefing:
    'Comande H1 colocando S0 (NF) em série com S1 (NA). A lâmpada só acende com S0 solta E S1 apertada.',
  conceptSummary:
    'Em série (lógica "E"), os dois botões precisam estar fechados ao mesmo tempo: S0 (NF) solta e S1 (NA) pressionada.',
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
    { id: 'w-src-q1', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'w-q1-s0', from: 'Q1:T1', to: 'S0:1', color: '#ef4444' },
    { id: 'w-h1-n', from: 'H1:X2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 's1-s0-to-s1',
      instruction: 'Ligue a saída de S0 (S0:2) até a entrada de S1 (S1:3).',
      highlightTerminals: ['S0:2', 'S1:3'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'S0:2', 'S1:3'),
    },
    {
      id: 's2-s1-to-h1',
      instruction: 'Ligue a saída de S1 (S1:4) até o borne H1:X1.',
      highlightTerminals: ['S1:4', 'H1:X1'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'S1:4', 'H1:X1'),
    },
    {
      id: 's3-press-s1',
      instruction: 'Deixe S0 solta e segure S1 para acender H1.',
      validate: (state) =>
        Boolean(getButton(state, 'S1')?.pressed && !getButton(state, 'S0')?.pressed && getLamp(state, 'H1')?.lit),
    },
  ],
  winCondition: (state) => {
    const h1 = getLamp(state, 'H1');
    const s1 = getButton(state, 'S1');
    const s0 = getButton(state, 'S0');
    const wiredSeries =
      hasWireBetween(state, 'S0:2', 'S1:3') && hasWireBetween(state, 'S1:4', 'H1:X1');

    if (wiredSeries && h1?.lit && s1?.pressed && !s0?.pressed) {
      return { won: true, progress: 1, message: 'Lógica série S0 (NF) + S1 (NA) validada!' };
    }
    return {
      won: false,
      progress: wiredSeries ? 0.7 : 0,
      message: 'Ligue S0:2→S1:3→H1:X1 e segure S1 com S0 solta.',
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
