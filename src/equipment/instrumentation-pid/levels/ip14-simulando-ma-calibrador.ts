import type { PidLevelDefinition } from '../types';
import { makePid, makePressureProcess, makeTransmitter } from './helpers';

export const ip14SimulandoMaCalibrador: PidLevelDefinition = {
  id: 'ip14-simulando-ma-calibrador',
  module: 3,
  order: 14,
  title: 'Injetando 4–20 mA no CLP',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Para testar a entrada analógica do CLP sem depender do transmissor de campo, use o calibrador em SIMULAR mA e injete 4 mA, 12 mA e 20 mA.',
  conceptSummary:
    'No comissionamento, a simulação de 4–20 mA isola falhas: se o CLP responde corretamente a 4, 12 e 20 mA injetados, o problema está no transmissor ou na fiação de campo.',
  maxScore: 1400,
  parTimeSec: 100,
  process: makePressureProcess({ initialPv: 0, timeConstantSec: 20 }),
  transmitter: makeTransmitter({
    signalType: '4-20mA',
    lrv: 0,
    urv: 10,
    unit: 'bar',
    plcLrv: 0,
    plcUrv: 10,
  }),
  pid: makePid({ mode: 'MAN', manualMv: 0, sp: 5 }),
  initialCalibratorMode: 'SIMULATE_mA',
  ui: {
    showCalibrator: true,
    showSimulateMa: true,
    allowManualMv: false,
  },
  checkWin: (s) => {
    const req = [4, 12, 20];
    const done = req.filter((v) => s.simulatedValuesVisited.includes(v)).length;
    const ok = done === req.length && s.calibrator.injectActive;
    return {
      won: ok,
      progress: done / req.length,
      message: ok
        ? 'Entrada analógica do CLP validada em 0.0, 5.0 e 10.0 bar!'
        : `Injeção concluída: ${done}/3 pontos (4, 12 e 20 mA).`,
    };
  },
};
