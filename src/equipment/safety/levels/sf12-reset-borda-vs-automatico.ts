import type { SafetyLevelDefinition } from '../types';

export const sf12ResetBordaVsAutomatico: SafetyLevelDefinition = {
  id: 'sf12-reset-borda-vs-automatico',
  module: 3,
  order: 12,
  title: 'Por que o Reset Não Pode Ser Travado',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Segure o botão azul S_RESET e repare que SR1 NÃO arma enquanto o dedo está no botão! Ele só fecha OUT na borda de descida (quando você solta).',
  conceptSummary:
    'O reset monitorado impede que alguém prenda o botão com fita adesiva para burlar a segurança da NR-12.',
  maxScore: 1400,
  parTimeSec: 110,
  checkWin: (s) => ({
    won: s.heldResetTestedOnce && s.resetCycleCompleted && s.leds.out,
    progress: s.leds.out ? 1 : s.resetArmedWaitRelease ? 0.65 : 0,
    message: 'Segure S_RESET e depois solte para armar SR1 em borda de descida.',
  }),
};
