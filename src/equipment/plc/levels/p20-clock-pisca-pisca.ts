import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, nc, no, outLamp, rung, timer } from './helpers';

export const p20ClockPiscaPisca: PlcLevelDefinition = {
  id: 'p20-clock-pisca-pisca',
  module: 3,
  order: 20,
  title: 'Pisca-Pisca (Clock com 2 TON)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Ligue S1 (I0.0) para habilitar o gerador de pulso com dois TON (T1 e T2). Observe o sinaleiro de alarme Q0.0 piscar automaticamente por 2 ciclos!',
  conceptSummary:
    'Dois temporizadores TON encadeados (T1 desliga por T2, T2 dispara por T1) formam um oscilador/clock cíclico.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Habilita Alarme', true)],
  fieldOutputs: [outLamp('Q0.0', 'H1', 'Alarme Piscante', 'red')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'), nc('n2', 'T2'))], timer('T1', 'TON', 1000), {
      comment: 'Tempo desligado (1s)',
    }),
    rung('r2', [branch('b2', no('n3', 'T1'))], timer('T2', 'TON', 1000), {
      comment: 'Tempo ligado (1s) que reinicia T1',
    }),
    rung('r3', [branch('b3', no('n4', 'T1'))], coil('Q0.0'), {
      comment: 'Sinaleiro pisca junto com T1',
      locked: true,
    }),
  ],
  palette: {
    allowEdit: true,
    allowEditTimerPt: true,
    allowedAddresses: ['I0.0', 'T1', 'T2', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'TON', 'COIL'],
  },
  winCondition: (_s, ui) => ({
    won: ui.blinkCyclesObserved >= 2,
    progress: Math.min(1, ui.blinkCyclesObserved / 2),
    message: `Ciclos de pisca observados: ${ui.blinkCyclesObserved}/2.`,
  }),
  maxScore: 1600,
  parTimeSec: 150,
};
