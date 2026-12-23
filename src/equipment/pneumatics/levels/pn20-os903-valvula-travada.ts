import type { PneumaticsLevelDefinition } from '../types';

export const pn20Os903ValvulaTravada: PneumaticsLevelDefinition = {
  id: 'pn20-os903-valvula-travada',
  module: 4,
  order: 20,
  orderNumber: 'OS #903',
  title: 'Carretel Travado (STUCK_VALVE)',
  difficulty: 'AVANCADO',
  briefing:
    'Y1 recebe 24 Vcc, mas nem o override manual faz o cilindro se mexer! O carretel da válvula está travado. Teste o override, substitua a válvula e valide.',
  conceptSummary:
    'Quando o override manual também falha com ar normal no FRL, o problema é mecânico (carretel travado ou cilindro engripado).',
  maxScore: 1800,
  parTimeSec: 150,
  initialControlMode: 'DIRECT_S1_Y1',
  initialFault: 'STUCK_VALVE',
  showMaintenanceControls: true,
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => ({
    won: s.overrideTested && s.repaired && s.hasExtendedOnce,
    progress: (Number(s.overrideTested) + Number(s.repaired) + Number(s.hasExtendedOnce)) / 3,
    message: 'Teste o Override → clique em Reparar/Substituir → teste com S1.',
  }),
};
