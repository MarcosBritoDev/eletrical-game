import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, outLamp, rTrig, rung } from './helpers';

export const p13DeteccaoBorda: PlcLevelDefinition = {
  id: 'p13-deteccao-borda',
  module: 2,
  order: 13,
  title: 'Detecção de Borda (R_TRIG / F_TRIG)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Diferencie botão segurado de pulso único! Configure R_TRIG (P_EDGE) em I0.0 para dar SET em Q0.0 na borda de subida e F_TRIG (N_EDGE) em I0.0 para dar RESET.',
  conceptSummary:
    'R_TRIG gera pulso de apenas 1 ciclo SCAN na transição 0→1. F_TRIG gera pulso de 1 ciclo SCAN na transição 1→0.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Botão Pulso', true)],
  fieldOutputs: [outLamp('Q0.0', 'H1', 'Pulso Detectado', 'amber')],
  initialRungs: [
    rung('r1', [branch('b1', rTrig('n1', 'I0.0'))], coil('Q0.0', 'SET_COIL'), {
      comment: 'R_TRIG de I0.0 dá SET em Q0.0',
    }),
    rung('r2', [branch('b2', rTrig('n2', 'I0.0'))], coil('Q0.0', 'RESET_COIL'), {
      comment: 'Troque R_TRIG para F_TRIG (N_EDGE) para resetar ao soltar!',
    }),
  ],
  palette: {
    allowEdit: true,
    allowedAddresses: ['I0.0', 'Q0.0'],
    allowedInstructions: ['P_EDGE', 'N_EDGE', 'NO_CONTACT', 'SET_COIL', 'RESET_COIL'],
  },
  winCondition: (s, ui) => {
    const hasP = s.rungs.some(
      (r) =>
        r.output.kind === 'SET_COIL' &&
        r.branches.some((b) => b.nodes.some((n) => n.kind === 'P_EDGE' && n.address === 'I0.0'))
    );
    const hasN = s.rungs.some(
      (r) =>
        r.output.kind === 'RESET_COIL' &&
        r.branches.some((b) => b.nodes.some((n) => n.kind === 'N_EDGE' && n.address === 'I0.0'))
    );
    return {
      won: hasP && hasN && ui.observedQ00On && ui.observedQ00Off,
      progress: (hasP ? 0.3 : 0) + (hasN ? 0.3 : 0) + (ui.observedQ00Off ? 0.4 : 0),
      message:
        hasP && hasN
          ? 'Ligue e desligue S1 (I0.0) para observar R_TRIG (SET) e F_TRIG (RESET).'
          : 'Use R_TRIG na Rung 1 (SET) e F_TRIG na Rung 2 (RESET).',
    };
  },
  maxScore: 1300,
  parTimeSec: 110,
};
