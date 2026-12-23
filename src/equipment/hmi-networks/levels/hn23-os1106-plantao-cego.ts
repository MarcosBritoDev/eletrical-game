import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes, makeBaseRs485Nodes } from './helpers';

export const hn23Os1106PlantaoCego: HmiLevelDefinition = {
  id: 'hn23-os1106-plantao-cego',
  module: 4,
  order: 23,
  orderNumber: 'OS #1106',
  title: 'Plantão Cego (Desafio Final IHM & Redes)',
  difficulty: 'AVANCADO',
  briefing:
    'A planta sofreu uma falha aleatória oculta de IHM/rede! Analise os LEDs, endereços IP, Tags, Slave ID, Baud Rate e 120 Ω para diagnosticar e restabelecer a comunicação.',
  conceptSummary:
    'Com diagnóstico estruturado (físico → endereçamento → protocolo → Tags), qualquer falha de IHM ou rede é resolvida rapidamente.',
  maxScore: 2200,
  parTimeSec: 200,
  protocol: 'BOTH',
  hideFaultHint: true,
  showTagBindingEditor: true,
  showDiagnosisSelector: true,
  blindFaultPool: [
    'WRONG_SUBNET_IP',
    'DUPLICATE_IP',
    'BROKEN_ETHERNET_CABLE',
    'WRONG_HMI_TAG',
    'DUPLICATE_SLAVE_ID',
    'BAUDRATE_MISMATCH',
    'MISSING_RS485_TERMINATOR',
  ],
  initialNodes: [
    ...makeBaseEthernetNodes(),
    { ...makeBaseRs485Nodes()[0], id: 'clp-rtu' },
    { ...makeBaseRs485Nodes()[1], id: 'vfd-rtu1' },
    { ...makeBaseRs485Nodes()[2], id: 'vfd-rtu2' },
  ],
  initialTags: DEFAULT_TAGS,
  initialElements: [
    { id: 'btn1', label: 'BOMBA 1', kind: 'HMI_BUTTON', boundTag: 'M0.0' },
    { id: 'd1', label: 'Receita (Hz)', kind: 'HMI_NUMERIC_DISPLAY', boundTag: 'VW10' },
  ],
  checkWin: (s) => {
    const diagOk = s.submittedDiagnosis === s.fault;
    const netOk = s.diagnostics.issues.length === 0;
    return {
      won: diagOk && netOk,
      progress: (Number(diagOk) + Number(netOk)) / 2,
      message: netOk
        ? 'Rede restaurada! Selecione o diagnóstico correto.'
        : 'Corrija a falha no mapa de rede / Tags e registre o diagnóstico.',
    };
  },
};
