import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip16TransferenciaBumpless: PidLevelDefinition = {
  id: 'ip16-transferencia-bumpless',
  module: 3,
  order: 16,
  title: 'Troca MAN ↔ AUTO Suave',
  difficulty: 'AVANCADO',
  briefing:
    'Para evitar tranco na válvula (transferência bumpless), leve o tanque em MAN até ficar próximo do SP (60% ± 5%). Somente então mude para AUTO e estabilize.',
  conceptSummary:
    'Na transferência bumpless, aproximar PV do SP em modo manual antes de fechar a malha em AUTO evita golpes de pressão, picos de corrente e desgaste mecânico na válvula.',
  maxScore: 1500,
  parTimeSec: 120,
  process: makeTankProcess({ initialPv: 20, timeConstantSec: 3.0 }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 100, unit: '%' }),
  pid: makePid({ mode: 'MAN', manualMv: 20, sp: 60, kp: 2.2, ki: 0.5, kd: 0.2 }),
  ui: {
    allowManualMv: true,
    allowModeSwitch: true,
    showCalibrator: true,
  },
  tutorialSteps: [
    {
      id: 'approach-sp',
      instruction: 'Em MAN, aumente MV para levar PV perto de 60% (entre 55% e 65%).',
      validate: (s) => Math.abs(s.measuredPv - s.pid.sp) <= 5,
    },
    {
      id: 'switch-auto',
      instruction: 'Agora troque para AUTO sem tranco e estabilize por 2 segundos.',
      validate: (s) => s.pid.mode === 'AUTO' && s.bumplessDelta !== null && s.bumplessDelta <= 6,
    },
  ],
  checkWin: (s) => {
    const smooth = s.bumplessDelta !== null && s.bumplessDelta <= 6;
    const ok = smooth && s.pid.mode === 'AUTO' && s.stableTimeSec >= 2.0;
    return {
      won: ok,
      progress: smooth ? Math.min(1, 0.5 + (s.stableTimeSec / 2.0) * 0.5) : 0.25,
      message: ok
        ? 'Transferência bumpless executada com suavidade!'
        : !smooth
          ? 'Aproxime PV do SP (55–65%) em MAN antes de clicar em AUTO.'
          : `Estabilizando em AUTO (${s.stableTimeSec.toFixed(1)}s / 2.0s)...`,
    };
  },
};
