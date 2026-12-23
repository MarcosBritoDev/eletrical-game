import { createVfdLevel } from './helpers';

export const v05PlacaDoMotor = createVfdLevel({
  id: 'v05-placa-do-motor',
  module: 1,
  order: 5,
  title: 'Dados de Placa (P400, P401, P402)',
  difficulty: 'INICIANTE',
  briefing: 'Leia a placa do motor (380V, 8.5A, 60Hz) e parametrize corretamente P400, P401 e P402 no inversor.',
  conceptSummary: 'A proteção térmica eletrônica (OL) e a curva V/f dependem dos dados exatos da placa do motor.',
  initialParams: { P400: 220, P401: 4.5, P402: 50 },
  initialEnv: {
    motorPlate: {
      nominalVoltageV: 380,
      nominalCurrentA: 8.5,
      nominalFreqHz: 60,
      label: 'WEG W22 3CV · 380V · 8.5A · 60Hz · 4P',
    },
  },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P400', 'P401', 'P402'],
    showControlTerminals: false,
  },
  tutorialSteps: [
    {
      id: 'plate',
      instruction: 'Configure P400 = 380V, P401 = 8.5A e P402 = 60Hz de acordo com a placa do motor.',
      validate: (s) => s.params.P400 === 380 && s.params.P401 === 8.5 && s.params.P402 === 60,
    },
  ],
  winCondition: (s) => {
    const okV = s.params.P400 === 380;
    const okI = Math.abs(s.params.P401 - 8.5) < 0.05;
    const okF = s.params.P402 === 60;
    if (okV && okI && okF) {
      return { won: true, progress: 1, message: 'Dados de placa parametrizados!' };
    }
    return {
      won: false,
      progress: ((okV ? 1 : 0) + (okI ? 1 : 0) + (okF ? 1 : 0)) / 3,
      message: 'Ajuste P400=380V, P401=8.5A e P402=60Hz.',
    };
  },
  maxScore: 1100,
  parTimeSec: 75,
});
