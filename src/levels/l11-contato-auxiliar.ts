import { getButton, getContactor, getLamp, hasWireBetween } from './helpers';
import type { LevelDefinition } from './types';

export const l11ContatoAuxiliar: LevelDefinition = {
  id: 'l11-contato-auxiliar',
  module: 1,
  order: 11,
  title: 'Usando o Contato Auxiliar (13–14)',
  difficulty: 'INICIANTE',
  briefing:
    'A bobina de K1 já está ligada em S1. Use o contato auxiliar NA (13–14) de K1 para acender H1.',
  conceptSummary:
    'O contato auxiliar 13–14 (NA) fecha sozinho quando a bobina A1–A2 de K1 energiza. Assim o comando aciona a carga sem misturar os fios.',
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
    { id: 'w-s1-a1', from: 'S1:4', to: 'K1:A1', color: '#ef4444' },
    { id: 'w-a2-n', from: 'K1:A2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 's1-q1-to-13',
      instruction: 'Alimente o contato auxiliar ligando Q1:T1 até K1:13.',
      highlightTerminals: ['Q1:T1', 'K1:13'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'Q1:T1', 'K1:13'),
    },
    {
      id: 's2-14-to-h1',
      instruction: 'Ligue a saída do contato auxiliar (K1:14) até H1:X1.',
      highlightTerminals: ['K1:14', 'H1:X1'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'K1:14', 'H1:X1'),
    },
    {
      id: 's3-h1-to-n',
      instruction: 'Feche o retorno ligando H1:X2 até o NEUTRO (SRC:N).',
      highlightTerminals: ['H1:X2', 'SRC:N'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'H1:X2', 'SRC:N'),
    },
    {
      id: 's4-press-s1',
      instruction: 'Segure S1: a bobina atraca K1, o contato 13–14 fecha e H1 acende!',
      validate: (state) =>
        Boolean(
          getButton(state, 'S1')?.pressed &&
            getContactor(state, 'K1')?.energized &&
            getLamp(state, 'H1')?.lit
        ),
    },
  ],
  winCondition: (state) => {
    const k1 = getContactor(state, 'K1');
    const h1 = getLamp(state, 'H1');
    const wiredIn = hasWireBetween(state, 'Q1:T1', 'K1:13');
    const wiredOut = hasWireBetween(state, 'K1:14', 'H1:X1');
    const wiredN = hasWireBetween(state, 'H1:X2', 'SRC:N');

    if (wiredIn && wiredOut && wiredN && k1?.energized && h1?.lit) {
      return { won: true, progress: 1, message: 'Contato auxiliar 13–14 validado! Pronto para o selo!' };
    }

    return {
      won: false,
      progress: (Number(wiredIn) + Number(wiredOut) + Number(wiredN)) * 0.25,
      message: 'Ligue Q1:T1→K1:13, K1:14→H1:X1, H1:X2→SRC:N e segure S1.',
    };
  },
  maxScore: 1000,
  penalties: {
    shortCircuit: 250,
    energizedContinuity: 150,
    unnecessaryReplacement: 100,
  },
  parTimeSec: 75,
};
