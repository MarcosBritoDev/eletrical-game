import type { SafetyLevelDefinition } from '../types';

export const sf17Os1004CortinaDesalinhada: SafetyLevelDefinition = {
  id: 'sf17-os1004-cortina-desalinhada',
  module: 4,
  order: 17,
  orderNumber: 'OS #1004',
  title: 'Cortina Bloqueada (LIGHT_CURTAIN_MISALIGNED)',
  difficulty: 'AVANCADO',
  briefing:
    'Não há ninguém na área de risco, mas a máquina não rearma! Meça OSSD em VDC (0 V), realinhe a cortina de luz e rearme SR1.',
  conceptSummary:
    'Vibração ou sujeira podem desalinhar TX/RX, derrubando OSSD1/OSSD2 para 0 V e bloqueando o relé de segurança.',
  maxScore: 1800,
  parTimeSec: 150,
  initialFault: 'LIGHT_CURTAIN_MISALIGNED',
  hasLightCurtain: true,
  showMaintenanceControls: true,
  checkWin: (s) => {
    const measured = s.measurementsHistory.some((m) => m.mode === 'VDC' && m.target === 'OSSD');
    return {
      won: measured && s.repaired && s.leds.out,
      progress: (Number(measured) + Number(s.repaired) + Number(s.leds.out)) / 3,
      message: 'Meça OSSD em VDC → Realinhar (Reparar) → pulse/solte S_RESET.',
    };
  },
};
