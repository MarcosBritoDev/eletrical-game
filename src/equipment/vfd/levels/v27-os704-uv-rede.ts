import { createVfdLevel } from './helpers';

export const v27Os704UvRede = createVfdLevel({
  id: 'v27-os704-uv-rede',
  module: 4,
  order: 27,
  orderNumber: 'OS #704',
  title: 'Falha UV (Subtensão)',
  difficulty: 'AVANCADO',
  briefing: 'OS #704: Queda de tensão na rede (280V). Restabeleça a rede nominal (380V) nas ações de manutenção, resete e religue.',
  conceptSummary: 'Subtensão (UV) protege o barramento CC e os capacitores quando a alimentação CA cai abaixo do limite seguro.',
  initialParams: { P001: 60, P100: 3.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  initialEnv: { gridVoltageV: 280, nominalGridVoltageV: 380 },
  initialFault: 'UV',
  options: {
    allowParamsEdit: false,
    showControlTerminals: false,
    showMaintenanceActions: true,
  },
  winCondition: (s) => {
    const okGrid = s.env.gridVoltageV >= 360;
    if (okGrid && s.activeFault === null && s.outputFreqHz >= 25) {
      return { won: true, progress: 1, message: 'OS #704 encerrada: rede restabelecida!' };
    }
    return {
      won: false,
      progress: (okGrid ? 0.4 : 0) + (s.activeFault === null ? 0.3 : 0) + (s.outputFreqHz >= 25 ? 0.3 : 0),
      message: !okGrid ? 'Restaure a tensão nominal da rede.' : s.activeFault ? 'Pressione RESET.' : 'Pressione RUN.',
    };
  },
  maxScore: 1800,
  parTimeSec: 150,
});
