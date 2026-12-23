import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outMotor, rung } from './helpers';

export const p28Os605DuplaBobina: PlcLevelDefinition = {
  id: 'p28-os605-dupla-bobina',
  module: 4,
  order: 28,
  orderNumber: 'OS #605',
  title: 'OS #605 — Dupla Bobina (DOUBLE_COIL)',
  difficulty: 'AVANCADO',
  briefing:
    'OS #605: S1 (I0.0) não consegue ligar Q0.0 porque outra linha escreve na mesma bobina Q0.0 logo abaixo! Elimine a dupla bobina unificando em uma única rung com ramo OR (I0.0 ou I0.1).',
  conceptSummary:
    'Nunca use duas bobinas simples (COIL) com o mesmo endereço Q0.x: no ciclo SCAN, a última linha sempre sobrescreve a primeira.',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'Liga Local', true),
    inputBtnNo('I0.1', 'S2', 'Liga Remoto', true),
  ],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Compressor')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'), {
      comment: 'Conflito: escreve em Q0.0',
    }),
    rung('r2', [branch('b2', no('n2', 'I0.1'))], coil('Q0.0'), {
      comment: 'Sobrescreve a Rung 1! Remova esta linha e use OR na Rung 1.',
    }),
  ],
  palette: {
    allowEdit: true,
    allowAddBranch: true,
    allowDeleteRung: true,
    allowedAddresses: ['I0.0', 'I0.1', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'COIL'],
  },
  winCondition: (s, ui) => {
    const noDoubleCoil = !s.powerFlow.doubleCoilAddresses.includes('Q0.0');
    const hasOr = s.rungs.some(
      (r) =>
        r.output.kind === 'COIL' &&
        r.output.address === 'Q0.0' &&
        r.branches.length >= 2
    );
    return {
      won: noDoubleCoil && hasOr && ui.observedQ00On,
      progress: noDoubleCoil ? (hasOr ? 0.75 : 0.45) : 0.1,
      message: noDoubleCoil
        ? hasOr
          ? 'Dupla bobina eliminada! Ligue S1 (I0.0) para confirmar.'
          : 'Adicione um ramo OR na Rung 1 com I0.1.'
        : 'ATENÇÃO: Q0.0 possui dupla bobina! Apague uma rung e unifique com OR.',
    };
  },
  maxScore: 2000,
  parTimeSec: 180,
};
