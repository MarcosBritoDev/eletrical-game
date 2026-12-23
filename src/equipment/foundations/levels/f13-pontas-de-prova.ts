import type { FoundationLevelDefinition } from '../types';

export const f13PontasDeProva: FoundationLevelDefinition = {
  id: 'f13-pontas-de-prova',
  module: 3,
  order: 13,
  title: 'Ponta Vermelha e Preta',
  difficulty: 'INICIANTE',
  briefing:
    'Antes de medir tensão (em paralelo!), plugue a ponta preta e a ponta vermelha nos bornes certos do multímetro.',
  conceptSummary:
    'Ponta preta vai SEMPRE no borne COM. Para medir tensão ou resistência, a ponta vermelha vai no borne V/Ω/mA. Tensão sempre se mede em paralelo.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Complete as 2 rodadas: primeiro clique no borne da ponta Preta, depois no borne da ponta Vermelha para medir 220 V.',
    },
  ],
  challenge: {
    kind: 'SPOT_THE_PART',
    sceneMode: 'MULTIMETER_JACKS',
    prompt: 'Identifique os bornes corretos no multímetro para medir tensão (VAC).',
    targets: [
      {
        id: 'jack-10a',
        label: '10A MAX',
        sublabel: 'Só corrente alta',
        roleTitle: 'Borne 10A (Perigoso para Tensão!)',
        description: 'Usado apenas para medir corrente em série. Se ligar em paralelo na tomada, dá curto!',
        accentColor: 'rose',
        xPct: 12,
        yPct: 62,
        wPct: 22,
        hPct: 26,
      },
      {
        id: 'jack-com',
        label: 'COM',
        sublabel: 'Ponta Preta',
        roleTitle: 'Borne COM (Comum)',
        description: 'A ponta de prova PRETA fica conectada sempre aqui.',
        accentColor: 'sky',
        xPct: 39,
        yPct: 62,
        wPct: 22,
        hPct: 26,
      },
      {
        id: 'jack-v',
        label: 'V / Ω / mA',
        sublabel: 'Ponta Vermelha',
        roleTitle: 'Borne V/Ω/mA',
        description: 'Usado para medir tensão (VAC/VDC) em paralelo e continuidade (CONT).',
        accentColor: 'amber',
        xPct: 66,
        yPct: 62,
        wPct: 22,
        hPct: 26,
      },
    ],
    rounds: [
      {
        id: 'black',
        prompt: 'Rodada 1/2: Onde plugamos a ponta de prova PRETA?',
        correctTargetId: 'jack-com',
        explanation: 'Isso! A ponta preta vai SEMPRE no borne COM (comum).',
      },
      {
        id: 'red',
        prompt: 'Rodada 2/2: Onde plugamos a ponta VERMELHA para medir tensão (220 V) em paralelo?',
        correctTargetId: 'jack-v',
        explanation: 'Perfeito! No borne V/Ω/mA. Nunca use o borne 10A para medir tensão!',
      },
    ],
  },
};
