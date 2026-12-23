import type {
  HmiElement,
  HmiFaultType,
  HmiSimulationState,
  NetworkDiagnostics,
  NetworkNode,
  NetworkProtocol,
  NetworkValidationIssue,
  PlcTag,
} from './types';

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let result = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    result = ((result << 8) | n) >>> 0;
  }
  return result;
}

export function sameSubnet(ipA: string, ipB: string, mask: string): boolean {
  const a = ipToInt(ipA);
  const b = ipToInt(ipB);
  const m = ipToInt(mask);
  if (a === null || b === null || m === null) return false;
  return (a & m) === (b & m);
}

export function validateNetwork(
  protocol: NetworkProtocol,
  nodes: readonly NetworkNode[],
  elements: readonly HmiElement[]
): NetworkDiagnostics {
  const issues: NetworkValidationIssue[] = [];
  let ethernetOk = true;
  let rs485Ok = true;

  // Valida tags erradas na IHM
  for (const el of elements) {
    if (el.expectedTag && el.boundTag !== el.expectedTag) {
      issues.push({
        code: 'WRONG_HMI_TAG',
        severity: 'ERROR',
        message: `Elemento "${el.label}" está vinculado a ${el.boundTag} (esperado: ${el.expectedTag}).`,
      });
    }
  }

  // Validação Ethernet Industrial
  if (protocol === 'ETHERNET' || protocol === 'BOTH') {
    const sw = nodes.find((n) => n.kind === 'SWITCH');
    if (sw && !sw.powered) {
      ethernetOk = false;
      issues.push({
        code: 'BROKEN_ETHERNET_CABLE',
        severity: 'ERROR',
        nodeId: sw.id,
        message: `Switch ${sw.label} sem alimentação 24 Vcc!`,
      });
    }

    const ethNodes = nodes.filter((n) => n.kind !== 'SWITCH');
    const plc = ethNodes.find((n) => n.kind === 'CLP') ?? ethNodes[0];

    const ipMap = new Map<string, string[]>();
    for (const node of ethNodes) {
      if (!node.linkUp) {
        ethernetOk = false;
        issues.push({
          code: 'BROKEN_ETHERNET_CABLE',
          severity: 'ERROR',
          nodeId: node.id,
          message: `Cabo RJ45 desconectado ou rompido em ${node.label} (LINK Down).`,
        });
      }

      const list = ipMap.get(node.ip) ?? [];
      list.push(node.label);
      ipMap.set(node.ip, list);

      if (plc && node.id !== plc.id && !sameSubnet(node.ip, plc.ip, plc.subnetMask)) {
        ethernetOk = false;
        issues.push({
          code: 'WRONG_SUBNET_IP',
          severity: 'ERROR',
          nodeId: node.id,
          message: `${node.label} (${node.ip}) está fora da sub-rede de ${plc.label} (${plc.ip}).`,
        });
      }
    }

    for (const [ip, labels] of ipMap.entries()) {
      if (labels.length > 1) {
        ethernetOk = false;
        issues.push({
          code: 'DUPLICATE_IP',
          severity: 'ERROR',
          message: `Conflito de IP duplicado (${ip}) entre: ${labels.join(', ')}.`,
        });
      }
    }
  }

  // Validação Serial RS-485 (Modbus RTU)
  if (protocol === 'RS485' || protocol === 'BOTH') {
    const rtuNodes = nodes.filter((n) => n.slaveId !== undefined || n.baudRate !== undefined);
    const master = rtuNodes.find((n) => n.kind === 'CLP') ?? rtuNodes[0];

    const idMap = new Map<number, string[]>();
    for (const node of rtuNodes) {
      if (node.abInverted) {
        rs485Ok = false;
        issues.push({
          code: 'INVERTED_AB_POLARITY',
          severity: 'ERROR',
          nodeId: node.id,
          message: `Polaridade A/B invertida no conector RS-485 de ${node.label}.`,
        });
      }

      if (node.slaveId !== undefined && node.kind !== 'CLP') {
        const list = idMap.get(node.slaveId) ?? [];
        list.push(node.label);
        idMap.set(node.slaveId, list);
      }

      if (master && node.id !== master.id) {
        if (
          (node.baudRate !== undefined && master.baudRate !== undefined && node.baudRate !== master.baudRate) ||
          (node.parity !== undefined && master.parity !== undefined && node.parity !== master.parity)
        ) {
          rs485Ok = false;
          issues.push({
            code: 'BAUDRATE_MISMATCH',
            severity: 'ERROR',
            nodeId: node.id,
            message: `${node.label} está em ${node.baudRate}/${node.parity}, diferente do mestre ${master.baudRate}/${master.parity}.`,
          });
        }
      }

      if (node.isBusEndpoint && !node.terminator120Ohm) {
        rs485Ok = false;
        issues.push({
          code: 'MISSING_RS485_TERMINATOR',
          severity: 'WARN',
          nodeId: node.id,
          message: `Falta resistor de terminação 120 Ω na ponta ${node.label} (risco de erro CRC).`,
        });
      }
    }

    for (const [sid, labels] of idMap.entries()) {
      if (labels.length > 1) {
        rs485Ok = false;
        issues.push({
          code: 'DUPLICATE_SLAVE_ID',
          severity: 'ERROR',
          message: `Conflito de Slave ID ${sid} duplicado entre: ${labels.join(', ')}.`,
        });
      }
    }
  }

  const hmiOnline = ethernetOk;
  return {
    ethernetOk,
    rs485Ok,
    hmiOnline,
    issues,
  };
}

