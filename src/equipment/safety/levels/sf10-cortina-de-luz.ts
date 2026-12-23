import type { SafetyLevelDefinition } from '../types';

export const sf10CortinaDeLuz: SafetyLevelDefinition = {
  id: 'sf10-cortina-de-luz',
  module: 2,
  order: 10,
  title: 'Cortina de Luz (OSSD1 e OSSD2)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Conecte as saídas de segurança OSSD1/OSSD2 da cortina de luz em SR1. Interrompa o feixe para testar a parada e depois libere e rearme.',
  conceptSummary:
    'As saídas OSSD (Output Signal Switching Device) são pulsadas em 24 Vcc para detectar curtos à alimentação ou à terra.',
  maxScore: 1400,
  parTimeSec: 120,
  hasLightCurtain: true,
  showWiringChecklist: true,
  initialWires: [
    { id: 'pwr-lc', label: 'Alimentar TX e RX (+24 Vcc / 0 V)', connected: false },
    { id: 'ossd', label: 'OSSD1 → S12 e OSSD2 → S22', connected: false },
  ],
  checkWin: (s) => ({
    won: s.curtainTestedOnce && !s.lightCurtainBlocked && s.leds.out,
    progress:
      (Number(s.wires.every((w) => w.connected)) +
        Number(s.curtainTestedOnce) +
        Number(s.leds.out)) /
      3,
    message: 'Conecte OSSD, teste interromper o feixe e depois rearme.',
  }),
};
