import type { SafetyLevelDefinition } from '../types';

export const sf16Os1003ContatorColado: SafetyLevelDefinition = {
  id: 'sf16-os1003-contator-colado',
  module: 4,
  order: 16,
  orderNumber: 'OS #1003',
  title: 'Contator Colado no EDM (WELDED_CONTACTOR)',
  difficulty: 'AVANCADO',
  briefing:
    'SR1 recusa o rearme mesmo com CH1 e CH2 verdes! Teste o loop EDM em CONT (OL = K1:21–22 aberto), troque K1 e rearme com segurança.',
  conceptSummary:
    'Se K1 colar, o contato auxiliar NF (21–22) espelhado mecanicamente fica aberto, travando o rearme via EDM.',
  maxScore: 1900,
  parTimeSec: 160,
  initialFault: 'WELDED_CONTACTOR',
  showMaintenanceControls: true,
  checkWin: (s) => {
    const measured = s.measurementsHistory.some((m) => m.mode === 'CONT' && m.target === 'EDM');
    return {
      won: measured && s.repaired && s.leds.out,
      progress: (Number(measured) + Number(s.repaired) + Number(s.leds.out)) / 3,
      message: 'Meça EDM em CONT → Reparar K1 → pulse/solte S_RESET.',
    };
  },
};
