import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outMotor, rung } from './helpers';

export const p07LogicaAnd: PlcLevelDefinition = {
  id: 'p07-logica-and',
  module: 1,
  order: 7,
  title: 'Lógica "E" (Série)',
  difficulty: 'INICIANTE',
  briefing:
    'Para segurança bimanual, a prensa (Q0.0) só pode ligar quando S1 (I0.0) E S2 (I0.1) estiverem acionados ao mesmo tempo.',
  conceptSummary:
    'Contatos em série formam uma porta lógica AND: todos precisam conduzir para energizar a bobina.',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'Mão Esquerda', true),
    inputBtnNo('I0.1', 'S2', 'Mão Direita', true),
  ],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Prensa')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'), {
      comment: 'Adicione I0.1 (NA) em série no mesmo ramo',
    }),
  ],
  palette: {
    allowEdit: true,
    allowedAddresses: ['I0.0', 'I0.1', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'COIL'],
  },
  winCondition: (s, ui) => {
    const hasAnd = s.rungs.some(
      (r) =>
        r.output.kind === 'COIL' &&
        r.output.address === 'Q0.0' &&
        r.branches.some((b) => {
          const addrs = b.nodes
            .filter((n) => n.kind === 'NO_CONTACT')
            .map((n) => (n.kind !== 'CMP' ? n.address : ''));
          return addrs.includes('I0.0') && addrs.includes('I0.1');
        })
    );
    return {
      won: hasAnd && s.inputs['I0.0'] && s.inputs['I0.1'] && ui.observedQ00On,
      progress: hasAnd ? (ui.observedQ00On ? 1 : 0.65) : 0.2,
      message: hasAnd
        ? 'Agora ative S1 (I0.0) e S2 (I0.1) juntos!'
        : 'Adicione I0.1 (NA) em série com I0.0 na Rung 1.',
    };
  },
  maxScore: 1000,
  parTimeSec: 75,
};
