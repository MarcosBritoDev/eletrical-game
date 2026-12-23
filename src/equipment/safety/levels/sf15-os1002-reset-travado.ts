import type { SafetyLevelDefinition } from '../types';

export const sf15Os1002ResetTravado: SafetyLevelDefinition = {
  id: 'sf15-os1002-reset-travado',
  module: 4,
  order: 15,
  orderNumber: 'OS #1002',
  title: 'Reset Travado (STUCK_RESET_BUTTON)',
  difficulty: 'AVANCADO',
  briefing:
    'CH1 e CH2 estão verdes, mas OUT nunca fecha e ERR está aceso! Meça S34 em VDC (preso em 24 V), substitua o botão travado e rearme.',
  conceptSummary:
    'Botão S_RESET preso em 24 V impede a borda de subida/descida monitorada e trava SR1 em falha.',
  maxScore: 1800,
  parTimeSec: 150,
  initialFault: 'STUCK_RESET_BUTTON',
  showMaintenanceControls: true,
  checkWin: (s) => {
    const measured = s.measurementsHistory.some((m) => m.mode === 'VDC' && m.target === 'S34');
    return {
      won: measured && s.repaired && s.leds.out,
      progress: (Number(measured) + Number(s.repaired) + Number(s.leds.out)) / 3,
      message: 'Meça S34 em VDC → Reparar → pulse/solte S_RESET.',
    };
  },
};
