import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn10ConflitoDeIp: HmiLevelDefinition = {
  id: 'hn10-conflito-de-ip',
  module: 2,
  order: 10,
  title: 'Eliminando IP Duplicado',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'A IHM está com o mesmo IP do CLP (192.168.0.10), derrubando a rede! Altere o IP da IHM para um endereço livre (ex.: 192.168.0.11).',
  conceptSummary:
    'Cada estação Ethernet precisa de um IP único dentro da mesma sub-rede para evitar colisões.',
  maxScore: 1300,
  parTimeSec: 100,
  protocol: 'ETHERNET',
  initialNodes: makeBaseEthernetNodes().map((n) =>
    n.id === 'ihm' ? { ...n, ip: '192.168.0.10' } : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'd1', label: 'Contagem CV', kind: 'HMI_NUMERIC_DISPLAY', boundTag: 'VW12' },
  ],
  checkWin: (s) => ({
    won: s.diagnostics.ethernetOk,
    progress: s.diagnostics.ethernetOk ? 1 : 0.3,
    message: 'Mude o IP da IHM para não conflitar com 192.168.0.10.',
  }),
};
