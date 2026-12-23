import type { SafetyLevelDefinition } from '../types';

export const sf04AlimentacaoSr1: SafetyLevelDefinition = {
  id: 'sf04-alimentacao-sr1',
  module: 1,
  order: 4,
  title: 'Alimentando SR1 (A1/A2)',
  difficulty: 'INICIANTE',
  briefing:
    'Conecte +24 Vcc em A1 e 0 V em A2 para alimentar o relé de segurança SR1 e confirme o LED PWR aceso.',
  conceptSummary:
    'Os bornes A1 (+24 Vcc) e A2 (0 V) alimentam a eletrônica interna e os pulsos de teste de SR1.',
  maxScore: 1100,
  parTimeSec: 75,
  showWiringChecklist: true,
  initialWires: [
    { id: 'pwr', label: '+24 Vcc → A1 e 0 V → A2 (SR1)', connected: false },
  ],
  checkWin: (s) => ({
    won: s.leds.pwr,
    progress: s.leds.pwr ? 1 : 0,
    message: s.leds.pwr ? 'LED PWR aceso!' : 'Ligue +24 Vcc / 0 V em A1–A2.',
  }),
};
