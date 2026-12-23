import { createVfdLevel } from './helpers';

export const v14Sinal420Ma = createVfdLevel({
  id: 'v14-sinal-4-20ma',
  module: 2,
  order: 14,
  title: 'Referência Analógica 4–20 mA (AI2)',
  difficulty: 'INTERMEDIARIO',
  briefing: 'Configure P221 = AI2_4_20MA e posicione o sinal em 12 mA (50% da faixa P133–P134).',
  conceptSummary: 'O loop de corrente 4–20mA é imune a ruídos e permite detectar fio rompido (0 mA).',
  initialParams: { P001: 60, P133: 0, P134: 60, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  initialAi: { AI2: 4 },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P221', 'P133', 'P134'],
    showControlTerminals: true,
    showAi2: true,
    ai2Label: 'Transmissor AI2 (4–20 mA)',
  },
  tutorialSteps: [
    {
      id: 'p221',
      instruction: 'Configure P221 = AI2_4_20MA na IHM.',
      validate: (s) => s.params.P221 === 'AI2_4_20MA',
    },
    {
      id: 'ma',
      instruction: 'Ajuste o transmissor AI2 para 12 mA (50% da faixa = 30 Hz).',
      validate: (s) => Math.abs(s.ai.AI2 - 12) <= 0.5 && Math.abs(s.targetFreqHz - 30) <= 1.5,
    },
  ],
  winCondition: (s) => {
    const okSrc = s.params.P221 === 'AI2_4_20MA';
    const okMa = Math.abs(s.ai.AI2 - 12) <= 0.5;
    if (okSrc && okMa) {
      return { won: true, progress: 1, message: 'Sinal 4–20 mA em 12 mA (50%) validado!' };
    }
    return {
      won: false,
      progress: (okSrc ? 0.5 : 0) + (okMa ? 0.5 : 0),
      message: !okSrc ? 'Configure P221 = AI2_4_20MA.' : 'Ajuste AI2 para 12 mA.',
    };
  },
  maxScore: 1400,
  parTimeSec: 120,
});
