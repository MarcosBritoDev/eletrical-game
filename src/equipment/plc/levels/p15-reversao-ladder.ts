import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, nc, no, outMotor, rung } from './helpers';

export const p15ReversaoLadder: PlcLevelDefinition = {
  id: 'p15-reversao-ladder',
  module: 2,
  order: 15,
  title: 'Reversão com Intertravamento no Ladder',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Adicione o contato NF cruzado de Q0.1 na linha de Q0.0 e o NF de Q0.0 na linha de Q0.1 para impedir que Horário e Anti-horário liguem juntos.',
  conceptSummary:
    'Intertravamento lógico evita acionamentos conflitantes (como fechar dois contatores de reversão ao mesmo tempo).',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'Horário', true),
    inputBtnNo('I0.1', 'S2', 'Anti-horário', true),
  ],
  fieldOutputs: [
    outMotor('Q0.0', 'K1', 'Sentido Horário'),
    outMotor('Q0.1', 'K2', 'Anti-horário'),
  ],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'), {
      comment: 'Adicione Q0.1 (NF) em série',
    }),
    rung('r2', [branch('b2', no('n2', 'I0.1'), nc('n3', 'Q0.0'))], coil('Q0.1'), {
      comment: 'Já protegido com Q0.0 (NF)',
    }),
  ],
  palette: {
    allowEdit: true,
    allowedAddresses: ['I0.0', 'I0.1', 'Q0.0', 'Q0.1'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'COIL'],
  },
  winCondition: (s, ui) => {
    const r1Ok = s.rungs.some(
      (r) =>
        r.output.kind === 'COIL' &&
        r.output.address === 'Q0.0' &&
        r.branches.some((b) => b.nodes.some((n) => n.kind === 'NC_CONTACT' && n.address === 'Q0.1'))
    );
    const r2Ok = s.rungs.some(
      (r) =>
        r.output.kind === 'COIL' &&
        r.output.address === 'Q0.1' &&
        r.branches.some((b) => b.nodes.some((n) => n.kind === 'NC_CONTACT' && n.address === 'Q0.0'))
    );
    const safe = !(s.physicalOutputs['Q0.0'] && s.physicalOutputs['Q0.1']);
    return {
      won: r1Ok && r2Ok && safe && ui.observedQ00On && ui.observedQ01On,
      progress: (r1Ok && r2Ok ? 0.6 : 0.2) + (ui.observedQ00On ? 0.2 : 0) + (ui.observedQ01On ? 0.2 : 0),
      message:
        r1Ok && r2Ok
          ? 'Intertravamento completo! Teste ligar S1 (Q0.0) e S2 (Q0.1).'
          : 'Adicione Q0.1 (NF) na linha de Q0.0 e mantenha Q0.0 (NF) na linha de Q0.1.',
    };
  },
  maxScore: 1400,
  parTimeSec: 120,
};
