import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outLamp, rung } from './helpers';

export const p01EntradasESaidas: PlcLevelDefinition = {
  id: 'p01-entradas-e-saidas',
  module: 0,
  order: 1,
  title: 'Entradas (I) vs. Saídas (Q)',
  difficulty: 'INICIANTE',
  briefing:
    'Acione S1 (I0.0) e S2 (I0.1) no painel de campo para descobrir qual entrada comanda H1 (Q0.0) e qual comanda H2 (Q0.1).',
  conceptSummary:
    'Endereços iniciados por I são entradas (sensores/botões que informam o CLP). Endereços Q são saídas (lâmpadas/bobinas comandadas pelo CLP).',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'Comando A', true),
    inputBtnNo('I0.1', 'S2', 'Comando B', true),
  ],
  fieldOutputs: [
    outLamp('Q0.0', 'H1', 'Verde', 'green'),
    outLamp('Q0.1', 'H2', 'Âmbar', 'amber'),
  ],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.1'), {
      comment: 'I0.0 comanda Q0.1 (H2)',
      locked: true,
    }),
    rung('r2', [branch('b2', no('n2', 'I0.1'))], coil('Q0.0'), {
      comment: 'I0.1 comanda Q0.0 (H1)',
      locked: true,
    }),
  ],
  palette: { allowEdit: false },
  tutorialSteps: [
    {
      id: 'test-i00',
      instruction: 'Acione S1 (I0.0) e confira no Ladder qual saída acende (Q0.1).',
      validate: (s) => s.inputs['I0.0'] && s.physicalOutputs['Q0.1'],
    },
    {
      id: 'test-i01',
      instruction: 'Agora acione S2 (I0.1) e confira qual saída acende (Q0.0).',
      validate: (_s, ui) => ui.observedQ00On && ui.observedQ01On,
    },
  ],
  winCondition: (_s, ui) => {
    const done =
      ui.pressedHistory.includes('I0.0') &&
      ui.pressedHistory.includes('I0.1') &&
      ui.observedQ00On &&
      ui.observedQ01On;
    return {
      won: done,
      progress: ((ui.observedQ00On ? 0.5 : 0) + (ui.observedQ01On ? 0.5 : 0)),
      message: done
        ? 'Você mapeou entradas (I) e saídas (Q) corretamente!'
        : 'Acione S1 (I0.0) e S2 (I0.1) para observar Q0.0 e Q0.1.',
    };
  },
  maxScore: 1000,
  parTimeSec: 60,
};
