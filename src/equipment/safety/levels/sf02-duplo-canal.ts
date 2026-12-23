import type { SafetyLevelDefinition } from '../types';

export const sf02DuploCanal: SafetyLevelDefinition = {
  id: 'sf02-duplo-canal',
  module: 0,
  order: 2,
  title: 'O Conceito de Duplo Canal',
  difficulty: 'INICIANTE',
  briefing:
    'Simule um fio rompido abrindo apenas CH1 (S11–S12). Observe o LED ERR acender por discrepância e impedir o rearme mesmo tentando apertar RESET.',
  conceptSummary:
    'No duplo canal (CH1 e CH2), se apenas um contato falhar ou romper, SR1 desliga as saídas e trava em discrepância até o reparo.',
  maxScore: 1000,
  parTimeSec: 60,
  initialFault: 'SINGLE_CHANNEL_OPEN',
  checkWin: (s) => {
    const measured = s.measurementsHistory.some((m) => m.mode === 'VDC' && m.target === 'S22');
    return {
      won: s.leds.err && measured,
      progress: measured ? 1 : 0.5,
      message: 'Observe ERR aceso e meça S22 em VDC para achar o canal aberto.',
    };
  },
};
