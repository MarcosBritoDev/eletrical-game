import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip02MalhaAbertaVsFechada: PidLevelDefinition = {
  id: 'ip02-malha-aberta-vs-fechada',
  module: 0,
  order: 2,
  title: 'Malha Aberta vs. Fechada',
  difficulty: 'INICIANTE',
  briefing:
    'No modo MAN (malha aberta), abra o distúrbio do dreno e veja o nível cair sozinho. Depois ative AUTO (malha fechada) para que o PID corrija automaticamente até o SP de 50%.',
  conceptSummary:
    'Em malha aberta (MAN), a válvula fica fixa e ignora o resultado. Em malha fechada (AUTO), o controlador compara PV com SP e corrige a válvula sozinho mesmo com distúrbios.',
  maxScore: 1000,
  parTimeSec: 60,
  process: makeTankProcess({
    initialPv: 50,
    timeConstantSec: 3.5,
    disturbanceActive: false,
    disturbanceMagnitude: -25,
  }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 100, unit: '%' }),
  pid: makePid({ mode: 'MAN', manualMv: 50, sp: 50, kp: 2.2, ki: 0.6, kd: 0.15 }),
  ui: {
    showDisturbanceButton: true,
    allowDisturbance: true,
    allowModeSwitch: true,
    allowManualMv: true,
    showCalibrator: true,
  },
  tutorialSteps: [
    {
      id: 'disturb',
      instruction: 'Com o controlador em MAN, clique em Abrir Dreno (Distúrbio) e veja PV cair.',
      validate: (s) => s.disturbanceToggled,
    },
    {
      id: 'go-auto',
      instruction: 'Agora mude para AUTO e aguarde o PID recuperar PV até SP = 50%.',
      validate: (s) => s.pid.mode === 'AUTO',
    },
  ],
  checkWin: (s) => {
    const ok = s.disturbanceToggled && s.autoModeUsed && s.stableTimeSec >= 2.0;
    const progress =
      (s.disturbanceToggled ? 0.35 : 0) +
      (s.autoModeUsed ? 0.3 : 0) +
      Math.min(0.35, (s.stableTimeSec / 2.0) * 0.35);
    return {
      won: ok,
      progress,
      message: ok
        ? 'Malha fechada estabilizou o tanque automaticamente!'
        : `Estabilizando PV no SP em AUTO (${s.stableTimeSec.toFixed(1)}s / 2.0s)...`,
    };
  },
};
