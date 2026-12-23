import type { SafetyLevelDefinition } from '../types';

export const sf03ResetManualNaoReliga: SafetyLevelDefinition = {
  id: 'sf03-reset-manual-nao-religa',
  module: 0,
  order: 3,
  title: 'Destravou ≠ Ligou',
  difficulty: 'INICIANTE',
  briefing:
    'O E-STOP está pressionado. Destrave o cogumelo e veja que o motor continua PARADO até o operador pulsar e soltar o botão azul S_RESET.',
  conceptSummary:
    'Na NR-12, destravar a emergência nunca pode religar a máquina sozinho — exige rearme manual intencional (RESET).',
  maxScore: 1000,
  parTimeSec: 60,
  initialEStopPressed: true,
  checkWin: (s) => ({
    won: !s.eStopPressed && s.resetCycleCompleted && s.leds.out,
    progress: !s.eStopPressed ? (s.leds.out ? 1 : 0.6) : 0,
    message: !s.eStopPressed
      ? 'Agora pulse e solte o botão azul RESET!'
      : 'Destrave o botão E-STOP primeiro.',
  }),
};
