import { createVfdLevel } from './helpers';

export const v00OQueEVfd = createVfdLevel({
  id: 'v00-o-que-e-vfd',
  module: 0,
  order: 0,
  title: 'Controlando a Velocidade',
  difficulty: 'INICIANTE',
  briefing: 'Pressione RUN na IHM do inversor para acelerar o motor até 60 Hz e depois pressione STOP para parar.',
  conceptSummary: 'O Inversor de Frequência (VFD) controla a velocidade do motor trifásico variando a frequência (Hz) enviada às bobinas.',
  initialParams: { P001: 60, P100: 3.0, P101: 3.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  options: {
    allowParamsEdit: false,
    showControlTerminals: false,
  },
  tutorialSteps: [
    {
      id: 'start',
      instruction: 'Pressione RUN na IHM virtual para partir o motor e aguarde chegar a 60 Hz.',
      validate: (s, ui) => ui.startedOnce && (s.outputFreqHz >= 58 || ui.reached60Hz),
    },
    {
      id: 'stop',
      instruction: 'Agora pressione STOP na IHM para desacelerar suavemente o motor.',
      validate: (_s, ui) => ui.stoppedOnce,
    },
  ],
  winCondition: (s, ui) => {
    if (ui.startedOnce && ui.reached60Hz && ui.stoppedOnce && s.outputFreqHz < 2) {
      return { won: true, progress: 1, message: 'Partida e parada pela IHM concluídas!' };
    }
    const p = (ui.startedOnce ? 0.35 : 0) + (ui.reached60Hz ? 0.35 : 0) + (ui.stoppedOnce ? 0.3 : 0);
    return {
      won: false,
      progress: p,
      message: !ui.startedOnce
        ? 'Aperte RUN na IHM.'
        : !ui.reached60Hz
          ? `Subindo... (${s.outputFreqHz.toFixed(1)} / 60.0 Hz)`
          : 'Aperte STOP para concluir.',
    };
  },
  maxScore: 1000,
  parTimeSec: 45,
});
