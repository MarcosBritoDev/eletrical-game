import type { SafetyLevelDefinition } from '../types';

export const sf14Os1001CanalAberto: SafetyLevelDefinition = {
  id: 'sf14-os1001-canal-aberto',
  module: 4,
  order: 14,
  orderNumber: 'OS #1001',
  title: 'Discrepância de Canal (SINGLE_CHANNEL_OPEN)',
  difficulty: 'AVANCADO',
  briefing:
    'CH1 está verde, mas CH2 está apagado e SR1 entrou em ERR. Meça S22 em VDC (0 V), repare o canal aberto e rearme com S_RESET.',
  conceptSummary:
    'CH1 aceso + CH2 apagado = cabo rompido ou contato sujo no segundo canal. Sempre meça tensão em S12/S22.',
  maxScore: 1800,
  parTimeSec: 150,
  initialFault: 'SINGLE_CHANNEL_OPEN',
  showMaintenanceControls: true,
  checkWin: (s) => {
    const measured = s.measurementsHistory.some((m) => m.mode === 'VDC' && m.target === 'S22');
    return {
      won: measured && s.repaired && s.leds.out,
      progress: (Number(measured) + Number(s.repaired) + Number(s.leds.out)) / 3,
      message: 'Meça S22 em VDC → Reparar → pulse/solte S_RESET.',
    };
  },
};
