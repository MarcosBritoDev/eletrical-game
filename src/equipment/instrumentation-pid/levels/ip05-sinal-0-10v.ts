import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip05Sinal010v: PidLevelDefinition = {
  id: 'ip05-sinal-0-10v',
  module: 1,
  order: 5,
  title: 'Sinal 0–10 V (VDC)',
  difficulty: 'INICIANTE',
  briefing:
    'Meça o sinal analógico 0-10V no modo VDC do calibrador. Ajuste a válvula MV para 50% (5.00 V) e depois leve até 100% (10.00 V).',
  conceptSummary:
    'O padrão 0–10 V é muito usado em inversores e sensores curtos. Porém, diferentemente do 4–20 mA, é mais sensível a ruído elétrico e não distingue 0% de cabo rompido.',
  maxScore: 1100,
  parTimeSec: 75,
  process: makeTankProcess({ initialPv: 25, timeConstantSec: 2.5 }),
  transmitter: makeTransmitter({ signalType: '0-10V', lrv: 0, urv: 100, unit: '%' }),
  pid: makePid({ mode: 'MAN', manualMv: 25, sp: 50 }),
  initialCalibratorMode: 'VDC',
  ui: {
    showCalibrator: true,
    allowManualMv: true,
    allowModeSwitch: false,
  },
  tutorialSteps: [
    {
      id: 'reach-10v',
      instruction: 'Mantenha o calibrador em VDC e suba a válvula até o transmissor marcar perto de 10.0 V (PV ≥ 90%).',
      validate: (s) => s.calibrator.mode === 'VDC' && s.measurements.voltageVdc >= 9.0,
    },
  ],
  checkWin: (s) => {
    const ok = s.calibrator.mode === 'VDC' && s.measurements.voltageVdc >= 9.0;
    return {
      won: ok,
      progress: Math.min(1, s.measurements.voltageVdc / 9.0),
      message: ok
        ? 'Sinal 0–10 VDC validado próximo ao fundo de escala (10 V)!'
        : `Leitura atual: ${s.measurements.voltageVdc.toFixed(2)} V (meta ≥ 9.00 V).`,
    };
  },
};
