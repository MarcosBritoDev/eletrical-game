import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  DEFAULT_PENALTIES,
  isRelayEnergized,
  isSensorDetecting,
  isSensorPowered,
  makePsu,
  makeRelay,
  makeSensor,
} from './helpers';

export const s07LigacaoPnp: SensorLevelDefinition = {
  id: 's07-ligacao-pnp',
  module: 2,
  order: 10,
  title: 'Ligação PNP (Sinal Positivo)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Ligue o sensor PNP B1 para acionar o relé de interface KA1. No padrão PNP, o fio BK envia +24V, então KA1:A2 vai no 0V.',
  conceptSummary:
    'No sensor PNP (sourcing), o sinal BK entrega +24V. A carga (KA1) deve ter o outro lado (A2) ligado fixo ao 0V.',
  components: [
    makePsu('PS1', 80, 130),
    makeSensor({ id: 'B1', label: 'B1 PNP', subtype: 'INDUCTIVE', polarity: 'PNP', x: 330, y: 130 }),
    makeRelay('KA1', 590, 130),
  ],
  initialWires: [...acFeedWires('PS1')],
  initialTargetMaterial: 'METAL',
  tutorialSteps: [
    {
      id: 'power-pnp',
      instruction: 'Alimente B1: ligue BN em +24V e BU em 0V.',
      validate: (state) => isSensorPowered(state, 'B1'),
    },
    {
      id: 'wire-ka1-pnp',
      instruction: 'Ligue B1:BK em KA1:A1 e KA1:A2 em PS1:0V. Depois aproxime Metal para atracar KA1!',
      validate: (state) => isSensorDetecting(state, 'B1') && isRelayEnergized(state, 'KA1'),
    },
  ],
  winCondition: (state) => {
    const a2Is0v = state.potentials['KA1:A2']?.includes('NEG0') === true;
    if (isSensorPowered(state, 'B1') && isRelayEnergized(state, 'KA1') && a2Is0v && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'Ligação PNP concluída! KA1 atracado com +24V em BK.' };
    }
    return {
      won: false,
      progress: isSensorPowered(state, 'B1') ? 0.5 : 0,
      message: 'Ligue B1 (BN/+24V, BU/0V), BK → KA1:A1 e KA1:A2 → 0V; aproxime Metal.',
    };
  },
  maxScore: 1200,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 90,
};
