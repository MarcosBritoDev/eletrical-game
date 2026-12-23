import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outLamp, rung } from './helpers';

export const p05MapaDeEnderecos: PlcLevelDefinition = {
  id: 'p05-mapa-de-enderecos',
  module: 0,
  order: 5,
  title: 'Lendo Endereços (I0.x, Q0.x, M0.x)',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue S1 (I0.0) e observe os três tipos de endereço acesos: entrada física I0.0, memória interna M0.0 (não tem borne físico!) e saída física Q0.0.',
  conceptSummary:
    'I0.x = entrada física; Q0.x = saída física; M0.x = bit interno de memória usado para lógica intermediária.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Habilita', true)],
  fieldOutputs: [outLamp('Q0.0', 'H1', 'Motor/Lâmpada', 'green')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('M0.0'), {
      comment: 'Entrada I0.0 grava na memória interna M0.0',
      locked: true,
    }),
    rung('r2', [branch('b2', no('n2', 'M0.0'))], coil('Q0.0'), {
      comment: 'Memória M0.0 comanda saída física Q0.0',
      locked: true,
    }),
  ],
  palette: { allowEdit: false },
  tutorialSteps: [
    {
      id: 'turn-on-i00',
      instruction: 'Ative S1 (I0.0) para energizar M0.0 e Q0.0.',
      validate: (s) => s.inputs['I0.0'] && s.memories['M0.0'] && s.physicalOutputs['Q0.0'],
    },
    {
      id: 'click-leds',
      instruction: 'Clique nos indicadores I0.0, M0.0 e Q0.0 no painel à esquerda para confirmar a diferença.',
      validate: (_s, ui) =>
        ui.identifiedAddresses.includes('I0.0') &&
        ui.identifiedAddresses.includes('M0.0') &&
        ui.identifiedAddresses.includes('Q0.0'),
    },
  ],
  winCondition: (_s, ui) => {
    const count = ['I0.0', 'M0.0', 'Q0.0'].filter((a) => ui.identifiedAddresses.includes(a)).length;
    return {
      won: count === 3 && ui.observedMemoryOn && ui.observedQ00On,
      progress: count / 3,
      message: `Endereços verificados: ${count}/3 (clique em I0.0, M0.0 e Q0.0).`,
    };
  },
  maxScore: 1000,
  parTimeSec: 60,
};
