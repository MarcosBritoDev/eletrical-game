import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn19Os1102TagTrocada: HmiLevelDefinition = {
  id: 'hn19-os1102-tag-trocada',
  module: 4,
  order: 19,
  orderNumber: 'OS #1102',
  title: 'Botão Liga Outra Máquina (WRONG_HMI_TAG)',
  difficulty: 'AVANCADO',
  briefing:
    'Ao apertar BOMBA 1 na IHM, quem liga é a BOMBA 2 (M0.1)! Corrija o vínculo de Tag do botão BOMBA 1 para M0.0.',
  conceptSummary:
    'Quando a rede está verde mas o comando atua no equipamento errado, audite a tabela de Tags da IHM.',
  maxScore: 1800,
  parTimeSec: 150,
  protocol: 'ETHERNET',
  initialFault: 'WRONG_HMI_TAG',
  showTagBindingEditor: true,
  initialNodes: makeBaseEthernetNodes(),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'btn1', label: 'BOMBA 1', kind: 'HMI_BUTTON', boundTag: 'M0.1', expectedTag: 'M0.0' },
  ],
  checkWin: (s) => ({
    won: s.elements[0].boundTag === 'M0.0',
    progress: s.elements[0].boundTag === 'M0.0' ? 1 : 0,
    message: 'Corrija a Tag de BOMBA 1 para M0.0.',
  }),
};
