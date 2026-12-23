import type { FoundationLevelDefinition } from '../types';

export const f14CorrenteAlicate: FoundationLevelDefinition = {
  id: 'f14-corrente-alicate',
  module: 3,
  order: 14,
  title: 'Medindo Corrente com Alicate',
  difficulty: 'INICIANTE',
  briefing:
    'Um erro clássico de iniciante é abraçar o cabo inteiro (Fase + Neutro juntos) com o alicate amperímetro e ler 0.0 A. Clique no ponto certo de medição!',
  conceptSummary:
    'Para medir corrente com alicate amperímetro, abrace APENAS 1 condutor por vez. Se abraçar ida e volta juntos, os campos magnéticos se anulam.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Clique na região onde o alicate amperímetro deve abraçar os fios para medir os 8.5 A reais do motor.',
    },
  ],
  challenge: {
    kind: 'SPOT_THE_PART',
    sceneMode: 'CLAMP_METER_WIRE',
    prompt: 'Onde devemos abraçar com a garra do alicate amperímetro para ler 8.5 A?',
    targets: [
      {
        id: 'both-wires',
        label: 'Cabo inteiro (Fase + Neutro juntos)',
        sublabel: 'Leitura: 0.0 A',
        roleTitle: 'Errado: Campos se Anulam',
        description: 'A corrente que vai pela fase volta pelo neutro. O alicate lê a soma: 0.0 A!',
        accentColor: 'rose',
        xPct: 8,
        yPct: 30,
        wPct: 38,
        hPct: 40,
        isCorrect: false,
        wrongReason:
          'Abraçando Fase + Neutro juntos, as correntes vão e voltam e se cancelam, mostrando 0.0 A.',
      },
      {
        id: 'single-wire',
        label: 'Apenas 1 fio (só Fase R)',
        sublabel: 'Leitura: 8.5 A',
        roleTitle: 'Correto: 1 Condutor Isolado',
        description: 'Abraçando apenas uma fase, o campo magnético é medido sem cancelamento: 8.5 A reais!',
        accentColor: 'emerald',
        xPct: 54,
        yPct: 30,
        wPct: 38,
        hPct: 40,
        isCorrect: true,
      },
    ],
  },
};
