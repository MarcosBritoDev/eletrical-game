import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, nc, no, outMotor, rung } from './helpers';

export const p26Os603EnderecoErrado: PlcLevelDefinition = {
  id: 'p26-os603-endereco-errado',
  module: 4,
  order: 26,
  orderNumber: 'OS #603',
  title: 'OS #603 — Selo não Segura (WRONG_ADDRESS)',
  difficulty: 'AVANCADO',
  briefing:
    'OS #603: O operador relata que ao soltar S1 (I0.0) o motor cai na hora! Verifique o endereço do contato de selo na Rung 1 e corrija de Q0.1 para Q0.0.',
  conceptSummary:
    'Um único endereço digitado errado (Q0.1 em vez de Q0.0) quebra completamente o selo em software.',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'Liga', false),
    inputBtnNo('I0.1', 'S0', 'Desliga', false),
  ],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Motor Principal')],
  initialRungs: [
    rung(
      'r1',
      [
        branch('b1', no('n1', 'I0.0'), nc('n2', 'I0.1')),
        branch('b2', no('n3', 'Q0.1'), nc('n4', 'I0.1')),
      ],
      coil('Q0.0'),
      { comment: 'Corrija o endereço errado no ramo de selo!' }
    ),
  ],
  palette: {
    allowEdit: true,
    allowedAddresses: ['I0.0', 'I0.1', 'Q0.0', 'Q0.1'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'COIL'],
  },
  winCondition: (s, ui) => {
    const fixed = s.rungs.some(
      (r) =>
        r.output.kind === 'COIL' &&
        r.output.address === 'Q0.0' &&
        r.branches.some((b) =>
          b.nodes.some((n) => n.kind === 'NO_CONTACT' && n.address === 'Q0.0')
        )
    );
    const holdsAfterRelease = fixed && !s.inputs['I0.0'] && s.physicalOutputs['Q0.0'];
    return {
      won: holdsAfterRelease && ui.holdMs >= 800,
      progress: fixed ? (holdsAfterRelease ? 0.85 : 0.5) : 0.1,
      message: fixed
        ? 'Selo corrigido! Aperte e solte S1 para confirmar que Q0.0 permanece ligado.'
        : 'Troque o contato Q0.1 do selo para Q0.0.',
    };
  },
  maxScore: 1800,
  parTimeSec: 150,
};
