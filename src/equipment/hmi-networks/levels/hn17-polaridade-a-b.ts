import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseRs485Nodes } from './helpers';

export const hn17PolaridadeAB: HmiLevelDefinition = {
  id: 'hn17-polaridade-a-b',
  module: 3,
  order: 17,
  title: 'Polaridade A (+) e B (-)',
  difficulty: 'AVANCADO',
  briefing:
    'Os fios A (+) e B (-) estão invertidos no conector RS-485 do VFD 1. Corrija a polaridade para restabelecer o barramento.',
  conceptSummary:
    'Na ligação diferencial RS-485, inverter A e B bloqueia completamente a leitura dos pacotes Modbus RTU.',
  maxScore: 1500,
  parTimeSec: 120,
  protocol: 'RS485',
  initialNodes: makeBaseRs485Nodes().map((n) =>
    n.id === 'vfd1' ? { ...n, abInverted: true } : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [],
  checkWin: (s) => ({
    won: s.diagnostics.rs485Ok,
    progress: s.diagnostics.rs485Ok ? 1 : 0.3,
    message: 'Corrija a polaridade A/B no VFD 1.',
  }),
};
