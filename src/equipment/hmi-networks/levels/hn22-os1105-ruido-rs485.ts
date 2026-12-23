import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseRs485Nodes } from './helpers';

export const hn22Os1105RuidoRs485: HmiLevelDefinition = {
  id: 'hn22-os1105-ruido-rs485',
  module: 4,
  order: 22,
  orderNumber: 'OS #1105',
  title: 'Falha Intermitente (MISSING_RS485_TERMINATOR)',
  difficulty: 'AVANCADO',
  briefing:
    'A comunicação cai aleatoriamente por reflexão no barramento RS-485 longo! Ative o resistor de terminação 120 Ω na ponta VFD 2.',
  conceptSummary:
    'Sem terminação de 120 Ω nas extremidades do barramento RS-485, ocorrem reflexões de onda e erros CRC intermitentes.',
  maxScore: 1900,
  parTimeSec: 160,
  protocol: 'RS485',
  initialFault: 'MISSING_RS485_TERMINATOR',
  initialNodes: makeBaseRs485Nodes().map((n) =>
    n.id === 'vfd2' ? { ...n, terminator120Ohm: false } : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [],
  checkWin: (s) => ({
    won: s.diagnostics.rs485Ok,
    progress: s.diagnostics.rs485Ok ? 1 : 0.3,
    message: 'Ative o terminador 120 Ω no VFD 2.',
  }),
};
