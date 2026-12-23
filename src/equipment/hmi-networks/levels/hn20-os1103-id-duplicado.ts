import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseRs485Nodes } from './helpers';

export const hn20Os1103IdDuplicado: HmiLevelDefinition = {
  id: 'hn20-os1103-id-duplicado',
  module: 4,
  order: 20,
  orderNumber: 'OS #1103',
  title: 'Rede Modbus RTU Travada (DUPLICATE_SLAVE_ID)',
  difficulty: 'AVANCADO',
  briefing:
    'Dois inversores estão respondendo como Slave ID 2! Reenderece o VFD 2 para Slave ID 3 para destravar o barramento.',
  conceptSummary:
    'Dois escravos Modbus RTU com o mesmo ID respondem ao mesmo tempo e corrompem os frames no par trançado.',
  maxScore: 1800,
  parTimeSec: 150,
  protocol: 'RS485',
  initialFault: 'DUPLICATE_SLAVE_ID',
  initialNodes: makeBaseRs485Nodes().map((n) =>
    n.id === 'vfd1' ? { ...n, slaveId: 2 } : n.id === 'vfd2' ? { ...n, slaveId: 2 } : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [],
  checkWin: (s) => ({
    won: s.diagnostics.rs485Ok,
    progress: s.diagnostics.rs485Ok ? 1 : 0.3,
    message: 'Altere o Slave ID de um dos inversores para 3.',
  }),
};
