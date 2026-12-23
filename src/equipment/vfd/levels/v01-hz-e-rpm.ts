import { createVfdLevel } from './helpers';

export const v01HzERpm = createVfdLevel({
  id: 'v01-hz-e-rpm',
  module: 0,
  order: 1,
  title: 'Frequência (Hz) vs. Rotação (RPM)',
  difficulty: 'INICIANTE',
  briefing: 'Ligue o motor e ajuste a frequência nas teclas ▲/▼ para 30 Hz (metade da rotação) e depois suba para 60 Hz.',
  conceptSummary: 'A rotação (RPM) é proporcional à frequência (Hz): em 4 polos, 30 Hz gira perto de 873 RPM e 60 Hz perto de 1746 RPM.',
  initialParams: { P001: 45, P100: 2.0, P101: 2.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  options: {
    allowParamsEdit: false,
    showControlTerminals: false,
  },
  tutorialSteps: [
    {
      id: 'run',
      instruction: 'Pressione RUN na IHM para colocar o motor em movimento.',
      validate: (s) => s.activeCommandRun,
    },
    {
      id: 'set30',
      instruction: 'Use ▼ na IHM para ajustar a frequência para 30 Hz e observe o RPM cair pela metade.',
      validate: (_s, ui) => ui.reached30Hz,
    },
    {
      id: 'set60',
      instruction: 'Agora use ▲ na IHM para subir até 60 Hz.',
      validate: (_s, ui) => ui.reached60Hz,
    },
  ],
  winCondition: (s, ui) => {
    if (ui.reached30Hz && ui.reached60Hz && s.outputFreqHz >= 58) {
      return { won: true, progress: 1, message: 'Relação Hz x RPM compreendida!' };
    }
    return {
      won: false,
      progress: (ui.reached30Hz ? 0.5 : 0) + (ui.reached60Hz ? 0.4 : 0),
      message: !ui.reached30Hz ? 'Ajuste e atinja 30 Hz.' : 'Suba e atinja 60 Hz.',
    };
  },
  maxScore: 1000,
  parTimeSec: 60,
});
