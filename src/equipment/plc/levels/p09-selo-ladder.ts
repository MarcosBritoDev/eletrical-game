import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outMotor, rung } from './helpers';

export const p09SeloLadder: PlcLevelDefinition = {
  id: 'p09-selo-ladder',
  module: 1,
  order: 9,
  title: 'Selo em Software (Partida Direta)',
  difficulty: 'INICIANTE',
  briefing:
    'Monte o selo clássico em Ladder: Q0.0 (NA) em paralelo com I0.0 (Liga) e I0.1 (NF, Desliga) em série.',
  conceptSummary:
    'O contato auxiliar de Q0.0 realimenta o próprio comando após soltar o botão de liga (I0.0).',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'Liga (NA)', false),
    inputBtnNo('I0.1', 'S0', 'Desliga (NA)', false),
  ],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Motor Principal')],
  initialRungs: [
    rung(
      'r1',
      [
        branch('b1', no('n1', 'I0.0')),
      ],
      coil('Q0.0'),
      { comment: 'Adicione I0.1 (NF) em série e um ramo paralelo com Q0.0 (NA)' }
    ),
  ],
  palette: {
    allowEdit: true,
    allowAddBranch: true,
    allowedAddresses: ['I0.0', 'I0.1', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'COIL'],
  },
  winCondition: (s, ui) => {
    const hasSeal = s.rungs.some((r) => {
      if (r.output.kind !== 'COIL' || r.output.address !== 'Q0.0') return false;
      const hasI00 = r.branches.some((b) =>
        b.nodes.some((n) => n.kind === 'NO_CONTACT' && n.address === 'I0.0')
      );
      const hasQ00 = r.branches.some((b) =>
        b.nodes.some((n) => n.kind === 'NO_CONTACT' && n.address === 'Q0.0')
      );
      const hasStopNc = r.branches.some((b) =>
        b.nodes.some((n) => n.kind === 'NC_CONTACT' && n.address === 'I0.1')
      );
      return hasI00 && hasQ00 && hasStopNc;
    });
    const sealedRunning = hasSeal && !s.inputs['I0.0'] && s.physicalOutputs['Q0.0'];
    return {
      won: sealedRunning && ui.holdMs >= 800,
      progress: hasSeal ? (sealedRunning ? 0.85 : 0.5) : 0.15,
      message: hasSeal
        ? 'Aperte e solte S1 (I0.0) para provar que o selo mantém Q0.0 ligado!'
        : 'Monte I0.0 + I0.1 (NF) em série e Q0.0 (NA) em paralelo.',
    };
  },
  maxScore: 1100,
  parTimeSec: 90,
};
