import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseRs485Nodes } from './helpers';

export const hn14SlaveIdUnico: HmiLevelDefinition = {
  id: 'hn14-slave-id-unico',
  module: 3,
  order: 14,
  title: 'Endereçamento de Escravos (Slave ID)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Os dois inversores no barramento RS-485 estão com Slave ID 1! Mude o VFD 2 para Slave ID 2.',
  conceptSummary:
    'No Modbus RTU, cada escravo no barramento RS-485 precisa de um endereço único (1 a 247).',
  maxScore: 1400,
  parTimeSec: 110,
  protocol: 'RS485',
  initialNodes: makeBaseRs485Nodes().map((n) =>
    n.id === 'vfd2' ? { ...n, slaveId: 1 } : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [],
  checkWin: (s) => ({
    won: s.diagnostics.rs485Ok,
    progress: s.diagnostics.rs485Ok ? 1 : 0.3,
    message: 'Defina Slave IDs únicos (1 e 2) no barramento RS-485.',
  }),
};
