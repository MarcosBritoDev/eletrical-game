import type { PneumaticsLevelDefinition } from '../types';

export const pn17IntegracaoClpValvula: PneumaticsLevelDefinition = {
  id: 'pn17-integracao-clp-valvula',
  module: 3,
  order: 17,
  title: 'Ponte CLP → Solenoide',
  difficulty: 'AVANCADO',
  briefing:
    'Use as saídas simuladas do CLP (Q0.0 aciona Y1 para avançar; Q0.1 aciona Y2 para recuar) e observe o retorno dos sensores 1B1/1B2 em I0.0/I0.1.',
  conceptSummary:
    'Na fábrica, o CLP lê os sensores magnéticos nas entradas digitais e comanda as solenoides pelas saídas.',
  maxScore: 1600,
  parTimeSec: 130,
  initialControlMode: 'PLC_BRIDGE',
  showPlcBridge: true,
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A (CLP)', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_BI', extendSolenoid: 'Y1', retractSolenoid: 'Y2' },
  ],
  checkWin: (s) => ({
    won: s.hasExtendedOnce && s.hasRetractedAfterExtend,
    progress: s.hasExtendedOnce ? (s.hasRetractedAfterExtend ? 1 : 0.6) : 0,
    message: 'Ligue Q0.0 para avançar até I0.1 (1B2), depois Q0.1 para recuar.',
  }),
};
