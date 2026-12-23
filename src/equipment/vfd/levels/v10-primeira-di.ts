import { createVfdLevel } from './helpers';

export const v10PrimeiraDi = createVfdLevel({
  id: 'v10-primeira-di',
  module: 1,
  order: 10,
  title: 'Partida por Borne (DI1)',
  difficulty: 'INICIANTE',
  briefing: 'Configure P220 = REMOTE_DI e acione o motor fechando a entrada digital DI1 na barra de bornes.',
  conceptSummary: 'No modo remoto, DI1 (P263 = RUN_STOP) funciona como comando de partida/parada externo.',
  initialParams: { P001: 50, P100: 2.5, P220: 'LOCAL_IHM', P221: 'IHM_KEYS', P263: 'RUN_STOP' },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P220', 'P263'],
    showControlTerminals: true,
    di1Label: 'S1 — RUN/STOP Remoto',
  },
  tutorialSteps: [
    {
      id: 'p220',
      instruction: 'Configure P220 = REMOTE_DI.',
      validate: (s) => s.params.P220 === 'REMOTE_DI',
    },
    {
      id: 'di1',
      instruction: 'Feche o borne DI1 para ligar o motor remotamente.',
      validate: (s) => s.di.DI1 && s.outputFreqHz >= 30,
    },
  ],
  winCondition: (s) => {
    if (s.params.P220 === 'REMOTE_DI' && s.di.DI1 && s.outputFreqHz >= 40) {
      return { won: true, progress: 1, message: 'Partida remota via DI1 confirmada!' };
    }
    return {
      won: false,
      progress: (s.params.P220 === 'REMOTE_DI' ? 0.5 : 0) + (s.di.DI1 ? 0.35 : 0),
      message: s.params.P220 !== 'REMOTE_DI' ? 'Configure P220 = REMOTE_DI.' : 'Feche DI1 e aguarde o motor acelerar.',
    };
  },
  maxScore: 1200,
  parTimeSec: 90,
});
