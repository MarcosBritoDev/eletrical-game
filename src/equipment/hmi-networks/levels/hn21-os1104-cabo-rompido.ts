import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn21Os1104CaboRompido: HmiLevelDefinition = {
  id: 'hn21-os1104-cabo-rompido',
  module: 4,
  order: 21,
  orderNumber: 'OS #1104',
  title: 'Perda Total do VFD (BROKEN_ETHERNET_CABLE)',
  difficulty: 'AVANCADO',
  briefing:
    'O LED LINK apagou na porta do switch para o VFD Esteira! Substitua/reconecte o cabo RJ45 do VFD.',
  conceptSummary:
    'Falhas físicas de conector RJ45 ou cabo esmagado derrubam o LINK imediatamente e geram alarme de timeout no CLP.',
  maxScore: 1800,
  parTimeSec: 150,
  protocol: 'ETHERNET',
  initialFault: 'BROKEN_ETHERNET_CABLE',
  initialNodes: makeBaseEthernetNodes().map((n) =>
    n.id === 'vfd' ? { ...n, linkUp: false } : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'd1', label: 'Receita (Hz)', kind: 'HMI_NUMERIC_DISPLAY', boundTag: 'VW10' },
  ],
  checkWin: (s) => ({
    won: s.diagnostics.ethernetOk,
    progress: s.diagnostics.ethernetOk ? 1 : 0.25,
    message: 'Reconecte o cabo RJ45 do VFD Esteira.',
  }),
};
