import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip09AcaoProporcionalP: PidLevelDefinition = {
  id: 'ip09-acao-proporcional-p',
  module: 2,
  order: 9,
  title: 'Só Proporcional (P) e o Erro Permanente',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Com Ki = 0 (apenas ação proporcional Kp), ajuste Kp para um valor moderado (entre 1.5 e 4.0) e observe que PV se aproxima de SP = 60%, mas sempre sobra um pequeno OFFSET.',
  conceptSummary:
    'A ação proporcional (P) responde ao tamanho do erro atual. Sem a ação integral (I), um processo com perda ou carga constante sempre fica estacionado com um pequeno erro fixo (OFFSET).',
  maxScore: 1300,
  parTimeSec: 100,
  process: makeTankProcess({
    initialPv: 20,
    timeConstantSec: 3.5,
    disturbanceActive: true,
    disturbanceMagnitude: -18,
  }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 100, unit: '%' }),
  pid: makePid({ mode: 'AUTO', sp: 60, kp: 0.4, ki: 0, kd: 0 }),
  ui: {
    showPidGains: true,
    allowModeSwitch: false,
    allowSpChange: false,
    showCalibrator: true,
  },
  tutorialSteps: [
    {
      id: 'raise-kp',
      instruction: 'Ajuste Kp entre 1.5 e 4.0 (mantendo Ki = 0) e observe o OFFSET no gráfico.',
      validate: (s) => s.pid.kp >= 1.5 && s.pid.kp <= 4.0 && s.pid.ki === 0,
    },
  ],
  checkWin: (s) => {
    const hasOffset = Math.abs(s.pid.sp - s.measuredPv) > 1.5 && Math.abs(s.pid.sp - s.measuredPv) < 28;
    const ok =
      s.pid.kp >= 1.5 &&
      s.pid.kp <= 4.0 &&
      s.pid.ki === 0 &&
      hasOffset &&
      s.simTimeMs >= 4000;
    return {
      won: ok,
      progress: s.pid.kp >= 1.5 && s.pid.kp <= 4.0 ? Math.min(1, s.simTimeMs / 4000) : 0.25,
      message: ok
        ? `OFFSET observado! PV parou ${Math.abs(s.pid.sp - s.measuredPv).toFixed(1)}% abaixo do SP.`
        : 'Defina Kp entre 1.5 e 4.0 com Ki = 0 para visualizar o OFFSET.',
    };
  },
};
