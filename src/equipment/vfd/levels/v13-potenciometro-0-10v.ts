import { createVfdLevel } from './helpers';

export const v13Potenciometro010V = createVfdLevel({
  id: 'v13-potenciometro-0-10v',
  module: 2,
  order: 13,
  title: 'Referência Analógica 0–10 V (AI1)',
  difficulty: 'INTERMEDIARIO',
  briefing: 'Configure P221 = AI1_0_10V e ajuste o potenciômetro AI1 para 5.0 V (metade da escala = 30 Hz).',
  conceptSummary: 'O sinal 0–10V varia linearmente a frequência entre P133 (mínima) e P134 (máxima).',
  initialParams: { P001: 60, P133: 0, P134: 60, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  initialAi: { AI1: 0 },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P221', 'P133', 'P134'],
    showControlTerminals: true,
    showAi1: true,
    ai1Label: 'Potenciômetro AI1 (0–10 V)',
  },
  tutorialSteps: [
    {
      id: 'p221',
      instruction: 'Configure P221 = AI1_0_10V para o inversor ler o potenciômetro.',
      validate: (s) => s.params.P221 === 'AI1_0_10V',
    },
    {
      id: 'pot',
      instruction: 'Ajuste AI1 para 5.0 V e ligue o inversor (RUN) para atingir 30 Hz.',
      validate: (s) => Math.abs(s.ai.AI1 - 5) <= 0.3 && Math.abs(s.targetFreqHz - 30) <= 1.5,
    },
  ],
  winCondition: (s) => {
    const okSrc = s.params.P221 === 'AI1_0_10V';
    const okV = Math.abs(s.ai.AI1 - 5) <= 0.3;
    const okF = Math.abs(s.targetFreqHz - 30) <= 1.5;
    if (okSrc && okV && okF) {
      return { won: true, progress: 1, message: 'Referência AI1 5.0 V = 30 Hz calibrada!' };
    }
    return {
      won: false,
      progress: (okSrc ? 0.4 : 0) + (okV ? 0.4 : 0) + (okF ? 0.2 : 0),
      message: !okSrc ? 'Configure P221 = AI1_0_10V.' : 'Ajuste AI1 para 5.0 V (30 Hz).',
    };
  },
  maxScore: 1400,
  parTimeSec: 120,
});
