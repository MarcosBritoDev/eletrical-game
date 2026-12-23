import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip23Os1206PlantaoCego: PidLevelDefinition = {
  id: 'ip23-os1206-plantao-cego',
  module: 4,
  order: 23,
  orderNumber: 'OS #1206',
  title: 'Plantão Cego (Desafio Final Instrumentação & PID)',
  difficulty: 'AVANCADO',
  briefing:
    'OS #1206 (Plantão Cego): Uma falha aleatória foi sorteada nesta malha. Use o calibrador, o gráfico PID e a configuração do transmissor para diagnosticar, corrigir e estabilizar PV no SP = 60%!',
  conceptSummary:
    'Na manutenção real de instrumentação e controle, o técnico combina leitura elétrica (mA/V/Ω/mV), verificação de escalonamento (LRV/URV) e análise dinâmica do gráfico SP/PV/MV.',
  maxScore: 2200,
  parTimeSec: 200,
  process: makeTankProcess({
    initialPv: 40,
    timeConstantSec: 3.0,
    disturbanceActive: true,
    disturbanceMagnitude: -16,
  }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 100, unit: '%' }),
  pid: makePid({ mode: 'AUTO', action: 'REVERSE', sp: 60, kp: 2.2, ki: 0.5, kd: 0.2 }),
  blindFaultPool: [
    'BROKEN_4_20MA_LOOP',
    'WRONG_SCALING_SPAN',
    'INVERTED_PID_ACTION',
    'OSCILLATING_PID_KP',
    'STEADY_STATE_OFFSET',
  ],
  ui: {
    showCalibrator: true,
    showLoopRepair: true,
    showScalingEditor: true,
    showActionToggle: true,
    showPidGains: true,
    showDiagnosisSelector: true,
    hideFaultHint: true,
  },
  checkWin: (s) => {
    const diagOk = s.submittedDiagnosis === s.fault;
    const loopOk = s.transmitter.loopWireConnected;
    const scaleOk =
      s.transmitter.plcLrv === s.transmitter.lrv &&
      Math.abs(s.transmitter.plcUrv - s.transmitter.urv) < 0.1;
    const actionOk = s.pid.action === 'REVERSE';
    const kpOk = s.pid.kp <= 5.0;
    const kiOk = s.pid.ki > 0;
    const stableOk = s.stableTimeSec >= 2.5;
    const ok = diagOk && loopOk && scaleOk && actionOk && kpOk && kiOk && stableOk;
    const prog =
      (diagOk ? 0.35 : 0) +
      (loopOk && scaleOk && actionOk && kpOk && kiOk ? 0.35 : 0) +
      Math.min(0.3, (s.stableTimeSec / 2.5) * 0.3);
    return {
      won: ok,
      progress: prog,
      message: ok
        ? 'Plantão cego vencido! Falha diagnosticada e malha PID estabilizada!'
        : !diagOk
          ? 'Identifique e selecione o diagnóstico exato da falha sorteada.'
          : !loopOk || !scaleOk || !actionOk || !kpOk || !kiOk
            ? 'Corrija a causa raiz no transmissor ou controlador PID.'
            : `Estabilizando PV no SP (${s.stableTimeSec.toFixed(1)}s / 2.5s)...`,
    };
  },
};
