import type { FoundationLevelDefinition } from '../types';

export const f01OQueECorrente: FoundationLevelDefinition = {
  id: 'f01-o-que-e-corrente',
  module: 1,
  order: 1,
  title: 'O que é Corrente (A)',
  difficulty: 'INICIANTE',
  briefing:
    'Corrente elétrica (Amperes) é o fluxo de água passando dentro do cano. Compare uma lâmpada pequena (0.5 A) com um motor industrial (8.5 A).',
  conceptSummary:
    'Corrente (A) é a quantidade de eletricidade que circula por segundo. Cargas mais pesadas exigem mais Amperes e cabos mais grossos.',
  maxScore: 1000,
  parTimeSec: 45,
  tutorialSteps: [
    {
      instruction:
        'Aumente a carga até 8.5 A para simular um motor industrial puxando corrente pelo cano.',
    },
    {
      instruction:
        'Observe a velocidade das partículas no cano e responda à pergunta rápida.',
    },
  ],
  challenge: {
    kind: 'INTERACTIVE_ANALOGY',
    visualMode: 'CURRENT_FLOW',
    requireInteraction: true,
    sliders: [
      {
        id: 'current',
        label: 'Demanda de Corrente da Carga',
        unit: 'A',
        min: 0.5,
        max: 10,
        step: 0.5,
        initialValue: 0.5,
        accentColor: 'sky',
        hint: '0.5 A = lâmpada pequena • 8.5 A = motor industrial',
      },
    ],
    metrics: [
      {
        id: 'i',
        label: 'Corrente (Fluxo)',
        unit: 'A',
        format: 'fixed1',
        compute: (vals) => vals.current ?? 0.5,
        accentColor: 'sky',
      },
      {
        id: 'cable',
        label: 'Cabo Recomendado',
        unit: 'mm²',
        format: 'fixed1',
        compute: (vals) => ((vals.current ?? 0.5) >= 6 ? 2.5 : 1.5),
        accentColor: 'amber',
      },
      {
        id: 'p',
        label: 'Consumo em 220 V',
        unit: 'W',
        format: 'integer',
        compute: (vals) => Math.round((vals.current ?? 0.5) * 220),
        accentColor: 'emerald',
      },
    ],
    comparisonCards: [
      {
        id: 'lamp',
        title: 'Lâmpada LED / Pequena',
        badge: '0.5 A',
        description: 'Pouca água correndo no cano. Cabo fino dá conta tranquilamente.',
        accentColor: 'emerald',
        metrics: [
          { label: 'Corrente', value: '0.5 A' },
          { label: 'Cabo típico', value: '1.5 mm²' },
        ],
      },
      {
        id: 'motor',
        title: 'Motor Industrial',
        badge: '8.5 A',
        description: 'Muita corrente fluindo ao mesmo tempo. Exige cabo e disjuntor maiores.',
        accentColor: 'amber',
        metrics: [
          { label: 'Corrente', value: '8.5 A' },
          { label: 'Cabo típico', value: '2.5 mm²' },
        ],
      },
    ],
    goalLabel: 'Ajuste o fluxo até 8.5 A ou mais (motor industrial) e responda abaixo.',
    validateGoal: (vals) => {
      const i = vals.current ?? 0;
      const reached = i >= 8.5;
      return {
        reached,
        progress: Math.min(1, i / 8.5),
        feedback: reached
          ? `Perfeito! Em ${i.toFixed(1)} A o fluxo está intenso como um motor industrial.`
          : `Agora está em ${i.toFixed(1)} A. Suba até 8.5 A para comparar com o motor.`,
      };
    },
    quickChecks: [
      {
        id: 'flow',
        label: 'O motor (8.5 A) exige muito mais fluxo no cabo',
        isCorrect: true,
        explanation:
          'Isso mesmo! Quanto maior a corrente em Amperes (A), mais energia flui e mais grosso precisa ser o fio.',
      },
      {
        id: 'same',
        label: 'Lâmpada e motor usam exatamente o mesmo fluxo',
        isCorrect: false,
        explanation:
          'Não: 8.5 A é 17 vezes mais corrente que 0.5 A!',
      },
    ],
  },
};
