import { allWiresConnected } from '../solver';
import type { PneumaticsLevelDefinition } from '../types';

export const pn13SequenciaClassicaAB: PneumaticsLevelDefinition = {
  id: 'pn13-sequencia-classica-a-b',
  module: 2,
  order: 13,
  title: 'Sequência Clássica A+ B+ A- B-',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Coordene 1A e 2A na sequência industrial clássica: A+ (Y1) → B+ (Y3) → A- (Y2) → B- (Y4) usando os sensores 1B1/1B2/2B1/2B2.',
  conceptSummary:
    'A+ B+ A- B- é a base de máquinas de embalagem, carimbadeiras e prensas automáticas.',
  maxScore: 1700,
  parTimeSec: 160,
  initialControlMode: 'SEQ_AB_AB',
  showWiringChecklist: true,
  initialWires: [
    { id: 'w1', label: 'S1 → Y1 (A+)', connected: false },
    { id: 'w2', label: '1B2 → Y3 (B+)', connected: false },
    { id: 'w3', label: '2B2 → Y2 (A-)', connected: false },
    { id: 'w4', label: '1B1 → Y4 (B-)', connected: false },
  ],
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A (Prende)', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
    { id: '2A', label: 'Cilindro 2A (Carimba)', type: 'DOUBLE_ACTING', sensorRetractedId: '2B1', sensorExtendedId: '2B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_BI', extendSolenoid: 'Y1', retractSolenoid: 'Y2' },
    { id: 'V2', cylinderId: '2A', type: '5_2_BI', extendSolenoid: 'Y3', retractSolenoid: 'Y4' },
  ],
  checkWin: (s) => ({
    won: allWiresConnected(s.wires) && s.cyclesCompleted >= 1,
    progress: s.cyclesCompleted >= 1 ? 1 : Math.min(0.9, s.cyclePhase * 0.2),
    message: s.cyclesCompleted >= 1 ? 'A+ B+ A- B- completo!' : `Etapa atual: ${s.cyclePhase}/4`,
  }),
};
