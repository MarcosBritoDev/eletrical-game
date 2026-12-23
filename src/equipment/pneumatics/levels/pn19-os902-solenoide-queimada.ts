import type { PneumaticsLevelDefinition } from '../types';

export const pn19Os902SolenoideQueimada: PneumaticsLevelDefinition = {
  id: 'pn19-os902-solenoide-queimada',
  module: 4,
  order: 19,
  orderNumber: 'OS #902',
  title: 'Solenoide Queimada (BURNED_SOLENOID)',
  difficulty: 'AVANCADO',
  briefing:
    'Chega 24 Vcc em Y1 e o override manual funciona, mas eletricamente 1A não avança! Meça Y1 em CONT (OL), substitua Y1 e valide com S1.',
  conceptSummary:
    'Override manual funcionando + 24 Vcc presente nos bornes + leitura OL na bobina = solenoide queimada.',
  maxScore: 1800,
  parTimeSec: 150,
  initialControlMode: 'DIRECT_S1_Y1',
  initialFault: 'BURNED_SOLENOID',
  showMaintenanceControls: true,
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => {
    const measuredOl = s.measurementsHistory.some(
      (m) => m.mode === 'CONT' && m.target === 'Y1'
    );
    return {
      won: measuredOl && s.repaired && s.hasExtendedOnce,
      progress: (Number(measuredOl) + Number(s.repaired) + Number(s.hasExtendedOnce)) / 3,
      message: 'Meça Y1 em CONT → clique em Reparar/Substituir → teste com S1.',
    };
  },
};
