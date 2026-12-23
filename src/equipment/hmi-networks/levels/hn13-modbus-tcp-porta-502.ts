import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn13ModbusTcpPorta502: HmiLevelDefinition = {
  id: 'hn13-modbus-tcp-porta-502',
  module: 2,
  order: 13,
  title: 'Mapeando Modbus TCP (Porta 502)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'O VFD está configurado na porta TCP errada (503). Ajuste para a porta padrão Modbus TCP (502) para restabelecer o canal.',
  conceptSummary:
    'O protocolo Modbus TCP utiliza por padrão a porta 502 para troca de registradores (VW/HR).',
  maxScore: 1500,
  parTimeSec: 120,
  protocol: 'ETHERNET',
  initialNodes: makeBaseEthernetNodes().map((n) =>
    n.id === 'vfd' ? { ...n, port: 503 } : n
  ),
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'in1', label: 'Receita (Hz)', kind: 'HMI_NUMERIC_INPUT', boundTag: 'VW10' },
  ],
  checkWin: (s) => {
    const vfd = s.nodes.find((n) => n.id === 'vfd');
    const ok = vfd?.port === 502 && s.diagnostics.ethernetOk;
    return {
      won: ok,
      progress: ok ? 1 : 0.3,
      message: 'Configure a porta Modbus TCP do VFD para 502.',
    };
  },
};
