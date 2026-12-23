import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip13SintoniaTanqueNivel: PidLevelDefinition = {
  id: 'ip13-sintonia-tanque-nivel',
  module: 2,
  order: 13,
  title: 'Sintonizando um Tanque de Nível',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Ajuste Kp, Ki e Kd para estabilizar PV = SP (65%) mesmo com o dreno aberto (distúrbio ativo). Mantenha estabilidade por 3 segundos seguidos.',
  conceptSummary:
    'Uma boa sintonia PID combina Kp moderado para rapidez, Ki suficiente para eliminar o OFFSET e Kd leve para amortecer oscilações após distúrbios.',
  maxScore: 1600,
  parTimeSec: 150,
  process: makeTankProcess({
    initialPv: 25,
    timeConstantSec: 3.5,
    disturbanceActive: true,
    disturbanceMagnitude: -20,
  }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 100, unit: '%' }),
  pid: makePid({ mode: 'AUTO', sp: 65, kp: 0.3, ki: 0, kd: 0 }),
  ui: {
    showPidGains: true,
    showDisturbanceButton: true,
    allowDisturbance: true,
    showCalibrator: true,
  },
  checkWin: (s) => {
    const ok = s.pid.ki > 0 && s.stableTimeSec >= 3.0;
    return {
      won: ok,
      progress: s.pid.ki > 0 ? Math.min(1, s.stableTimeSec / 3.0) : 0.1,
      message: ok
        ? 'Tanque sintonizado e estável mesmo sob distúrbio!'
        : `Estabilizando em 65% (${s.stableTimeSec.toFixed(1)}s / 3.0s)...`,
    };
  },
};
