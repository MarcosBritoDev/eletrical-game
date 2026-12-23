import type { FoundationLevelDefinition } from '../types';

export const f06AbertoFechadoCurto: FoundationLevelDefinition = {
  id: 'f06-aberto-fechado-curto',
  module: 2,
  order: 6,
  title: 'Aberto, Fechado e Curto-Circuito',
  difficulty: 'INICIANTE',
  briefing:
    'Clique nos 3 estados do circuito para comparar: aberto (não liga), fechado (funciona normalmente) e curto-circuito (disjuntor desarma).',
  conceptSummary:
    'Aberto = caminho interrompido. Fechado = corrente passa pela carga. Curto = fase encosta direto no neutro/outra fase sem carga, disparando Q1.',
  maxScore: 1000,
  parTimeSec: 45,
  tutorialSteps: [
    {
      instruction:
        'Clique em todos os 3 estados (Aberto, Fechado e Curto-Circuito) para ver o que acontece com a lâmpada e com o disjuntor Q1.',
    },
  ],
  challenge: {
    kind: 'CIRCUIT_TOGGLE',
    visualMode: 'OPEN_CLOSED_SHORT',
    selectionMode: 'SINGLE',
    toggles: [
      { id: 'open', label: 'Aberto', sublabel: 'Chave desligada', initialOn: true, accentColor: 'sky' },
      { id: 'closed', label: 'Fechado', sublabel: 'Caminho normal', accentColor: 'emerald' },
      { id: 'short', label: 'Curto-Circuito', sublabel: 'Fase direto no Neutro', accentColor: 'rose' },
    ],
    requiredStateIds: ['open', 'closed', 'short'],
    explainState: (activeIds) => {
      const id = activeIds[0] ?? 'open';
      if (id === 'closed') {
        return {
          status: 'OK',
          headline: 'Circuito Fechado — Funciona!',
          detail: 'A corrente sai da fase, atravessa a lâmpada (carga) e retorna pelo neutro. Tudo seguro.',
          lampOn: true,
          breakerTripped: false,
          currentA: 0.5,
          voltageLabel: '220 Vca',
        };
      }
      if (id === 'short') {
        return {
          status: 'SHORT',
          headline: 'Curto-Circuito — Q1 Desarmou!',
          detail: 'A fase encontrou o neutro sem passar por nenhuma carga. A corrente disparou e o disjuntor Q1 protegeu o cabo!',
          lampOn: false,
          breakerTripped: true,
          currentA: 120,
          voltageLabel: '0 V (desarmado)',
        };
      }
      return {
        status: 'OFF',
        headline: 'Circuito Aberto — Nada Liga',
        detail: 'A chave está aberta, cortando o caminho. Sem caminho fechado, não existe corrente elétrica.',
        lampOn: false,
        breakerTripped: false,
        currentA: 0,
        voltageLabel: '220 Vca (aguardando)',
      };
    },
    successMessage: 'Você comparou os 3 estados essenciais: aberto, fechado e curto-circuito!',
  },
};
