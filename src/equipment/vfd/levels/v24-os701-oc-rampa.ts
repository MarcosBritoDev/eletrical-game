import { createVfdLevel } from './helpers';

export const v24Os701OcRampa = createVfdLevel({
  id: 'v24-os701-oc-rampa',
  module: 4,
  order: 24,
  orderNumber: 'OS #701',
  title: 'Falha OC na Partida',
  difficulty: 'AVANCADO',
  briefing: 'OS #701: Inversor desarma com OC na partida. P100 está em 0.5s (curto demais). Aumente P100 ≥ 4.0s, pressione RESET e parta o motor.',
  conceptSummary: 'Sobrecorrente (OC) na partida quase sempre indica rampa P100 curta demais para a carga ou rotor travado.',
  initialParams: { P001: 60, P100: 0.5, P101: 5.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  initialFault: 'OC',
  options: {
    allowParamsEdit: true,
    allowedParams: ['P100'],
    showControlTerminals: false,
  },
  winCondition: (s) => {
    if (s.params.P100 >= 4.0 && s.activeFault === null && s.outputFreqHz >= 30) {
      return { won: true, progress: 1, message: 'OS #701 encerrada: OC corrigida!' };
    }
    return {
      won: false,
      progress: (s.params.P100 >= 4.0 ? 0.4 : 0) + (s.activeFault === null ? 0.3 : 0) + (s.outputFreqHz >= 30 ? 0.3 : 0),
      message: s.params.P100 < 4.0 ? 'Aumente P100 ≥ 4.0 s.' : s.activeFault ? 'Pressione RESET.' : 'Pressione RUN (>30 Hz).',
    };
  },
  maxScore: 1700,
  parTimeSec: 140,
});
