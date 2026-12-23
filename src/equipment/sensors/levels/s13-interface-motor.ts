import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  DEFAULT_PENALTIES,
  isContactorEnergized,
  isMotorRunning,
  isRelayEnergized,
  isSensorPowered,
  makeContactor,
  makeMotor,
  makePsu,
  makeRelay,
  makeSensor,
} from './helpers';

export const s13InterfaceMotor: SensorLevelDefinition = {
  id: 's13-interface-motor',
  module: 3,
  order: 16,
  title: 'Do Sensor ao Motor (B1 → KA1 → K1 → M1)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Integre 24 Vcc e 220 Vca: sensor B1 atraca KA1; o contato seco KA1:13–14 alimenta a bobina de K1 (220 Vca) para partir o motor M1.',
  conceptSummary:
    'O relé de interface (KA1) isola eletricamente o comando sensível em 24 Vcc da potência em 220 Vca usada por contatores e motores.',
  components: [
    makePsu('PS1', 60, 120),
    makeSensor({ id: 'B1', label: 'B1 Indutivo', subtype: 'INDUCTIVE', polarity: 'PNP', x: 255, y: 120 }),
    makeRelay('KA1', 465, 120),
    makeContactor('K1', 670, 95),
    makeMotor('M1', 670, 275),
  ],
  initialWires: [...acFeedWires('PS1')],
  initialTargetMaterial: 'METAL',
  winCondition: (state) => {
    const b1Ok = isSensorPowered(state, 'B1');
    const ka1Ok = isRelayEnergized(state, 'KA1');
    const k1Ok = isContactorEnergized(state, 'K1');
    const m1Ok = isMotorRunning(state, 'M1');
    if (b1Ok && ka1Ok && k1Ok && m1Ok && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'Integração completa! B1 → KA1 → K1 → M1 operando.' };
    }
    const progress = (b1Ok ? 0.25 : 0) + (ka1Ok ? 0.25 : 0) + (k1Ok ? 0.25 : 0) + (m1Ok ? 0.25 : 0);
    return {
      won: false,
      progress,
      message: !ka1Ok
        ? 'Ligue B1 (24 Vcc) para atracar KA1 ao aproximar Metal.'
        : 'Use KA1:13–14 no 220 Vca para energizar K1 e ligar M1.',
    };
  },
  maxScore: 1500,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 120,
};
