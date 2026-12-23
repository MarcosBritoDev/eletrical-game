import type { PidLevelDefinition } from '../types';
import { makeFurnaceProcess, makePid, makeTransmitter } from './helpers';

export const ip22Os1205Pt100FioSolto: PidLevelDefinition = {
  id: 'ip22-os1205-pt100-fio-solto',
  module: 4,
  order: 22,
  orderNumber: 'OS #1205',
  title: 'Temperatura Deslocada (PT100_COMPENSATION_ERROR)',
  difficulty: 'AVANCADO',
  briefing:
    'OS #1205: O forno lê ~8 °C acima do real. Meça em Ω no calibrador, diagnostique erro de compensação no PT100 (3º fio solto) e restaure a ligação para 3 ou 4 fios.',
  conceptSummary:
    'Quando o 3º fio de compensação de um PT100 se solta ou está configurado errado, a resistência do cabo se soma à do sensor, deslocando a temperatura para cima.',
  maxScore: 1800,
  parTimeSec: 150,
  process: makeFurnaceProcess({ initialPv: 100, ambientValue: 100, gain: 0, timeConstantSec: 20 }),
  transmitter: makeTransmitter({
    signalType: 'PT100',
    lrv: 0,
    urv: 200,
    unit: '°C',
    pt100Wiring: '2_WIRE',
    cableResistanceOhm: 3.1,
  }),
  pid: makePid({ mode: 'MAN', manualMv: 0, sp: 100 }),
  initialCalibratorMode: 'OHM',
  initialFault: 'PT100_COMPENSATION_ERROR',
  ui: {
    showCalibrator: true,
    showPt100Wiring: true,
    showDiagnosisSelector: true,
  },
  checkWin: (s) => {
    const diagOk = s.submittedDiagnosis === 'PT100_COMPENSATION_ERROR';
    const fixed = s.transmitter.pt100Wiring !== '2_WIRE';
    const ok = diagOk && fixed;
    return {
      won: ok,
      progress: (diagOk ? 0.5 : 0) + (fixed ? 0.5 : 0),
      message: ok
        ? 'OS #1205 encerrada! 3º fio compensado e leitura real restaurada.'
        : !diagOk
          ? 'Selecione o diagnóstico correto (Erro de compensação PT100).'
          : 'Restaure a ligação PT100 para 3 ou 4 fios.',
    };
  },
};
