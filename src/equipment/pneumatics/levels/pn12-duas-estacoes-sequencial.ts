import { allWiresConnected } from '../solver';
import type { PneumaticsLevelDefinition } from '../types';

export const pn12DuasEstacoesSequencial: PneumaticsLevelDefinition = {
  id: 'pn12-duas-estacoes-sequencial',
  module: 2,
  order: 12,
  title: 'Sequência A+ B+',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Conecte as duas estações: S1 dispara 1A (Y1); ao atingir 1B2, dispara 2A (Y3). Complete a sequência A+ B+.',
  conceptSummary:
    'O fim de curso de um atuador (1B2) serve de gatilho lógico para iniciar o movimento do próximo atuador (2A).',
  maxScore: 1600,
  parTimeSec: 150,
  initialControlMode: 'SEQ_A_B',
  showWiringChecklist: true,
  initialWires: [
    { id: 'w1', label: 'S1 → Y1 (Avança 1A)', connected: false },
    { id: 'w2', label: '1B2 → Y3 (Avança 2A)', connected: false },
  ],
  initialCylinders: [
    { id: '1A', label: 'Estação 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
    { id: '2A', label: 'Estação 2A', type: 'DOUBLE_ACTING', sensorRetractedId: '2B1', sensorExtendedId: '2B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_BI', extendSolenoid: 'Y1', retractSolenoid: 'Y2' },
    { id: 'V2', cylinderId: '2A', type: '5_2_BI', extendSolenoid: 'Y3', retractSolenoid: 'Y4' },
  ],
  checkWin: (s) => ({
    won: allWiresConnected(s.wires) && s.cyclesCompleted >= 1,
    progress: s.cyclesCompleted >= 1 ? 1 : s.cyclePhase * 0.4,
    message: s.cyclesCompleted >= 1 ? 'Sequência A+ B+ concluída!' : 'Conecte os fios e pulse S1.',
  }),
};
