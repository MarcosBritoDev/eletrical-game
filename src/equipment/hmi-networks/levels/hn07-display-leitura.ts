import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn07DisplayLeitura: HmiLevelDefinition = {
  id: 'hn07-display-leitura',
  module: 1,
  order: 7,
  title: 'Mostrador de Processo',
  difficulty: 'INICIANTE',
  briefing:
    'Vincule o mostrador Contagem Atual (CV) à Tag VW12 para acompanhar a produção em tempo real.',
  conceptSummary:
    'Displays numéricos de leitura exibem grandezas do processo sem permitir edição acidental pelo operador.',
  maxScore: 1200,
  parTimeSec: 90,
  protocol: 'ETHERNET',
  showTagBindingEditor: true,
  initialNodes: makeBaseEthernetNodes(),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'd1', label: 'Contagem Atual (CV)', kind: 'HMI_NUMERIC_DISPLAY', boundTag: 'VW10', expectedTag: 'VW12' },
  ],
  checkWin: (s) => ({
    won: s.elements[0].boundTag === 'VW12',
    progress: s.elements[0].boundTag === 'VW12' ? 1 : 0,
    message: 'Vincule Contagem Atual à Tag VW12.',
  }),
};
