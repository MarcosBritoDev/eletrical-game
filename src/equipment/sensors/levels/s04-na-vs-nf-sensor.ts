import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  COLOR_BK,
  COLOR_BN,
  COLOR_BU,
  DEFAULT_PENALTIES,
  isLampLit,
  makeLamp,
  makePsu,
  makeSensor,
  w,
} from './helpers';

export const s04NaVsNfSensor: SensorLevelDefinition = {
  id: 's04-na-vs-nf-sensor',
  module: 0,
  order: 4,
  title: 'NA x NF no Sensor',
  difficulty: 'INICIANTE',
  briefing:
    'Dois sensores indutivos idênticos olham para o mesmo alvo: B1 é NA (ligado em H1) e B2 é NF (ligado em H2). Veja como eles se invertem!',
  conceptSummary:
    'Sem peça, o sensor NA fica desligado e o NF já começa ligado. Quando a peça chega perto, os dois invertem: NA liga e NF desliga.',
  components: [
    makePsu('PS1', 60, 140),
    makeSensor({
      id: 'B1',
      label: 'B1 (NA)',
      subtype: 'INDUCTIVE',
      polarity: 'PNP',
      outputMode: 'NA',
      x: 310,
      y: 70,
    }),
    makeSensor({
      id: 'B2',
      label: 'B2 (NF)',
      subtype: 'INDUCTIVE',
      polarity: 'PNP',
      outputMode: 'NF',
      x: 310,
      y: 215,
    }),
    makeLamp({ id: 'H1', label: 'H1 (NA)', color: 'green', x: 600, y: 70 }),
    makeLamp({ id: 'H2', label: 'H2 (NF)', color: 'amber', x: 600, y: 215 }),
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
  ],
  initialTargetMaterial: 'NONE',
  initialTargetDistance: 'FAR',
  tutorialSteps: [
    {
      id: 'observe-idle',
      instruction:
        'Olhe agora sem peça: B1 (NA) está apagado e B2 (NF) já está aceso! Agora escolha Metal e clique em Perto (NEAR).',
      validate: (state) => isLampLit(state, 'H1') && !isLampLit(state, 'H2'),
    },
  ],
  winCondition: (state) => {
    const inverted =
      state.targetMaterial === 'METAL' &&
      state.targetDistance === 'NEAR' &&
      isLampLit(state, 'H1') &&
      !isLampLit(state, 'H2');
    if (inverted) {
      return { won: true, progress: 1, message: 'Isso mesmo! H1 (NA) acendeu e H2 (NF) apagou.' };
    }
    return {
      won: false,
      progress: state.targetMaterial === 'METAL' ? 0.5 : 0,
      message: 'Escolha Metal e clique em Perto (NEAR) para inverter NA e NF.',
    };
  },
  maxScore: 1000,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 60,
};
