import { createVfdLevel } from './helpers';

export const v25Os702OvFrenagem = createVfdLevel({
  id: 'v25-os702-ov-frenagem',
  module: 4,
  order: 25,
  orderNumber: 'OS #702',
  title: 'Falha OV na Parada',
  difficulty: 'AVANCADO',
  briefing: 'OS #702: Falha OV ao frear carga pesada. P101 está em 0.5s. Aumente P101 ≥ 6.0s, pressione RESET e opere o motor.',
  conceptSummary: 'Sobretensão no barramento CC (OV) acontece quando o motor regenera energia rápido demais em desaceleração brusca.',
  initialParams: { P001: 60, P100: 4.0, P101: 0.5, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  initialEnv: { inertiaFactor: 2.6 },
  initialFault: 'OV',
  options: {
    allowParamsEdit: true,
    allowedParams: ['P101'],
    showControlTerminals: false,
  },
  winCondition: (s) => {
    if (s.params.P101 >= 6.0 && s.activeFault === null && s.outputFreqHz >= 25) {
      return { won: true, progress: 1, message: 'OS #702 encerrada: OV corrigida!' };
    }
    return {
      won: false,
      progress: (s.params.P101 >= 6.0 ? 0.4 : 0) + (s.activeFault === null ? 0.3 : 0) + (s.outputFreqHz >= 25 ? 0.3 : 0),
      message: s.params.P101 < 6.0 ? 'Aumente P101 ≥ 6.0 s.' : s.activeFault ? 'Pressione RESET.' : 'Pressione RUN (>25 Hz).',
    };
  },
  maxScore: 1700,
  parTimeSec: 140,
});
