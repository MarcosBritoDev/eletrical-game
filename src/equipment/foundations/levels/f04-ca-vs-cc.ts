import type { FoundationLevelDefinition } from '../types';

export const f04CaVsCc: FoundationLevelDefinition = {
  id: 'f04-ca-vs-cc',
  module: 1,
  order: 4,
  title: 'Corrente Alternada (CA) x Contínua (CC)',
  difficulty: 'INICIANTE',
  briefing:
    'Na fábrica existem dois mundos: a rede da concessionária em CA (220/380 Vca) e as fontes/baterias de comando em CC (24 Vcc, com + e -).',
  conceptSummary:
    'CA oscila em onda (tomadas, motores e rede 220/380 Vca). CC tem fluxo reto e polaridade fixa + e - (fontes 24 Vcc, sensores e CLP).',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Compare os gráficos de CA (onda) e CC (linha reta). Mova o seletor de frequência para ver a rede em 60 Hz e responda abaixo.',
    },
  ],
  challenge: {
    kind: 'INTERACTIVE_ANALOGY',
    visualMode: 'AC_VS_DC',
    requireInteraction: true,
    sliders: [
      {
        id: 'freq',
        label: 'Frequência da Rede CA',
        unit: 'Hz',
        min: 0,
        max: 60,
        step: 10,
        initialValue: 30,
        accentColor: 'amber',
        hint: 'No Brasil, a rede CA opera em 60 Hz (60 ciclos por segundo)',
      },
    ],
    metrics: [
      {
        id: 'ca',
        label: 'Rede Industrial (CA)',
        unit: 'Hz',
        format: 'integer',
        compute: (vals) => vals.freq ?? 30,
        accentColor: 'amber',
      },
      {
        id: 'cc',
        label: 'Fonte de Comando (CC)',
        unit: 'Vcc',
        format: 'integer',
        compute: () => 24,
        accentColor: 'sky',
      },
    ],
    comparisonCards: [
      {
        id: 'ac',
        title: 'CA — Corrente Alternada',
        badge: '220/380 Vca',
        description: 'Vai e volta em forma de onda. Usada em tomadas, iluminação e motores trifásicos.',
        accentColor: 'amber',
        waveform: 'AC',
        metrics: [
          { label: 'Frequência', value: '60 Hz' },
          { label: 'Polaridade', value: 'Alternada' },
        ],
      },
      {
        id: 'dc',
        title: 'CC — Corrente Contínua',
        badge: '24 Vcc',
        description: 'Corre sempre em linha reta, com polo positivo (+) e negativo (-). Usada em sensores e CLP.',
        accentColor: 'sky',
        waveform: 'DC',
        metrics: [
          { label: 'Frequência', value: '0 Hz' },
          { label: 'Polaridade', value: 'Fixa (+ / -)' },
        ],
      },
    ],
    goalLabel: 'Ajuste a frequência da rede CA para 60 Hz e identifique o uso da CC.',
    validateGoal: (vals) => {
      const f = vals.freq ?? 0;
      const reached = f === 60;
      return {
        reached,
        progress: Math.min(1, f / 60),
        feedback: reached
          ? '60 Hz! Esse é o padrão da rede elétrica brasileira (Vca).'
          : `Frequência em ${f} Hz. Suba até 60 Hz (padrão da rede elétrica no Brasil).`,
      };
    },
    quickChecks: [
      {
        id: 'dc-sensors',
        label: 'Sensores e CLP usam fonte 24 Vcc (com + e -)',
        isCorrect: true,
        explanation:
          'Exato! Circuitos eletrônicos industriais trabalham com corrente contínua (CC) em 24 Vcc.',
      },
      {
        id: 'ac-sensors',
        label: 'Baterias e fontes 24 Vcc oscilam em 60 Hz',
        isCorrect: false,
        explanation:
          'Quem oscila em 60 Hz é a corrente alternada (CA) da rede elétrica. CC tem frequência 0 Hz.',
      },
    ],
  },
};
