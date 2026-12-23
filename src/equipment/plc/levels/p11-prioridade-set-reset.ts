import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outMotor, rung } from './helpers';

export const p11PrioridadeSetReset: PlcLevelDefinition = {
  id: 'p11-prioridade-set-reset',
  module: 2,
  order: 11,
  title: 'Prioridade SET vs. RESET',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'No ciclo SCAN a última linha vence! Mova a linha RESET (R) para baixo da linha SET (S) para garantir prioridade ao desligar.',
  conceptSummary:
    'Como o Ladder executa de cima para baixo, em caso de conflito simultâneo (I0.0 e I0.1 ativos), a última instrução define o estado final da saída.',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'Liga (SET)', true),
    inputBtnNo('I0.1', 'S0', 'Desliga (RESET)', true),
  ],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Motor')],
  initialRungs: [
    rung('r-reset', [branch('b1', no('n1', 'I0.1'))], coil('Q0.0', 'RESET_COIL'), {
      comment: 'RESET em cima (perde se ambos estiverem ativos!)',
    }),
    rung('r-set', [branch('b2', no('n2', 'I0.0'))], coil('Q0.0', 'SET_COIL'), {
      comment: 'SET em baixo (vence a prioridade)',
    }),
  ],
  palette: {
    allowEdit: true,
    allowReorderRungs: true,
    allowedAddresses: ['I0.0', 'I0.1', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'SET_COIL', 'RESET_COIL'],
  },
  winCondition: (s) => {
    const setIdx = s.rungs.findIndex(
      (r) => r.output.kind === 'SET_COIL' && r.output.address === 'Q0.0'
    );
    const resetIdx = s.rungs.findIndex(
      (r) => r.output.kind === 'RESET_COIL' && r.output.address === 'Q0.0'
    );
    const resetWins = setIdx !== -1 && resetIdx > setIdx;
    const testedBoth = s.inputs['I0.0'] && s.inputs['I0.1'] && !s.physicalOutputs['Q0.0'];
    return {
      won: resetWins && testedBoth,
      progress: resetWins ? (testedBoth ? 1 : 0.65) : 0.2,
      message: resetWins
        ? 'Agora ative S1 (I0.0) e S0 (I0.1) juntos para provar que RESET vence!'
        : 'Use as setas para mover a Rung RESET para baixo da Rung SET.',
    };
  },
  maxScore: 1300,
  parTimeSec: 100,
};
