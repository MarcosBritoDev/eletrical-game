import { computeOhmCurrentA } from '../evaluator';
import type { FoundationLevelDefinition } from '../types';

export const f02OQueEResistencia: FoundationLevelDefinition = {
  id: 'f02-o-que-e-resistencia',
  module: 1,
  order: 2,
  title: 'O que é Resistência (Ω)',
  difficulty: 'INICIANTE',
  briefing:
    'Resistência elétrica (Ohms) funciona como um registro fechando o cano: quanto mais apertado, menos corrente consegue passar.',
  conceptSummary:
    'A resistência (Ω) dificulta a passagem da corrente elétrica. Aumentar Ω com a mesma tensão faz A diminuir.',
  maxScore: 1000,
  parTimeSec: 45,
  tutorialSteps: [
    {
      instruction:
        'Com a tensão fixa em 24 V, feche o registro aumentando a Resistência (Ω) até pelo menos 100 Ω.',
    },
    {
      instruction:
        'Repare como a corrente (A) cai quando a resistência sobe e responda ao teste rápido.',
    },
  ],
  challenge: {
    kind: 'INTERACTIVE_ANALOGY',
    visualMode: 'RESISTANCE_VALVE',
    requireInteraction: true,
    sliders: [
      {
        id: 'resistance',
        label: 'Aperto do Registro / Resistência',
        unit: 'Ω',
        min: 10,
        max: 120,
        step: 10,
        initialValue: 10,
        accentColor: 'rose',
        hint: 'Tensão fixa em 24 V (fonte industrial)',
      },
    ],
    metrics: [
      {
        id: 'v',
        label: 'Tensão Fixa',
        unit: 'V',
        format: 'integer',
        compute: () => 24,
        accentColor: 'amber',
      },
      {
        id: 'r',
        label: 'Resistência (Registro)',
        unit: 'Ω',
        format: 'integer',
        compute: (vals) => vals.resistance ?? 10,
        accentColor: 'rose',
      },
      {
        id: 'i',
        label: 'Corrente Resultante',
        unit: 'A',
        format: 'fixed2',
        compute: (vals) => computeOhmCurrentA(24, vals.resistance ?? 10),
        accentColor: 'sky',
      },
    ],
    goalLabel: 'Aumente a resistência até 100 Ω ou mais para ver a corrente cair.',
    validateGoal: (vals) => {
      const r = vals.resistance ?? 10;
      const reached = r >= 100;
      const i = computeOhmCurrentA(24, r);
      return {
        reached,
        progress: Math.min(1, r / 100),
        feedback: reached
          ? `Muito bem! Com ${r} Ω a corrente caiu para ${i.toFixed(2)} A.`
          : `Resistência em ${r} Ω (corrente: ${i.toFixed(2)} A). Feche mais o registro até 100 Ω.`,
      };
    },
    quickChecks: [
      {
        id: 'drops',
        label: 'A corrente (A) diminui',
        isCorrect: true,
        explanation:
          'Correto! Quanto maior a resistência (Ω), mais difícil passar corrente, então A diminui.',
      },
      {
        id: 'rises',
        label: 'A corrente (A) aumenta',
        isCorrect: false,
        explanation:
          'Ao fechar o registro do cano, menos água passa. Mais Ω significa menos A!',
      },
    ],
  },
};
