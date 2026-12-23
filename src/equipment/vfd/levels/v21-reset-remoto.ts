import { createVfdLevel } from './helpers';

export const v21ResetRemoto = createVfdLevel({
  id: 'v21-reset-remoto',
  module: 3,
  order: 21,
  title: 'Reset de Falha por Borne (DI2)',
  difficulty: 'INTERMEDIARIO',
  briefing: 'A falha OC já foi sanada na rampa. Configure P264 = FAULT_RESET e acione DI2 para resetar sem abrir o painel.',
  conceptSummary: 'Permitir reset externo via DI economiza tempo de parada e evita expor o operador à área energizada do painel.',
  initialParams: { P100: 5.0, P220: 'REMOTE_DI', P264: 'FWD_REV' },
  initialFault: 'OC',
  options: {
    allowParamsEdit: true,
    allowedParams: ['P264'],
    showControlTerminals: true,
    di1Label: 'DI1 — RUN',
    di2Label: 'DI2 — RESET Remoto',
  },
  winCondition: (s) => {
    if (s.params.P264 === 'FAULT_RESET' && s.activeFault === null) {
      return { won: true, progress: 1, message: 'Falha resetada remotamente via DI2!' };
    }
    return {
      won: false,
      progress: (s.params.P264 === 'FAULT_RESET' ? 0.5 : 0) + (s.activeFault === null ? 0.5 : 0),
      message: s.params.P264 !== 'FAULT_RESET' ? 'Configure P264 = FAULT_RESET.' : 'Pulse DI2 para resetar a falha OC.',
    };
  },
  maxScore: 1500,
  parTimeSec: 120,
});
