import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outMotor, rung, timer } from './helpers';

export const p21PartidaSequencialClp: PlcLevelDefinition = {
  id: 'p21-partida-sequencial-clp',
  module: 3,
  order: 21,
  title: 'Esteira + Alimentador (M1 → TON → M2)',
  difficulty: 'AVANCADO',
  briefing:
    'Ligue S1 (I0.0): a esteira Q0.0 deve partir na hora, e após o TON T1 contar 3s (3000 ms), o alimentador Q0.1 entra automaticamente.',
  conceptSummary:
    'A partida sequencial evita acúmulo de material na esteira, dando tempo de aceleração antes de liberar o alimentador.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Inicia Linha', true)],
  fieldOutputs: [
    outMotor('Q0.0', 'M1', 'Esteira'),
    outMotor('Q0.1', 'M2', 'Alimentador'),
  ],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'), {
      comment: 'M1 (Q0.0) liga imediatamente',
    }),
    rung('r2', [branch('b2', no('n2', 'Q0.0'))], timer('T1', 'TON', 3000), {
      comment: 'Aguarda 3s com M1 ligado',
    }),
    rung('r3', [branch('b3', no('n3', 'T1'))], coil('Q0.1'), {
      comment: 'Troque o contato para T1 se precisar e acione M2 (Q0.1)',
    }),
  ],
  palette: {
    allowEdit: true,
    allowEditTimerPt: true,
    allowedAddresses: ['I0.0', 'Q0.0', 'T1', 'Q0.1'],
    allowedInstructions: ['NO_CONTACT', 'TON', 'COIL'],
  },
  winCondition: (s) => {
    const seqOk = s.physicalOutputs['Q0.0'] && Boolean(s.timers['T1']?.q) && s.physicalOutputs['Q0.1'];
    return {
      won: seqOk,
      progress: s.physicalOutputs['Q0.0']
        ? Math.min(1, 0.3 + ((s.timers['T1']?.etMs ?? 0) / 3000) * 0.7)
        : 0,
      message: s.physicalOutputs['Q0.0']
        ? seqOk
          ? 'Sequência M1 → TON → M2 concluída!'
          : 'M1 ligado! Aguardando T1 liberar M2 (Q0.1)...'
        : 'Ligue S1 (I0.0) para iniciar a sequência.',
    };
  },
  maxScore: 1600,
  parTimeSec: 150,
};
