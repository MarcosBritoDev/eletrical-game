import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn09MesmaSubRede: HmiLevelDefinition = {
  id: 'hn09-mesma-sub-rede',
  module: 2,
  order: 9,
  title: 'Endereçamento IP e Máscara',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'A IHM e o VFD estão em sub-redes diferentes do CLP (192.168.0.10 / 255.255.255.0). Coloque IHM em 192.168.0.11 e VFD em 192.168.0.20.',
  conceptSummary:
    'Com máscara 255.255.255.0, os 3 primeiros números do IP (192.168.0) devem ser iguais para haver comunicação direta.',
  maxScore: 1300,
  parTimeSec: 100,
  protocol: 'ETHERNET',
  initialNodes: makeBaseEthernetNodes().map((n) =>
    n.id === 'ihm'
      ? { ...n, ip: '192.168.1.11' }
      : n.id === 'vfd'
        ? { ...n, ip: '192.168.2.20' }
        : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'd1', label: 'Receita (Hz)', kind: 'HMI_NUMERIC_DISPLAY', boundTag: 'VW10' },
  ],
  checkWin: (s) => ({
    won: s.diagnostics.ethernetOk,
    progress: s.diagnostics.ethernetOk ? 1 : 0.3,
    message: 'Coloque IHM e VFD na sub-rede 192.168.0.x.',
  }),
};
