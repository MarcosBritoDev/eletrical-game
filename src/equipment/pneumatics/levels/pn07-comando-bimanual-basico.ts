import { allWiresConnected } from '../solver';
import type { PneumaticsLevelDefinition } from '../types';

export const pn07ComandoBimanualBasico: PneumaticsLevelDefinition = {
  id: 'pn07-comando-bimanual-basico',
  module: 1,
  order: 7,
  title: 'Segurança de Prensa (S1 E S2 em Série)',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue S1 e S2 em série (+24V → S1 → S2 → Y1 → 0V) para que Y1 só avance quando as duas mãos estiverem nos botões.',
  conceptSummary:
    'Ligações em série implementam lógica E (AND), mantendo as mãos do operador fora da zona de prensagem.',
  maxScore: 1200,
  parTimeSec: 90,
  initialControlMode: 'BIMANUAL_S1_AND_S2',
  showWiringChecklist: true,
  initialWires: [
    { id: 'w1', label: '+24V → S1 (NA)', connected: false },
    { id: 'w2', label: 'S1 → S2 (NA) em série', connected: false },
    { id: 'w3', label: 'S2 → Y1 → 0V', connected: false },
  ],
  initialCylinders: [
    { id: '1A', label: 'Prensa 1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => ({
    won: allWiresConnected(s.wires) && s.hasExtendedOnce,
    progress: allWiresConnected(s.wires) ? 0.65 : s.wires.filter((w) => w.connected).length * 0.2,
    message: 'Ligue em série e pressione S1 + S2 juntos!',
  }),
};
