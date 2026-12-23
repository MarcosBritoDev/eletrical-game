import type { FoundationLevelDefinition } from '../types';

export const f09CoresCabosIec: FoundationLevelDefinition = {
  id: 'f09-cores-cabos-iec',
  module: 2,
  order: 9,
  title: 'Cores Padrão de Cabos',
  difficulty: 'INICIANTE',
  briefing:
    'No padrão IEC e NBR 5410, as cores evitam acidentes e erros graves. Associe cada cor de cabo à sua função correta.',
  conceptSummary:
    'Azul Claro = Neutro (N). Verde/Amarelo = Terra (PE). Preto/Marrom/Cinza = Fases R/S/T. Em sensores 24 Vcc: Marrom (+24V), Azul (0V), Preto (Sinal).',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Clique primeiro em uma cor da coluna esquerda e depois na função correspondente da direita para ligar o par.',
    },
  ],
  challenge: {
    kind: 'MATCH_PAIRS',
    leftItems: [
      {
        id: 'blue',
        label: 'Azul Claro',
        detail: 'Rede CA',
        colorSwatch: '#38bdf8',
      },
      {
        id: 'green-yellow',
        label: 'Verde / Amarelo',
        detail: 'Proteção',
        colorSwatch: '#22c55e',
        secondarySwatch: '#facc15',
      },
      {
        id: 'phases',
        label: 'Preto / Marrom / Cinza',
        detail: 'Força Trifásica',
        colorSwatch: '#18181b',
        secondarySwatch: '#854d27',
      },
      {
        id: 'sensor-dc',
        label: 'Marrom / Azul / Preto',
        detail: 'Cabo de sensor 24 Vcc',
        colorSwatch: '#854d27',
        secondarySwatch: '#38bdf8',
      },
    ],
    rightItems: [
      { id: 'r-pe', label: 'Terra de Proteção (PE)', detail: 'Carcaça e aterramento' },
      { id: 'r-neutral', label: 'Neutro (N)', detail: 'Retorno em CA' },
      { id: 'r-sensor', label: '+24 V / 0 V / Sinal', detail: 'Padrão de sensores CC' },
      { id: 'r-phases', label: 'Fases R / S / T', detail: 'Energia da rede' },
    ],
    correctPairs: {
      blue: 'r-neutral',
      'green-yellow': 'r-pe',
      phases: 'r-phases',
      'sensor-dc': 'r-sensor',
    },
    errorExplanations: {
      blue: 'Azul Claro é exclusivo para Neutro (N) em CA (ou 0 V em sensores CC).',
      'green-yellow': 'Verde/Amarelo é exclusivo para Terra de Proteção (PE)! Nunca use como fase.',
      phases: 'Preto, Marrom e Cinza identificam as Fases R/S/T de alimentação.',
      'sensor-dc': 'Nos cabos de sensores 24 Vcc: Marrom = +24 V, Azul = 0 V, Preto = Sinal.',
    },
  },
};
