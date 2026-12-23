import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outMotor, rung } from './helpers';

export const p27Os604BitForcado: PlcLevelDefinition = {
  id: 'p27-os604-bit-forcado',
  module: 4,
  order: 27,
  orderNumber: 'OS #604',
  title: 'OS #604 — Motor não Desliga (STUCK_BIT)',
  difficulty: 'AVANCADO',
  briefing:
    'OS #604: Mesmo com S1 (I0.0) desligado e a lógica em 0, o motor K1 (Q0.0) não para! Remova o bit forçado / travado (STUCK_BIT).',
  conceptSummary:
    'Bits forçados ou contatos de saída colados mantêm o atuador ligado mesmo quando o Ladder comanda desligar — risco grave de segurança.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Liga / Desliga', true)],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Ventilador #04')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'), {
      comment: 'A bobina está desligada, mas Q0.0 físico permanece em 1',
      locked: true,
    }),
  ],
  initialFaults: [
    {
      id: 'f-os604',
      kind: 'STUCK_BIT',
      target: 'Q0.0',
      note: 'Bit Q0.0 forçado em 1 (force table / contato colado)',
    },
  ],
  palette: { allowEdit: false, allowRepairField: true },
  winCondition: (s) => ({
    won: s.activeFaults.length === 0 && !s.physicalOutputs['Q0.0'],
    progress: s.activeFaults.length === 0 ? 1 : 0.2,
    message:
      s.activeFaults.length === 0
        ? 'Bit liberado! Motor desligado em segurança.'
        : 'Remova o forçamento (STUCK_BIT) em Q0.0 para desligar o motor.',
  }),
  maxScore: 2000,
  parTimeSec: 180,
};
