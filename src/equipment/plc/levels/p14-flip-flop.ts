import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, nc, no, outLamp, rTrig, rung } from './helpers';

export const p14FlipFlop: PlcLevelDefinition = {
  id: 'p14-flip-flop',
  module: 2,
  order: 14,
  title: 'Flip-Flop (1 Botão Liga/Desliga)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Com um único botão S1 (I0.0), o primeiro pulso liga Q0.0 e o segundo desliga! Use R_TRIG em M0.0 e alterne Q0.0.',
  conceptSummary:
    'O flip-flop usa uma borda de subida (R_TRIG) guardada em M0.0 para inverter o estado da saída apenas 1 vez por aperto.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Liga / Desliga', false)],
  fieldOutputs: [outLamp('Q0.0', 'H1', 'Carga Alternada', 'green')],
  initialRungs: [
    rung('r1', [branch('b1', rTrig('n1', 'I0.0'))], coil('M0.0'), {
      comment: 'M0.0 = pulso único a cada clique em S1',
      locked: true,
    }),
    rung(
      'r2',
      [
        branch('b2', no('n2', 'M0.0'), nc('n3', 'Q0.0')),
        branch('b3', nc('n4', 'M0.0'), no('n5', 'Q0.0')),
      ],
      coil('Q0.0'),
      { comment: 'Circuito alternador (XOR) usando M0.0 e Q0.0' }
    ),
  ],
  palette: {
    allowEdit: true,
    allowAddBranch: true,
    allowedAddresses: ['I0.0', 'M0.0', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'P_EDGE', 'COIL'],
  },
  winCondition: (s, ui) => {
    const hasPulse = s.rungs.some((r) =>
      r.branches.some((b) => b.nodes.some((n) => n.kind === 'P_EDGE' && n.address === 'I0.0'))
    );
    return {
      won: hasPulse && ui.flipFlopToggles >= 3 && ui.observedQ00On && ui.observedQ00Off,
      progress: Math.min(1, ui.flipFlopToggles / 3),
      message: `Clique em S1 várias vezes para alternar Q0.0 (trocas: ${ui.flipFlopToggles}/3).`,
    };
  },
  maxScore: 1500,
  parTimeSec: 140,
};
