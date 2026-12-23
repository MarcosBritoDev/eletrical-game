import type { SafetyLevelDefinition } from '../types';

export const sf11EmergenciaMaisPorta: SafetyLevelDefinition = {
  id: 'sf11-emergencia-mais-porta',
  module: 2,
  order: 11,
  title: 'Combinação E-STOP + Porta em Série',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Encadeie E-STOP e S_DOOR em série no duplo canal mantendo o reset monitorado e o EDM. Teste ambos e deixe a célula armada em segurança.',
  conceptSummary:
    'Contatos NF de múltiplos dispositivos de segurança podem ser ligados em série dentro de cada canal independente.',
  maxScore: 1500,
  parTimeSec: 130,
  hasDoorDevice: true,
  requireEdm: true,
  showWiringChecklist: true,
  initialWires: [
    { id: 's1', label: 'CH1: S11 → E-STOP:11–12 → S_DOOR:11–12 → S12', connected: false },
    { id: 's2', label: 'CH2: S21 → E-STOP:21–22 → S_DOOR:21–22 → S22', connected: false },
    { id: 'edm', label: 'EDM + S_RESET: S33 → K1:NF → K2:NF → S34', connected: false },
  ],
  checkWin: (s) => ({
    won: s.eStopTestedOnce && s.doorTestedOnce && s.leds.out,
    progress:
      (Number(s.wires.every((w) => w.connected)) +
        Number(s.eStopTestedOnce) +
        Number(s.doorTestedOnce) +
        Number(s.leds.out)) /
      4,
    message: 'Ligue os fios, teste E-STOP + S_DOOR e rearme.',
  }),
};
