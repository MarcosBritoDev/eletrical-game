import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  COLOR_BK,
  COLOR_BN,
  COLOR_BU,
  DEFAULT_PENALTIES,
  isRelayEnergized,
  isSensorPowered,
  makePsu,
  makeRelay,
  makeSensor,
  w,
} from './helpers';

export const s14Os501SensorApagado: SensorLevelDefinition = {
  id: 's14-os501-sensor-apagado',
  module: 4,
  order: 17,
  title: 'OS #501 — Sensor Apagado',
  difficulty: 'AVANCADO',
  briefing:
    'OS #501: O LED de alimentação de B1 não acende mesmo com a fonte PS1 ligada. Meça em VDC, encontre o cabo aberto e restaure a alimentação sem trocar peças boas.',
  conceptSummary:
    'Antes de condenar um sensor apagado, meça +24V entre BN e BU em VDC. Muitas vezes o defeito é apenas o cabo marrom (+24V) rompido.',
  components: [
    makePsu('PS1', 80, 130),
    makeSensor({ id: 'B1', label: 'B1 Indutivo', subtype: 'INDUCTIVE', polarity: 'PNP', x: 340, y: 130 }),
    makeRelay('KA1', 600, 130),
  ],
  initialWires: [
    ...acFeedWires('PS1'),
    w('w-bn-broken', 'PS1', '+24V', 'B1', 'BN', COLOR_BN, true),
    w('w-bu', 'PS1', '0V', 'B1', 'BU', COLOR_BU),
    w('w-bk', 'B1', 'BK', 'KA1', 'A1', COLOR_BK),
    w('w-ka-0v', 'KA1', 'A2', 'PS1', '0V', COLOR_BU),
  ],
  initialTargetMaterial: 'METAL',
  allowReplace: true,
  winCondition: (state) => {
    if (isSensorPowered(state, 'B1') && state.targetNear && isRelayEnergized(state, 'KA1') && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'OS #501 resolvida! Alimentação +24V restaurada em B1:BN.' };
    }
    return {
      won: false,
      progress: isSensorPowered(state, 'B1') ? 0.6 : 0,
      message: isSensorPowered(state, 'B1')
        ? 'Aproxime Metal para confirmar que KA1 atraca.'
        : 'Meça em VDC e substitua o cabo BN (+24V) aberto.',
    };
  },
  maxScore: 1700,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 140,
};
