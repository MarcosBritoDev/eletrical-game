import { createVfdLevel } from './helpers';

export const v02SentidoDeGiro = createVfdLevel({
  id: 'v02-sentido-de-giro',
  module: 0,
  order: 2,
  title: 'Invertendo o Giro sem Contatores',
  difficulty: 'INICIANTE',
  briefing: 'Parta o motor em FWD, depois pressione FWD/REV na IHM para desacelerar, cruzar zero e girar no sentido reverso (REV).',
  conceptSummary: 'O inversor inverte a sequência de fases eletronicamente — sem precisar de dois contatores de reversão nem intertravamento mecânico.',
  initialParams: { P001: 40, P100: 2.0, P101: 2.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  options: {
    allowParamsEdit: false,
    showControlTerminals: false,
  },
  tutorialSteps: [
    {
      id: 'fwd',
      instruction: 'Pressione RUN para girar o motor no sentido horário (FWD).',
      validate: (_s, ui) => ui.observedFwd,
    },
    {
      id: 'rev',
      instruction: 'Com o motor girando, aperte FWD/REV na IHM e observe o giro inverter suavemente.',
      validate: (_s, ui) => ui.observedRev,
    },
  ],
  winCondition: (_s, ui) => {
    if (ui.observedFwd && ui.observedRev) {
      return { won: true, progress: 1, message: 'Reversão eletrônica concluída!' };
    }
    return {
      won: false,
      progress: (ui.observedFwd ? 0.5 : 0) + (ui.observedRev ? 0.5 : 0),
      message: !ui.observedFwd ? 'Parta em FWD.' : 'Pressione FWD/REV e aguarde girar em REV.',
    };
  },
  maxScore: 1000,
  parTimeSec: 45,
});
