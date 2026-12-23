import { allWiresConnected } from '../solver';
import type { PneumaticsLevelDefinition } from '../types';

export const pn04Solenoide32: PneumaticsLevelDefinition = {
  id: 'pn04-solenoide-3-2',
  module: 1,
  order: 4,
  title: 'Válvula 3/2 com Solenoide (Y1)',
  difficulty: 'INICIANTE',
  briefing:
    'Feche o circuito elétrico +24V → S1 (NA) → Y1 → 0V e pressione S1 para avançar o cilindro de simples ação 1A.',
  conceptSummary:
    'A solenoide Y1 converte o sinal elétrico 24 Vcc em movimento mecânico no carretel da válvula 3/2.',
  maxScore: 1100,
  parTimeSec: 75,
  initialControlMode: 'DIRECT_S1_Y1',
  showWiringChecklist: true,
  initialWires: [
    { id: 'w1', label: '+24V → S1 (NA)', connected: false },
    { id: 'w2', label: 'S1 → Solenoide Y1', connected: false },
    { id: 'w3', label: 'Y1 → 0V', connected: false },
  ],
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A (Simples Ação)', type: 'SINGLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '3_2_NF', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => ({
    won: allWiresConnected(s.wires) && s.hasExtendedOnce,
    progress: allWiresConnected(s.wires) ? 0.6 : s.wires.filter((w) => w.connected).length * 0.2,
    message: allWiresConnected(s.wires) ? 'Pressione S1 para energizar Y1!' : 'Conecte os fios +24V → S1 → Y1 → 0V.',
  }),
};
