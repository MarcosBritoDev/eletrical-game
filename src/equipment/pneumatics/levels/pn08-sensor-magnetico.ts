import { allWiresConnected } from '../solver';
import type { PneumaticsLevelDefinition } from '../types';

export const pn08SensorMagnetico: PneumaticsLevelDefinition = {
  id: 'pn08-sensor-magnetico',
  module: 1,
  order: 8,
  title: 'Lendo a Posição (1B1 e 1B2)',
  difficulty: 'INICIANTE',
  briefing:
    'Alimente os sensores magnéticos 1B1/1B2 e ligue 1B2 à lâmpada H1. Pressione S1 para avançar 1A e confirmar H1 acesa no fim do curso.',
  conceptSummary:
    'Sensores magnéticos detectam o ímã do êmbolo sem contato físico e enviam 24 Vcc ao comando ou CLP.',
  maxScore: 1200,
  parTimeSec: 90,
  initialControlMode: 'SENSOR_LAMP',
  showWiringChecklist: true,
  initialWires: [
    { id: 'w1', label: 'Alimentar 1B1 / 1B2 (+24V / 0V)', connected: false },
    { id: 'w2', label: 'Saída 1B2 → Lâmpada H1 → 0V', connected: false },
  ],
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => ({
    won: allWiresConnected(s.wires) && s.h1LampOn,
    progress: allWiresConnected(s.wires) ? (s.h1LampOn ? 1 : 0.6) : 0,
    message: s.h1LampOn ? 'Sensor 1B2 detectou 1A e acendeu H1!' : 'Avance 1A até 1B2 acender H1.',
  }),
};
