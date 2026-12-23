import type { FoundationLevelDefinition } from '../types';

export const f15ContinuidadeDesligado: FoundationLevelDefinition = {
  id: 'f15-continuidade-desligado',
  module: 3,
  order: 15,
  title: 'Continuidade (CONT) Só Desligado',
  difficulty: 'INICIANTE',
  briefing:
    'Usar a escala de continuidade (CONT / BIP) em circuito energizado queima o multímetro e coloca você em risco. Clique APENAS no cenário seguro!',
  conceptSummary:
    'A escala CONT injeta uma pilha interna no fio para ouvir o bip. Se houver energia externa (Q1 ligado), o multímetro pode explodir ou danificar.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Analise os 3 cenários abaixo e clique apenas no painel onde é SEGURO usar a escala CONT (BIP).',
    },
  ],
  challenge: {
    kind: 'SPOT_THE_PART',
    sceneMode: 'CONTINUITY_SAFETY',
    prompt: 'Em qual cenário é seguro medir Continuidade (CONT)?',
    targets: [
      {
        id: 'live-220',
        label: 'Q1 Ligado (220 Vca)',
        sublabel: 'Painel energizado',
        roleTitle: 'PERIGO: Energizado!',
        description: 'Nunca use CONT com Q1 ligado! Risco de curto e queima do multímetro.',
        accentColor: 'rose',
        xPct: 4,
        yPct: 26,
        wPct: 28,
        hPct: 48,
        isCorrect: false,
        wrongReason:
          'Q1 está LIGADO (220 Vca)! Medir continuidade em circuito energizado queima o multímetro e gera risco de choque.',
      },
      {
        id: 'safe-off',
        label: 'Q1 Desligado + LOTO',
        sublabel: 'Ausência de tensão confirmada',
        roleTitle: 'SEGURO para CONT (BIP)',
        description: 'Sem energia e bloqueado com cadeado LOTO. Agora sim pode testar fios e contatos!',
        accentColor: 'emerald',
        xPct: 36,
        yPct: 26,
        wPct: 28,
        hPct: 48,
        isCorrect: true,
      },
      {
        id: 'motor-running',
        label: 'Motor M1 Girando (380 V)',
        sublabel: 'Em carga',
        roleTitle: 'PERIGO: Em Operação!',
        description: 'Com o motor rodando há 380 V nos bornes. Use apenas VAC ou alicate amperímetro.',
        accentColor: 'amber',
        xPct: 68,
        yPct: 26,
        wPct: 28,
        hPct: 48,
        isCorrect: false,
        wrongReason:
          'O motor está energizado em 380 V! Para motor rodando, use apenas alicate amperímetro ou VAC.',
      },
    ],
  },
};
