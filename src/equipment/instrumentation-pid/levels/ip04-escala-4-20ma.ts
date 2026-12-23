import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip04Escala420ma: PidLevelDefinition = {
  id: 'ip04-escala-4-20ma',
  module: 1,
  order: 4,
  title: 'Convertendo 4–20 mA em Processo',
  difficulty: 'INICIANTE',
  briefing:
    'Use o calibrador no modo SIMULAR mA para injetar 4 mA (0%), 12 mA (50%) e 20 mA (100%) e validar a resposta linear do indicador.',
  conceptSummary:
    'Fórmula linear 4–20 mA: % = ((mA − 4) / 16) × 100. Logo 4 mA = 0%, 8 mA = 25%, 12 mA = 50%, 16 mA = 75% e 20 mA = 100%.',
  maxScore: 1100,
  parTimeSec: 75,
  process: makeTankProcess({ initialPv: 0, timeConstantSec: 4 }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 100, unit: '%' }),
  pid: makePid({ mode: 'MAN', manualMv: 0, sp: 50 }),
  initialCalibratorMode: 'SIMULATE_mA',
  ui: {
    showCalibrator: true,
    showSimulateMa: true,
    allowManualMv: false,
  },
  tutorialSteps: [
    {
      id: 'inject-on',
      instruction: 'Ative INJETAR mA no calibrador para substituir o transmissor.',
      validate: (s) => s.calibrator.injectActive,
    },
    {
      id: 'visit-points',
      instruction: 'Injete 4 mA (0%), 12 mA (50%) e 20 mA (100%) para validar a escala.',
      validate: (s) =>
        s.simulatedValuesVisited.includes(4) &&
        s.simulatedValuesVisited.includes(12) &&
        s.simulatedValuesVisited.includes(20),
    },
  ],
  checkWin: (s) => {
    const req = [4, 12, 20];
    const done = req.filter((v) => s.simulatedValuesVisited.includes(v)).length;
    const ok = done === req.length && s.calibrator.injectActive;
    return {
      won: ok,
      progress: done / req.length,
      message: ok
        ? 'Escala linear 4–20 mA validada em 0%, 50% e 100%!'
        : `Pontos testados: ${done}/3 (injete 4, 12 e 20 mA).`,
    };
  },
};
