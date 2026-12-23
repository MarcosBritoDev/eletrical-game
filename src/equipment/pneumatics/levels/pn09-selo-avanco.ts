import { allWiresConnected } from '../solver';
import type { PneumaticsLevelDefinition } from '../types';

export const pn09SeloAvanco: PneumaticsLevelDefinition = {
  id: 'pn09-selo-avanco',
  module: 2,
  order: 9,
  title: 'Avanço com Selo (K1)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Com válvula 5/2 monoestável, monte o selo do relé auxiliar K1 (S0 NF em série, S1 NA em paralelo com K1). Avance com S1 e recue com S0.',
  conceptSummary:
    'Quando a válvula não tem memória (monoestável), usamos um selo elétrico com relé auxiliar K1 para manter Y1 energizada.',
  maxScore: 1300,
  parTimeSec: 100,
  initialControlMode: 'SEAL_K1',
  showWiringChecklist: true,
  initialWires: [
    { id: 'w1', label: '+24V → S0 (NF) → S1 (NA) → K1 → 0V', connected: false },
    { id: 'w2', label: 'Contato selo K1 em paralelo com S1', connected: false },
    { id: 'w3', label: 'Contato K1 → Solenoide Y1 → 0V', connected: false },
  ],
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A (Monoestável)', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => ({
    won: allWiresConnected(s.wires) && s.hasExtendedOnce && s.hasRetractedAfterExtend,
    progress: allWiresConnected(s.wires) ? (s.hasExtendedOnce ? 0.7 : 0.35) : 0,
    message: 'Dê um pulso em S1 (mantém avançado) e depois pressione S0 (recua).',
  }),
};
