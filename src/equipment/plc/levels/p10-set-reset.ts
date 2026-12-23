import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outMotor, rung } from './helpers';

export const p10SetReset: PlcLevelDefinition = {
  id: 'p10-set-reset',
  module: 2,
  order: 10,
  title: 'Bobinas SET (S) e RESET (R)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Configure a Rung 1 com SET (S) em Q0.0 por I0.0, e adicione a Rung 2 com RESET (R) em Q0.0 por I0.1. Teste ligar e desligar.',
  conceptSummary:
    'SET trava a saída em 1 mesmo após soltar o botão. RESET força a saída de volta para 0.',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'SET Liga', false),
    inputBtnNo('I0.1', 'S0', 'RESET Desliga', false),
  ],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Bomba')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0', 'SET_COIL'), {
      comment: 'I0.0 dá SET em Q0.0',
    }),
    rung('r2', [branch('b2', no('n2', 'I0.1'))], coil('Q0.0', 'COIL'), {
      comment: 'Troque esta bobina para RESET (R) em Q0.0',
    }),
  ],
  palette: {
    allowEdit: true,
    allowedAddresses: ['I0.0', 'I0.1', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'SET_COIL', 'RESET_COIL', 'COIL'],
  },
  winCondition: (s, ui) => {
    const hasSet = s.rungs.some(
      (r) => r.output.kind === 'SET_COIL' && r.output.address === 'Q0.0'
    );
    const hasReset = s.rungs.some(
      (r) => r.output.kind === 'RESET_COIL' && r.output.address === 'Q0.0'
    );
    const testedBoth = ui.observedQ00On && ui.observedQ00Off;
    return {
      won: hasSet && hasReset && testedBoth,
      progress: (hasSet ? 0.3 : 0) + (hasReset ? 0.3 : 0) + (testedBoth ? 0.4 : 0),
      message:
        hasSet && hasReset
          ? 'Pressione S1 (SET) e depois S0 (RESET) para testar!'
          : 'Configure SET (S) na Rung 1 e RESET (R) na Rung 2.',
    };
  },
  maxScore: 1200,
  parTimeSec: 90,
};
