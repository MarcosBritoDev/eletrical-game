import type { SafetyLevelDefinition } from '../types';

export const sf07AcionandoK1K2: SafetyLevelDefinition = {
  id: 'sf07-acionando-k1-k2',
  module: 1,
  order: 7,
  title: 'Saídas Redundantes (K1 e K2)',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue 13–14 em K1:A1 e 23–24 em K2:A1. Depois pulse e solte S_RESET para energizar os dois contatores redundantes em série.',
  conceptSummary:
    'Com dois contatores (K1 e K2) em série na potência, mesmo se um deles colar, o outro desliga o motor com segurança.',
  maxScore: 1200,
  parTimeSec: 100,
  showWiringChecklist: true,
  initialWires: [
    { id: 'k1', label: 'SR1 (13–14) → Bobina K1:A1', connected: false },
    { id: 'k2', label: 'SR1 (23–24) → Bobina K2:A1', connected: false },
  ],
  checkWin: (s) => ({
    won: s.k1Energized && s.k2Energized && s.motorRunning,
    progress: s.wires.filter((w) => w.connected).length * 0.35,
    message: 'Ligue K1 e K2 e arme SR1 com S_RESET.',
  }),
};
