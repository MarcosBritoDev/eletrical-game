import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outMotor, rung, timer } from './helpers';

export const p17TemporizadorTon: PlcLevelDefinition = {
  id: 'p17-temporizador-ton',
  module: 3,
  order: 17,
  title: 'Temporizador TON (On-Delay)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Ajuste o temporizador TON (T1) para 3.0s (3000 ms). Mantenha S1 (I0.0) ativo até T1 completar a contagem e acionar Q0.0.',
  conceptSummary:
    'O TON (On-Delay) só liga sua saída Q depois que a entrada permanece ativa continuamente pelo tempo PT.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Comando Liga', true)],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Motor Retardado')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], timer('T1', 'TON', 1000), {
      comment: 'Ajuste PT do T1 para 3000 ms (3s)',
    }),
    rung('r2', [branch('b2', no('n2', 'T1'))], coil('Q0.0'), {
      comment: 'Quando T1 completar PT, aciona Q0.0',
      locked: true,
    }),
  ],
  palette: {
    allowEdit: true,
    allowEditTimerPt: true,
    allowedAddresses: ['I0.0', 'T1', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'TON', 'COIL'],
  },
  winCondition: (s) => {
    const t1Rung = s.rungs.find((r) => r.output.kind === 'TON' && r.output.id === 'T1');
    const ptOk = t1Rung?.output.kind === 'TON' && t1Rung.output.ptMs >= 3000;
    const done = Boolean(s.timers['T1']?.q && s.physicalOutputs['Q0.0']);
    return {
      won: ptOk && done,
      progress: ptOk ? (s.timers['T1'] ? Math.min(1, s.timers['T1'].etMs / 3000) : 0.3) : 0.1,
      message: ptOk
        ? done
          ? 'TON concluiu 3s e ligou Q0.0!'
          : 'Ligue S1 (I0.0) e aguarde T1 contar 3.0s...'
        : 'Ajuste o PT de T1 para 3000 ms (3s).',
    };
  },
  maxScore: 1400,
  parTimeSec: 120,
};
