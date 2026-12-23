import type { FoundationLevelDefinition } from '../types';

export const f22ForcaVsComando: FoundationLevelDefinition = {
  id: 'f22-forca-vs-comando',
  module: 4,
  order: 22,
  title: 'Circuito de Força x Circuito de Comando',
  difficulty: 'INICIANTE',
  briefing:
    'Dentro de um painel existem dois circuitos trabalhando juntos: o de Força (cabos grossos para o motor) e o de Comando (cabos finos para botões e bobinas).',
  conceptSummary:
    'Força leva alta corrente (380 V, cabos grossos) até M1. Comando usa baixa corrente (220 V ou 24 V, cabos finos) para controlar K1 e ler S1/S0.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Alterne entre Circuito de Força e Circuito de Comando para comparar a bitola dos fios, a tensão e os componentes de cada um.',
    },
  ],
  challenge: {
    kind: 'CIRCUIT_TOGGLE',
    visualMode: 'POWER_VS_CONTROL',
    selectionMode: 'SINGLE',
    toggles: [
      { id: 'power', label: 'Circuito de Força', sublabel: 'Cabos grossos • Motor M1', initialOn: true, accentColor: 'amber' },
      { id: 'control', label: 'Circuito de Comando', sublabel: 'Cabos finos • Botões/Bobina K1', accentColor: 'sky' },
    ],
    requiredStateIds: ['power', 'control'],
    explainState: (activeIds) => {
      const id = activeIds[0] ?? 'power';
      if (id === 'control') {
        return {
          status: 'INFO',
          headline: 'Circuito de Comando — O "Cérebro" de Baixa Corrente',
          detail: 'Passa por botões S0/S1, contatos auxiliares 13/14, lâmpadas H1 e bobina A1/A2 de K1. Usa fios finos (0.75 a 1.5 mm²) e baixa corrente.',
          lampOn: true,
          breakerTripped: false,
          currentA: 0.3,
          voltageLabel: '220 Vca ou 24 Vcc',
        };
      }
      return {
        status: 'OK',
        headline: 'Circuito de Força — Os "Músculos" do Painel',
        detail: 'Leva as 3 fases (R, S, T) por Q1, contatos principais de K1 e relé térmico FT1 até o motor M1. Usa fios mais grossos (2.5 mm² ou mais).',
        lampOn: true,
        breakerTripped: false,
        currentA: 8.5,
        voltageLabel: '380 Vca trifásico',
      };
    },
    successMessage: 'Perfeito! Separar Força e Comando facilita muito a montagem e manutenção.',
  },
};
