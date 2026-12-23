import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outLamp, rung } from './helpers';

export const p08LogicaOr: PlcLevelDefinition = {
  id: 'p08-logica-or',
  module: 1,
  order: 8,
  title: 'Lógica "OU" (Paralelo)',
  difficulty: 'INICIANTE',
  briefing:
    'A iluminação (Q0.0) deve acender se o operador acionar S1 (I0.0) OU S2 (I0.1). Crie um ramo paralelo (OR) na Rung 1.',
  conceptSummary:
    'Ramos em paralelo formam uma porta lógica OR: basta um caminho verdadeiro para acionar a saída.',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'Painel Local', true),
    inputBtnNo('I0.1', 'S2', 'Painel Remoto', true),
  ],
  fieldOutputs: [outLamp('Q0.0', 'H1', 'Iluminação', 'amber')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'), {
      comment: 'Adicione um ramo paralelo com I0.1 (NA)',
    }),
  ],
  palette: {
    allowEdit: true,
    allowAddBranch: true,
    allowedAddresses: ['I0.0', 'I0.1', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'COIL'],
  },
  winCondition: (s, ui) => {
    const hasOr = s.rungs.some((r) => {
      if (r.output.kind !== 'COIL' || r.output.address !== 'Q0.0' || r.branches.length < 2) {
        return false;
      }
      const branchAddrs = r.branches.map((b) =>
        b.nodes
          .filter((n) => n.kind === 'NO_CONTACT')
          .map((n) => (n.kind !== 'CMP' ? n.address : ''))
      );
      return (
        branchAddrs.some((a) => a.includes('I0.0')) &&
        branchAddrs.some((a) => a.includes('I0.1'))
      );
    });
    return {
      won:
        hasOr &&
        ui.pressedHistory.includes('I0.0') &&
        ui.pressedHistory.includes('I0.1') &&
        ui.observedQ00On,
      progress: hasOr ? 0.65 : 0.2,
      message: hasOr
        ? 'Teste S1 (I0.0) e depois S2 (I0.1) para validar o OU.'
        : 'Clique em "+ Ramo OR" e coloque I0.1 (NA) em paralelo.',
    };
  },
  maxScore: 1000,
  parTimeSec: 75,
};
