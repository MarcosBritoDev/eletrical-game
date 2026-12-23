import { createVfdLevel } from './helpers';

export const v20EscalaProcesso = createVfdLevel({
  id: 'v20-escala-processo',
  module: 3,
  order: 20,
  title: 'Bomba com Pressostato 4–20 mA',
  difficulty: 'INTERMEDIARIO',
  briefing: 'Configure P133 = 25 Hz, P134 = 60 Hz, P221 = AI2_4_20MA e teste o transmissor em 12 mA (42.5 Hz).',
  conceptSummary: 'O escalonamento de P133–P134 garante que 4 mA mantenha a bomba no mínimo operacional (25 Hz) e 20 mA entregue vazão máxima (60 Hz).',
  initialParams: { P133: 0, P134: 50, P221: 'IHM_KEYS', P220: 'LOCAL_IHM' },
  initialAi: { AI2: 4 },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P133', 'P134', 'P221'],
    showControlTerminals: true,
    showAi2: true,
    ai2Label: 'Pressostato / Transmissor (4–20 mA)',
  },
  winCondition: (s) => {
    const okCfg = s.params.P133 === 25 && s.params.P134 === 60 && s.params.P221 === 'AI2_4_20MA';
    const okTarget = Math.abs(s.targetFreqHz - 42.5) <= 1.5;
    if (okCfg && okTarget) {
      return { won: true, progress: 1, message: 'Bomba escalonada 25–60 Hz via 4–20 mA!' };
    }
    return {
      won: false,
      progress: (okCfg ? 0.65 : 0) + (okTarget ? 0.35 : 0),
      message: !okCfg ? 'Configure P133=25, P134=60 e P221=AI2_4_20MA.' : 'Posicione AI2 em 12 mA (42.5 Hz).',
    };
  },
  maxScore: 1600,
  parTimeSec: 140,
});
