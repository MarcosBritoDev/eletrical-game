import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  COLOR_BK,
  COLOR_BN,
  COLOR_BU,
  DEFAULT_PENALTIES,
  isRelayEnergized,
  isSensorDetecting,
  makePsu,
  makeRelay,
  makeSensor,
  w,
} from './helpers';

export const s17Os504FioSinalRompido: SensorLevelDefinition = {
  id: 's17-os504-fio-sinal-rompido',
  module: 4,
  order: 20,
  title: 'OS #504 — Fio de Sinal Rompido',
  difficulty: 'AVANCADO',
  briefing:
    'OS #504: O LED de B2 acende normalmente ao detectar plástico, mas o sinal não chega em KA1:A1. Rastreie em VDC e religue o cabo BK → KA1:A1.',
  conceptSummary:
    'Quando o sensor acende mas a carga não atua, meça VDC na saída BK e depois na entrada KA1:A1. Se há +24V em BK e 0V em A1, o fio de sinal está rompido.',
  components: [
    makePsu('PS1', 80, 130),
    makeSensor({ id: 'B2', label: 'B2 Capacitivo', subtype: 'CAPACITIVE', polarity: 'PNP', x: 340, y: 130 }),
    makeRelay('KA1', 600, 130),
  ],
  initialWires: [
    ...acFeedWires('PS1'),
    w('w-bn', 'PS1', '+24V', 'B2', 'BN', COLOR_BN),
    w('w-bu', 'PS1', '0V', 'B2', 'BU', COLOR_BU),
    w('w-bk-broken', 'B2', 'BK', 'KA1', 'A1', COLOR_BK, true),
    w('w-ka-0v', 'KA1', 'A2', 'PS1', '0V', COLOR_BU),
  ],
  initialTargetMaterial: 'PLASTIC',
  allowReplace: true,
  winCondition: (state) => {
    if (isSensorDetecting(state, 'B2') && isRelayEnergized(state, 'KA1') && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'OS #504 resolvida! Fio de sinal BK → KA1:A1 restaurado.' };
    }
    return {
      won: false,
      progress: state.wires.some((wire) => !wire.broken && wire.from.terminal === 'BK') ? 0.6 : 0,
      message: 'Religue B2:BK em KA1:A1 (remova o cabo rompido se preferir) e aproxime Plástico.',
    };
  },
  maxScore: 1900,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 160,
};
