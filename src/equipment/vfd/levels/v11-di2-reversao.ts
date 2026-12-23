import { createVfdLevel } from './helpers';

export const v11Di2Reversao = createVfdLevel({
  id: 'v11-di2-reversao',
  module: 2,
  order: 11,
  title: 'Sentido de Giro por DI2',
  difficulty: 'INTERMEDIARIO',
  briefing: 'Configure P264 = FWD_REV e teste os dois sentidos de giro fechando DI1 e alternando DI2.',
  conceptSummary: 'Com P264 = FWD_REV, DI2 aberta mantém giro horário (FWD) e DI2 fechada comanda giro anti-horário (REV).',
  initialParams: { P001: 45, P100: 2.0, P101: 2.0, P220: 'REMOTE_DI', P221: 'IHM_KEYS', P264: 'JOG' },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P264', 'P220'],
    showControlTerminals: true,
    di1Label: 'DI1 — RUN/STOP',
    di2Label: 'DI2 — FWD/REV',
  },
  tutorialSteps: [
    {
      id: 'p264',
      instruction: 'Configure P264 = FWD_REV na IHM.',
      validate: (s) => s.params.P264 === 'FWD_REV',
    },
    {
      id: 'both',
      instruction: 'Feche DI1 para girar em FWD, depois feche DI2 para inverter para REV.',
      validate: (_s, ui) => ui.observedFwd && ui.observedRev,
    },
  ],
  winCondition: (s, ui) => {
    if (s.params.P264 === 'FWD_REV' && ui.observedFwd && ui.observedRev) {
      return { won: true, progress: 1, message: 'Reversão via DI2 validada!' };
    }
    return {
      won: false,
      progress: (s.params.P264 === 'FWD_REV' ? 0.34 : 0) + (ui.observedFwd ? 0.33 : 0) + (ui.observedRev ? 0.33 : 0),
      message: s.params.P264 !== 'FWD_REV' ? 'Configure P264 = FWD_REV.' : 'Teste FWD e depois feche DI2 para REV.',
    };
  },
  maxScore: 1300,
  parTimeSec: 100,
});
