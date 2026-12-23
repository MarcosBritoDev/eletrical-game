import type { FoundationLevelDefinition } from '../types';

export const f08MonofasicoVsTrifasico: FoundationLevelDefinition = {
  id: 'f08-monofasico-vs-trifasico',
  module: 2,
  order: 8,
  title: 'Monofásico (220 V) x Trifásico (380 V)',
  difficulty: 'INICIANTE',
  briefing:
    'Compare a ligação simples de uma lâmpada ou tomada (R + N) com a ligação de força de um motor industrial (R + S + T).',
  conceptSummary:
    'Monofásico usa 1 fase + neutro (220 V). Trifásico usa 3 fases defasadas (R, S, T — 380 V), entregando mais força e eficiência para motores.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Alterne entre Ligação Monofásica (R + N) e Ligação Trifásica (R + S + T) para comparar cabos, tensão e uso real.',
    },
  ],
  challenge: {
    kind: 'CIRCUIT_TOGGLE',
    visualMode: 'SINGLE_VS_THREE_PHASE',
    selectionMode: 'SINGLE',
    toggles: [
      { id: 'mono', label: 'Monofásico (R + N)', sublabel: '220 V • Lâmpadas/Tomadas', initialOn: true, accentColor: 'sky' },
      { id: 'tri', label: 'Trifásico (R + S + T)', sublabel: '380 V • Motor Industrial', accentColor: 'amber' },
    ],
    requiredStateIds: ['mono', 'tri'],
    explainState: (activeIds) => {
      const id = activeIds[0] ?? 'mono';
      if (id === 'tri') {
        return {
          status: 'OK',
          headline: 'Trifásico (R + S + T) — 380 V',
          detail: 'Três fases chegam juntas no motor M1. Isso cria um campo girante suave, mais torque e menos corrente por fio.',
          lampOn: true,
          breakerTripped: false,
          currentA: 8.5,
          voltageLabel: '380 Vca entre fases',
        };
      }
      return {
        status: 'INFO',
        headline: 'Monofásico (R + N) — 220 V',
        detail: 'Uma fase (R) e um neutro (N) alimentam iluminação, tomadas comuns e circuitos de comando simples.',
        lampOn: true,
        breakerTripped: false,
        currentA: 1.2,
        voltageLabel: '220 Vca (R–N)',
      };
    },
    successMessage: 'Ótimo! Agora você distingue facilmente redes monofásicas e trifásicas.',
  },
};
