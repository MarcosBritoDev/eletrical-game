import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  COLOR_BK,
  COLOR_BN,
  COLOR_BU,
  DEFAULT_PENALTIES,
  isSensorDetecting,
  makeLamp,
  makePsu,
  makeSensor,
  w,
} from './helpers';

export const s01MetalPlasticoLuz: SensorLevelDefinition = {
  id: 's01-metal-plastico-luz',
  module: 0,
  order: 1,
  title: 'Metal, Plástico e Luz',
  difficulty: 'INICIANTE',
  briefing:
    'Três sensores diferentes estão lado a lado e já alimentados: B1 (Indutivo), B2 (Capacitivo) e B3 (Fotoelétrico Difuso). Teste Metal, Plástico e Líquido.',
  conceptSummary:
    'B1 (Indutivo) só enxerga Metal. B2 (Capacitivo) enxerga Metal, Plástico e Líquido. B3 (Fotoelétrico Difuso) enxerga objetos que refletem a luz.',
  components: [
    makePsu('PS1', 60, 140),
    makeSensor({ id: 'B1', label: 'B1 Indutivo', subtype: 'INDUCTIVE', x: 280, y: 60 }),
    makeSensor({ id: 'B2', label: 'B2 Capacitivo', subtype: 'CAPACITIVE', x: 280, y: 185 }),
    makeSensor({ id: 'B3', label: 'B3 Difuso', subtype: 'PHOTO_DIFFUSE', x: 280, y: 310 }),
    makeLamp({ id: 'H1', label: 'H1', color: 'amber', x: 560, y: 60 }),
    makeLamp({ id: 'H2', label: 'H2', color: 'blue', x: 560, y: 185 }),
    makeLamp({ id: 'H3', label: 'H3', color: 'green', x: 560, y: 310 }),
  ],
  initialWires: [
    ...acFeedWires('PS1'),
    w('b1-bn', 'PS1', '+24V', 'B1', 'BN', COLOR_BN),
    w('b1-bu', 'PS1', '0V', 'B1', 'BU', COLOR_BU),
    w('b1-bk', 'B1', 'BK', 'H1', 'X1', COLOR_BK),
    w('h1-0v', 'H1', 'X2', 'PS1', '0V', COLOR_BU),
    w('b2-bn', 'PS1', '+24V', 'B2', 'BN', COLOR_BN),
    w('b2-bu', 'PS1', '0V', 'B2', 'BU', COLOR_BU),
    w('b2-bk', 'B2', 'BK', 'H2', 'X1', COLOR_BK),
    w('h2-0v', 'H2', 'X2', 'PS1', '0V', COLOR_BU),
    w('b3-bn', 'PS1', '+24V', 'B3', 'BN', COLOR_BN),
    w('b3-bu', 'PS1', '0V', 'B3', 'BU', COLOR_BU),
    w('b3-bk', 'B3', 'BK', 'H3', 'X1', COLOR_BK),
    w('h3-0v', 'H3', 'X2', 'PS1', '0V', COLOR_BU),
  ],
  tutorialSteps: [
    {
      id: 'test-metal',
      instruction: 'Passo 1: Escolha Metal e coloque Perto (NEAR). Todos os 3 sensores (B1, B2 e B3) acendem!',
      validate: (state) =>
        isSensorDetecting(state, 'B1') && isSensorDetecting(state, 'B2') && isSensorDetecting(state, 'B3'),
    },
    {
      id: 'test-plastic',
      instruction: 'Passo 2: Troque para Plástico. Note que B2 e B3 acendem, mas B1 ignora!',
      validate: (state) =>
        !isSensorDetecting(state, 'B1') && isSensorDetecting(state, 'B2') && isSensorDetecting(state, 'B3'),
    },
    {
      id: 'test-liquid',
      instruction: 'Passo 3: Agora teste Líquido. B2 detecta e B1 continua apagado!',
      validate: (state) =>
        !isSensorDetecting(state, 'B1') && isSensorDetecting(state, 'B2'),
    },
  ],
  winCondition: (_state, ui) => {
    const didMetal = ui.testedMaterials.includes('METAL');
    const didPlastic = ui.testedMaterials.includes('PLASTIC');
    const didLiquid = ui.testedMaterials.includes('LIQUID');
    const progress = (didMetal ? 0.34 : 0) + (didPlastic ? 0.33 : 0) + (didLiquid ? 0.33 : 0);
    if (didMetal && didPlastic && didLiquid) {
      return { won: true, progress: 1, message: 'Excelente! Você testou Metal, Plástico e Líquido em B1, B2 e B3.' };
    }
    return {
      won: false,
      progress,
      message: !didMetal
        ? 'Teste Metal (Perto).'
        : !didPlastic
          ? 'Teste Plástico (Perto).'
          : 'Teste Líquido (Perto) para concluir.',
    };
  },
  maxScore: 1000,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 60,
};
