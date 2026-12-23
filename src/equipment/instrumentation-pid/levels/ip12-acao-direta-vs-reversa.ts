import type { PidLevelDefinition } from '../types';
import { makeFurnaceProcess, makePid, makeTransmitter } from './helpers';

export const ip12AcaoDiretaVsReversa: PidLevelDefinition = {
  id: 'ip12-acao-direta-vs-reversa',
  module: 2,
  order: 12,
  title: 'DIRECT vs. REVERSE',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Um forno industrial usa aquecimento (quanto maior MV, maior PV). Ele está configurado erroneamente em ação DIRECT e não consegue atingir o SP de 110 °C. Troque para REVERSE!',
  conceptSummary:
    'Use REVERSE quando aumentar MV faz PV subir (ex.: aquecimento, válvula de entrada). Use DIRECT quando aumentar MV faz PV descer (ex.: resfriamento, válvula de dreno).',
  maxScore: 1300,
  parTimeSec: 100,
  process: makeFurnaceProcess({ initialPv: 40, ambientValue: 25, gain: 1.6, timeConstantSec: 3.5 }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 200, unit: '°C', plcLrv: 0, plcUrv: 200 }),
  pid: makePid({ mode: 'AUTO', action: 'DIRECT', sp: 110, kp: 2.0, ki: 0.5, kd: 0.2 }),
  initialFault: 'INVERTED_PID_ACTION',
  ui: {
    showActionToggle: true,
    showPidGains: true,
    showCalibrator: true,
  },
  tutorialSteps: [
    {
      id: 'switch-reverse',
      instruction: 'Mude a ação do controlador de DIRECT para REVERSE e veja o forno subir até 110 °C.',
      validate: (s) => s.pid.action === 'REVERSE',
    },
  ],
  checkWin: (s) => {
    const ok = s.pid.action === 'REVERSE' && s.stableTimeSec >= 2.5;
    return {
      won: ok,
      progress: s.pid.action === 'REVERSE' ? Math.min(1, 0.35 + (s.stableTimeSec / 2.5) * 0.65) : 0.15,
      message: ok
        ? 'Ação REVERSE configurada! Forno estabilizado em 110 °C.'
        : s.pid.action !== 'REVERSE'
          ? 'Troque a ação do PID para REVERSE.'
          : `Aquecendo e estabilizando (${s.stableTimeSec.toFixed(1)}s / 2.5s)...`,
    };
  },
};
