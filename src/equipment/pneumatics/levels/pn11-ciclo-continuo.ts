import { allWiresConnected } from '../solver';
import type { PneumaticsLevelDefinition } from '../types';

export const pn11CicloContinuo: PneumaticsLevelDefinition = {
  id: 'pn11-ciclo-continuo',
  module: 2,
  order: 11,
  title: 'Ciclo Contínuo (Vai-e-Vem)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Habilite o relé K1 (Liga S1 / Desliga S0) em série com 1B1 (Y1) e 1B2 (Y2). Deixe 1A completar pelo menos 2 ciclos contínuos!',
  conceptSummary:
    'No ciclo contínuo, K1 mantém o sistema habilitado enquanto 1B1 e 1B2 alternam Y1 e Y2 infinitamente até S0.',
  maxScore: 1500,
  parTimeSec: 130,
  initialControlMode: 'CONTINUOUS_CYCLE',
  showWiringChecklist: true,
  initialWires: [
    { id: 'w1', label: 'Selo K1 (Liga S1 / Desliga S0)', connected: false },
    { id: 'w2', label: 'K1 · 1B1 → Y1 e K1 · 1B2 → Y2', connected: false },
  ],
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_BI', extendSolenoid: 'Y1', retractSolenoid: 'Y2' },
  ],
  checkWin: (s) => ({
    won: allWiresConnected(s.wires) && s.cyclesCompleted >= 2,
    progress: Math.min(1, s.cyclesCompleted / 2),
    message: `Ciclos concluídos: ${s.cyclesCompleted}/2`,
  }),
};
