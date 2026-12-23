import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn18Os1101IpOutraRede: HmiLevelDefinition = {
  id: 'hn18-os1101-ip-outra-rede',
  module: 4,
  order: 18,
  orderNumber: 'OS #1101',
  title: 'IHM com ### (WRONG_SUBNET_IP)',
  difficulty: 'AVANCADO',
  briefing:
    'Trocaram a IHM de fábrica e deixaram em 192.168.1.11 enquanto o CLP está em 192.168.0.10. Corrija o IP da IHM para eliminar os ###.',
  conceptSummary:
    'Display exibindo ### com cabo conectado geralmente é IP em outra sub-rede ou conflito de endereço.',
  maxScore: 1800,
  parTimeSec: 150,
  protocol: 'ETHERNET',
  initialFault: 'WRONG_SUBNET_IP',
  initialNodes: makeBaseEthernetNodes().map((n) =>
    n.id === 'ihm' ? { ...n, ip: '192.168.1.11' } : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'd1', label: 'Receita (Hz)', kind: 'HMI_NUMERIC_DISPLAY', boundTag: 'VW10' },
  ],
  checkWin: (s) => ({
    won: s.diagnostics.ethernetOk && s.diagnostics.hmiOnline,
    progress: s.diagnostics.ethernetOk ? 1 : 0.25,
    message: 'Corrija o IP da IHM para 192.168.0.11.',
  }),
};
