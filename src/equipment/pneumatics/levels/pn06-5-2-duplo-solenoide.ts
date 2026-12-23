import { allWiresConnected } from '../solver';
import type { PneumaticsLevelDefinition } from '../types';

export const pn06_52DuploSolenoide: PneumaticsLevelDefinition = {
  id: 'pn06-5-2-duplo-solenoide',
  module: 1,
  order: 6,
  title: 'Válvula 5/2 Duplo Solenoide (Memória)',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue S1 → Y1 e S2 → Y2 na válvula biestável. Dê um pulso em S1 (1A avança e fica lá!) e depois um pulso em S2 para recuar.',
  conceptSummary:
    'A válvula 5/2 duplo solenoide tem memória pneumática: basta um pulso em Y1 para avançar e permanecer até um pulso em Y2.',
  maxScore: 1200,
  parTimeSec: 90,
  initialControlMode: 'BI_SOLENOID_S1_S2',
  showWiringChecklist: true,
  initialWires: [
    { id: 'w1', label: '+24V → S1 → Y1 → 0V', connected: false },
    { id: 'w2', label: '+24V → S2 → Y2 → 0V', connected: false },
  ],
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A (Biestável)', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_BI', extendSolenoid: 'Y1', retractSolenoid: 'Y2' },
  ],
  checkWin: (s) => ({
    won: allWiresConnected(s.wires) && s.hasExtendedOnce && s.hasRetractedAfterExtend,
    progress: allWiresConnected(s.wires) ? (s.hasExtendedOnce ? 0.7 : 0.35) : 0,
    message: 'Pulso em S1 avança e mantém; pulso em S2 recua.',
  }),
};
