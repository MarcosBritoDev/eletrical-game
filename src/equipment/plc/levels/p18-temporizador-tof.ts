import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outMotor, rung, timer } from './helpers';

export const p18TemporizadorTof: PlcLevelDefinition = {
  id: 'p18-temporizador-tof',
  module: 3,
  order: 18,
  title: 'Temporizador TOF (Off-Delay)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Com o TOF (T1) em 3.0s (3000 ms), ligue S1 (I0.0) para acionar o exaustor (Q0.0) e depois desligue S1: observe o exaustor continuar ligado por 3s!',
  conceptSummary:
    'O TOF (Off-Delay) liga imediatamente com a entrada e só começa a contar o tempo PT depois que a entrada vai a 0.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Máquina', true)],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Exaustor')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], timer('T1', 'TOF', 3000), {
      comment: 'TOF mantém Q ligado por 3s após I0.0 desligar',
    }),
    rung('r2', [branch('b2', no('n2', 'T1'))], coil('Q0.0'), {
      comment: 'Comanda o exaustor Q0.0',
      locked: true,
    }),
  ],
  palette: {
    allowEdit: true,
    allowEditTimerPt: true,
    allowedAddresses: ['I0.0', 'T1', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'TOF', 'COIL'],
  },
  winCondition: (s, ui) => {
    const delayedOff = ui.observedQ00On && ui.observedQ00Off && !s.inputs['I0.0'];
    return {
      won: delayedOff,
      progress: ui.observedQ00On ? (s.inputs['I0.0'] ? 0.5 : 0.8) : 0.1,
      message: ui.observedQ00On
        ? 'Agora desligue S1 (I0.0) e aguarde os 3s do TOF!'
        : 'Ligue S1 (I0.0) para acionar o exaustor Q0.0.',
    };
  },
  maxScore: 1400,
  parTimeSec: 120,
};
