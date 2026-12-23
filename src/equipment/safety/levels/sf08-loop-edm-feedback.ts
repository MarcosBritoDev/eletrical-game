import type { SafetyLevelDefinition } from '../types';

export const sf08LoopEdmFeedback: SafetyLevelDefinition = {
  id: 'sf08-loop-edm-feedback',
  module: 2,
  order: 8,
  title: 'Loop EDM (Monitorando K1 e K2)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Passe o circuito de feedback/reset (S33→S34) pelos contatos NF (21–22) de K1 e K2 em série. Depois pulse e solte S_RESET.',
  conceptSummary:
    'EDM (External Device Monitoring) garante que K1 e K2 realmente abriram antes de permitir um novo rearme do relé SR1.',
  maxScore: 1400,
  parTimeSec: 120,
  requireEdm: true,
  showWiringChecklist: true,
  initialWires: [
    { id: 'edm1', label: 'S33 → K1:21–22 (NF)', connected: false },
    { id: 'edm2', label: 'K1:22 → K2:21–22 (NF)', connected: false },
    { id: 'edm3', label: 'K2:22 → S_RESET → S34', connected: false },
  ],
  checkWin: (s) => ({
    won: s.leds.out && s.motorRunning,
    progress: s.wires.filter((w) => w.connected).length * 0.25,
    message: 'Feche o loop EDM (K1 e K2 NF) e arme SR1.',
  }),
};
