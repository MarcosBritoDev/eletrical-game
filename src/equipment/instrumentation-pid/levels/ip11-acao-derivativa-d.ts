import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip11AcaoDerivativaD: PidLevelDefinition = {
  id: 'ip11-acao-derivativa-d',
  module: 2,
  order: 11,
  title: 'Adicionando o Derivativo (D)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Com resposta agressiva, o processo tende a passar do ponto (OVERSHOOT). Adicione ação derivativa (Kd ≥ 0.8) e estabilize PV em SP = 65% sem oscilação excessiva.',
  conceptSummary:
    'A ação derivativa (D) atua como um "freio": mede a velocidade com que o erro está mudando e amortece a subida para reduzir o OVERSHOOT.',
  maxScore: 1400,
  parTimeSec: 110,
  process: makeTankProcess({ initialPv: 15, timeConstantSec: 3.0 }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 100, unit: '%' }),
  pid: makePid({ mode: 'AUTO', sp: 65, kp: 3.5, ki: 0.7, kd: 0 }),
  ui: {
    showPidGains: true,
    showCalibrator: true,
  },
  tutorialSteps: [
    {
      id: 'add-kd',
      instruction: 'Aumente Kd para 0.8 ou mais para frear a aproximação e conter o OVERSHOOT.',
      validate: (s) => s.pid.kd >= 0.8,
    },
  ],
  checkWin: (s) => {
    const ok = s.pid.kd >= 0.8 && s.stableTimeSec >= 2.5;
    return {
      won: ok,
      progress: s.pid.kd >= 0.8 ? Math.min(1, 0.3 + (s.stableTimeSec / 2.5) * 0.7) : 0.2,
      message: ok
        ? 'Amortecimento perfeito com ação derivativa (D)!'
        : s.pid.kd < 0.8
          ? 'Aumente Kd para pelo menos 0.8.'
          : `Estabilizando PV em SP (${s.stableTimeSec.toFixed(1)}s / 2.5s)...`,
    };
  },
};
