import type { FoundationLevelDefinition } from '../types';

export const f16EscalaCerta: FoundationLevelDefinition = {
  id: 'f16-escala-certa',
  module: 3,
  order: 16,
  title: 'Seletor de Escala (VAC x VDC x Ω)',
  difficulty: 'INICIANTE',
  briefing:
    'Antes de encostar as pontas de prova, confira a escala no seletor giratório! Acerte a escala correta para cada uma das 3 medições.',
  conceptSummary:
    'VAC (V~) para tomada/rede CA. VDC (V⎓) para fonte 24 Vcc/baterias. Ω/CONT para testar fio rompido com o circuito desligado.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Leia a pergunta no topo da área e clique na escala correta do seletor do multímetro (3 rodadas rápidas).',
    },
  ],
  challenge: {
    kind: 'SPOT_THE_PART',
    sceneMode: 'MULTIMETER_DIAL',
    prompt: 'Selecione a escala correta no seletor do multímetro.',
    targets: [
      {
        id: 'dial-vac',
        label: 'VAC (V~)',
        sublabel: 'Corrente Alternada',
        roleTitle: 'Escala VAC',
        description: 'Para tomadas, disjuntores e rede 220/380 Vca.',
        accentColor: 'amber',
        xPct: 6,
        yPct: 30,
        wPct: 27,
        hPct: 42,
      },
      {
        id: 'dial-vdc',
        label: 'VDC (V⎓)',
        sublabel: 'Corrente Contínua',
        roleTitle: 'Escala VDC',
        description: 'Para fonte 24 Vcc, sensores, CLP e baterias.',
        accentColor: 'sky',
        xPct: 36.5,
        yPct: 30,
        wPct: 27,
        hPct: 42,
      },
      {
        id: 'dial-ohm',
        label: 'Ω / CONT',
        sublabel: 'Resistência e BIP',
        roleTitle: 'Escala Ω / CONT',
        description: 'Para testar fio rompido ou fusível (SEMPRE desligado!).',
        accentColor: 'emerald',
        xPct: 67,
        yPct: 30,
        wPct: 27,
        hPct: 42,
      },
    ],
    rounds: [
      {
        id: 'r-vac',
        prompt: 'Rodada 1/3: Você quer medir uma tomada de 220 V da parede. Qual escala usar?',
        correctTargetId: 'dial-vac',
        explanation: 'Certo! Rede elétrica e tomadas são sempre Corrente Alternada (VAC / V~).',
      },
      {
        id: 'r-vdc',
        prompt: 'Rodada 2/3: Você quer testar uma fonte de 24 Vcc de sensores. Qual escala usar?',
        correctTargetId: 'dial-vdc',
        explanation: 'Isso! Fontes e sensores industriais operam em Corrente Contínua (VDC / V⎓).',
      },
      {
        id: 'r-ohm',
        prompt: 'Rodada 3/3: Com o painel desligado (LOTO), você quer saber se um fio está rompido. Qual escala?',
        correctTargetId: 'dial-ohm',
        explanation: 'Perfeito! Ω / CONT verifica continuidade com o circuito desenergizado.',
      },
    ],
  },
};
