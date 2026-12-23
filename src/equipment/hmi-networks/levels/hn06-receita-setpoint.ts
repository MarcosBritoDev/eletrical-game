import { getTagValue } from '../solver';
import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn06ReceitaSetpoint: HmiLevelDefinition = {
  id: 'hn06-receita-setpoint',
  module: 1,
  order: 6,
  title: 'Campo de Receita (PV / Hz)',
  difficulty: 'INICIANTE',
  briefing:
    'Vincule o campo editável Receita à Tag VW10 e ajuste o setpoint para 50 Hz.',
  conceptSummary:
    'Tags inteiras (VW) permitem enviar receitas de velocidade, tempo ou contagem da IHM para o CLP.',
  maxScore: 1200,
  parTimeSec: 90,
  protocol: 'ETHERNET',
  showTagBindingEditor: true,
  initialNodes: makeBaseEthernetNodes(),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'in1', label: 'Receita (Hz)', kind: 'HMI_NUMERIC_INPUT', boundTag: 'VW12', expectedTag: 'VW10' },
  ],
  checkWin: (s) => {
    const tagOk = s.elements[0].boundTag === 'VW10';
    return {
      won: tagOk && Number(getTagValue(s.tags, 'VW10')) === 50,
      progress: tagOk ? 0.6 : 0,
      message: tagOk ? 'Ajuste a receita para 50 Hz.' : 'Vincule Receita à Tag VW10.',
    };
  },
};
