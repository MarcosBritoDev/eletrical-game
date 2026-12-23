import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorFaultType, type MotorLevelDefinition } from '../types';

function expectedVerdictForFault(fault: MotorFaultType) {
  if (fault === 'WET_INSULATION') return 'DRYING';
  if (fault === 'WRONG_TERMINAL_CONNECTION' || fault === 'NONE') return 'APPROVE';
  return 'CONDEMN';
}

export const m23Os806PlantaoCego: MotorLevelDefinition = {
  id: 'm23-os806-plantao-cego',
  module: 4,
  order: 23,
  orderNumber: 'OS #806',
  title: 'Plantão Cego (Desafio Final Motores)',
  difficulty: 'AVANCADO',
  briefing:
    'Um motor chegou na bancada com defeito aleatório oculto. Use o ohmímetro (OHM) e o megômetro (500V CC) para diagnosticar a falha real e emitir o laudo correto!',
  conceptSummary:
    'Combinando OHM (continuidade e equilíbrio) + MΩ (isolação contra PE e entre fases), você diagnostica qualquer falha de estator.',
  maxScore: 2200,
  parTimeSec: 200,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  hideFaultHint: true,
  blindFaultPool: [
    'WET_INSULATION',
    'GROUND_SHORT',
    'OPEN_WINDING',
    'UNBALANCED_WINDING',
    'WRONG_TERMINAL_CONNECTION',
  ],
  initialInstrumentMode: 'OHM',
  showMaintenanceActions: true,
  tutorialSteps: [
    {
      id: 'measure-first',
      instruction: 'Use OHM nas 3 bobinas e megômetro 500V contra PE para descobrir a falha oculta.',
      validate: (s) => s.measurementsHistory.length >= 2,
    },
    {
      id: 'verdict',
      instruction: 'Com base nas leituras, emita o laudo correto (Aprovar / Secagem / Condenar).',
      validate: (s) => s.submittedVerdict === expectedVerdictForFault(s.fault),
    },
  ],
  checkWin: (s) => {
    const expected = expectedVerdictForFault(s.fault);
    const measuredEnough = s.measurementsHistory.length >= 2;
    const verdictOk = s.submittedVerdict === expected;
    return {
      won: measuredEnough && verdictOk,
      progress: measuredEnough ? (verdictOk ? 1 : 0.6) : s.measurementsHistory.length * 0.25,
      message: verdictOk
        ? 'Diagnóstico correto!'
        : measuredEnough
          ? 'Analise as leituras e selecione o laudo técnico correto.'
          : 'Faça pelo menos 2 medições (OHM / MΩ) antes do laudo.',
    };
  },
};
