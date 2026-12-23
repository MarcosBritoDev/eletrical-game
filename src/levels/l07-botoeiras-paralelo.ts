import { getButton, getLamp, hasWireBetween } from './helpers';
import type { LevelDefinition } from './types';

export const l07BotoeirasParalelo: LevelDefinition = {
  id: 'l07-botoeiras-paralelo',
  module: 1,
  order: 7,
  title: 'Lógica "OU": Dois Botões Ligando',
  difficulty: 'INICIANTE',
  briefing:
    'S1 já acende H1. Ligue S2 (NA) em paralelo com S1 para acionar H1 por qualquer um dos dois botões.',
  conceptSummary:
    'Em paralelo (lógica "OU"), basta apertar S1 OU S2 para a energia chegar em H1. Essa mesma ideia é usada no contato de selo dos motores!',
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
      label: 'Liga 1 (NA)',
      contactType: 'NO',
      pressed: false,
    },
    {
      id: 'S2',
      kind: 'PUSHBUTTON',
      label: 'Liga 2 (NA)',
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
    { id: 'w-q1-s1', from: 'Q1:T1', to: 'S1:3', color: '#ef4444' },
    { id: 'w-s1-h1', from: 'S1:4', to: 'H1:X1', color: '#ef4444' },
    { id: 'w-h1-n', from: 'H1:X2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 's1-q1-to-s2',
      instruction: 'Ligue a entrada de S2 (S2:3) em paralelo com a FASE em Q1:T1.',
      highlightTerminals: ['Q1:T1', 'S2:3'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'Q1:T1', 'S2:3'),
    },
    {
      id: 's2-s2-to-h1',
      instruction: 'Ligue a saída de S2 (S2:4) até o borne H1:X1.',
      highlightTerminals: ['S2:4', 'H1:X1'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'S2:4', 'H1:X1'),
    },
    {
      id: 's3-press-s2',
      instruction: 'Segure S2 na Porta do Painel para acender H1 pelo segundo caminho!',
      validate: (state) => Boolean(getButton(state, 'S2')?.pressed && getLamp(state, 'H1')?.lit),
    },
  ],
  winCondition: (state) => {
    const h1 = getLamp(state, 'H1');
    const s2 = getButton(state, 'S2');
    const s1 = getButton(state, 'S1');
    const wiredParallel =
      hasWireBetween(state, 'Q1:T1', 'S2:3') && hasWireBetween(state, 'S2:4', 'H1:X1');

    if (wiredParallel && h1?.lit && (s1?.pressed || s2?.pressed)) {
      return { won: true, progress: 1, message: 'Lógica OU (paralelo) validada!' };
    }

    return {
      won: false,
      progress: wiredParallel ? 0.75 : 0,
      message: 'Ligue Q1:T1→S2:3 e S2:4→H1:X1, depois aperte S1 ou S2.',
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
