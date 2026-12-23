import type { PneumaticsLevelDefinition } from '../types';

export const pn22Os905SensorMorto: PneumaticsLevelDefinition = {
  id: 'pn22-os905-sensor-morto',
  module: 4,
  order: 22,
  orderNumber: 'OS #905',
  title: 'Ciclo Trava Avançado (DEAD_MAGNETIC_SENSOR)',
  difficulty: 'AVANCADO',
  briefing:
    'No ciclo A+ A-, 1A avança mas trava na ponta! Meça 1B2 em VDC (0V mesmo avançado), substitua o sensor e complete 1 ciclo automático.',
  conceptSummary:
    'Um sensor magnético sem saída impede que a próxima etapa do ciclo automático dispare.',
  maxScore: 1900,
  parTimeSec: 160,
  initialControlMode: 'AUTO_RETURN',
  initialFault: 'DEAD_MAGNETIC_SENSOR',
  showMaintenanceControls: true,
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_BI', extendSolenoid: 'Y1', retractSolenoid: 'Y2' },
  ],
  checkWin: (s) => {
    const measured1b2 = s.measurementsHistory.some(
      (m) => m.mode === 'VDC' && m.target === '1B2'
    );
    return {
      won: measured1b2 && s.repaired && s.cyclesCompleted >= 1,
      progress: (Number(measured1b2) + Number(s.repaired) + Number(s.cyclesCompleted >= 1)) / 3,
      message: 'Avance 1A → meça 1B2 em VDC → clique em Reparar → pulse S1.',
    };
  },
};
