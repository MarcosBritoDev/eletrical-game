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

export const s05CoresIec: SensorLevelDefinition = {
  id: 's05-cores-iec',
  module: 1,
  order: 8,
  title: 'Cores de Fio Padrão Industrial',
  difficulty: 'INICIANTE',
  briefing:
    'Identifique e ligue os 3 fios padrão IEC 60947-5-2 de B1: Marrom (BN) em +24V, Azul (BU) em 0V e Preto (BK) em H1 (com retorno em 0V).',
  conceptSummary:
    'No padrão mundial de sensores: BN (Marrom) é sempre +24V, BU (Azul) é 0V e BK (Preto) é a saída de sinal NA.',
  components: [
    makePsu('PS1', 80, 130),
    makeSensor({ id: 'B1', subtype: 'INDUCTIVE', polarity: 'PNP', x: 340, y: 130 }),
    makeLamp({ id: 'H1', color: 'green', x: 600, y: 130 }),
  ],
  initialWires: [...acFeedWires('PS1')],
  initialTargetMaterial: 'METAL',
  initialTargetNear: false,
  tutorialSteps: [
    {
      id: 'wire-power',
      instruction: 'Ligue BN (+24V) em PS1:+24V e BU (0V) em PS1:0V para alimentar B1.',
      highlightTool: 'connect',
      validate: (state) => isSensorPowered(state, 'B1'),
    },
    {
      id: 'wire-signal',
      instruction: 'Ligue BK em H1:X1 e H1:X2 em PS1:0V. Depois aproxime o alvo de Metal!',
      validate: (state) => isSensorDetecting(state, 'B1') && isLampLit(state, 'H1'),
    },
  ],
  winCondition: (state) => {
    if (isSensorPowered(state, 'B1') && isSensorDetecting(state, 'B1') && isLampLit(state, 'H1') && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'Cabos BN, BU e BK ligados no padrão IEC!' };
    }
    return {
      won: false,
      progress: isSensorPowered(state, 'B1') ? 0.5 : 0,
      message: 'Ligue BN em +24V, BU em 0V, BK em H1:X1, H1:X2 em 0V e aproxime Metal.',
    };
  },
  maxScore: 1000,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 60,
};
