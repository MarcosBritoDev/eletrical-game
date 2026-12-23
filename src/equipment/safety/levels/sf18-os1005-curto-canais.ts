import type { SafetyLevelDefinition } from '../types';

export const sf18Os1005CurtoCanais: SafetyLevelDefinition = {
  id: 'sf18-os1005-curto-canais',
  module: 4,
  order: 18,
  orderNumber: 'OS #1005',
  title: 'Curto Entre Canais (CROSS_SHORT_CHANNELS)',
  difficulty: 'AVANCADO',
  briefing:
    'SR1 está em ERR por curto-circuito entre S12 e S22! Teste S12-S22 em CONT (BEEP), remova o jumper/curto indevido e rearme a célula.',
  conceptSummary:
    'Um curto entre S12 e S22 elimina a independência do duplo canal — os pulsos de teste de SR1 detectam e bloqueiam a máquina.',
  maxScore: 1900,
  parTimeSec: 160,
  initialFault: 'CROSS_SHORT_CHANNELS',
  showMaintenanceControls: true,
  checkWin: (s) => {
    const measured = s.measurementsHistory.some((m) => m.mode === 'CONT' && m.target === 'S12-S22');
    return {
      won: measured && s.repaired && s.leds.out,
      progress: (Number(measured) + Number(s.repaired) + Number(s.leds.out)) / 3,
      message: 'Meça S12-S22 em CONT → Reparar curto → pulse/solte S_RESET.',
    };
  },
};
