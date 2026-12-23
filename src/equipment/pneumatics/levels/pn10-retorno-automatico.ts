import { allWiresConnected } from '../solver';
import type { PneumaticsLevelDefinition } from '../types';

export const pn10RetornoAutomatico: PneumaticsLevelDefinition = {
  id: 'pn10-retorno-automatico',
  module: 2,
  order: 10,
  title: 'Avanço e Retorno Automático (A+ A-)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Ligue S1 + 1B1 → Y1 (avanço) e 1B2 → Y2 (retorno automático). Dê um pulso em S1 e veja o ciclo A+ A- completar sozinho.',
  conceptSummary:
    'O sensor de fim de curso 1B2 dispara automaticamente a solenoide de retorno Y2 ao final do curso.',
  maxScore: 1400,
  parTimeSec: 120,
  initialControlMode: 'AUTO_RETURN',
  showWiringChecklist: true,
  initialWires: [
    { id: 'w1', label: 'S1 · 1B1 → Y1 (A+)', connected: false },
    { id: 'w2', label: '1B2 → Y2 (A-)', connected: false },
  ],
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A (Biestável)', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_BI', extendSolenoid: 'Y1', retractSolenoid: 'Y2' },
  ],
  checkWin: (s) => ({
    won: allWiresConnected(s.wires) && s.cyclesCompleted >= 1,
    progress: allWiresConnected(s.wires) ? (s.hasExtendedOnce ? 0.7 : 0.35) : 0,
    message: 'Pulse S1 para executar um ciclo completo A+ A-.',
  }),
};
