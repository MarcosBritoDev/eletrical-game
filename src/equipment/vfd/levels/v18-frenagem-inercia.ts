import { createVfdLevel } from './helpers';

export const v18FrenagemInercia = createVfdLevel({
  id: 'v18-frenagem-inercia',
  module: 3,
  order: 18,
  title: 'Carga Pesada e Frenagem Segura',
  difficulty: 'INTERMEDIARIO',
  briefing: 'O volante de inércia exige desaceleração suave. Ajuste P101 ≥ 8.0s, acelere acima de 30 Hz e pare sem disparar OV.',
  conceptSummary: 'Cargas com alta inércia devolvem energia ao barramento CC na frenagem; rampas maiores dissipam essa energia com segurança.',
  initialParams: { P001: 60, P100: 4.0, P101: 1.5, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  initialEnv: { inertiaFactor: 2.4, loadFactor: 1.1 },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P101', 'P100'],
    showControlTerminals: false,
  },
  winCondition: (s, ui) => {
    if (s.params.P101 >= 8.0 && ui.smoothStopCompleted && !s.faultHistory.includes('OV')) {
      return { won: true, progress: 1, message: 'Volante freado sem sobretensão CC!' };
    }
    return {
      won: false,
      progress: (s.params.P101 >= 8.0 ? 0.5 : 0) + (ui.reached30Hz ? 0.25 : 0),
      message: s.params.P101 < 8.0 ? 'Ajuste P101 ≥ 8.0 s antes de frear.' : 'Parta (>30 Hz) e pressione STOP.',
    };
  },
  maxScore: 1500,
  parTimeSec: 130,
});
