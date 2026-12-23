import type { PlcLevelDefinition } from '../types';
import { branch, cmp, coil, counter, inputBtnNo, inputSensor, no, outLamp, rung } from './helpers';

export const p23CtudEComparadores: PlcLevelDefinition = {
  id: 'p23-ctud-e-comparadores',
  module: 3,
  order: 23,
  title: 'CTUD + Comparadores (==, >=, <)',
  difficulty: 'AVANCADO',
  briefing:
    'Controle o buffer de peças: I0.0 soma (CU), I0.1 subtrai (CD) e I0.2 reseta (R). Faça o estoque atingir "Cheio" (CV >= 5 → Q0.0) e depois esvazie até "Vazio" (CV == 0 → Q0.1).',
  conceptSummary:
    'O CTUD conta para cima e para baixo no mesmo bloco. Comparadores (==, >=, >, <=, <) avaliam CV diretamente nas rungs.',
  fieldInputs: [
    inputSensor('I0.0', 'B1', 'Entrada (+1)'),
    inputSensor('I0.1', 'B2', 'Saída (-1)'),
    inputBtnNo('I0.2', 'S0', 'Reset', false),
  ],
  fieldOutputs: [
    outLamp('Q0.0', 'H1', 'Buffer Cheio (>=5)', 'amber'),
    outLamp('Q0.1', 'H2', 'Buffer Vazio (==0)', 'blue'),
  ],
  initialRungs: [
    rung(
      'r1',
      [branch('b1', no('n1', 'I0.0'))],
      counter('C1', 'CTUD', 5, { countDownAddress: 'I0.1', resetAddress: 'I0.2' }),
      { comment: 'CU=I0.0, CD=I0.1, R=I0.2, PV=5' }
    ),
    rung('r2', [branch('b2', cmp('n2', 'C1', '>=', 5))], coil('Q0.0'), {
      comment: 'H1 acende quando CV >= 5 (Cheio)',
      locked: true,
    }),
    rung('r3', [branch('b3', cmp('n3', 'C1', '==', 0))], coil('Q0.1'), {
      comment: 'H2 acende quando CV == 0 (Vazio)',
      locked: true,
    }),
  ],
  palette: {
    allowEdit: true,
    allowEditCounterPv: true,
    allowedAddresses: ['I0.0', 'I0.1', 'I0.2', 'C1', 'Q0.0', 'Q0.1'],
    allowedInstructions: ['NO_CONTACT', 'CTUD', 'CMP', 'COIL'],
  },
  winCondition: (s, ui) => {
    const cv = s.counters['C1']?.cv ?? 0;
    const hitFull = ui.maxCounterCv >= 5 && ui.observedQ00On;
    const returnedToZero = hitFull && ui.minCounterCvAfterInc === 0 && cv === 0;
    return {
      won: returnedToZero,
      progress: hitFull ? (returnedToZero ? 1 : 0.75) : Math.min(0.65, (ui.maxCounterCv / 5) * 0.65),
      message: hitFull
        ? `Cheio atingido! Agora subtraia com B2 (I0.1) até CV == 0 (atual: ${cv}).`
        : `Estoque atual: ${cv}/5 (pulse B1 / I0.0).`,
    };
  },
  maxScore: 1800,
  parTimeSec: 180,
};
