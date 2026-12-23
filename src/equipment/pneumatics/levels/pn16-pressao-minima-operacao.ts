import type { PneumaticsLevelDefinition } from '../types';

export const pn16PressaoMinimaOperacao: PneumaticsLevelDefinition = {
  id: 'pn16-pressao-minima-operacao',
  module: 3,
  order: 16,
  title: 'Ajuste de FRL por Carga',
  difficulty: 'AVANCADO',
  briefing:
    'Este cilindro pesado exige no mínimo 4.8 bar para vencer a carga. Ajuste o FRL na faixa ideal industrial (5.5 a 6.5 bar) e avance 1A.',
  conceptSummary:
    'Pressão abaixo da carga trava o atuador; pressão excessiva desperdiça energia e acelera o desgaste de vedações.',
  maxScore: 1400,
  parTimeSec: 100,
  initialFrlBar: 3.5,
  initialControlMode: 'DIRECT_S1_Y1',
  initialCylinders: [
    { id: '1A', label: 'Cilindro Carga Pesada 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2', minLoadBar: 4.8 },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => {
    const pOk = s.lineBar >= 5.5 && s.lineBar <= 6.5;
    return {
      won: pOk && s.hasExtendedOnce,
      progress: pOk ? 0.65 : 0,
      message: pOk ? 'Pressione S1 para vencer a carga!' : 'Ajuste o FRL entre 5.5 e 6.5 bar.',
    };
  },
};
