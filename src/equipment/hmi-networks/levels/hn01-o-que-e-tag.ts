import { getTagValue } from '../solver';
import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn01OQueETag: HmiLevelDefinition = {
  id: 'hn01-o-que-e-tag',
  module: 0,
  order: 1,
  title: 'O que é uma TAG?',
  difficulty: 'INICIANTE',
  briefing:
    'Cada campo da IHM aponta para uma TAG do CLP. Altere a receita VW10 para 60 Hz e observe o valor atualizar na tabela de Tags.',
  conceptSummary:
    'TAG é o apelido simbólico de um endereço real do CLP (ex.: SETPOINT_HZ = VW10, CMD_LIGAR = M0.0).',
  maxScore: 1000,
  parTimeSec: 60,
  protocol: 'ETHERNET',
  initialNodes: makeBaseEthernetNodes(),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'in1', label: 'Receita (Hz)', kind: 'HMI_NUMERIC_INPUT', boundTag: 'VW10' },
    { id: 'd1', label: 'Contagem CV', kind: 'HMI_NUMERIC_DISPLAY', boundTag: 'VW12' },
  ],
  checkWin: (s) => ({
    won: Number(getTagValue(s.tags, 'VW10')) === 60,
    progress: Number(getTagValue(s.tags, 'VW10')) === 60 ? 1 : 0,
    message: 'Digite 60 no campo Receita (VW10).',
  }),
};
