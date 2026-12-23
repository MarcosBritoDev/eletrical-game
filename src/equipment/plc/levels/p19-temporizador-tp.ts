import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outSiren, rung, timer } from './helpers';

export const p19TemporizadorTp: PlcLevelDefinition = {
  id: 'p19-temporizador-tp',
  module: 3,
  order: 19,
  title: 'Temporizador TP (Pulso Fixo)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Ajuste o temporizador TP (T1) para 2.0s (2000 ms). Dê um toque rápido em S1 (I0.0) para disparar a sirene Q0.0 por um pulso fixo de 2s.',
  conceptSummary:
    'O TP gera um pulso de duração exata PT a partir da borda de subida da entrada, independente de quanto tempo o botão ficar pressionado.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Aviso', false)],
  fieldOutputs: [outSiren('Q0.0', 'H1', 'Sirene 2s')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], timer('T1', 'TP', 2000), {
      comment: 'Pulso fixo de 2000 ms (2s)',
    }),
    rung('r2', [branch('b2', no('n2', 'T1'))], coil('Q0.0'), {
      comment: 'Sirene ligada durante o pulso TP',
      locked: true,
    }),
  ],
  palette: {
    allowEdit: true,
    allowEditTimerPt: true,
    allowedAddresses: ['I0.0', 'T1', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'TP', 'COIL'],
  },
  winCondition: (_s, ui) => ({
    won: ui.observedQ00On && ui.observedQ00Off,
    progress: ui.observedQ00On ? (ui.observedQ00Off ? 1 : 0.7) : 0.1,
    message: ui.observedQ00On
      ? 'Sirene disparada! Aguarde o pulso de 2s terminar.'
      : 'Dê um toque em S1 (I0.0) para disparar o pulso TP de 2s.',
  }),
  maxScore: 1400,
  parTimeSec: 120,
};
