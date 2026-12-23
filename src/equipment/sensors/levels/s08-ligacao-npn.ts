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

export const s08LigacaoNpn: SensorLevelDefinition = {
  id: 's08-ligacao-npn',
  module: 2,
  order: 11,
  title: 'Ligação NPN (Sinal Negativo)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Ligue o sensor NPN B1 para acionar o relé KA1. No padrão NPN, o fio BK envia 0V, então KA1:A1 vai fixo em +24V.',
  conceptSummary:
    'No sensor NPN (sinking), o sinal BK fecha a carga para o 0V. A bobina KA1 precisa de +24V fixo em A1 e recebe 0V em A2 pelo fio BK.',
  components: [
    makePsu('PS1', 80, 130),
    makeSensor({ id: 'B1', label: 'B1 NPN', subtype: 'INDUCTIVE', polarity: 'NPN', x: 330, y: 130 }),
    makeRelay('KA1', 590, 130),
  ],
  initialWires: [...acFeedWires('PS1')],
  initialTargetMaterial: 'METAL',
  tutorialSteps: [
    {
      id: 'power-npn',
      instruction: 'Alimente B1: ligue BN em +24V e BU em 0V.',
      validate: (state) => isSensorPowered(state, 'B1'),
    },
    {
      id: 'wire-ka1-npn',
      instruction: 'Ligue KA1:A1 em +24V e B1:BK em KA1:A2. Depois aproxime Metal!',
      validate: (state) => isSensorDetecting(state, 'B1') && isRelayEnergized(state, 'KA1'),
    },
  ],
  winCondition: (state) => {
    const a1Is24v = state.potentials['KA1:A1']?.includes('POS24') === true;
    if (isSensorPowered(state, 'B1') && isRelayEnergized(state, 'KA1') && a1Is24v && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'Ligação NPN concluída! KA1 atracado com 0V em BK.' };
    }
    return {
      won: false,
      progress: isSensorPowered(state, 'B1') ? 0.5 : 0,
      message: 'Ligue B1 (BN/+24V, BU/0V), KA1:A1 → +24V e BK → KA1:A2; aproxime Metal.',
    };
  },
  maxScore: 1200,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 90,
};
