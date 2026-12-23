import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, nc, no, outLamp, rung } from './helpers';

export const p03ContatoNaNfLadder: PlcLevelDefinition = {
  id: 'p03-contato-na-nf-ladder',
  module: 0,
  order: 3,
  title: 'NA e NF no Ladder',
  difficulty: 'INICIANTE',
  briefing:
    'A mesma entrada I0.0 é lida por um contato NA (aciona Q0.0) e por um contato NF (aciona Q0.1). Acione e solte S1 para comparar.',
  conceptSummary:
    'Contato NA conduz quando o bit é 1. Contato NF conduz quando o bit é 0 (lógica invertida).',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Botão S1', true)],
  fieldOutputs: [
    outLamp('Q0.0', 'H1', 'Saída NA', 'green'),
    outLamp('Q0.1', 'H2', 'Saída NF', 'amber'),
  ],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'), {
      comment: 'Contato NA: liga quando I0.0 = 1',
      locked: true,
    }),
    rung('r2', [branch('b2', nc('n2', 'I0.0'))], coil('Q0.1'), {
      comment: 'Contato NF: liga quando I0.0 = 0',
      locked: true,
    }),
  ],
  palette: { allowEdit: false },
  tutorialSteps: [
    {
      id: 'observe-idle',
      instruction: 'Observe em repouso: Q0.1 está acesa pelo contato NF de I0.0.',
      validate: (s) => !s.inputs['I0.0'] && s.physicalOutputs['Q0.1'],
    },
    {
      id: 'toggle-s1',
      instruction: 'Ative S1 (I0.0) e veja Q0.0 acender enquanto Q0.1 apaga.',
      validate: (s) => s.inputs['I0.0'] && s.physicalOutputs['Q0.0'] && !s.physicalOutputs['Q0.1'],
    },
  ],
  winCondition: (_s, ui) => ({
    won: ui.observedQ00On && ui.observedQ01On && ui.observedQ00Off,
    progress: (ui.observedQ01On ? 0.35 : 0) + (ui.observedQ00On ? 0.35 : 0) + (ui.observedQ00Off ? 0.3 : 0),
    message: 'Ligue e desligue S1 (I0.0) para comparar NA (Q0.0) e NF (Q0.1).',
  }),
  maxScore: 1000,
  parTimeSec: 60,
};
