import { createVfdLevel } from './helpers';

export const v29Os706PfFaltaFase = createVfdLevel({
  id: 'v29-os706-pf-falta-fase',
  module: 4,
  order: 29,
  orderNumber: 'OS #706',
  title: 'Falha PF (Falta de Fase)',
  difficulty: 'AVANCADO',
  briefing: 'OS #706: Uma fase da alimentação trifásica caiu (PF). Restabeleça a fase faltante, dê RESET e parta o motor.',
  conceptSummary: 'A falta de fase (PF) sobrecarrega a ponte retificadora de entrada e pode danificar os capacitores do barramento CC.',
  initialParams: { P001: 60, P100: 3.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  initialEnv: { gridPhaseMissing: true },
  initialFault: 'PF',
  options: {
    allowParamsEdit: false,
    showControlTerminals: false,
    showMaintenanceActions: true,
  },
  winCondition: (s) => {
    const okPhase = !s.env.gridPhaseMissing;
    if (okPhase && s.activeFault === null && s.outputFreqHz >= 25) {
      return { won: true, progress: 1, message: 'OS #706 encerrada: alimentação trifásica OK!' };
    }
    return {
      won: false,
      progress: (okPhase ? 0.4 : 0) + (s.activeFault === null ? 0.3 : 0) + (s.outputFreqHz >= 25 ? 0.3 : 0),
      message: !okPhase ? 'Restabeleça a fase faltante.' : s.activeFault ? 'Pressione RESET.' : 'Pressione RUN.',
    };
  },
  maxScore: 1900,
  parTimeSec: 160,
});
