import type { FoundationLevelDefinition } from '../types';

export const f21PrefixosIec: FoundationLevelDefinition = {
  id: 'f21-prefixos-iec',
  module: 4,
  order: 21,
  title: 'Por que Q1, K1, S1, B1, H1, M1?',
  difficulty: 'INICIANTE',
  briefing:
    'A primeira letra da etiqueta (TAG) no painel já diz o que o componente faz! Associe cada prefixo padrão IEC à sua família.',
  conceptSummary:
    'Q = proteção (disjuntor), K = manobra/bobina (contator/relé), S = comando manual (botão), B = sensor, H = sinalização, M = motor.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Associe cada letra de etiqueta IEC (Q1, K1, S1, B1, H1, M1) ao tipo de equipamento.',
    },
  ],
  challenge: {
    kind: 'MATCH_PAIRS',
    leftItems: [
      { id: 'p-q', label: 'Q1', badge: 'Q' },
      { id: 'p-k', label: 'K1', badge: 'K' },
      { id: 'p-s', label: 'S1', badge: 'S' },
      { id: 'p-b', label: 'B1', badge: 'B' },
      { id: 'p-h', label: 'H1', badge: 'H' },
      { id: 'p-m', label: 'M1', badge: 'M' },
    ],
    rightItems: [
      { id: 'r-h', label: 'Sinalização (Lâmpada/Sirene)' },
      { id: 'r-m', label: 'Motor Elétrico' },
      { id: 'r-b', label: 'Sensor de Campo (Indutivo/Foto)' },
      { id: 'r-q', label: 'Disjuntor / Seccionadora' },
      { id: 'r-s', label: 'Botoeira / Chave Seletora' },
      { id: 'r-k', label: 'Contator / Relé Auxiliar' },
    ],
    correctPairs: {
      'p-q': 'r-q',
      'p-k': 'r-k',
      'p-s': 'r-s',
      'p-b': 'r-b',
      'p-h': 'r-h',
      'p-m': 'r-m',
    },
    errorExplanations: {
      'p-q': 'Prefixo Q identifica disjuntores e chaves de proteção.',
      'p-k': 'Prefixo K identifica contatores e relés de manobra.',
      'p-s': 'Prefixo S identifica botoeiras e chaves seletoras manuais.',
      'p-b': 'Prefixo B identifica sensores (indutivo, capacitivo, fotoelétrico).',
      'p-h': 'Prefixo H identifica sinalização visual ou sonora (lâmpadas).',
      'p-m': 'Prefixo M identifica motores elétricos.',
    },
  },
};
