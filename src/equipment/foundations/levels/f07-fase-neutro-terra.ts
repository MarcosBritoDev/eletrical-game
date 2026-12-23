import type { FoundationLevelDefinition } from '../types';

export const f07FaseNeutroTerra: FoundationLevelDefinition = {
  id: 'f07-fase-neutro-terra',
  module: 2,
  order: 7,
  title: 'Fase (R/S/T), Neutro (N) e Terra (PE)',
  difficulty: 'INICIANTE',
  briefing:
    'Em um painel elétrico existem três funções básicas de cabo. Clique em cada um para descobrir quem traz energia, quem fecha o retorno e quem protege contra choque.',
  conceptSummary:
    'Fase (R/S/T) traz a energia viva. Neutro (N) fecha o retorno em 220 V monofásico. Terra (PE) é segurança: desvia fugas da carcaça.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Clique nos 3 cabos — Fase (R/S/T), Neutro (N) e Terra (PE) — para inspecionar o papel de cada um.',
    },
  ],
  challenge: {
    kind: 'CIRCUIT_TOGGLE',
    visualMode: 'PHASE_NEUTRAL_PE',
    selectionMode: 'SINGLE',
    toggles: [
      { id: 'phase', label: 'Fase (R/S/T)', sublabel: 'Traz energia', initialOn: true, accentColor: 'amber' },
      { id: 'neutral', label: 'Neutro (N)', sublabel: 'Retorno', accentColor: 'sky' },
      { id: 'pe', label: 'Terra (PE)', sublabel: 'Proteção', accentColor: 'emerald' },
    ],
    requiredStateIds: ['phase', 'neutral', 'pe'],
    explainState: (activeIds) => {
      const id = activeIds[0] ?? 'phase';
      if (id === 'neutral') {
        return {
          status: 'INFO',
          headline: 'Neutro (N) — Caminho de Retorno',
          detail: 'Fecha o circuito com a Fase para ligar lâmpadas, tomadas e bobinas 220 V. Cabo padrão: Azul Claro.',
          lampOn: true,
          breakerTripped: false,
          voltageLabel: '0 V (referência)',
        };
      }
      if (id === 'pe') {
        return {
          status: 'OK',
          headline: 'Terra (PE) — Segurança Contra Choque',
          detail: 'Ligado na carcaça metálica das máquinas. Se um fio soltar e encostar na lata, o Terra desvia a fuga e protege a pessoa.',
          lampOn: false,
          breakerTripped: false,
          voltageLabel: '0 V (proteção)',
        };
      }
      return {
        status: 'INFO',
        headline: 'Fase (R/S/T) — Traz a Energia',
        detail: 'É o cabo energizado que vem da rede elétrica. Nunca encoste direto! Cabo padrão: Preto, Marrom ou Cinza.',
        lampOn: true,
        breakerTripped: false,
        voltageLabel: '220 V (em relação ao N)',
      };
    },
    successMessage: 'Muito bem! Você diferenciou Fase (R/S/T), Neutro (N) e Terra (PE).',
  },
};
