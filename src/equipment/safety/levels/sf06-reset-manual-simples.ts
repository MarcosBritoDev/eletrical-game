import type { SafetyLevelDefinition } from '../types';

export const sf06ResetManualSimples: SafetyLevelDefinition = {
  id: 'sf06-reset-manual-simples',
  module: 1,
  order: 6,
  title: 'Reset Manual (S33–S34)',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue o botão azul S_RESET (NA) entre S33 e S34. Com CH1 e CH2 verdes, pulse e solte RESET para acender OUT.',
  conceptSummary:
    'O reset manual monitorado fecha o caminho S33→S34 apenas quando o operador confirma visualmente que a área está segura.',
  maxScore: 1200,
  parTimeSec: 90,
  showWiringChecklist: true,
  initialWires: [
    { id: 'rst', label: 'S33 → S_RESET (NA) → S34', connected: false },
  ],
  checkWin: (s) => ({
    won: s.leds.out,
    progress: s.wires.every((w) => w.connected) ? (s.leds.out ? 1 : 0.6) : 0,
    message: s.wires.every((w) => w.connected)
      ? 'Pulse e solte S_RESET para acender OUT.'
      : 'Conecte S33 → S_RESET → S34.',
  }),
};
