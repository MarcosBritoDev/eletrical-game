import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outLamp, rung } from './helpers';

export const p00OQueEClp: PlcLevelDefinition = {
  id: 'p00-o-que-e-clp',
  module: 0,
  order: 0,
  title: 'O Cérebro da Máquina',
  difficulty: 'INICIANTE',
  briefing:
    'Pressione S1 (I0.0) e observe o caminho completo: LED I0.0 acende, o contato Ladder fecha em verde e liga a lâmpada H1 (Q0.0).',
  conceptSummary:
    'Um CLP lê entradas físicas (I0.x), executa a lógica Ladder em software e aciona saídas físicas (Q0.x).',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Liga H1', false)],
  fieldOutputs: [outLamp('Q0.0', 'H1', 'Sinaleiro Verde', 'green')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'), {
      comment: 'Se S1 (I0.0) estiver ativo, ligue H1 (Q0.0)',
      locked: true,
    }),
  ],
  palette: { allowEdit: false },
  tutorialSteps: [
    {
      id: 'press-s1',
      instruction: 'Segure ou clique no botão S1 (I0.0) no painel à esquerda para ver Q0.0 e H1 acenderem.',
      validate: (s) => s.physicalOutputs['Q0.0'],
    },
    {
      id: 'release-s1',
      instruction: 'Agora solte S1 (I0.0) e observe Q0.0 desligar junto no Monitor Online.',
      validate: (_s, ui) => ui.observedQ00On && ui.observedQ00Off,
    },
  ],
  winCondition: (_s, ui) => ({
    won: ui.observedQ00On && ui.observedQ00Off,
    progress: ui.observedQ00On ? (ui.observedQ00Off ? 1 : 0.6) : 0,
    message: ui.observedQ00On
      ? 'Perfeito! Solte S1 para completar o ciclo.'
      : 'Pressione S1 (I0.0) para acionar H1 (Q0.0).',
  }),
  maxScore: 1000,
  parTimeSec: 45,
};
