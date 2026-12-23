import { createVfdLevel } from './helpers';

export const v03RampaVisual = createVfdLevel({
  id: 'v03-rampa-visual',
  module: 0,
  order: 3,
  title: 'Subida e Descida Suave',
  difficulty: 'INICIANTE',
  briefing: 'Compare uma partida com rampa curta (P100 = 2.0s) e uma rampa mais suave (P100 ≥ 5.0s) observando a corrente de pico.',
  conceptSummary: 'Rampas de aceleração reduzem drasticamente o pico de corrente na partida e evitam choques mecânicos em correias e engrenagens.',
  initialParams: { P001: 60, P100: 2.0, P101: 4.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P100', 'P101'],
    showControlTerminals: false,
  },
  tutorialSteps: [
    {
      id: 'accel',
      instruction: 'Ajuste P100 para pelo menos 5.0s usando SET/ENTER na IHM.',
      validate: (s) => s.params.P100 >= 5.0,
    },
    {
      id: 'run',
      instruction: 'Pressione RUN e observe a subida suave até 60 Hz com corrente controlada.',
      validate: (_s, ui) => ui.highAccelRunCompleted,
    },
  ],
  winCondition: (s, ui) => {
    if (s.params.P100 >= 5.0 && ui.reached60Hz) {
      return { won: true, progress: 1, message: 'Partida suave concluída!' };
    }
    return {
      won: false,
      progress: (s.params.P100 >= 5.0 ? 0.5 : 0) + (ui.reached60Hz ? 0.4 : 0),
      message: s.params.P100 < 5.0 ? 'Ajuste P100 ≥ 5.0 s.' : 'Pressione RUN até atingir 60 Hz.',
    };
  },
  maxScore: 1000,
  parTimeSec: 60,
});
