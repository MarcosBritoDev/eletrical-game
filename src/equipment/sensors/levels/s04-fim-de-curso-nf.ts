import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  DEFAULT_PENALTIES,
  isLampLit,
  makeLamp,
  makeLimitSwitch,
  makePsu,
} from './helpers';

export const s04FimDeCursoNf: SensorLevelDefinition = {
  id: 's04-fim-de-curso-nf',
  module: 1,
  order: 7,
  title: 'Fim de Curso de Segurança (NF)',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue o contato NF (21–22) de FC1 para manter H1 acesa normalmente e apagar quando o alvo atingir o fim de curso.',
  conceptSummary:
    'O contato normalmente fechado (NF · 21–22) é usado em segurança: em repouso conduz; ao bater no limite ou romper o fio, interrompe o circuito.',
  components: [
    makePsu('PS1', 80, 130),
    makeLimitSwitch('FC1', 330, 130),
    makeLamp({ id: 'H1', color: 'amber', x: 590, y: 130 }),
  ],
  initialWires: [...acFeedWires('PS1')],
  initialTargetNear: false,
  tutorialSteps: [
    {
      id: 'wire-fc-nf',
      instruction: 'Ligue +24V em FC1:21, FC1:22 em H1:X1 e H1:X2 em 0V. H1 deve acender em repouso!',
      highlightTool: 'connect',
      validate: (state) => !state.targetNear && isLampLit(state, 'H1'),
    },
    {
      id: 'actuate-fc-nf',
      instruction: 'Aproxime o alvo para abrir FC1:21–22 e apagar H1.',
      validate: (state) => state.targetNear && !isLampLit(state, 'H1'),
    },
  ],
  winCondition: (state, ui) => {
    const litBefore = state.potentials['FC1:21']?.includes('POS24') && state.potentials['H1:X2']?.includes('NEG0');
    if (litBefore && state.targetNear && !isLampLit(state, 'H1') && ui.testedNearOff && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'Ótimo! FC1 (NF) abriu o circuito no limite de curso.' };
    }
    return {
      won: false,
      progress: litBefore ? 0.5 : 0,
      message: litBefore
        ? 'Aproxime o alvo para abrir 21–22 e apagar H1.'
        : 'Ligue +24V → FC1:21–22 → H1:X1 e H1:X2 → 0V.',
    };
  },
  maxScore: 1000,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 60,
};
