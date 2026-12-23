import type { PidLevelDefinition } from '../types';
import { makeFurnaceProcess, makePid, makeTransmitter } from './helpers';

export const ip17SintoniaFornoCompleto: PidLevelDefinition = {
  id: 'ip17-sintonia-forno-completo',
  module: 3,
  order: 17,
  title: 'Controle de Forno Industrial',
  difficulty: 'AVANCADO',
  briefing:
    'Comissionamento completo: corrija o PT100 para 3 fios, configure a ação REVERSE (aquecimento) e sintonize o PID para estabilizar o forno em 120 °C (±2 °C) por 3 segundos.',
  conceptSummary:
    'No comissionamento de uma malha térmica completa, validamos sensor (PT100 compensado), ação do controlador (REVERSE para aquecimento) e sintonia PID antes da liberação.',
  maxScore: 1700,
  parTimeSec: 160,
  process: makeFurnaceProcess({
    initialPv: 35,
    ambientValue: 25,
    gain: 1.6,
    timeConstantSec: 3.5,
  }),
  transmitter: makeTransmitter({
    signalType: 'PT100',
    lrv: 0,
    urv: 200,
    unit: '°C',
    pt100Wiring: '2_WIRE',
    cableResistanceOhm: 3.1,
  }),
  pid: makePid({ mode: 'AUTO', action: 'DIRECT', sp: 120, kp: 1.0, ki: 0, kd: 0 }),
  ui: {
    showPt100Wiring: true,
    showActionToggle: true,
    showPidGains: true,
    showCalibrator: true,
  },
  checkWin: (s) => {
    const wiringOk = s.transmitter.pt100Wiring !== '2_WIRE';
    const actionOk = s.pid.action === 'REVERSE';
    const kiOk = s.pid.ki > 0;
    const tempOk = Math.abs(s.truePv - 120) <= 2.5 && s.stableTimeSec >= 3.0;
    const ok = wiringOk && actionOk && kiOk && tempOk;
    const prog =
      (wiringOk ? 0.25 : 0) +
      (actionOk ? 0.25 : 0) +
      (kiOk ? 0.2 : 0) +
      Math.min(0.3, (s.stableTimeSec / 3.0) * 0.3);
    return {
      won: ok,
      progress: prog,
      message: ok
        ? 'Forno industrial comissionado e estabilizado em 120 °C!'
        : !wiringOk
          ? 'Corrija o PT100 para 3 ou 4 fios.'
          : !actionOk
            ? 'Altere a ação PID para REVERSE.'
            : !kiOk
              ? 'Adicione ação Integral (Ki > 0) para zerar o erro.'
              : `Estabilizando forno em 120 °C (${s.stableTimeSec.toFixed(1)}s / 3.0s)...`,
    };
  },
};
