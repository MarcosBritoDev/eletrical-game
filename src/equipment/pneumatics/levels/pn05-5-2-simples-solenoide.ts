import { allWiresConnected } from '../solver';
import type { PneumaticsLevelDefinition } from '../types';

export const pn05_52SimplesSolenoide: PneumaticsLevelDefinition = {
  id: 'pn05-5-2-simples-solenoide',
  module: 1,
  order: 5,
  title: 'Válvula 5/2 Simples Solenoide',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue S1 → Y1 na válvula 5/2 monoestável. Pressione S1 para avançar 1A e solte S1 para o retorno por mola recuar.',
  conceptSummary:
    'Válvulas 5/2 monoestáveis retornam automaticamente à posição de repouso ao cortar a alimentação de Y1.',
  maxScore: 1100,
  parTimeSec: 75,
  initialControlMode: 'DIRECT_S1_Y1',
  showWiringChecklist: true,
  initialWires: [
    { id: 'w1', label: '+24V → S1 → Y1', connected: false },
    { id: 'w2', label: 'Y1 → 0V', connected: false },
  ],
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A (Dupla Ação)', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => ({
    won: allWiresConnected(s.wires) && s.hasExtendedOnce && s.hasRetractedAfterExtend,
    progress: allWiresConnected(s.wires) ? (s.hasExtendedOnce ? 0.75 : 0.4) : 0,
    message: 'Feche o circuito, pressione S1 (avança) e solte (recua).',
  }),
};
