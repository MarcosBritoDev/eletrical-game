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

export const s06SensorIndutivo: SensorLevelDefinition = {
  id: 's06-sensor-indutivo',
  module: 2,
  order: 9,
  title: 'Sensor Indutivo (B1 — Metal)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Alimente B1 (indutivo PNP), ligue a saída BK em H1 e comprove que ele ativa com Metal e ignora Plástico.',
  conceptSummary:
    'O sensor indutivo gera um campo eletromagnético na face frontal. Somente metais (ferro, aço, alumínio) alteram esse campo e acionam a saída.',
  components: [
    makePsu('PS1', 80, 130),
    makeSensor({ id: 'B1', label: 'B1 Indutivo', subtype: 'INDUCTIVE', polarity: 'PNP', x: 340, y: 130 }),
    makeLamp({ id: 'H1', color: 'amber', x: 600, y: 130 }),
  ],
  initialWires: [...acFeedWires('PS1')],
  winCondition: (state, ui) => {
    const powered = isSensorPowered(state, 'B1');
    const testedMetal = ui.testedMaterials.includes('METAL');
    const testedPlastic = ui.testedMaterials.includes('PLASTIC');
    const litMetal = state.targetMaterial === 'METAL' && state.targetNear && isLampLit(state, 'H1');
    const wiredLoad =
      state.potentials['H1:X2']?.includes('NEG0') === true &&
      state.wires.some(
        (wire) =>
          (wire.from.componentId === 'B1' && wire.from.terminal === 'BK' && wire.to.componentId === 'H1') ||
          (wire.to.componentId === 'B1' && wire.to.terminal === 'BK' && wire.from.componentId === 'H1')
      );

    if (powered && wiredLoad && testedMetal && testedPlastic && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'Comprovado: B1 detecta Metal e ignora Plástico!' };
    }
    const progress =
      (powered ? 0.3 : 0) + (wiredLoad ? 0.3 : 0) + (testedMetal || litMetal ? 0.2 : 0) + (testedPlastic ? 0.2 : 0);
    return {
      won: false,
      progress,
      message: !powered
        ? 'Alimente B1 (BN em +24V e BU em 0V).'
        : !wiredLoad
          ? 'Ligue B1:BK em H1:X1 e H1:X2 em 0V.'
          : 'Aproxime Metal e depois teste com Plástico.',
    };
  },
  maxScore: 1100,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 75,
};
