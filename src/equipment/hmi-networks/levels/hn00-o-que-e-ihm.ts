import { getTagValue } from '../solver';
import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn00OQueEIhm: HmiLevelDefinition = {
  id: 'hn00-o-que-e-ihm',
  module: 0,
  order: 0,
  title: 'A Tela Touch da Máquina',
  difficulty: 'INICIANTE',
  briefing:
    'Clique no botão LIGAR na tela da IHM para acionar o bit M0.0 dentro do CLP e ligar a saída Q0.0.',
  conceptSummary:
    'A IHM substitui botões físicos por elementos digitais que leem e escrevem diretamente nos endereços do CLP.',
  maxScore: 1000,
  parTimeSec: 45,
  protocol: 'ETHERNET',
  initialNodes: makeBaseEthernetNodes(),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'btn1', label: 'LIGAR', kind: 'HMI_BUTTON', boundTag: 'M0.0' },
    { id: 'ind1', label: 'STATUS MOTOR', kind: 'HMI_INDICATOR', boundTag: 'Q0.0' },
  ],
  checkWin: (s) => ({
    won: getTagValue(s.tags, 'M0.0') === true,
    progress: getTagValue(s.tags, 'M0.0') === true ? 1 : 0,
    message: 'Clique em LIGAR na tela da IHM.',
  }),
};
