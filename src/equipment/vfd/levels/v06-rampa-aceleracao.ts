import { createVfdLevel } from './helpers';

export const v06RampaAceleracao = createVfdLevel({
  id: 'v06-rampa-aceleracao',
  module: 1,
  order: 6,
  title: 'Rampa de Aceleração (P100)',
  difficulty: 'INICIANTE',
  briefing: 'Configure P100 = 5.0s e parta o motor pela IHM validando a subida suave até 60 Hz.',
  conceptSummary: 'P100 define o tempo para acelerar de 0 Hz até a frequência nominal (P402).',
  initialParams: { P001: 60, P100: 1.5, P101: 5.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P100'],
    showControlTerminals: false,
  },
  tutorialSteps: [
    {
      id: 'p100',
      instruction: 'Ajuste P100 para exatamente 5.0s e salve com SET/ENTER.',
      validate: (s) => s.params.P100 === 5.0,
    },
    {
      id: 'run',
      instruction: 'Pressione RUN e deixe o motor acelerar até 60 Hz.',
      validate: (s) => s.outputFreqHz >= 58,
    },
  ],
  winCondition: (s, ui) => {
    if (s.params.P100 === 5.0 && (s.outputFreqHz >= 58 || ui.reached60Hz)) {
      return { won: true, progress: 1, message: 'Rampa de aceleração P100 validada!' };
    }
    return {
      won: false,
      progress: (s.params.P100 === 5.0 ? 0.5 : 0) + (ui.reached60Hz ? 0.4 : 0),
      message: s.params.P100 !== 5.0 ? 'Configure P100 = 5.0s.' : 'Pressione RUN até atingir 60 Hz.',
    };
  },
  maxScore: 1100,
  parTimeSec: 75,
});
