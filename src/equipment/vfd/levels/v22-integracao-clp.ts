import { createVfdLevel } from './helpers';

export const v22IntegracaoClp = createVfdLevel({
  id: 'v22-integracao-clp',
  module: 3,
  order: 22,
  title: 'Integrando CLP → VFD',
  difficulty: 'AVANCADO',
  briefing: 'Configure P220 = REMOTE_DI, P264 = FWD_REV e P221 = AI1_0_10V. Acione DI1, ajuste AI1 ≥ 6.0 V e teste REV via DI2.',
  conceptSummary: 'Na automação real, o CLP envia comandos digitais (DI1 liga, DI2 sentido) e referência analógica (0–10V) ao inversor.',
  initialParams: { P220: 'LOCAL_IHM', P221: 'IHM_KEYS', P264: 'JOG', P100: 2.0, P101: 2.0 },
  initialAi: { AI1: 0 },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P220', 'P221', 'P264'],
    showControlTerminals: true,
    showAi1: true,
    showPlcBanner: true,
    di1Label: 'Saída CLP Q0.0 → DI1 (RUN)',
    di2Label: 'Saída CLP Q0.1 → DI2 (FWD/REV)',
    ai1Label: 'Saída Analógica CLP AQ0 → AI1 (0–10V)',
  },
  winCondition: (s, ui) => {
    const okCfg =
      s.params.P220 === 'REMOTE_DI' &&
      s.params.P221 === 'AI1_0_10V' &&
      s.params.P264 === 'FWD_REV';
    const okAi = s.ai.AI1 >= 6;
    const okRev = ui.observedRev;
    if (okCfg && okAi && okRev) {
      return { won: true, progress: 1, message: 'Integração CLP → VFD concluída!' };
    }
    return {
      won: false,
      progress: (okCfg ? 0.5 : 0) + (okAi ? 0.25 : 0) + (okRev ? 0.25 : 0),
      message: !okCfg
        ? 'Configure P220=REMOTE_DI, P221=AI1_0_10V, P264=FWD_REV.'
        : !okAi
          ? 'Ajuste AI1 ≥ 6.0 V.'
          : 'Feche DI1 e DI2 para validar giro REV.',
    };
  },
  maxScore: 1700,
  parTimeSec: 160,
});
