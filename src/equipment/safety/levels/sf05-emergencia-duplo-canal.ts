import type { SafetyLevelDefinition } from '../types';

export const sf05EmergenciaDuploCanal: SafetyLevelDefinition = {
  id: 'sf05-emergencia-duplo-canal',
  module: 1,
  order: 5,
  title: 'Ligando E-STOP em Duplo Canal',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue o primeiro contato NF (11–12) entre S11–S12 e o segundo contato NF (21–22) entre S21–S22 para acender CH1 e CH2.',
  conceptSummary:
    'Canais independentes (S11→S12 e S21→S22) permitem que SR1 detecte fio rompido ou curto entre contatos.',
  maxScore: 1100,
  parTimeSec: 90,
  showWiringChecklist: true,
  initialWires: [
    { id: 'ch1', label: 'S11 → E-STOP (11–12) → S12', connected: false },
    { id: 'ch2', label: 'S21 → E-STOP (21–22) → S22', connected: false },
  ],
  checkWin: (s) => ({
    won: s.leds.ch1 && s.leds.ch2,
    progress: (Number(s.leds.ch1) + Number(s.leds.ch2)) / 2,
    message: 'Feche S11–S12 e S21–S22 para acender CH1 e CH2.',
  }),
};
