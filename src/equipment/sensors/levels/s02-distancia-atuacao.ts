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

export const s02DistanciaAtuacao: SensorLevelDefinition = {
  id: 's02-distancia-atuacao',
  module: 0,
  order: 2,
  title: 'A Distância Importa (Alcance)',
  difficulty: 'INICIANTE',
  briefing:
    'Um sensor não enxerga a sala toda: ele tem um alcance curto. O alvo de Metal já está selecionado e Longe (FAR). Aproxime para Perto (NEAR) e depois afaste de novo.',
  conceptSummary:
    'Todo sensor tem uma distância nominal de atuação (Sn). Enquanto a peça está longe (FAR), não há detecção; quando entra na zona sensível (NEAR), a saída aciona.',
  components: [
    makePsu('PS1', 80, 120),
    makeSensor({ id: 'B1', label: 'B1 Indutivo', subtype: 'INDUCTIVE', polarity: 'PNP', x: 340, y: 120 }),
    makeLamp({ id: 'H1', color: 'green', x: 600, y: 120 }),
  ],
  initialWires: [
    ...acFeedWires('PS1'),
    w('w-bn', 'PS1', '+24V', 'B1', 'BN', COLOR_BN),
    w('w-bu', 'PS1', '0V', 'B1', 'BU', COLOR_BU),
    w('w-bk', 'B1', 'BK', 'H1', 'X1', COLOR_BK),
    w('w-h1-0v', 'H1', 'X2', 'PS1', '0V', COLOR_BU),
  ],
  initialTargetMaterial: 'METAL',
  initialTargetDistance: 'FAR',
  tutorialSteps: [
    {
      id: 'dist-near',
      instruction:
        'Passo 1: B1 não enxerga o Metal porque está Longe (FAR). Clique em Perto (NEAR) para aproximar e ver o LED e H1 acenderem!',
      validate: (state) => isSensorDetecting(state, 'B1') && isLampLit(state, 'H1'),
    },
    {
      id: 'dist-far',
      instruction:
        'Passo 2: Agora clique em Longe (FAR) para afastar o Metal e ver B1 e H1 apagarem.',
      validate: (state, ui) =>
        ui.testedMaterials.includes('METAL') &&
        state.targetDistance === 'FAR' &&
        !isSensorDetecting(state, 'B1'),
    },
  ],
  winCondition: (state, ui) => {
    const sawMetalNear = ui.testedMaterials.includes('METAL');
    const backToFar = state.targetDistance === 'FAR';
    if (sawMetalNear && backToFar && !isSensorDetecting(state, 'B1')) {
      return { won: true, progress: 1, message: 'Perfeito! Você entendeu a distância de atuação do sensor.' };
    }
    return {
      won: false,
      progress: sawMetalNear ? 0.6 : 0,
      message: sawMetalNear
        ? 'Agora afaste o alvo para Longe (FAR).'
        : 'Aproxime o Metal para Perto (NEAR).',
    };
  },
  maxScore: 1000,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 60,
};
