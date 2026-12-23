import { createVfdLevel } from './helpers';

export const v30Os707GfFugaTerra = createVfdLevel({
  id: 'v30-os707-gf-fuga-terra',
  module: 4,
  order: 30,
  orderNumber: 'OS #707',
  title: 'Falha GF (Fuga à Terra)',
  difficulty: 'AVANCADO',
  briefing: 'OS #707: Cabo/motor com isolação danificada (GF). Isole e substitua o motor defeituoso antes de dar RESET.',
  conceptSummary: 'Nunca dê RESET repetidamente em falha GF: a fuga à terra pode queimar os IGBTs e gerar risco de choque elétrico.',
  initialParams: { P001: 60, P100: 3.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  initialEnv: { groundFaultPresent: true },
  initialFault: 'GF',
  options: {
    allowParamsEdit: false,
    showControlTerminals: false,
    showMaintenanceActions: true,
  },
  winCondition: (s) => {
    const okMotor = !s.env.groundFaultPresent;
    if (okMotor && s.activeFault === null && s.outputFreqHz >= 25) {
      return { won: true, progress: 1, message: 'OS #707 encerrada: motor substituído com segurança!' };
    }
    return {
      won: false,
      progress: (okMotor ? 0.45 : 0) + (s.activeFault === null ? 0.25 : 0) + (s.outputFreqHz >= 25 ? 0.3 : 0),
      message: !okMotor ? 'Substitua/isole o motor com fuga à terra.' : s.activeFault ? 'Pressione RESET.' : 'Pressione RUN.',
    };
  },
  maxScore: 2000,
  parTimeSec: 180,
});
