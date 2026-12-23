import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip10AcaoIntegralI: PidLevelDefinition = {
  id: 'ip10-acao-integral-i',
  module: 2,
  order: 10,
  title: 'Adicionando o Integral (I)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Este tanque está preso com OFFSET porque Ki = 0. Adicione ação integral (Ki ≥ 0.3) para zerar completamente o erro permanente (PV = SP = 60%).',
  conceptSummary:
    'A ação integral (I) acumula o erro ao longo do tempo e vai "empurrando" a saída MV até que PV fique exatamente igual ao SP, eliminando o OFFSET.',
  maxScore: 1400,
  parTimeSec: 110,
  process: makeTankProcess({
    initialPv: 42,
    timeConstantSec: 3.5,
    disturbanceActive: true,
    disturbanceMagnitude: -18,
  }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 100, unit: '%' }),
  pid: makePid({ mode: 'AUTO', sp: 60, kp: 2.0, ki: 0, kd: 0 }),
  initialFault: 'STEADY_STATE_OFFSET',
  ui: {
    showPidGains: true,
    showCalibrator: true,
  },
  tutorialSteps: [
    {
      id: 'add-ki',
      instruction: 'Aumente Ki para 0.3 ou mais e acompanhe PV encostando em SP = 60%.',
      validate: (s) => s.pid.ki >= 0.3,
    },
  ],
  checkWin: (s) => {
    const ok = s.pid.ki >= 0.3 && s.stableTimeSec >= 2.5;
    return {
      won: ok,
      progress: s.pid.ki >= 0.3 ? Math.min(1, 0.3 + (s.stableTimeSec / 2.5) * 0.7) : 0.15,
      message: ok
        ? 'OFFSET eliminado! A ação integral zerou o erro com sucesso.'
        : s.pid.ki < 0.3
          ? 'Aumente Ki para pelo menos 0.3.'
          : `Estabilizando com erro zero (${s.stableTimeSec.toFixed(1)}s / 2.5s)...`,
    };
  },
};
