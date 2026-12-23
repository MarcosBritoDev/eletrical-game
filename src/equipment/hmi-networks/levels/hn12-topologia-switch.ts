import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn12TopologiaSwitch: HmiLevelDefinition = {
  id: 'hn12-topologia-switch',
  module: 2,
  order: 12,
  title: 'Switch Industrial & LINK/ACT',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'O switch industrial está desligado e o cabo RJ45 do VFD está solto! Ligue a alimentação 24 Vcc do switch e reconecte o link do VFD.',
  conceptSummary:
    'Sem alimentação no switch industrial, nenhum LED LINK acende e toda a estrela Ethernet fica fora do ar.',
  maxScore: 1400,
  parTimeSec: 110,
  protocol: 'ETHERNET',
  initialNodes: makeBaseEthernetNodes().map((n) =>
    n.id === 'sw' ? { ...n, powered: false } : n.id === 'vfd' ? { ...n, linkUp: false } : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'd1', label: 'Receita (Hz)', kind: 'HMI_NUMERIC_DISPLAY', boundTag: 'VW10' },
  ],
  checkWin: (s) => ({
    won: s.diagnostics.ethernetOk,
    progress: s.diagnostics.ethernetOk ? 1 : 0.4,
    message: 'Ligue o Switch e reconecte o cabo RJ45 do VFD.',
  }),
};
