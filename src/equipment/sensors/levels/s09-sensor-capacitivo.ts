import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  DEFAULT_PENALTIES,
  isLampLit,
  isSensorPowered,
  makeLamp,
  makePsu,
  makeSensor,
} from './helpers';

export const s09SensorCapacitivo: SensorLevelDefinition = {
  id: 's09-sensor-capacitivo',
  module: 2,
  order: 12,
  title: 'Sensor Capacitivo (B2 — Tudo)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Faça o cabeamento completo de B2 (capacitivo PNP) até H1 e detecte Plástico ou Líquido através da parede do tanque.',
  conceptSummary:
    'Sensores capacitivos detectam variações na capacitância do meio, identificando tanto metais quanto plástico, madeira, grãos e líquidos.',
  components: [
    makePsu('PS1', 80, 130),
    makeSensor({ id: 'B2', label: 'B2 Capacitivo', subtype: 'CAPACITIVE', polarity: 'PNP', x: 340, y: 130 }),
    makeLamp({ id: 'H1', color: 'blue', x: 600, y: 130 }),
  ],
  initialWires: [...acFeedWires('PS1')],
  winCondition: (state, ui) => {
    const powered = isSensorPowered(state, 'B2');
    const detectedNonMetal =
      (ui.testedMaterials.includes('PLASTIC') || ui.testedMaterials.includes('LIQUID')) &&
      (state.targetMaterial === 'PLASTIC' || state.targetMaterial === 'LIQUID') &&
      state.targetNear &&
      isLampLit(state, 'H1');
    if (powered && detectedNonMetal && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'Excelente! B2 detectou material não metálico.' };
    }
    return {
      won: false,
      progress: powered ? 0.5 : 0,
      message: 'Alimente B2, ligue BK → H1:X1, H1:X2 → 0V e aproxime Plástico ou Líquido.',
    };
  },
  maxScore: 1200,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 90,
};
