import type { SafetyLevelDefinition } from '../types';

export const sf19Os1006PlantaoCego: SafetyLevelDefinition = {
  id: 'sf19-os1006-plantao-cego',
  module: 4,
  order: 19,
  orderNumber: 'OS #1006',
  title: 'Plantão Cego (Desafio Final NR-12)',
  difficulty: 'AVANCADO',
  briefing:
    'A célula NR-12 parou por uma falha aleatória oculta! Use os LEDs de SR1 + Multímetro (VDC/CONT) para diagnosticar corretamente e colocar a máquina em segurança.',
  conceptSummary:
    'Dominar os LEDs de SR1, duplo canal, OSSD, reset monitorado e loop EDM resolve qualquer parada de segurança NR-12 em minutos.',
  maxScore: 2200,
  parTimeSec: 200,
  hideFaultHint: true,
  blindFaultPool: [
    'SINGLE_CHANNEL_OPEN',
    'STUCK_RESET_BUTTON',
    'WELDED_CONTACTOR',
    'LIGHT_CURTAIN_MISALIGNED',
    'CROSS_SHORT_CHANNELS',
  ],
  showMaintenanceControls: true,
  showDiagnosisSelector: true,
  checkWin: (s) => {
    const diagOk = s.submittedDiagnosis === s.fault;
    return {
      won: diagOk && s.repaired && s.leds.out,
      progress: (Number(diagOk) + Number(s.repaired) + Number(s.leds.out)) / 3,
      message: diagOk
        ? 'Diagnóstico certo! Repare e rearme SR1.'
        : 'Investigue com LEDs / VDC / CONT e selecione a falha real.',
    };
  },
};
