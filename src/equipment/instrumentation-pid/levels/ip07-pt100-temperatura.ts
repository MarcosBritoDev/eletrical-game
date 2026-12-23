import type { PidLevelDefinition } from '../types';
import { makeFurnaceProcess, makePid, makeTransmitter } from './helpers';

export const ip07Pt100Temperatura: PidLevelDefinition = {
  id: 'ip07-pt100-temperatura',
  module: 1,
  order: 7,
  title: 'Sensor PT100 (Resistência Ω)',
  difficulty: 'INICIANTE',
  briefing:
    'Meça a resistência Ω do PT100 no calibrador. Aqueça o forno até chegar perto de 100 °C e confirme a resistência próxima de ~138.5 Ω (IEC 60751).',
  conceptSummary:
    'O PT100 é uma termorresistência de platina que vale 100.0 Ω a 0 °C e cerca de 138.5 Ω a 100 °C. Quanto maior a temperatura, maior a resistência elétrica.',
  maxScore: 1200,
  parTimeSec: 90,
  process: makeFurnaceProcess({ initialPv: 25, ambientValue: 25, gain: 1.5, timeConstantSec: 3.5 }),
  transmitter: makeTransmitter({
    signalType: 'PT100',
    lrv: 0,
    urv: 200,
    unit: '°C',
    pt100Wiring: '3_WIRE',
  }),
  pid: makePid({ mode: 'MAN', manualMv: 0, sp: 100 }),
  initialCalibratorMode: 'OHM',
  ui: {
    showCalibrator: true,
    allowManualMv: true,
    allowModeSwitch: false,
  },
  tutorialSteps: [
    {
      id: 'measure-ohm',
      instruction: 'Selecione Ω no calibrador e suba MV (aquecimento) para levar o forno a ~100 °C (~138.5 Ω).',
      validate: (s) => s.calibrator.mode === 'OHM' && s.truePv >= 95,
    },
  ],
  checkWin: (s) => {
    const ok = s.calibrator.mode === 'OHM' && s.truePv >= 95 && s.truePv <= 115;
    return {
      won: ok,
      progress: Math.min(1, Math.max(0, (s.truePv - 25) / 70)),
      message: ok
        ? `PT100 validado: ${s.measurements.pt100Ohm.toFixed(1)} Ω em ${s.truePv.toFixed(0)} °C!`
        : `Temp atual: ${s.truePv.toFixed(0)} °C (${s.measurements.pt100Ohm.toFixed(1)} Ω). Meta: 95–115 °C.`,
    };
  },
};
