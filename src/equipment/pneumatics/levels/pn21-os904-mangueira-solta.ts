import type { PneumaticsLevelDefinition } from '../types';

export const pn21Os904MangueiraSolta: PneumaticsLevelDefinition = {
  id: 'pn21-os904-mangueira-solta',
  module: 4,
  order: 21,
  orderNumber: 'OS #904',
  title: 'Mangueira Rompida (DISCONNECTED_HOSE)',
  difficulty: 'AVANCADO',
  briefing:
    'A válvula comuta normalmente, mas há vazamento de ar, a pressão da linha cai e 1A não avança. Repare/reconecte a mangueira e valide o curso.',
  conceptSummary:
    'Mangueiras soltas ou furadas derrubam a pressão efetiva do atuador e desperdiçam ar comprimido na planta.',
  maxScore: 1800,
  parTimeSec: 150,
  initialControlMode: 'DIRECT_S1_Y1',
  initialFault: 'DISCONNECTED_HOSE',
  showMaintenanceControls: true,
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => ({
    won: s.repaired && s.lineBar >= 5.0 && s.hasExtendedOnce,
    progress: s.repaired ? 0.65 : 0,
    message: s.repaired ? 'Mangueira reconectada — teste com S1!' : 'Clique em Reparar/Substituir.',
  }),
};
