import type { PidLevelDefinition } from '../types';
import { makeFurnaceProcess, makePid, makeTransmitter } from './helpers';

export const ip15Pt1002Vs3Fios: PidLevelDefinition = {
  id: 'ip15-pt100-2-vs-3-fios',
  module: 3,
  order: 15,
  title: 'Compensação de Cabo (PT100 3 Fios)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Um PT100 ligado a apenas 2 fios em cabo longo adiciona +3.1 Ω (~8 °C de erro). Troque a ligação para 3 FIOS (ou 4 FIOS) para compensar a resistência do cabo.',
  conceptSummary:
    'Em ligações PT100 de 3 ou 4 fios, o transmissor mede e desconta a resistência dos condutores, garantindo leitura precisa mesmo a longas distâncias.',
  maxScore: 1400,
  parTimeSec: 110,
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
    allowManualMv: false,
  },
  checkWin: (s) => {
    const ok = s.transmitter.pt100Wiring !== '2_WIRE';
    return {
      won: ok,
      progress: ok ? 1 : 0.2,
      message: ok
        ? `Compensação ativada (${s.transmitter.pt100Wiring.replace('_', ' ')})! Erro de cabo eliminado.`
        : 'Troque a ligação do PT100 de 2 fios para 3 fios ou 4 fios.',
    };
  },
};
