import type { PidLevelDefinition } from '../types';
import { makePid, makeTankProcess, makeTransmitter } from './helpers';

export const ip21Os1204PidOscilando: PidLevelDefinition = {
  id: 'ip21-os1204-pid-oscilando',
  module: 4,
  order: 21,
  orderNumber: 'OS #1204',
  title: 'Válvula Caçando Sem Parar (OSCILLATING_PID_KP)',
  difficulty: 'AVANCADO',
  briefing:
    'OS #1204: A válvula fica indo de 0% a 100% e PV oscila sem parar porque Kp está altíssimo (14.0). Diagnostique a falha, reduza Kp (≤ 4.0) e estabilize a malha.',
  conceptSummary:
    'Ganho proporcional (Kp) excessivo provoca "caça" (hunting): a válvula reage violentamente a qualquer pequeno erro e mantém o processo em oscilação contínua.',
  maxScore: 1900,
  parTimeSec: 160,
  process: makeTankProcess({ initialPv: 35, timeConstantSec: 2.5 }),
  transmitter: makeTransmitter({ signalType: '4-20mA', lrv: 0, urv: 100, unit: '%' }),
  pid: makePid({ mode: 'AUTO', sp: 60, kp: 14.0, ki: 0.8, kd: 0 }),
  initialFault: 'OSCILLATING_PID_KP',
  ui: {
    showPidGains: true,
    showCalibrator: true,
    showDiagnosisSelector: true,
  },
  checkWin: (s) => {
    const diagOk = s.submittedDiagnosis === 'OSCILLATING_PID_KP';
    const fixed = s.pid.kp <= 4.0 && s.stableTimeSec >= 2.5;
    const ok = diagOk && fixed;
    return {
      won: ok,
      progress: (diagOk ? 0.45 : 0) + (s.pid.kp <= 4.0 ? Math.min(0.55, 0.2 + (s.stableTimeSec / 2.5) * 0.35) : 0),
      message: ok
        ? 'OS #1204 encerrada! Oscilação eliminada e malha estável.'
        : !diagOk
          ? 'Selecione o diagnóstico correto (Kp alto demais).'
          : s.pid.kp > 4.0
            ? `Reduza Kp para 4.0 ou menos (atual: ${s.pid.kp.toFixed(1)}).`
            : `Estabilizando PV (${s.stableTimeSec.toFixed(1)}s / 2.5s)...`,
    };
  },
};
