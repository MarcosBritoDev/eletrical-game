import type { PneumaticsLevelDefinition } from '../types';

export const pn02DuplaAcao: PneumaticsLevelDefinition = {
  id: 'pn02-dupla-acao',
  module: 0,
  order: 2,
  title: 'Cilindro de Dupla Ação (1A)',
  difficulty: 'INICIANTE',
  briefing:
    'Com uma válvula 5/2, o ar comprimido empurra o êmbolo tanto no avanço quanto no recuo. Avance 1A até 1B2 e depois recue até 1B1.',
  conceptSummary:
    'Atuadores de dupla ação têm força útil nos dois sentidos e são comandados por válvulas 5/2 vias.',
  maxScore: 1000,
  parTimeSec: 60,
  initialControlMode: 'MANUAL_ONLY',
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A (Dupla Ação)', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  checkWin: (s) => ({
    won: s.hasExtendedOnce && s.hasRetractedAfterExtend,
    progress: s.hasExtendedOnce ? (s.hasRetractedAfterExtend ? 1 : 0.6) : 0,
    message: s.hasExtendedOnce ? 'Solte para o ar recuar 1A!' : 'Acione a válvula 5/2.',
  }),
};
