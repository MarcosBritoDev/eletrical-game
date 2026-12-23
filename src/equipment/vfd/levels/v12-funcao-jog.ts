import { createVfdLevel } from './helpers';

export const v12FuncaoJog = createVfdLevel({
  id: 'v12-funcao-jog',
  module: 2,
  order: 12,
  title: 'Partida por Impulso (JOG)',
  difficulty: 'INTERMEDIARIO',
  briefing: 'Configure P264 = JOG e acione DI2 para girar o motor em baixa velocidade (10 Hz) para alinhamento.',
  conceptSummary: 'A função JOG permite movimentações lentas e pontuais de máquinas e esteiras sem alterar a referência principal.',
  initialParams: { P001: 60, P100: 1.5, P101: 1.5, P220: 'REMOTE_DI', P221: 'IHM_KEYS', P264: 'FWD_REV' },
  initialEnv: { jogFreqHz: 10 },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P264', 'P220'],
    showControlTerminals: true,
    di1Label: 'DI1 — RUN Principal',
    di2Label: 'DI2 — JOG (10 Hz)',
  },
  tutorialSteps: [
    {
      id: 'p264',
      instruction: 'Configure P264 = JOG na IHM.',
      validate: (s) => s.params.P264 === 'JOG',
    },
    {
      id: 'jog',
      instruction: 'Feche DI2 (com DI1 aberta) e observe o motor rodar a 10 Hz.',
      validate: (_s, ui) => ui.jogUsed,
    },
  ],
  winCondition: (s, ui) => {
    if (s.params.P264 === 'JOG' && ui.jogUsed) {
      return { won: true, progress: 1, message: 'Função JOG em 10 Hz testada!' };
    }
    return {
      won: false,
      progress: (s.params.P264 === 'JOG' ? 0.5 : 0) + (ui.jogUsed ? 0.5 : 0),
      message: s.params.P264 !== 'JOG' ? 'Configure P264 = JOG.' : 'Acione DI2 para testar JOG em 10 Hz.',
    };
  },
  maxScore: 1300,
  parTimeSec: 100,
});
