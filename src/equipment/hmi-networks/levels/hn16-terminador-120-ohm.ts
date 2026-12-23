import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseRs485Nodes } from './helpers';

export const hn16Terminador120Ohm: HmiLevelDefinition = {
  id: 'hn16-terminador-120-ohm',
  module: 3,
  order: 16,
  title: 'Resistor de Terminação (120 Ω)',
  difficulty: 'AVANCADO',
  briefing:
    'As duas pontas físicas do barramento RS-485 estão sem o resistor de terminação de 120 Ω! Ative 120 Ω apenas no CLP e no VFD 2.',
  conceptSummary:
    'Resistores de terminação de 120 Ω nas extremidades evitam reflexão de sinal e erros de CRC em cabos longos.',
  maxScore: 1500,
  parTimeSec: 120,
  protocol: 'RS485',
  initialNodes: makeBaseRs485Nodes().map((n) =>
    n.isBusEndpoint ? { ...n, terminator120Ohm: false } : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [],
  checkWin: (s) => ({
    won: s.diagnostics.rs485Ok,
    progress: s.diagnostics.rs485Ok ? 1 : 0.4,
    message: 'Ative 120 Ω nas duas pontas do barramento (CLP e VFD 2).',
  }),
};
