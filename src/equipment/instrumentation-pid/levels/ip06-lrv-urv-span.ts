import type { PidLevelDefinition } from '../types';
import { makePid, makePressureProcess, makeTransmitter } from './helpers';

export const ip06LrvUrvSpan: PidLevelDefinition = {
  id: 'ip06-lrv-urv-span',
  module: 1,
  order: 6,
  title: 'Range do Transmissor (LRV / URV)',
  difficulty: 'INICIANTE',
  briefing:
    'O transmissor de pressão está em 12.00 mA (50% de 0 a 10 bar), mas o CLP está configurado com URV errado (20 bar) e mostra 10.0 bar. Ajuste LRV = 0 e URV = 10 bar no CLP.',
  conceptSummary:
    'LRV (Lower Range Value) é o valor físico para 4 mA (0%). URV (Upper Range Value) é o valor físico para 20 mA (100%). Os dois lados (transmissor e CLP) precisam ter a mesma escala.',
  maxScore: 1200,
  parTimeSec: 90,
  process: makePressureProcess({ initialPv: 5.0, timeConstantSec: 100 }),
  transmitter: makeTransmitter({
    signalType: '4-20mA',
    lrv: 0,
    urv: 10,
    unit: 'bar',
    plcLrv: 0,
    plcUrv: 20,
  }),
  pid: makePid({ mode: 'MAN', manualMv: 50, sp: 5 }),
  initialCalibratorMode: 'mA_DC',
  initialFault: 'WRONG_SCALING_SPAN',
  ui: {
    showCalibrator: true,
    showScalingEditor: true,
    allowManualMv: false,
  },
  tutorialSteps: [
    {
      id: 'check-ma',
      instruction: 'Veja que o loop marca 12.00 mA (50%), mas o display mostra 10.0 bar por erro de URV.',
      validate: (s) => s.transmitter.plcLrv === 0 && s.transmitter.plcUrv === 10,
    },
  ],
  checkWin: (s) => {
    const ok =
      s.transmitter.plcLrv === 0 &&
      Math.abs(s.transmitter.plcUrv - 10) < 0.01 &&
      Math.abs(s.measurements.displayedPv - 5.0) < 0.2;
    return {
      won: ok,
      progress: ok ? 1 : 0.3,
      message: ok
        ? 'Escala corrigida! 12.00 mA agora lê exatamente 5.00 bar.'
        : `Ajuste CLP LRV = 0 e URV = 10 bar (atual: ${s.transmitter.plcLrv} a ${s.transmitter.plcUrv} bar).`,
    };
  },
};
