import type { PidLevelDefinition } from '../types';
import { makePid, makePressureProcess, makeTransmitter } from './helpers';

export const ip19Os1202EscalaErrada: PidLevelDefinition = {
  id: 'ip19-os1202-escala-errada',
  module: 4,
  order: 19,
  orderNumber: 'OS #1202',
  title: 'Pressão Mentindo (WRONG_SCALING_SPAN)',
  difficulty: 'AVANCADO',
  briefing:
    'OS #1202: O transmissor envia 12.00 mA (50% de 0–10 bar), mas o CLP mostra 10.0 bar em vez de 5.0 bar. Diagnostique o erro e corrija o URV do CLP para 10 bar.',
  conceptSummary:
    'Quando a corrente do loop bate com a realidade mas o display mostra o dobro ou metade, o problema está no escalonamento (LRV/URV) entre transmissor e CLP.',
  maxScore: 1800,
  parTimeSec: 150,
  process: makePressureProcess({ initialPv: 5.0, timeConstantSec: 100 }),
  transmitter: makeTransmitter({
    signalType: '4-20mA',
    lrv: 0,
    urv: 10,
    unit: 'bar',
    plcLrv: 0,
    plcUrv: 20,
  }),
  pid: makePid({ mode: 'MAN', manualMv: 50, sp: 5 }),
  initialCalibratorMode: 'mA_DC',
  initialFault: 'WRONG_SCALING_SPAN',
  ui: {
    showCalibrator: true,
    showScalingEditor: true,
    showDiagnosisSelector: true,
  },
  checkWin: (s) => {
    const diagOk = s.submittedDiagnosis === 'WRONG_SCALING_SPAN';
    const fixed = s.transmitter.plcLrv === 0 && Math.abs(s.transmitter.plcUrv - 10) < 0.01;
    const ok = diagOk && fixed;
    return {
      won: ok,
      progress: (diagOk ? 0.5 : 0) + (fixed ? 0.5 : 0),
      message: ok
        ? 'OS #1202 encerrada! Escalonamento corrigido para 0–10 bar.'
        : !diagOk
          ? 'Selecione o diagnóstico correto (LRV/URV incorreto).'
          : 'Ajuste CLP LRV = 0 e URV = 10 bar.',
    };
  },
};
