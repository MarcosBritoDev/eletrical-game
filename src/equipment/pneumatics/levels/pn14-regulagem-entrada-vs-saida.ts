import type { PneumaticsLevelDefinition } from '../types';

export const pn14RegulagemEntradaVsSaida: PneumaticsLevelDefinition = {
  id: 'pn14-regulagem-entrada-vs-saida',
  module: 3,
  order: 14,
  title: 'Regulagem na Exaustão (Meter-Out)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Para evitar solavancos no êmbolo, regule a exaustão de forma suave: avanço entre 35% e 55%, recuo entre 45% e 70%, e teste o curso completo com S1.',
  conceptSummary:
    'Regular o ar que sai da câmara (Meter-Out) mantém contrapressão estável e evita movimento aos trancos.',
  maxScore: 1400,
  parTimeSec: 100,
  initialControlMode: 'DIRECT_S1_Y1',
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2', flowExtendPct: 100, flowRetractPct: 100 },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => {
    const c = s.cylinders[0];
    const okFlow =
      c.flowExtendPct >= 35 &&
      c.flowExtendPct <= 55 &&
      c.flowRetractPct >= 45 &&
      c.flowRetractPct <= 70;
    return {
      won: okFlow && s.hasExtendedOnce && s.hasRetractedAfterExtend,
      progress: okFlow ? (s.hasExtendedOnce ? 0.75 : 0.4) : 0,
      message: okFlow ? 'Teste o ciclo com S1!' : 'Ajuste avanço 35–55% e recuo 45–70%.',
    };
  },
};
