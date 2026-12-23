import type { SafetyLevelDefinition } from '../types';

export const sf13CelulaNr12Completa: SafetyLevelDefinition = {
  id: 'sf13-celula-nr12-completa',
  module: 3,
  order: 13,
  title: 'Célula Completa NR-12',
  difficulty: 'AVANCADO',
  briefing:
    'Monte a célula completa do zero: alimentação SR1, duplo canal (E-STOP + S_DOOR), loop EDM (K1/K2 NF), botão S_RESET e saídas redundantes para K1 e K2.',
  conceptSummary:
    'Arquitetura Categoria 3/4 (ISO 13849-1): duplo canal + monitoramento EDM + contatores redundantes + reset manual monitorado.',
  maxScore: 1700,
  parTimeSec: 160,
  hasDoorDevice: true,
  requireEdm: true,
  requireRedundancyK2: true,
  showWiringChecklist: true,
  initialWires: [
    { id: 'pwr', label: 'SR1 A1 (+24V) e A2 (0V)', connected: false },
    { id: 'ch1', label: 'CH1: S11 → E-STOP → S_DOOR → S12', connected: false },
    { id: 'ch2', label: 'CH2: S21 → E-STOP → S_DOOR → S22', connected: false },
    { id: 'edm', label: 'EDM + Reset: S33 → K1:NF → K2:NF → S_RESET → S34', connected: false },
    { id: 'out', label: 'Saídas: 13–14 → K1:A1 e 23–24 → K2:A1', connected: false },
  ],
  checkWin: (s) => ({
    won: s.leds.out && s.k1Energized && s.k2Energized && s.motorRunning,
    progress: s.wires.filter((w) => w.connected).length / 5,
    message: 'Conecte todos os 5 blocos e arme SR1 com S_RESET.',
  }),
};
