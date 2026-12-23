import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outMotor, rung } from './helpers';

export const p25Os602SaidaMorta: PlcLevelDefinition = {
  id: 'p25-os602-saida-morta',
  module: 4,
  order: 25,
  orderNumber: 'OS #602',
  title: 'OS #602 — Q0.0 Verde na Tela, Motor Parado',
  difficulty: 'AVANCADO',
  briefing:
    'OS #602: No Monitor Online, a bobina Q0.0 fica verde, mas o motor K1 não parte. Diagnostique e repare a saída morta (DEAD_OUTPUT).',
  conceptSummary:
    'Lógica verde na tela + carga parada indica falha entre a imagem de saída do CLP e o atuador físico (relé/cartão Q0.x ou cabo).',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Liga Motor', true)],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Esteira #02')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'), {
      comment: 'Lógica correta: verifique a saída física Q0.0',
      locked: true,
    }),
  ],
  initialFaults: [
    {
      id: 'f-os602',
      kind: 'DEAD_OUTPUT',
      target: 'Q0.0',
      note: 'Relé interno da saída Q0.0 queimado',
    },
  ],
  palette: { allowEdit: false, allowRepairField: true },
  winCondition: (s, ui) => ({
    won: s.activeFaults.length === 0 && ui.observedQ00On,
    progress: s.activeFaults.length === 0 ? (ui.observedQ00On ? 1 : 0.7) : 0.1,
    message:
      s.activeFaults.length === 0
        ? 'Saída Q0.0 reparada! Ligue S1 para testar o motor.'
        : 'Acione S1, veja Q0.0 verde na tela sem o motor rodar e repare DEAD_OUTPUT.',
  }),
  maxScore: 1800,
  parTimeSec: 150,
};
