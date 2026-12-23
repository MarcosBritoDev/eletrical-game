import type { PidLevelDefinition } from '../types';
import { makeFurnaceProcess, makePid, makeTransmitter } from './helpers';

export const ip08TermoparK: PidLevelDefinition = {
  id: 'ip08-termopar-k',
  module: 1,
  order: 8,
  title: 'Termopar Tipo K (mV)',
  difficulty: 'INICIANTE',
  briefing:
    'O termopar Tipo K está gerando tensão negativa (-mV) no calibrador porque os fios foram ligados com a polaridade invertida. Corrija a polaridade para ler milivolts positivos!',
  conceptSummary:
    'Termopares geram um sinal muito fraco em milivolts (mV) proporcional à temperatura. Inverter os polos + e − faz a leitura ficar negativa ou cair conforme o forno esquenta.',
  maxScore: 1200,
  parTimeSec: 90,
  process: makeFurnaceProcess({ initialPv: 120, ambientValue: 120, gain: 0.8, timeConstantSec: 12 }),
  transmitter: makeTransmitter({
    signalType: 'THERMOCOUPLE_K',
    lrv: 0,
    urv: 500,
    unit: '°C',
    polarityReversed: true,
  }),
  pid: makePid({ mode: 'MAN', manualMv: 0, sp: 120 }),
  initialCalibratorMode: 'mV',
  ui: {
    showCalibrator: true,
    showPolarityToggle: true,
    allowManualMv: false,
  },
  tutorialSteps: [
    {
      id: 'fix-polarity',
      instruction: 'Observe o valor negativo em mV no calibrador e clique em Inverter Polaridade (+/-).',
      validate: (s) => !s.transmitter.polarityReversed && s.measurements.thermocoupleMv > 0,
    },
  ],
  checkWin: (s) => {
    const ok = !s.transmitter.polarityReversed && s.measurements.thermocoupleMv > 3.0;
    return {
      won: ok,
      progress: ok ? 1 : 0.25,
      message: ok
        ? `Polaridade corrigida! Leitura positiva: +${s.measurements.thermocoupleMv.toFixed(2)} mV.`
        : 'Inverta a polaridade do termopar para obter leitura positiva em mV.',
    };
  },
};
