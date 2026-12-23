import { createVfdLevel } from './helpers';

export const v26Os703OlCorrente = createVfdLevel({
  id: 'v26-os703-ol-corrente',
  module: 4,
  order: 26,
  orderNumber: 'OS #703',
  title: 'Falha OL (Sobrecarga Falsa)',
  difficulty: 'AVANCADO',
  briefing: 'OS #703: O inversor dispara OL mesmo com carga normal. P401 está muito abaixo da placa (8.5A). Corrija P401 = 8.5A e resete.',
  conceptSummary: 'Se P401 estiver menor que a corrente real do motor, a proteção térmica dispara falsamente (OL).',
  initialParams: { P001: 60, P401: 3.5, P100: 4.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  initialEnv: { motorPlate: { nominalCurrentA: 8.5, nominalVoltageV: 380, nominalFreqHz: 60 } },
  initialFault: 'OL',
  options: {
    allowParamsEdit: true,
    allowedParams: ['P401'],
    showControlTerminals: false,
  },
  winCondition: (s) => {
    if (s.params.P401 >= 8.0 && s.activeFault === null && s.outputFreqHz >= 30) {
      return { won: true, progress: 1, message: 'OS #703 encerrada: P401 corrigido!' };
    }
    return {
      won: false,
      progress: (s.params.P401 >= 8.0 ? 0.4 : 0) + (s.activeFault === null ? 0.3 : 0) + (s.outputFreqHz >= 30 ? 0.3 : 0),
      message: s.params.P401 < 8.0 ? 'Ajuste P401 para 8.5 A.' : s.activeFault ? 'Pressione RESET.' : 'Pressione RUN (>30 Hz).',
    };
  },
  maxScore: 1800,
  parTimeSec: 150,
});
