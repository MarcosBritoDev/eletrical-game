import type { PneumaticsLevelDefinition } from '../types';

export const pn03VelocidadeFluxo: PneumaticsLevelDefinition = {
  id: 'pn03-velocidade-fluxo',
  module: 0,
  order: 3,
  title: 'Controlando a Velocidade',
  difficulty: 'INICIANTE',
  briefing:
    'Ajuste a válvula reguladora de fluxo do avanço para <= 30% (avanço lento) e mantenha o recuo em >= 90% (recuo rápido). Depois avance 1A uma vez.',
  conceptSummary:
    'Válvulas reguladoras de fluxo controlam a vazão de ar e ajustam a velocidade de avanço e recuo independentemente.',
  maxScore: 1000,
  parTimeSec: 60,
  initialControlMode: 'MANUAL_ONLY',
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2', flowExtendPct: 100, flowRetractPct: 100 },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => {
    const c = s.cylinders[0];
    const flowOk = c.flowExtendPct <= 30 && c.flowRetractPct >= 90;
    return {
      won: flowOk && s.hasExtendedOnce,
      progress: flowOk ? (s.hasExtendedOnce ? 1 : 0.65) : 0,
      message: flowOk ? 'Avance 1A para ver a diferença de velocidade!' : 'Ajuste avanço ≤ 30% e recuo ≥ 90%.',
    };
  },
};
