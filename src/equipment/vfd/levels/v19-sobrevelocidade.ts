import { createVfdLevel } from './helpers';

export const v19Sobrevelocidade = createVfdLevel({
  id: 'v19-sobrevelocidade',
  module: 3,
  order: 19,
  title: 'Operando Acima de 60 Hz',
  difficulty: 'INTERMEDIARIO',
  briefing: 'Ajuste P134 = 75 Hz e P001 = 75 Hz (limite mecânico seguro) e acelere o motor até 75 Hz.',
  conceptSummary: 'Inversores permitem operar acima de 60 Hz (região de enfraquecimento de campo), mas exigem atenção ao limite mecânico dos rolamentos.',
  initialParams: { P001: 60, P133: 0, P134: 60, P100: 2.5, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  initialEnv: { maxSafeFreqHz: 75 },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P134', 'P001'],
    showControlTerminals: false,
  },
  winCondition: (s) => {
    if (s.params.P134 === 75 && s.outputFreqHz >= 72) {
      return { won: true, progress: 1, message: 'Operação segura em 75 Hz validada!' };
    }
    return {
      won: false,
      progress: (s.params.P134 === 75 ? 0.5 : 0) + (s.outputFreqHz > 60 ? 0.35 : 0),
      message: s.params.P134 !== 75 ? 'Configure P134 = 75 Hz.' : 'Ajuste P001 = 75 Hz e pressione RUN.',
    };
  },
  maxScore: 1500,
  parTimeSec: 130,
});
