import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes, makeBaseRs485Nodes } from './helpers';

export const hn03EthernetVsRs485: HmiLevelDefinition = {
  id: 'hn03-ethernet-vs-rs485',
  module: 0,
  order: 3,
  title: 'Dois Mundos: Ethernet vs. RS-485',
  difficulty: 'INICIANTE',
  briefing:
    'Inspecione tanto a aba Ethernet (Switch RJ45) quanto a aba RS-485 (barramento daisy-chain A/B) para concluir a visão geral.',
  conceptSummary:
    'Ethernet usa topologia estrela com Switch e IPs; RS-485 usa par trançado em linha com Slave ID e Baud Rate.',
  maxScore: 1000,
  parTimeSec: 60,
  protocol: 'BOTH',
  initialNodes: [
    ...makeBaseEthernetNodes(),
    { ...makeBaseRs485Nodes()[1], id: 'vfd-rs485' },
  ],
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'btn1', label: 'LIGAR', kind: 'HMI_BUTTON', boundTag: 'M0.0' },
    { id: 'd1', label: 'Receita (Hz)', kind: 'HMI_NUMERIC_DISPLAY', boundTag: 'VW10' },
  ],
  checkWin: (s) => ({
    won: s.selectedTab === 'RS485',
    progress: s.selectedTab === 'RS485' ? 1 : 0.4,
    message: 'Alterne para a aba RS-485 no mapa de rede.',
  }),
};
