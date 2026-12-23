import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  DEFAULT_PENALTIES,
  isLampLit,
  makeLamp,
  makeLimitSwitch,
  makePsu,
} from './helpers';

export const s03FimDeCursoNa: SensorLevelDefinition = {
  id: 's03-fim-de-curso-na',
  module: 1,
  order: 6,
  title: 'Chave Fim de Curso (NA)',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue o contato NA (13–14) da chave fim de curso FC1 em série com a lâmpada H1 (24 Vcc). Depois acione o alvo mecânico.',
  conceptSummary:
    'O contato normalmente aberto (NA · 13–14) fica desligado em repouso e só deixa passar +24V quando a peça empurra o atuador.',
  components: [
    makePsu('PS1', 80, 130),
    makeLimitSwitch('FC1', 330, 130),
    makeLamp({ id: 'H1', color: 'green', x: 590, y: 130 }),
  ],
  initialWires: [...acFeedWires('PS1')],
  tutorialSteps: [
    {
      id: 'wire-fc-na',
      instruction: 'Ligue +24V em FC1:13, FC1:14 em H1:X1 e H1:X2 em 0V.',
      highlightTool: 'connect',
      validate: (state) => isLampLit(state, 'H1') || state.potentials['FC1:13']?.includes('POS24') === true,
    },
    {
      id: 'press-fc',
      instruction: 'Clique em Aproximar Alvo para acionar FC1 e acender H1.',
      validate: (state) => state.targetNear && isLampLit(state, 'H1'),
    },
  ],
  winCondition: (state) => {
    if (state.targetNear && isLampLit(state, 'H1') && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'Perfeito! FC1 (NA) fechou 13–14 e acendeu H1.' };
    }
    return {
      won: false,
      progress: state.potentials['FC1:13']?.includes('POS24') ? 0.5 : 0,
      message: 'Ligue +24V → FC1:13–14 → H1:X1 e H1:X2 → 0V, depois aproxime o alvo.',
    };
  },
  maxScore: 1000,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 60,
};
