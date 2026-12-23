import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  DEFAULT_PENALTIES,
  isLampLit,
  isSensorDetecting,
  isSensorPowered,
  makeLamp,
  makePsu,
  makeSensor,
} from './helpers';

export const s10FotoeletricoDifuso: SensorLevelDefinition = {
  id: 's10-fotoeletrico-difuso',
  module: 3,
  order: 13,
  title: 'Fotoelétrico Difuso (B3)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Alimente e ligue o sensor fotoelétrico difuso B3 para acender H1 quando uma caixa (Metal ou Plástico) passar à frente dele.',
  conceptSummary:
    'No sensor fotoelétrico difuso, o emissor e o receptor ficam no mesmo corpo: a luz bate na peça e volta para o sensor.',
  components: [
    makePsu('PS1', 80, 130),
    makeSensor({ id: 'B3', label: 'B3 Difuso', subtype: 'PHOTO_DIFFUSE', polarity: 'PNP', x: 340, y: 130 }),
    makeLamp({ id: 'H1', color: 'green', x: 600, y: 130 }),
  ],
  initialWires: [...acFeedWires('PS1')],
  initialTargetMaterial: 'PLASTIC',
  winCondition: (state) => {
    if (isSensorPowered(state, 'B3') && isSensorDetecting(state, 'B3') && isLampLit(state, 'H1') && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'B3 detectou a reflexão óptica e acendeu H1!' };
    }
    return {
      won: false,
      progress: isSensorPowered(state, 'B3') ? 0.5 : 0,
      message: 'Alimente B3 (BN/+24V, BU/0V), ligue BK → H1 e aproxime o alvo.',
    };
  },
  maxScore: 1200,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 90,
};
