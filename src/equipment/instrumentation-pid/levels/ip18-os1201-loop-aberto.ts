import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip18Os1201LoopAberto: PidLevelDefinition = {
  id: 'ip18-os1201-loop-aberto',
  module: 4,
  order: 18,
  orderNumber: 'OS #1201',
  title: 'Leitura 0.0 mA (BROKEN_4_20MA_LOOP)',
  difficulty: 'AVANCADO',
  briefing:
    'OS #1201: O indicador de nível caiu abaixo de 0%. Use o calibrador em mA DC para confirmar 0.00 mA (< 3.8 mA), diagnostique a falha e repare o cabo do loop 4–20 mA.',
  conceptSummary:
    'Leitura de 0.00 mA em malha 4–20 mA aponta circuito aberto: cabo rompido, borne solto, fusível aberto ou fonte 24 Vcc desligada (NAMUR NE43).',
  maxScore: 1800,
  parTimeSec: 150,
  process: makeTankProcess({ initialPv: 55, timeConstantSec: 4 }),
  transmitter: makeTransmitter({
    signalType: '4-20mA',
    lrv: 0,
    urv: 100,
    unit: '%',
    loopWireConnected: false,
  }),
  pid: makePid({ mode: 'AUTO', sp: 55, kp: 2.0, ki: 0.5, kd: 0.2 }),
  initialCalibratorMode: 'mA_DC',
  initialFault: 'BROKEN_4_20MA_LOOP',
  ui: {
    showCalibrator: true,
    showLoopRepair: true,
    showDiagnosisSelector: true,
  },
  checkWin: (s) => {
    const diagOk = s.submittedDiagnosis === 'BROKEN_4_20MA_LOOP';
    const fixed = s.transmitter.loopWireConnected && s.measurements.loopCurrentMa >= 4.0;
    const ok = diagOk && fixed;
    return {
      won: ok,
      progress: (diagOk ? 0.5 : 0) + (fixed ? 0.5 : 0),
      message: ok
        ? 'OS #1201 encerrada! Loop 4–20 mA restabelecido e diagnosticado.'
        : !diagOk
          ? 'Selecione o diagnóstico correto da falha.'
          : 'Repare o cabo do loop 4–20 mA.',
    };
  },
};
