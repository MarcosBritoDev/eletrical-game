import type { FoundationLevelDefinition } from '../types';

export const f11RegrasNr10Loto: FoundationLevelDefinition = {
  id: 'f11-regras-nr10-loto',
  module: 2,
  order: 11,
  title: 'Regras de Ouro NR-10 (Passo a Passo)',
  difficulty: 'INICIANTE',
  briefing:
    'Antes de colocar a mão em um painel elétrico, você precisa garantir energia zero. Coloque os 4 passos de desenergização e LOTO na ordem correta.',
  conceptSummary:
    'A ordem segura NR-10 nunca muda: 1) Desligar (seccionar), 2) Bloquear/Etiquetar (LOTO), 3) Testar ausência de tensão, 4) Trabalhar.',
  maxScore: 1000,
  parTimeSec: 75,
  tutorialSteps: [
    {
      instruction:
        'Use as setas para cima e para baixo para colocar os passos NR-10/LOTO na ordem segura e clique em "Validar Sequência".',
    },
  ],
  challenge: {
    kind: 'SEQUENCE_ORDER',
    steps: [
      {
        id: 'turn-off',
        label: 'Desligar (Seccionar Q1)',
        detail: 'Abrir o disjuntor geral ou chave seccionadora para cortar a energia.',
        badge: 'NR-10',
      },
      {
        id: 'loto',
        label: 'Bloquear e Etiquetar (LOTO)',
        detail: 'Colocar cadeado individual e etiqueta impedindo religamento acidental.',
        badge: 'LOTO',
      },
      {
        id: 'test-zero',
        label: 'Testar Ausência de Tensão',
        detail: 'Confirmar com multímetro (VAC) ou detector que não há energia presente.',
        badge: 'VAC = 0',
      },
      {
        id: 'work',
        label: 'Executar o Trabalho com Segurança',
        detail: 'Só agora realizar a manutenção ou aperto de bornes.',
        badge: 'SEGURO',
      },
    ],
    initialOrder: ['test-zero', 'work', 'turn-off', 'loto'],
    correctOrder: ['turn-off', 'loto', 'test-zero', 'work'],
    stepHintWhenWrong:
      'Lembre: primeiro Desligar, depois Bloquear/Etiquetar (LOTO), depois Testar ausência de tensão e só então Trabalhar.',
  },
};
