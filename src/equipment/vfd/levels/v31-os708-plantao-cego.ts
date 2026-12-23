import { createVfdLevel } from './helpers';

export const v31Os708PlantaoCego = createVfdLevel({
  id: 'v31-os708-plantao-cego',
  module: 4,
  order: 31,
  orderNumber: 'OS #708',
  title: 'Plantão Cego (Desafio Final VFD)',
  difficulty: 'AVANCADO',
  briefing: 'OS #708: Uma falha aleatória (OC, OV, OL, UV ou OH) foi injetada. Leia o código na IHM, corrija a causa raiz, resete e coloque o motor em regime.',
  conceptSummary: 'No plantão industrial real, diagnosticar a causa raiz pelo código de falha economiza horas de máquina parada.',
  initialParams: { P001: 60, P100: 4.0, P101: 5.0, P401: 8.5, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  randomFaultPool: ['OC', 'OV', 'OL', 'UV', 'OH'],
  options: {
    allowParamsEdit: true,
    showControlTerminals: false,
    showMaintenanceActions: true,
  },
  winCondition: (s) => {
    if (s.activeFault === null && s.outputFreqHz >= 30) {
      return { won: true, progress: 1, message: 'Plantão Cego VFD vencido! Motor em regime!' };
    }
    return {
      won: false,
      progress: s.activeFault === null ? 0.65 : 0.2,
      message: s.activeFault
        ? `Falha ativa: ${s.activeFault}. Corrija a causa e dê RESET.`
        : 'Pressione RUN e leve o motor ≥ 30 Hz.',
    };
  },
  maxScore: 2200,
  parTimeSec: 200,
});
