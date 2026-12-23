import { computeOhmCurrentA } from '../evaluator';
import type { FoundationLevelDefinition } from '../types';

export const f03LeiDeOhmVisual: FoundationLevelDefinition = {
  id: 'f03-lei-de-ohm-visual',
  module: 1,
  order: 3,
  title: 'A Relação V, A e Ω (Lei de Ohm)',
  difficulty: 'INICIANTE',
  briefing:
    'Sem decorar fórmula! Ajuste a Tensão (V) e a Resistência (Ω) para atingir uma corrente alvo exata de 2.0 A (entre 1.9 e 2.1 A).',
  conceptSummary:
    'A Lei de Ohm mostra o equilíbrio do trio: Corrente = Tensão ÷ Resistência (I = V / R). Exemplos fáceis: 24 V ÷ 12 Ω = 2.0 A.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Mexa nos dois controles (V e Ω) até o medidor de Corrente (A) ficar exatamente em 2.0 A (ex.: 24 V e 12 Ω, ou 12 V e 6 Ω).',
    },
  ],
  challenge: {
    kind: 'INTERACTIVE_ANALOGY',
    visualMode: 'OHM_LAW',
    requireInteraction: true,
    sliders: [
      {
        id: 'voltage',
        label: 'Tensão (V)',
        unit: 'V',
        min: 6,
        max: 48,
        step: 6,
        initialValue: 24,
        accentColor: 'amber',
      },
      {
        id: 'resistance',
        label: 'Resistência (Ω)',
        unit: 'Ω',
        min: 4,
        max: 48,
        step: 4,
        initialValue: 24,
        accentColor: 'rose',
      },
    ],
    metrics: [
      {
        id: 'v',
        label: 'Tensão',
        unit: 'V',
        format: 'integer',
        compute: (vals) => vals.voltage ?? 24,
        accentColor: 'amber',
      },
      {
        id: 'r',
        label: 'Resistência',
        unit: 'Ω',
        format: 'integer',
        compute: (vals) => vals.resistance ?? 24,
        accentColor: 'rose',
      },
      {
        id: 'i',
        label: 'Corrente (V ÷ R)',
        unit: 'A',
        format: 'fixed2',
        compute: (vals) => computeOhmCurrentA(vals.voltage ?? 24, vals.resistance ?? 24),
        accentColor: 'sky',
      },
    ],
    goalLabel: 'Alvo: ajuste V e Ω até a corrente ficar em 2.0 A (tolerância ±0.1 A).',
    validateGoal: (vals) => {
      const v = vals.voltage ?? 24;
      const r = vals.resistance ?? 24;
      const i = computeOhmCurrentA(v, r);
      const diff = Math.abs(i - 2.0);
      const reached = diff <= 0.1;
      return {
        reached,
        progress: Math.max(0, 1 - diff / 2.0),
        feedback: reached
          ? `Na mosca! ${v} V ÷ ${r} Ω = ${i.toFixed(2)} A.`
          : i < 2.0
            ? `Corrente em ${i.toFixed(2)} A (baixa). Aumente V ou diminua Ω.`
            : `Corrente em ${i.toFixed(2)} A (alta). Diminua V ou aumente Ω.`,
      };
    },
  },
};
