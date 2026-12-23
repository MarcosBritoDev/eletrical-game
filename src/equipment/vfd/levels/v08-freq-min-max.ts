import { createVfdLevel } from './helpers';

export const v08FreqMinMax = createVfdLevel({
  id: 'v08-freq-min-max',
  module: 1,
  order: 8,
  title: 'Limites de Velocidade (P133 / P134)',
  difficulty: 'INICIANTE',
  briefing: 'Trave a bomba para operar apenas entre 20 Hz (mínima) e 50 Hz (máxima) ajustando P133 e P134.',
  conceptSummary: 'P133 protege o motor de baixa ventilação e evita cavitação; P134 impede sobrevelocidade indesejada.',
  initialParams: { P001: 60, P133: 0, P134: 60, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P133', 'P134', 'P001'],
    showControlTerminals: false,
  },
  tutorialSteps: [
    {
      id: 'limits',
      instruction: 'Configure P133 = 20 Hz e P134 = 50 Hz na IHM.',
      validate: (s) => s.params.P133 === 20 && s.params.P134 === 50,
    },
  ],
  winCondition: (s) => {
    const okMin = s.params.P133 === 20;
    const okMax = s.params.P134 === 50;
    if (okMin && okMax) {
      return { won: true, progress: 1, message: 'Limites P133=20 Hz e P134=50 Hz aplicados!' };
    }
    return {
      won: false,
      progress: (okMin ? 0.5 : 0) + (okMax ? 0.5 : 0),
      message: 'Configure P133 = 20 Hz e P134 = 50 Hz.',
    };
  },
  maxScore: 1200,
  parTimeSec: 90,
});
