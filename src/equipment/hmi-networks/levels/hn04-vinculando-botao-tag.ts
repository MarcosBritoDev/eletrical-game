import { getTagValue } from '../solver';
import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn04VinculandoBotaoTag: HmiLevelDefinition = {
  id: 'hn04-vinculando-botao-tag',
  module: 1,
  order: 4,
  title: 'Botão de Partida na Tela',
  difficulty: 'INICIANTE',
  briefing:
    'Vincule o botão INICIAR à Tag M0.0 do CLP e pressione-o na tela da IHM para ligar a saída.',
  conceptSummary:
    'Um botão na IHM precisa estar vinculado ao endereço exato do CLP para acionar o comando correto.',
  maxScore: 1100,
  parTimeSec: 75,
  protocol: 'ETHERNET',
  showTagBindingEditor: true,
  initialNodes: makeBaseEthernetNodes(),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'btn1', label: 'INICIAR', kind: 'HMI_BUTTON', boundTag: 'M0.1', expectedTag: 'M0.0' },
    { id: 'ind1', label: 'STATUS', kind: 'HMI_INDICATOR', boundTag: 'Q0.0' },
  ],
  checkWin: (s) => {
    const tagOk = s.elements[0].boundTag === 'M0.0';
    return {
      won: tagOk && getTagValue(s.tags, 'M0.0') === true,
      progress: tagOk ? 0.65 : 0,
      message: tagOk ? 'Pressione INICIAR na IHM!' : 'Vincule INICIAR à Tag M0.0.',
    };
  },
};
