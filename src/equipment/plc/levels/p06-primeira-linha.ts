import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outLamp, rung } from './helpers';

export const p06PrimeiraLinha: PlcLevelDefinition = {
  id: 'p06-primeira-linha',
  module: 1,
  order: 6,
  title: 'Sua Primeira Linha (Rung)',
  difficulty: 'INICIANTE',
  briefing:
    'Monte a lógica I0.0 (NA) → Q0.0 (Bobina) editando o contato da Rung 1 e teste acionando S1 (I0.0).',
  conceptSummary:
    'Uma rung liga uma condição lógica à esquerda a uma bobina de saída à direita.',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'Liga H1', false),
    inputBtnNo('I0.1', 'S2', 'Livre', false),
  ],
  fieldOutputs: [outLamp('Q0.0', 'H1', 'Sinaleiro', 'green')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.1'))], coil('Q0.0'), {
      comment: 'Altere o endereço para I0.0 (NA) → Q0.0',
    }),
  ],
  palette: {
    allowEdit: true,
    allowedAddresses: ['I0.0', 'I0.1', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'COIL'],
  },
  tutorialSteps: [
    {
      id: 'fix-address',
      instruction: 'Na Rung 1, troque o contato de I0.1 para I0.0 (NA).',
      validate: (s) =>
        s.rungs.some((r) =>
          r.branches.some((b) =>
            b.nodes.some((n) => n.kind === 'NO_CONTACT' && n.address === 'I0.0')
          )
        ),
    },
    {
      id: 'test-output',
      instruction: 'Agora pressione S1 (I0.0) e confirme que H1 (Q0.0) acende.',
      validate: (s) => s.inputs['I0.0'] && s.physicalOutputs['Q0.0'],
    },
  ],
  winCondition: (s, ui) => {
    const hasRightRung = s.rungs.some(
      (r) =>
        r.output.kind === 'COIL' &&
        r.output.address === 'Q0.0' &&
        r.branches.some(
          (b) => b.nodes.length === 1 && b.nodes[0].kind === 'NO_CONTACT' && b.nodes[0].address === 'I0.0'
        )
    );
    return {
      won: hasRightRung && ui.observedQ00On,
      progress: hasRightRung ? (ui.observedQ00On ? 1 : 0.6) : 0.2,
      message: hasRightRung
        ? 'Lógica correta! Pressione S1 (I0.0) para acionar Q0.0.'
        : 'Configure a Rung 1 como I0.0 (NA) → Q0.0.',
    };
  },
  maxScore: 1000,
  parTimeSec: 60,
};
