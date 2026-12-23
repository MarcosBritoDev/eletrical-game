import type { FoundationLevelDefinition } from '../types';

export const f18NaVsNf: FoundationLevelDefinition = {
  id: 'f18-na-vs-nf',
  module: 4,
  order: 18,
  title: 'NA (Normalmente Aberto) x NF (Normalmente Fechado)',
  difficulty: 'INICIANTE',
  briefing:
    'Em repouso (sem apertar), o contato NA está aberto e o NF está fechado. Clique nos dois tipos e veja o comportamento da lâmpada H1!',
  conceptSummary:
    'NA (3-4 / 13-14) fecha quando apertado — usado para LIGAR (S1 verde). NF (1-2 / 21-22) abre quando apertado — usado para DESLIGAR e Emergência (S0 vermelho).',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Alterne entre o botão NA (Normalmente Aberto) e o botão NF (Normalmente Fechado) para comparar o estado de repouso e o uso real.',
    },
  ],
  challenge: {
    kind: 'CIRCUIT_TOGGLE',
    visualMode: 'NA_VS_NF',
    selectionMode: 'SINGLE',
    toggles: [
      { id: 'na-rest', label: 'NA (Repouso)', sublabel: 'Bornes 3–4 / 13–14', initialOn: true, accentColor: 'emerald' },
      { id: 'na-pressed', label: 'NA (Apertado)', sublabel: 'Liga a carga!', accentColor: 'emerald' },
      { id: 'nf-rest', label: 'NF (Repouso)', sublabel: 'Bornes 1–2 / 21–22', accentColor: 'rose' },
      { id: 'nf-pressed', label: 'NF (Apertado)', sublabel: 'Corta a carga!', accentColor: 'rose' },
    ],
    requiredStateIds: ['na-rest', 'na-pressed', 'nf-rest', 'nf-pressed'],
    explainState: (activeIds) => {
      const id = activeIds[0] ?? 'na-rest';
      switch (id) {
        case 'na-pressed':
          return {
            status: 'OK',
            headline: 'NA Apertado — Contato Fechou!',
            detail: 'Quando você aperta o botão verde S1 (NA), a ponte encosta e a lâmpada H1 acende.',
            lampOn: true,
            breakerTripped: false,
            voltageLabel: '220 Vca em H1',
          };
        case 'nf-rest':
          return {
            status: 'OK',
            headline: 'NF em Repouso — Contato Fechado!',
            detail: 'Sem ninguém apertar, o contato NF já deixa a energia passar. É o padrão de parada e emergência.',
            lampOn: true,
            breakerTripped: false,
            voltageLabel: '220 Vca em H1',
          };
        case 'nf-pressed':
          return {
            status: 'OFF',
            headline: 'NF Apertado — Contato Abriu!',
            detail: 'Ao apertar o botão vermelho S0 (NF), ele abre o circuito e desliga imediatamente a máquina.',
            lampOn: false,
            breakerTripped: false,
            voltageLabel: '0 V em H1',
          };
        default:
          return {
            status: 'OFF',
            headline: 'NA em Repouso — Contato Aberto',
            detail: 'Sem apertar, não passa corrente. Usado para dar partida (botão Liga S1).',
            lampOn: false,
            breakerTripped: false,
            voltageLabel: '0 V em H1',
          };
      }
    },
    successMessage: 'Excelente! Você dominou a diferença entre contatos NA e NF.',
  },
};
