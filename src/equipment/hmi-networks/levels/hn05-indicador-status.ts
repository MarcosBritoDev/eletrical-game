import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn05IndicadorStatus: HmiLevelDefinition = {
  id: 'hn05-indicador-status',
  module: 1,
  order: 5,
  title: 'Sinaleiro de Status (Q0.0)',
  difficulty: 'INICIANTE',
  briefing:
    'Vincule o indicador STATUS MOTOR à saída Q0.0 para exibir corretamente se o motor está LIGADO ou PARADO.',
  conceptSummary:
    'Indicadores na IHM refletem o estado real das saídas digitais (Q) do CLP.',
  maxScore: 1100,
  parTimeSec: 75,
  protocol: 'ETHERNET',
  showTagBindingEditor: true,
  initialNodes: makeBaseEthernetNodes(),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'btn1', label: 'LIGAR', kind: 'HMI_BUTTON', boundTag: 'M0.0' },
    { id: 'ind1', label: 'STATUS MOTOR', kind: 'HMI_INDICATOR', boundTag: 'I0.2', expectedTag: 'Q0.0' },
  ],
  checkWin: (s) => ({
    won: s.elements[1].boundTag === 'Q0.0',
    progress: s.elements[1].boundTag === 'Q0.0' ? 1 : 0,
    message: 'Vincule STATUS MOTOR à Tag Q0.0.',
  }),
};
