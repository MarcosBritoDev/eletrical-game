import type { FoundationLevelDefinition } from '../types';

export const f20SimbolosBasicos: FoundationLevelDefinition = {
  id: 'f20-simbolos-basicos',
  module: 4,
  order: 20,
  title: 'Alfabeto Elétrico (Simbologia IEC)',
  difficulty: 'INICIANTE',
  briefing:
    'Esquemas elétricos usam símbolos padrão IEC para economizar espaço e serem entendidos no mundo todo. Ligue cada símbolo à sua peça real!',
  conceptSummary:
    'Reconhecer os 6 símbolos básicos (Q1 disjuntor, S1 botão, K1 contator, FT1 relé térmico, H1 lâmpada, M1 motor) permite ler qualquer diagrama.',
  maxScore: 1000,
  parTimeSec: 75,
  tutorialSteps: [
    {
      instruction:
        'Clique no símbolo elétrico da esquerda e associe à peça real correspondente na direita.',
    },
  ],
  challenge: {
    kind: 'MATCH_PAIRS',
    leftItems: [
      { id: 'sym-q1', label: 'Q1', detail: 'Seccionamento / Proteção', symbolKind: 'BREAKER' },
      { id: 'sym-s1', label: 'S1', detail: 'Acionamento manual', symbolKind: 'BUTTON' },
      { id: 'sym-k1', label: 'K1', detail: 'Bobina + contatos', symbolKind: 'CONTACTOR' },
      { id: 'sym-ft1', label: 'FT1', detail: 'Proteção térmica', symbolKind: 'THERMAL' },
      { id: 'sym-h1', label: 'H1', detail: 'Sinalização visual', symbolKind: 'LAMP' },
      { id: 'sym-m1', label: 'M1', detail: 'Carga trifásica', symbolKind: 'MOTOR' },
    ],
    rightItems: [
      { id: 'r-motor', label: 'Motor Elétrico Trifásico' },
      { id: 'r-lamp', label: 'Lâmpada / Sinaleiro' },
      { id: 'r-breaker', label: 'Disjuntor' },
      { id: 'r-thermal', label: 'Relé Térmico' },
      { id: 'r-contactor', label: 'Contator' },
      { id: 'r-button', label: 'Botoeira (Botão)' },
    ],
    correctPairs: {
      'sym-q1': 'r-breaker',
      'sym-s1': 'r-button',
      'sym-k1': 'r-contactor',
      'sym-ft1': 'r-thermal',
      'sym-h1': 'r-lamp',
      'sym-m1': 'r-motor',
    },
    errorExplanations: {
      'sym-q1': 'Q1 representa o Disjuntor (protege contra curto-circuito e sobrecarga).',
      'sym-s1': 'S1 representa uma Botoeira (botão de comando manual).',
      'sym-k1': 'K1 representa o Contator (chave elétrica acionada por bobina A1/A2).',
      'sym-ft1': 'FT1 representa o Relé Térmico (protege o motor contra aquecimento/sobrecarga).',
      'sym-h1': 'H1 representa uma Lâmpada ou Sinaleiro de painel.',
      'sym-m1': 'M1 representa o Motor Elétrico.',
    },
  },
};
