import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outMotor, rung } from './helpers';

export const p24Os601EntradaMorta: PlcLevelDefinition = {
  id: 'p24-os601-entrada-morta',
  module: 4,
  order: 24,
  orderNumber: 'OS #601',
  title: 'OS #601 — LED de I0.0 Apagado',
  difficulty: 'AVANCADO',
  briefing:
    'OS #601: O operador aperta S1 (I0.0), mas o LED I0.0 no CLP continua apagado e o motor não parte. Diagnostique e repare a falha de entrada (DEAD_INPUT).',
  conceptSummary:
    'Se você aciona o botão físico e o LED da entrada I0.x não acende, o defeito está no campo (fio partido, botão ou cartão de entrada).',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Liga Motor', true)],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Bomba #01')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'), {
      comment: 'Lógica está correta: o problema é físico em I0.0',
      locked: true,
    }),
  ],
  initialFaults: [
    {
      id: 'f-os601',
      kind: 'DEAD_INPUT',
      target: 'I0.0',
      note: 'Fio rompido / entrada I0.0 sem sinal de campo',
    },
  ],
  palette: { allowEdit: false, allowRepairField: true },
  winCondition: (s, ui) => ({
    won: s.activeFaults.length === 0 && ui.observedQ00On,
    progress: s.activeFaults.length === 0 ? (ui.observedQ00On ? 1 : 0.7) : 0.1,
    message:
      s.activeFaults.length === 0
        ? 'Falha corrigida! Ligue S1 (I0.0) para confirmar Q0.0.'
        : 'Teste S1 (I0.0), identifique o LED apagado e corrija a falha DEAD_INPUT.',
  }),
  maxScore: 1700,
  parTimeSec: 140,
};
