import { computePowerCv, computePowerW } from '../evaluator';
import type { FoundationLevelDefinition } from '../types';

export const f05PotenciaEConsumo: FoundationLevelDefinition = {
  id: 'f05-potencia-e-consumo',
  module: 1,
  order: 5,
  title: 'Potência (W e CV)',
  difficulty: 'INICIANTE',
  briefing:
    'Por que um chuveiro ou motor precisa de disjuntor e cabo muito maiores que uma lâmpada LED? Porque potência (W ou CV) = Tensão × Corrente.',
  conceptSummary:
    'Potência mede o "esforço" elétrico em Watts (W). Em motores, usamos CV (1 CV ≈ 735,5 W). Quanto maior a potência, maior a corrente.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Aumente a corrente da carga até ultrapassar 3500 W (como um chuveiro ou motor de 5 CV) e veja o CV equivalente.',
    },
  ],
  challenge: {
    kind: 'INTERACTIVE_ANALOGY',
    visualMode: 'POWER_LOADS',
    requireInteraction: true,
    sliders: [
      {
        id: 'current',
        label: 'Corrente da Carga (em 220 V)',
        unit: 'A',
        min: 1,
        max: 25,
        step: 1,
        initialValue: 1,
        accentColor: 'emerald',
        hint: 'LED = ~0.1 A • Motor 5 CV ≈ 17 A • Chuveiro ≈ 25 A',
      },
    ],
    metrics: [
      {
        id: 'w',
        label: 'Potência (W)',
        unit: 'W',
        format: 'integer',
        compute: (vals) => computePowerW(220, vals.current ?? 1),
        accentColor: 'amber',
      },
      {
        id: 'cv',
        label: 'Equivalente em CV',
        unit: 'CV',
        format: 'fixed1',
        compute: (vals) => computePowerCv(computePowerW(220, vals.current ?? 1)),
        accentColor: 'emerald',
      },
      {
        id: 'i',
        label: 'Corrente Puxada',
        unit: 'A',
        format: 'integer',
        compute: (vals) => vals.current ?? 1,
        accentColor: 'sky',
      },
    ],
    comparisonCards: [
      {
        id: 'led',
        title: 'Lâmpada LED',
        badge: '15 W',
        description: 'Puxa pouquíssima corrente. Funciona em cabo fino sem esquentar.',
        accentColor: 'emerald',
        metrics: [
          { label: 'Potência', value: '15 W' },
          { label: 'Corrente (220 V)', value: '0.07 A' },
        ],
      },
      {
        id: 'heavy',
        title: 'Chuveiro / Motor 5 CV',
        badge: '3700–5500 W',
        description: 'Puxa muita corrente! Exige disjuntor e cabo mais grossos para não aquecer.',
        accentColor: 'rose',
        metrics: [
          { label: 'Potência', value: '5.5 kW' },
          { label: 'Corrente (220 V)', value: '25 A' },
        ],
      },
    ],
    goalLabel: 'Atingir pelo menos 3500 W (aprox. 4.8 CV) e responder à pergunta rápida.',
    validateGoal: (vals) => {
      const w = computePowerW(220, vals.current ?? 1);
      const reached = w >= 3500;
      return {
        reached,
        progress: Math.min(1, w / 3500),
        feedback: reached
          ? `Excelente! ${Math.round(w)} W equivale a ${computePowerCv(w).toFixed(1)} CV.`
          : `Agora está em ${Math.round(w)} W. Aumente a corrente para passar de 3500 W.`,
      };
    },
    quickChecks: [
      {
        id: 'bigger-breaker',
        label: 'Cargas de alta potência puxam mais A e exigem cabos/disjuntores maiores',
        isCorrect: true,
        explanation:
          'Correto! Cabo fino com muita corrente esquenta demais e pode derreter a isolação.',
      },
      {
        id: 'same-wire',
        label: 'Qualquer fio fino serve para ligar um chuveiro ou motor de 5 CV',
        isCorrect: false,
        explanation:
          'Perigo de incêndio! Mais potência (W) significa mais corrente (A) e exige bitola maior.',
      },
    ],
  },
};
