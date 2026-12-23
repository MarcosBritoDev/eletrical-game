import type { FoundationLevelDefinition } from '../types';

export const f10ChoqueEletrico: FoundationLevelDefinition = {
  id: 'f10-choque-eletrico',
  module: 2,
  order: 10,
  title: 'O que a Corrente Faz no Corpo',
  difficulty: 'INICIANTE',
  briefing:
    'Não é a tensão sozinha que mata, mas a corrente (mA) que atravessa o coração. Explore a escala segura de miliamperes para entender o papel do DR/IDR.',
  conceptSummary:
    'A partir de ~30 mA já existe risco grave de parada cardíaca. Por isso o DR/IDR desarma em 30 mA e o aterramento PE protege as carcaças.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Arraste o controle até 30 mA ou mais para ver o ponto exato onde o disjuntor DR/IDR precisa atuar para salvar vidas.',
    },
  ],
  challenge: {
    kind: 'INTERACTIVE_ANALOGY',
    visualMode: 'BODY_CURRENT_SCALE',
    requireInteraction: true,
    sliders: [
      {
        id: 'ma',
        label: 'Corrente de Fuga no Corpo',
        unit: 'mA',
        min: 1,
        max: 100,
        step: 1,
        initialValue: 1,
        accentColor: 'rose',
        hint: '1 mA = formigamento • 30 mA = limite do DR/IDR • 100 mA = letal',
      },
    ],
    metrics: [
      {
        id: 'ma',
        label: 'Corrente de Fuga',
        unit: 'mA',
        format: 'integer',
        compute: (vals) => vals.ma ?? 1,
        accentColor: 'rose',
      },
      {
        id: 'dr',
        label: 'Limite DR/IDR',
        unit: 'mA',
        format: 'integer',
        compute: () => 30,
        accentColor: 'emerald',
      },
    ],
    goalLabel: 'Atingir pelo menos 30 mA na escala e confirmar o papel do DR/IDR.',
    validateGoal: (vals) => {
      const ma = vals.ma ?? 1;
      const reached = ma >= 30;
      return {
        reached,
        progress: Math.min(1, ma / 30),
        feedback: reached
          ? `Alerta! Em ${ma} mA o risco já é grave — é exatamente aí que o DR/IDR desarma para proteger!`
          : `Em ${ma} mA você já sente formigamento/contrações. Suba até 30 mA para ver o limite de proteção.`,
      };
    },
    quickChecks: [
      {
        id: 'dr-30ma',
        label: 'O DR/IDR desliga rapidamente em fugas de 30 mA para evitar choque fatal',
        isCorrect: true,
        explanation:
          'Exato! Mesmo 30 mA (0,03 A) atravessando o peito já são perigosos. O DR/IDR salva vidas.',
      },
      {
        id: 'only-100a',
        label: 'Só existe risco de choque acima de 100 A',
        isCorrect: false,
        explanation:
          'Muito perigoso pensar assim! Poucos miliamperes (0,03 A = 30 mA) já podem parar o coração.',
      },
    ],
  },
};
