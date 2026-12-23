import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn02TelaVsCaboRede: HmiLevelDefinition = {
  id: 'hn02-tela-vs-cabo-rede',
  module: 0,
  order: 2,
  title: 'O que Acontece Quando o Cabo Cai (###)',
  difficulty: 'INICIANTE',
  briefing:
    'Desconecte o cabo RJ45 da IHM no mapa de rede e observe os valores virarem ###. Depois reconecte para restaurar a comunicação.',
  conceptSummary:
    'Sempre que uma IHM exibe ### nos campos numéricos, o primeiro passo é checar o cabo de rede (LINK) e o endereço IP.',
  maxScore: 1000,
  parTimeSec: 60,
  protocol: 'ETHERNET',
  initialNodes: makeBaseEthernetNodes(),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'd1', label: 'Receita (Hz)', kind: 'HMI_NUMERIC_DISPLAY', boundTag: 'VW10' },
    { id: 'd2', label: 'Contagem CV', kind: 'HMI_NUMERIC_DISPLAY', boundTag: 'VW12' },
  ],
  checkWin: (s) => ({
    won: s.inspectedCableToggle && s.diagnostics.hmiOnline,
    progress: s.inspectedCableToggle ? (s.diagnostics.hmiOnline ? 1 : 0.6) : 0,
    message: 'Desconecte e reconecte o cabo RJ45 da IHM.',
  }),
};
