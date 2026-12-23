import type { PlcLevelDefinition } from '../types';
import { branch, coil, counter, inputBtnNo, inputSensor, no, outLamp, rung } from './helpers';

export const p22ContadorCtu: PlcLevelDefinition = {
  id: 'p22-contador-ctu',
  module: 3,
  order: 22,
  title: 'Contador CTU (Lote de 5 Caixas)',
  difficulty: 'AVANCADO',
  briefing:
    'Pulse o sensor de caixas B1 (I0.0) cinco vezes. Quando o contador CTU atingir PV = 5, Q0.0 acende! Depois use I0.1 para resetar (R).',
  conceptSummary:
    'O CTU incrementa CV a cada borda de subida em CU. Quando CV ≥ PV, sua saída Q vai para 1 até receber pulso em R.',
  fieldInputs: [
    inputSensor('I0.0', 'B1', 'Sensor Caixas'),
    inputBtnNo('I0.1', 'S0', 'Reset Lote', false),
  ],
  fieldOutputs: [outLamp('Q0.0', 'H1', 'Lote Completo', 'green')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], counter('C1', 'CTU', 5, { resetAddress: 'I0.1' }), {
      comment: 'Conta 5 caixas (PV=5); I0.1 reseta CV para 0',
    }),
    rung('r2', [branch('b2', no('n2', 'C1'))], coil('Q0.0'), {
      comment: 'Acende H1 quando C1 atingir PV',
      locked: true,
    }),
  ],
  palette: {
    allowEdit: true,
    allowEditCounterPv: true,
    allowedAddresses: ['I0.0', 'I0.1', 'C1', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'CTU', 'COIL'],
  },
  winCondition: (s, ui) => {
    const cv = s.counters['C1']?.cv ?? 0;
    const hitFive = ui.maxCounterCv >= 5 && ui.observedQ00On;
    const resetDone = hitFive && cv === 0;
    return {
      won: resetDone,
      progress: hitFive ? (resetDone ? 1 : 0.8) : Math.min(0.75, (ui.maxCounterCv / 5) * 0.75),
      message: hitFive
        ? 'Lote de 5 completo! Agora aperte S0 (I0.1) para resetar.'
        : `Caixas contadas: ${cv}/5 (pulse B1 / I0.0).`,
    };
  },
  maxScore: 1600,
  parTimeSec: 150,
};
