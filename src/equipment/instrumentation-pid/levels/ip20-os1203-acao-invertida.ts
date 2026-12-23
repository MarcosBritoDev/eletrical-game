import type { PidLevelDefinition } from '../types';
import { makeFurnaceProcess, makePid, makeTransmitter } from './helpers';

export const ip20Os1203AcaoInvertida: PidLevelDefinition = {
  id: 'ip20-os1203-acao-invertida',
  module: 4,
  order: 20,
  orderNumber: 'OS #1203',
  title: 'Forno Ferveu (INVERTED_PID_ACTION)',
  difficulty: 'AVANCADO',
  briefing:
    'OS #1203: Quanto mais quente o forno fica, mais o PID abre a resistência de aquecimento! Diagnostique a ação invertida, mude de DIRECT para REVERSE e estabilize em 110 °C.',
  conceptSummary:
    'Uma ação PID invertida cria realimentação positiva (instabilidade total): o controlador empurra o processo sempre para o extremo oposto ao SP.',
  maxScore: 1900,
  parTimeSec: 160,
  process: makeFurnaceProcess({
    initialPv: 155,
    ambientValue: 25,
    gain: 1.7,
    timeConstantSec: 3.5,
  }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 200, unit: '°C', plcLrv: 0, plcUrv: 200 }),
  pid: makePid({ mode: 'AUTO', action: 'DIRECT', sp: 110, kp: 2.0, ki: 0.4, kd: 0.2 }),
  initialFault: 'INVERTED_PID_ACTION',
  ui: {
    showActionToggle: true,
    showPidGains: true,
    showCalibrator: true,
    showDiagnosisSelector: true,
  },
  checkWin: (s) => {
    const diagOk = s.submittedDiagnosis === 'INVERTED_PID_ACTION';
    const fixed = s.pid.action === 'REVERSE' && s.stableTimeSec >= 2.5;
    const ok = diagOk && fixed;
    return {
      won: ok,
      progress: (diagOk ? 0.45 : 0) + (s.pid.action === 'REVERSE' ? Math.min(0.55, 0.2 + (s.stableTimeSec / 2.5) * 0.35) : 0),
      message: ok
        ? 'OS #1203 encerrada! Ação REVERSE restaurada e forno estável.'
        : !diagOk
          ? 'Diagnostique a falha de ação invertida.'
          : s.pid.action !== 'REVERSE'
            ? 'Mude a ação do controlador para REVERSE.'
            : `Estabilizando forno (${s.stableTimeSec.toFixed(1)}s / 2.5s)...`,
    };
  },
};
