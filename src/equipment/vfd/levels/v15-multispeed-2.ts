import { createVfdLevel } from './helpers';

export const v15Multispeed2 = createVfdLevel({
  id: 'v15-multispeed-2',
  module: 2,
  order: 15,
  title: 'Multispeed (2 Velocidades Fixas)',
  difficulty: 'INTERMEDIARIO',
  briefing: 'Configure P221 = MULTISPEED e selecione 20 Hz e 60 Hz combinando DI1 (RUN) e DI2 (MS1).',
  conceptSummary: 'No modo Multispeed, entradas digitais selecionam velocidades pré-programadas sem precisar de sinal analógico.',
  initialParams: { P220: 'REMOTE_DI', P221: 'IHM_KEYS', P264: 'MS1', P100: 1.5, P101: 1.5 },
  initialEnv: { multispeedHz: [20, 60, 40, 50] },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P221', 'P264', 'P220'],
    showControlTerminals: true,
    di1Label: 'DI1 — RUN',
    di2Label: 'DI2 — MS1 (20/60 Hz)',
  },
  tutorialSteps: [
    {
      id: 'cfg',
      instruction: 'Configure P221 = MULTISPEED e P264 = MS1.',
      validate: (s) => s.params.P221 === 'MULTISPEED' && s.params.P264 === 'MS1',
    },
    {
      id: 'test',
      instruction: 'Feche DI1 para rodar em 20 Hz, depois feche DI2 para subir a 60 Hz.',
      validate: (_s, ui) => ui.testedMsIndices.includes(0) && ui.testedMsIndices.includes(1),
    },
  ],
  winCondition: (s, ui) => {
    const okCfg = s.params.P221 === 'MULTISPEED' && s.params.P264 === 'MS1';
    const ok0 = ui.testedMsIndices.includes(0);
    const ok1 = ui.testedMsIndices.includes(1);
    if (okCfg && ok0 && ok1) {
      return { won: true, progress: 1, message: 'Multispeed 2 velocidades concluído!' };
    }
    return {
      won: false,
      progress: (okCfg ? 0.34 : 0) + (ok0 ? 0.33 : 0) + (ok1 ? 0.33 : 0),
      message: !okCfg ? 'Configure P221 = MULTISPEED e P264 = MS1.' : 'Teste DI2=OFF (20 Hz) e DI2=ON (60 Hz) com DI1 ligada.',
    };
  },
  maxScore: 1500,
  parTimeSec: 130,
});
