import type { FoundationLevelDefinition } from '../types';

export const f19SerieEOuParalelo: FoundationLevelDefinition = {
  id: 'f19-serie-e-ou-paralelo',
  module: 4,
  order: 19,
  title: 'Série ("E") x Paralelo ("OU")',
  difficulty: 'INICIANTE',
  briefing:
    'Toda lógica industrial nasce dessas duas ideias: Série significa "E" (todas precisam fechar) e Paralelo significa "OU" (qualquer uma liga).',
  conceptSummary:
    'Em SÉRIE (lógica E), as duas chaves precisam estar fechadas. Em PARALELO (lógica OU), basta fechar uma das chaves para energizar H1.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Teste as combinações de Série (S1 E S2) e Paralelo (S1 OU S2) para observar quando a lâmpada H1 acende.',
    },
  ],
  challenge: {
    kind: 'CIRCUIT_TOGGLE',
    visualMode: 'SERIES_PARALLEL',
    selectionMode: 'SINGLE',
    toggles: [
      { id: 'ser-one', label: 'Série: Só S1 fechada', sublabel: 'Lógica E (falta S2)', initialOn: true, accentColor: 'sky' },
      { id: 'ser-both', label: 'Série: S1 e S2 fechadas', sublabel: 'Lógica E (completa)', accentColor: 'emerald' },
      { id: 'par-one', label: 'Paralelo: Só S1 fechada', sublabel: 'Lógica OU (já liga!)', accentColor: 'amber' },
    ],
    requiredStateIds: ['ser-one', 'ser-both', 'par-one'],
    explainState: (activeIds) => {
      const id = activeIds[0] ?? 'ser-one';
      if (id === 'ser-both') {
        return {
          status: 'OK',
          headline: 'Série (S1 E S2) — Ligou!',
          detail: 'Com as duas chaves em série fechadas, o caminho fica completo. Exemplo real: botão de parada + botão liga + relé térmico.',
          lampOn: true,
          breakerTripped: false,
          voltageLabel: '220 Vca em H1',
        };
      }
      if (id === 'par-one') {
        return {
          status: 'OK',
          headline: 'Paralelo (S1 OU S2) — Ligou só com S1!',
          detail: 'Em paralelo existem dois caminhos. Mesmo com S2 aberta, a corrente passa por S1 e acende H1. É a base do selo K1!',
          lampOn: true,
          breakerTripped: false,
          voltageLabel: '220 Vca em H1',
        };
      }
      return {
        status: 'OFF',
        headline: 'Série (Só S1 fechada) — NÃO Liga',
        detail: 'Na ligação em série, uma chave aberta (S2) interrompe todo o caminho. As duas precisam estar fechadas!',
        lampOn: false,
        breakerTripped: false,
        voltageLabel: '0 V em H1',
      };
    },
    successMessage: 'Show! Lógica E (série) e lógica OU (paralelo) são a base de comandos e CLP!',
  },
};
