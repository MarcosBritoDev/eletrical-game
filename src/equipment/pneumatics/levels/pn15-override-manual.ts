import type { PneumaticsLevelDefinition } from '../types';

export const pn15OverrideManual: PneumaticsLevelDefinition = {
  id: 'pn15-override-manual',
  module: 3,
  order: 15,
  title: 'Teste pelo Botão Manual (Override)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Sem sinal elétrico no painel, pressione o botão de acionamento manual (Override) no corpo da válvula 5/2 para provar que a parte pneumática está OK.',
  conceptSummary:
    'O override manual separa em segundos se um defeito é pneumático (ar/válvula/cilindro) ou elétrico (24 Vcc/solenoide/CLP).',
  maxScore: 1300,
  parTimeSec: 90,
  initialControlMode: 'MANUAL_ONLY',
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => ({
    won: s.overrideTested && s.hasExtendedOnce,
    progress: s.overrideTested ? 0.65 : 0,
    message: 'Segure o botão Override manual até 1A avançar.',
  }),
};
