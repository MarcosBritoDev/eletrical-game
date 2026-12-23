import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseRs485Nodes } from './helpers';

export const hn15BaudRateParidade: HmiLevelDefinition = {
  id: 'hn15-baud-rate-paridade',
  module: 3,
  order: 15,
  title: 'Mesmo Idioma (Baud Rate e Paridade)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'O mestre está em 19200 bps / EVEN, mas o VFD 1 está em 9600 / NONE. Alinhe todos os nós em 19200 / EVEN.',
  conceptSummary:
    'Em redes seriais RS-485, todos os dispositivos devem compartilhar exatamente o mesmo Baud Rate e Paridade.',
  maxScore: 1400,
  parTimeSec: 110,
  protocol: 'RS485',
  initialNodes: makeBaseRs485Nodes().map((n) =>
    n.id === 'vfd1' ? { ...n, baudRate: 9600, parity: 'NONE' } : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [],
  checkWin: (s) => ({
    won: s.diagnostics.rs485Ok,
    progress: s.diagnostics.rs485Ok ? 1 : 0.3,
    message: 'Configure VFD 1 para 19200 bps e paridade EVEN.',
  }),
};
