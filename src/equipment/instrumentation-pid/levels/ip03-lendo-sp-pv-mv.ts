import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip03LendoSpPvMv: PidLevelDefinition = {
  id: 'ip03-lendo-sp-pv-mv',
  module: 0,
  order: 3,
  title: 'Entendendo SP, PV e MV',
  difficulty: 'INICIANTE',
  briefing:
    'Observe no gráfico em tempo real o alvo tracejado (SP), o nível medido verde (PV) e a saída âmbar da válvula (MV). Altere o SP para pelo menos 70% e aguarde o PID estabilizar.',
  conceptSummary:
    'SP (SetPoint) é o objetivo desejado. PV (Process Variable) é o valor real lido pelo sensor. MV (Manipulated Variable) é o comando de 0–100% enviado ao atuador.',
  maxScore: 1000,
  parTimeSec: 60,
  process: makeTankProcess({ initialPv: 30, timeConstantSec: 3.5 }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 100, unit: '%' }),
  pid: makePid({ mode: 'AUTO', sp: 40, kp: 2.5, ki: 0.7, kd: 0.2 }),
  ui: {
    allowSpChange: true,
    allowModeSwitch: false,
    showCalibrator: true,
  },
  tutorialSteps: [
    {
      id: 'change-sp',
      instruction: 'Suba o SP para 70% ou mais e observe MV subir para empurrar PV.',
      validate: (s) => s.pid.sp >= 70,
    },
    {
      id: 'wait-stable',
      instruction: 'Aguarde PV encostar no SP e estabilizar por 2 segundos.',
      validate: (s) => s.pid.sp >= 70 && s.stableTimeSec >= 2.0,
    },
  ],
  checkWin: (s) => {
    const ok = s.pid.sp >= 70 && s.stableTimeSec >= 2.0;
    return {
      won: ok,
      progress: s.pid.sp >= 70 ? Math.min(1, 0.4 + (s.stableTimeSec / 2.0) * 0.6) : 0.15,
      message: ok
        ? 'Perfeito! Você acompanhou SP, PV e MV convergindo no gráfico.'
        : s.pid.sp < 70
          ? 'Ajuste o SP para 70% ou mais.'
          : `Aguarde estabilidade (${s.stableTimeSec.toFixed(1)}s / 2.0s)...`,
    };
  },
};
