import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip01PorQue4A20ma: PidLevelDefinition = {
  id: 'ip01-por-que-4-a-20ma',
  module: 0,
  order: 1,
  title: 'O Segredo do "Zero Vivo" (4–20 mA)',
  difficulty: 'INICIANTE',
  briefing:
    'O loop 4-20mA está rompido: o calibrador marca 0.00 mA (< 3.8 mA, falha NAMUR NE43). Restabeleça o cabo do loop para provar que 0% de processo equivale a 4 mA vivos.',
  conceptSummary:
    'No padrão 4–20 mA, 4 mA significa 0% (sistema vivo) e 0 mA significa fio rompido. Abaixo de 3.8 mA, CLPs modernos detectam falha automaticamente (NAMUR NE43).',
  maxScore: 1000,
  parTimeSec: 60,
  process: makeTankProcess({ initialPv: 0, timeConstantSec: 4 }),
  transmitter: makeTransmitter({
    signalType: '4-20mA',
    lrv: 0,
    urv: 100,
    unit: '%',
    loopWireConnected: false,
  }),
  pid: makePid({ mode: 'MAN', manualMv: 0, sp: 50 }),
  initialCalibratorMode: 'mA_DC',
  initialFault: 'BROKEN_4_20MA_LOOP',
  ui: {
    showCalibrator: true,
    showLoopRepair: true,
    allowManualMv: true,
  },
  tutorialSteps: [
    {
      id: 'read-zero',
      instruction: 'Observe o calibrador em mA DC marcando 0.00 mA — isso indica LOOP rompido.',
      validate: (s) => s.calibrator.mode === 'mA_DC' && s.measurements.loopFault === 'OPEN_LOOP_NAMUR_NE43',
    },
    {
      id: 'repair',
      instruction: 'Clique em Reparar Cabo do Loop para restaurar o sinal 4-20mA.',
      validate: (s) => s.transmitter.loopWireConnected,
    },
  ],
  checkWin: (s) => {
    const ok = s.transmitter.loopWireConnected && s.measurements.loopCurrentMa >= 3.9;
    return {
      won: ok,
      progress: ok ? 1 : 0.3,
      message: ok
        ? 'Loop restaurado! Agora o sistema lê 4.00 mA vivos em 0%.'
        : 'Repare o cabo do LOOP 4–20 mA para sair da falha 0.00 mA.',
    };
  },
};
