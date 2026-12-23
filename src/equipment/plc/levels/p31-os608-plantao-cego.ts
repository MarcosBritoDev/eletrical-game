import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outMotor, rung } from './helpers';

export const p31Os608PlantaoCego: PlcLevelDefinition = {
  id: 'p31-os608-plantao-cego',
  module: 4,
  order: 31,
  orderNumber: 'OS #608',
  title: 'OS #608 — Plantão Cego (Desafio Final)',
  difficulty: 'AVANCADO',
  briefing:
    'Desafio final! A cada reinício o sistema sorteia uma falha aleatória (DEAD_INPUT, DEAD_OUTPUT, WRONG_ADDRESS ou STUCK_BIT). Analise os LEDs de I0.0 e Q0.0, o Ladder e resolva!',
  conceptSummary:
    'Diagnóstico real de plantão exige comparar o estado físico de campo com os LEDs do CLP e o Monitor Online.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Liga Linha', true)],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Linha Principal')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'), {
      comment: 'Inspecione I0.0, o Monitor Online e a saída física Q0.0',
    }),
  ],
  randomFaultPool: [
    { id: 'f-rand-in', kind: 'DEAD_INPUT', target: 'I0.0', note: 'Entrada I0.0 morta em campo' },
    { id: 'f-rand-out', kind: 'DEAD_OUTPUT', target: 'Q0.0', note: 'Saída Q0.0 morta no cartão' },
    { id: 'f-rand-addr', kind: 'WRONG_ADDRESS', target: 'I0.0', note: 'Contato apontando endereço divergente' },
    { id: 'f-rand-stuck', kind: 'STUCK_BIT', target: 'Q0.0', note: 'Saída Q0.0 forçada em 1' },
  ],
  palette: {
    allowEdit: true,
    allowRepairField: true,
    allowedAddresses: ['I0.0', 'I0.1', 'Q0.0', 'Q0.1'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'COIL'],
  },
  winCondition: (s, ui) => {
    const fixed = s.activeFaults.length === 0;
    const tested = ui.observedQ00On && ui.observedQ00Off;
    return {
      won: fixed && tested,
      progress: fixed ? (tested ? 1 : 0.7) : 0.15,
      message: fixed
        ? 'Falha resolvida! Ligue e desligue S1 (I0.0) para validar.'
        : 'Diagnostique pelos LEDs I0.0/Q0.0 e repare o defeito ativo do plantão.',
    };
  },
  maxScore: 2200,
  parTimeSec: 200,
};
