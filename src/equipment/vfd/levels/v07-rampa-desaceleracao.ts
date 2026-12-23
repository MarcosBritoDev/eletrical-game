import { createVfdLevel } from './helpers';

export const v07RampaDesaceleracao = createVfdLevel({
  id: 'v07-rampa-desaceleracao',
  module: 1,
  order: 7,
  title: 'Rampa de Desaceleração (P101)',
  difficulty: 'INICIANTE',
  briefing: 'Configure P101 = 6.0s, acelere o motor acima de 30 Hz e pressione STOP para validar a parada suave.',
  conceptSummary: 'P101 controla o tempo de frenagem elétrica do motor, evitando picos de tensão no barramento CC.',
  initialParams: { P001: 60, P100: 3.0, P101: 1.5, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P101'],
    showControlTerminals: false,
  },
  tutorialSteps: [
    {
      id: 'p101',
      instruction: 'Ajuste P101 para exatamente 6.0s na IHM.',
      validate: (s) => s.params.P101 === 6.0,
    },
    {
      id: 'stop',
      instruction: 'Parta o motor (RUN), espere passar de 30 Hz e aperte STOP para observar a rampa de descida.',
      validate: (_s, ui) => ui.smoothStopCompleted,
    },
  ],
  winCondition: (s, ui) => {
    if (s.params.P101 === 6.0 && ui.smoothStopCompleted) {
      return { won: true, progress: 1, message: 'Parada suave com P101 concluída!' };
    }
    return {
      won: false,
      progress: (s.params.P101 === 6.0 ? 0.5 : 0) + (ui.reached30Hz ? 0.25 : 0),
      message: s.params.P101 !== 6.0 ? 'Configure P101 = 6.0s.' : 'Parta (>30 Hz) e aperte STOP.',
    };
  },
  maxScore: 1100,
  parTimeSec: 75,
});
