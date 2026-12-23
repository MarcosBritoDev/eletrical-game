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

export const s12Sensor4Fios: SensorLevelDefinition = {
  id: 's12-sensor-4-fios',
  module: 3,
  order: 15,
  title: 'Sensor 4 Fios (NA + NF)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Ligue simultaneamente a saída NA (Preto BK) em H1 (Peça Presente) e a saída NF (Branco WH) em H2 (Esteira Livre).',
  conceptSummary:
    'Sensores de 4 fios oferecem duas saídas complementares: BK (NA) aciona quando há peça; WH (NF) permanece ativa quando o caminho está livre.',
  components: [
    makePsu('PS1', 80, 140),
    makeSensor({
      id: 'B1',
      label: 'B1 4 Fios',
      subtype: 'INDUCTIVE',
      polarity: 'PNP',
      wiresCount: 4,
      x: 330,
      y: 140,
    }),
    makeLamp({ id: 'H1', label: 'H1 Peça', color: 'amber', x: 600, y: 75 }),
    makeLamp({ id: 'H2', label: 'H2 Livre', color: 'green', x: 600, y: 205 }),
  ],
  initialWires: [...acFeedWires('PS1')],
  initialTargetMaterial: 'METAL',
  winCondition: (state, ui) => {
    const powered = isSensorPowered(state, 'B1');
    const nowDetect = state.targetNear && isLampLit(state, 'H1') && !isLampLit(state, 'H2');
    const sawFree = ui.testedNearOff;
    if (powered && nowDetect && sawFree && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'Saídas BK (NA) e WH (NF) funcionando em oposição!' };
    }
    const progress = (powered ? 0.35 : 0) + (isLampLit(state, 'H2') || isLampLit(state, 'H1') ? 0.35 : 0);
    return {
      won: false,
      progress,
      message: 'Ligue BN/+24V, BU/0V, BK → H1, WH → H2, retornos em 0V. Teste com e sem alvo.',
    };
  },
  maxScore: 1300,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 100,
};
