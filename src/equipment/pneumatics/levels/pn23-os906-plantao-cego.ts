import type { PneumaticsLevelDefinition } from '../types';

export const pn23Os906PlantaoCego: PneumaticsLevelDefinition = {
  id: 'pn23-os906-plantao-cego',
  module: 4,
  order: 23,
  orderNumber: 'OS #906',
  title: 'Plantão Cego (Desafio Final)',
  difficulty: 'AVANCADO',
  briefing:
    'A estação parou por uma falha aleatória oculta! Use o manômetro FRL, o override manual e o multímetro (VDC/CONT) para separar se o defeito é ar comprimido, mecânica da válvula ou elétrica 24 Vcc.',
  conceptSummary:
    'Metodologia de diagnóstico eletropneumático: 1) Conferir pressão no FRL → 2) Testar override manual → 3) Medir 24 Vcc e continuidade.',
  maxScore: 2200,
  parTimeSec: 200,
  initialControlMode: 'DIRECT_S1_Y1',
  hideFaultHint: true,
  blindFaultPool: [
    'LOW_PRESSURE',
    'BURNED_SOLENOID',
    'STUCK_VALVE',
    'DISCONNECTED_HOSE',
    'DEAD_MAGNETIC_SENSOR',
  ],
  showMaintenanceControls: true,
  showDiagnosisSelector: true,
  initialCylinders: [
    { id: '1A', label: 'Estação Principal 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => {
    const rightDiag = s.submittedDiagnosis === s.fault;
    return {
      won: rightDiag,
      progress: rightDiag ? 1 : s.measurementsHistory.length > 0 || s.overrideTested ? 0.5 : 0,
      message: rightDiag
        ? 'Diagnóstico perfeito!'
        : 'Investigue com FRL / Override / VDC / CONT e selecione a falha real.',
    };
  },
};