export function applyHmiFault(
  nodes: readonly NetworkNode[],
  elements: readonly HmiElement[],
  fault: HmiFaultType
): { nodes: NetworkNode[]; elements: HmiElement[] } {
  let nextNodes = nodes.map((n) => ({ ...n }));
  let nextElements = elements.map((e) => ({ ...e }));

  switch (fault) {
    case 'WRONG_SUBNET_IP': {
      const idx = nextNodes.findIndex((n) => n.kind === 'IHM');
      if (idx >= 0) nextNodes[idx] = { ...nextNodes[idx], ip: '192.168.1.11' };
      break;
    }
    case 'DUPLICATE_IP': {
      const idx = nextNodes.findIndex((n) => n.kind === 'IHM');
      if (idx >= 0) nextNodes[idx] = { ...nextNodes[idx], ip: '192.168.0.10' };
      break;
    }
    case 'BROKEN_ETHERNET_CABLE': {
      const idx = nextNodes.findIndex((n) => n.kind === 'VFD');
      const target = idx >= 0 ? idx : nextNodes.findIndex((n) => n.kind === 'IHM');
      if (target >= 0) nextNodes[target] = { ...nextNodes[target], linkUp: false };
      break;
    }
    case 'WRONG_HMI_TAG': {
      const idx = nextElements.findIndex((e) => e.kind === 'HMI_BUTTON');
      if (idx >= 0) {
        nextElements[idx] = {
          ...nextElements[idx],
          expectedTag: nextElements[idx].boundTag,
          boundTag: 'M0.1',
        };
      }
      break;
    }
    case 'DUPLICATE_SLAVE_ID': {
      const vfIdx = nextNodes.findIndex((n) => n.kind === 'VFD');
      if (vfIdx >= 0) nextNodes[vfIdx] = { ...nextNodes[vfIdx], slaveId: 1 };
      break;
    }
    case 'BAUDRATE_MISMATCH': {
      const vfIdx = nextNodes.findIndex((n) => n.kind === 'VFD');
      if (vfIdx >= 0) nextNodes[vfIdx] = { ...nextNodes[vfIdx], baudRate: 9600 };
      break;
    }
    case 'MISSING_RS485_TERMINATOR': {
      const endIdx = nextNodes.findIndex((n) => n.isBusEndpoint);
      if (endIdx >= 0) nextNodes[endIdx] = { ...nextNodes[endIdx], terminator120Ohm: false };
      break;
    }
    case 'INVERTED_AB_POLARITY': {
      const vfIdx = nextNodes.findIndex((n) => n.kind === 'VFD');
      if (vfIdx >= 0) nextNodes[vfIdx] = { ...nextNodes[vfIdx], abInverted: true };
      break;
    }
    default:
      break;
  }

  return { nodes: nextNodes, elements: nextElements };
}

export function createInitialHmiState(params: {
  protocol: NetworkProtocol;
  initialNodes: readonly NetworkNode[];
  initialTags: readonly PlcTag[];
  initialElements: readonly HmiElement[];
  initialFault?: HmiFaultType;
  blindFaultPool?: readonly HmiFaultType[];
}): HmiSimulationState {
  const fault = params.initialFault ?? 'NONE';
  const applied =
    fault !== 'NONE' && params.blindFaultPool
      ? applyHmiFault(params.initialNodes, params.initialElements, fault)
      : {
          nodes: params.initialNodes.map((n) => ({ ...n })),
          elements: params.initialElements.map((e) => ({ ...e })),
        };

  const diagnostics = validateNetwork(params.protocol, applied.nodes, applied.elements);

  return {
    protocol: params.protocol,
    nodes: applied.nodes,
    tags: params.initialTags.map((t) => ({ ...t })),
    elements: applied.elements,
    alarmAcknowledged: false,
    diagnostics,
    fault,
    blindFaultPool: params.blindFaultPool,
    submittedDiagnosis: null,
    selectedTab: params.protocol === 'RS485' ? 'RS485' : 'ETHERNET',
    inspectedCableToggle: false,
    simTimeMs: 0,
  };
}

export function getTagValue(tags: readonly PlcTag[], address: string): boolean | number | undefined {
  return tags.find((t) => t.address === address)?.value;
}
