import type { SafetyLevelDefinition } from '../types';

export const sf00PorQueNaoBastaContator: SafetyLevelDefinition = {
  id: 'sf00-por-que-nao-basta-contator',
  module: 0,
  order: 0,
  title: 'Por que um Contator Comum Não Basta?',
  difficulty: 'INICIANTE',
  briefing:
    'Aqui o contator K1 está com contato colado! Mesmo apertando E-STOP, o motor M1 NÃO para. Clique em Reparar para restaurar a redundância K1+K2 e entenda o papel do EDM.',
  conceptSummary:
    'Se apenas um contator seccionar o motor e seus contatos colarem, a parada de emergência falha. NR-12 exige redundância (K1 + K2) + monitoramento EDM.',
  maxScore: 1000,
  parTimeSec: 45,
  initialFault: 'WELDED_CONTACTOR',
  showMaintenanceControls: true,
  tutorialSteps: [
    {
      id: 'estop',
      instruction: 'Pressione E-STOP e observe: mesmo com CH1/CH2 apagados, M1 continua girando por causa de K1 colado!',
      validate: (s) => s.eStopTestedOnce,
    },
    {
      id: 'repair',
      instruction: 'Clique em Reparar / Substituir para trocar K1 colado.',
      validate: (s) => s.repaired,
    },
  ],
  checkWin: (s) => ({
    won: s.eStopTestedOnce && s.repaired,
    progress: (Number(s.eStopTestedOnce) + Number(s.repaired)) / 2,
    message: 'Teste E-STOP para ver K1 colado e depois repare.',
  }),
};
