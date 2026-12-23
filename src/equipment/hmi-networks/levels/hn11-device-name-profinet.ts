import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn11DeviceNameProfinet: HmiLevelDefinition = {
  id: 'hn11-device-name-profinet',
  module: 2,
  order: 11,
  title: 'Nome do Dispositivo (Profinet)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'No Profinet, o CLP procura o inversor pelo Device Name exato. Renomeie o VFD para "vfd-esteira-01".',
  conceptSummary:
    'No Profinet IO, o nome da estação (Device Name) é tão importante quanto o endereço IP.',
  maxScore: 1400,
  parTimeSec: 110,
  protocol: 'ETHERNET',
  initialNodes: makeBaseEthernetNodes().map((n) =>
    n.id === 'vfd' ? { ...n, deviceName: 'vfd-sem-nome' } : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'd1', label: 'Receita (Hz)', kind: 'HMI_NUMERIC_DISPLAY', boundTag: 'VW10' },
  ],
  checkWin: (s) => {
    const vfd = s.nodes.find((n) => n.id === 'vfd');
    const ok = vfd?.deviceName.trim().toLowerCase() === 'vfd-esteira-01';
    return {
      won: ok,
      progress: ok ? 1 : 0,
      message: 'Defina o Device Name do VFD como vfd-esteira-01.',
    };
  },
};
