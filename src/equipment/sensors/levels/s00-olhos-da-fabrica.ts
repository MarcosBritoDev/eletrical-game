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

export const s00OlhosDaFabrica: SensorLevelDefinition = {
  id: 's00-olhos-da-fabrica',
  module: 0,
  order: 0,
  title: 'Olhos e Ouvidos da Fábrica',
  difficulty: 'INICIANTE',
  briefing:
    'Descubra como um sensor funciona! Não precisa ligar nenhum fio: escolha Metal no alvo acima do painel, aproxime de B1 e depois afaste.',
  conceptSummary:
    'Um sensor é como o olho da máquina: quando percebe uma peça por perto, ele acende seu LED e avisa o painel (aqui acendendo H1).',
  components: [
    makePsu('PS1', 80, 120),
    makeSensor({ id: 'B1', subtype: 'INDUCTIVE', polarity: 'PNP', x: 340, y: 120 }),
    makeLamp({ id: 'H1', color: 'green', x: 600, y: 120 }),
  ],
  initialWires: [
    ...acFeedWires('PS1'),
    w('w-bn', 'PS1', '+24V', 'B1', 'BN', COLOR_BN),
    w('w-bu', 'PS1', '0V', 'B1', 'BU', COLOR_BU),
    w('w-bk', 'B1', 'BK', 'H1', 'X1', COLOR_BK),
    w('w-h1-0v', 'H1', 'X2', 'PS1', '0V', COLOR_BU),
  ],
  initialTargetMaterial: 'NONE',
  initialTargetNear: false,
  tutorialSteps: [
    {
      id: 'step-near-metal',
      instruction:
        'Passo 1: Clique em Metal no seletor de alvo acima e depois em Aproximar Alvo. Veja o LED de B1 e a lâmpada H1 acenderem!',
      validate: (state) => isSensorDetecting(state, 'B1') && isLampLit(state, 'H1'),
    },
    {
      id: 'step-remove-target',
      instruction:
        'Passo 2: Agora clique em Sem Alvo (ou afaste o alvo) para ver B1 e H1 apagarem sozinhos.',
      validate: (state, ui) =>
        ui.testedMaterials.includes('METAL') && !isSensorDetecting(state, 'B1') && !isLampLit(state, 'H1'),
    },
  ],
  winCondition: (state, ui) => {
    const sawMetal = ui.testedMaterials.includes('METAL');
    const released = !state.targetNear || state.targetMaterial === 'NONE';
    if (sawMetal && released && ui.testedNearOff) {
      return { won: true, progress: 1, message: 'Muito bem! Você viu B1 detectar e liberar a peça.' };
    }
    return {
      won: false,
      progress: sawMetal ? 0.6 : 0,
      message: sawMetal ? 'Afaste o alvo (Sem Alvo) para concluir.' : 'Aproxime um alvo de Metal de B1.',
    };
  },
  maxScore: 1000,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 45,
};
