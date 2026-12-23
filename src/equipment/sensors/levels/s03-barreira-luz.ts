import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  COLOR_BK,
  COLOR_BN,
  COLOR_BU,
  DEFAULT_PENALTIES,
  isLampLit,
  isSensorDetecting,
  makeLamp,
  makePsu,
  makeSensor,
  w,
} from './helpers';

export const s03BarreiraLuz: SensorLevelDefinition = {
  id: 's03-barreira-luz',
  module: 0,
  order: 3,
  title: 'O Botão de Luz (Barreira TX/RX)',
  difficulty: 'INICIANTE',
  briefing:
    'Na barreira óptica, o emissor TX manda um feixe de luz direto no receptor RX. Coloque uma peça (Plástico ou Metal) no meio para cortar o feixe e acender H1!',
  conceptSummary:
    'O sensor de barreira funciona ao contrário do que parece: quando não há peça, a luz passa livre. Quando uma peça corta o feixe, RX aciona a saída.',
  components: [
    makePsu('PS1', 60, 140),
    makeSensor({ id: 'TX', label: 'TX Emissor', subtype: 'PHOTO_BARRIER_TX', polarity: 'PNP', x: 245, y: 140 }),
    makeSensor({
      id: 'RX',
      label: 'RX Receptor',
      subtype: 'PHOTO_BARRIER_RX',
      polarity: 'PNP',
      x: 475,
      y: 140,
      pairId: 'TX',
    }),
    makeLamp({ id: 'H1', color: 'amber', x: 685, y: 140 }),
  ],
  initialWires: [
    ...acFeedWires('PS1'),
    w('tx-bn', 'PS1', '+24V', 'TX', 'BN', COLOR_BN),
    w('tx-bu', 'PS1', '0V', 'TX', 'BU', COLOR_BU),
    w('rx-bn', 'PS1', '+24V', 'RX', 'BN', COLOR_BN),
    w('rx-bu', 'PS1', '0V', 'RX', 'BU', COLOR_BU),
    w('rx-bk', 'RX', 'BK', 'H1', 'X1', COLOR_BK),
    w('h1-0v', 'H1', 'X2', 'PS1', '0V', COLOR_BU),
  ],
  initialTargetMaterial: 'NONE',
  initialTargetDistance: 'FAR',
  tutorialSteps: [
    {
      id: 'cut-beam',
      instruction:
        'Escolha Plástico ou Metal e clique em Perto (NEAR) para colocar a peça no meio e cortar o feixe de luz entre TX e RX!',
      validate: (state) => isSensorDetecting(state, 'RX') && isLampLit(state, 'H1'),
    },
  ],
  winCondition: (state) => {
    const blocked =
      (state.targetMaterial === 'PLASTIC' || state.targetMaterial === 'METAL') &&
      state.targetDistance === 'NEAR' &&
      isSensorDetecting(state, 'RX') &&
      isLampLit(state, 'H1');
    if (blocked) {
      return { won: true, progress: 1, message: 'Muito bem! Você cortou o feixe e RX acendeu H1.' };
    }
    return {
      won: false,
      progress: state.targetMaterial !== 'NONE' ? 0.5 : 0,
      message: 'Escolha Plástico ou Metal e clique em Perto (NEAR) para cortar o feixe.',
    };
  },
  maxScore: 1000,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 60,
};
