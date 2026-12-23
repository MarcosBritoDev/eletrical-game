import type { PneumaticsLevelDefinition } from '../types';

export const pn18Os901SemPressao: PneumaticsLevelDefinition = {
  id: 'pn18-os901-sem-pressao',
  module: 4,
  order: 18,
  orderNumber: 'OS #901',
  title: 'Linha Parada (LOW_PRESSURE)',
  difficulty: 'AVANCADO',
  briefing:
    'As solenoides acendem, mas nenhum cilindro se mexe! Confira o manômetro do FRL (1.5 bar), restaure para 6.0 bar e teste o avanço com S1.',
  conceptSummary:
    'Sempre verifique a pressão no manômetro FRL antes de desmontar válvulas ou abrir o painel elétrico.',
  maxScore: 1700,
  parTimeSec: 140,
  initialControlMode: 'DIRECT_S1_Y1',
  initialFault: 'LOW_PRESSURE',
  showMaintenanceControls: true,
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => ({
    won: s.lineBar >= 5.5 && s.hasExtendedOnce,
    progress: s.lineBar >= 5.5 ? 0.65 : 0,
    message: s.lineBar >= 5.5 ? 'Pressão restaurada — pressione S1!' : 'Ajuste o FRL para 6.0 bar.',
  }),
};
