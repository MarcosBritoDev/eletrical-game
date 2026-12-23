import { computeOhmCurrentA } from '../evaluator';
import type { FoundationLevelDefinition } from '../types';

export const f00OQueETensao: FoundationLevelDefinition = {
  id: 'f00-o-que-e-tensao',
  module: 1,
  order: 0,
  title: 'O que é Tensão (V)',
  difficulty: 'INICIANTE',
  briefing:
    'Pense na tensão elétrica (Volts) como a altura de uma caixa d’água: quanto mais alta, maior a pressão para empurrar a eletricidade.',
  conceptSummary:
    'Tensão (V) é a "pressão elétrica" que empurra os elétrons pelo fio. Sem diferença de tensão, nada se move.',
  maxScore: 1000,
  parTimeSec: 45,
  tutorialSteps: [
    {
      instruction:
        'Arraste o controle de Tensão (V) até pelo menos 220 V para ver a pressão aumentar e a lâmpada brilhar forte.',
    },
    {
      instruction:
        'Agora responda abaixo o que a tensão (V) representa na analogia da caixa d’água.',
    },
  ],
  challenge: {
    kind: 'INTERACTIVE_ANALOGY',
    visualMode: 'WATER_TANK',
    requireInteraction: true,
    sliders: [
      {
        id: 'voltage',
        label: 'Altura da Caixa / Tensão',
        unit: 'V',
        min: 0,
        max: 240,
        step: 10,
        initialValue: 60,
        accentColor: 'amber',
        hint: 'Mais altura = mais Volts = mais brilho na lâmpada',
      },
    ],
    metrics: [
      {
        id: 'v',
        label: 'Tensão (Pressão)',
        unit: 'V',
        format: 'integer',
        compute: (vals) => vals.voltage ?? 0,
        accentColor: 'amber',
      },
      {
        id: 'i',
        label: 'Corrente Estimada',
        unit: 'A',
        format: 'fixed2',
        compute: (vals) => computeOhmCurrentA(vals.voltage ?? 0, 100),
        accentColor: 'sky',
      },
      {
        id: 'b',
        label: 'Brilho da Lâmpada',
        unit: '%',
        format: 'integer',
        compute: (vals) => Math.round(((vals.voltage ?? 0) / 240) * 100),
        accentColor: 'emerald',
      },
    ],
    goalLabel: 'Aumente a pressão até 220 V ou mais e confirme o conceito.',
    validateGoal: (vals) => {
      const v = vals.voltage ?? 0;
      const reached = v >= 220;
      return {
        reached,
        progress: Math.min(1, v / 220),
        feedback: reached
          ? `Ótimo! Em ${v} V a pressão elétrica está alta e a lâmpada brilha forte.`
          : `Você está em ${v} V. Suba o controle até pelo menos 220 V para testar a pressão alta.`,
      };
    },
    quickChecks: [
      {
        id: 'pressure',
        label: 'A pressão/altura que empurra a eletricidade',
        isCorrect: true,
        explanation:
          'Exato! Tensão em Volts (V) é a diferença de potencial (pressão) que empurra a corrente no circuito.',
      },
      {
        id: 'obstacle',
        label: 'O aperto no cano que segura a água',
        isCorrect: false,
        explanation:
          'O aperto no cano é a Resistência (Ω). A tensão (V) é a altura/pressão da caixa d’água.',
      },
    ],
  },
};
