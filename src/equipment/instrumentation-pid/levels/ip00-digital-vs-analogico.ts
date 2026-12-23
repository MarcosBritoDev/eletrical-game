import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip00DigitalVsAnalogico: PidLevelDefinition = {
  id: 'ip00-digital-vs-analogico',
  module: 0,
  order: 0,
  title: 'Ligado/Desligado vs. Meio-Termo',
  difficulty: 'INICIANTE',
  briefing:
    'Compare um interruptor comum (0 ou 1) com uma válvula proporcional (0% a 100%) controlando o nível do tanque. Teste o modo ON/OFF e depois mude para a válvula proporcional em ~50%.',
  conceptSummary:
    'Sinais digitais assumem apenas 2 estados (ligado/desligado). Sinais analógicos permitem qualquer valor intermediário (0% a 100%), essencial para controlar vazão, nível, pressão e temperatura com suavidade.',
  maxScore: 1000,
  parTimeSec: 45,
  process: makeTankProcess({ initialPv: 15, timeConstantSec: 3.5 }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 100, unit: '%' }),
  pid: makePid({
    mode: 'MAN',
    manualMv: 0,
    sp: 50,
    digitalModeAvailable: true,
    useDigitalMode: true,
    digitalValveOn: false,
  }),
  ui: {
    showDigitalCompare: true,
    allowManualMv: true,
    allowModeSwitch: false,
    showCalibrator: true,
  },
  tutorialSteps: [
    {
      id: 'try-digital',
      instruction: 'Primeiro, ligue a válvula digital (ON/OFF) e observe o salto de 0% para 100%.',
      validate: (s) => s.pid.useDigitalMode && s.pid.digitalValveOn,
    },
    {
      id: 'switch-analog',
      instruction: 'Agora troque para modo ANALÓGICO e ajuste MV para perto de 50% (entre 40% e 60%).',
      validate: (s) => !s.pid.useDigitalMode && s.mv >= 40 && s.mv <= 60,
    },
  ],
  checkWin: (s) => {
    const ok = s.digitalModeToggled && !s.pid.useDigitalMode && s.mv >= 40 && s.mv <= 60;
    return {
      won: ok,
      progress: s.digitalModeToggled ? (s.mv >= 40 && s.mv <= 60 ? 1 : 0.6) : 0.2,
      message: ok
        ? 'Excelente! Você controlou o meio-termo com sinal analógico.'
        : 'Troque para o modo ANALÓGICO e ajuste a válvula MV entre 40% e 60%.',
    };
  },
};
