import type { SafetyLevelDefinition } from '../types';

export const sf01ConhecendoOReleSr1: SafetyLevelDefinition = {
  id: 'sf01-conhecendo-o-rele-sr1',
  module: 0,
  order: 1,
  title: 'Lendo os LEDs de SR1',
  difficulty: 'INICIANTE',
  briefing:
    'Acione o botão E-STOP, destrave-o e depois pulse/solte o botão azul RESET para observar os LEDs PWR, CH1, CH2 e OUT em tempo real.',
  conceptSummary:
    'Os LEDs de SR1 entregam o diagnóstico rápido: PWR (24V), CH1/CH2 (canais fechados), OUT (saídas K1/K2 ativas) e ERR (falha).',
  maxScore: 1000,
  parTimeSec: 60,
  initialSr1OutClosed: true,
  checkWin: (s) => ({
    won: s.eStopTestedOnce && s.eStopReleasedOnce && s.resetCycleCompleted,
    progress:
      (Number(s.eStopTestedOnce) + Number(s.eStopReleasedOnce) + Number(s.resetCycleCompleted)) / 3,
    message: 'Acione E-STOP → destrave → pulse e solte RESET.',
  }),
};
