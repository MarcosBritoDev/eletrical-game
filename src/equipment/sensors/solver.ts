import {
  sensorTerminalKey,
  type ElectricalPotential,
  type ProximitySensorComponent,
  type SensorComponent,
  type SensorSimulationState,
  type SensorSubtype,
  type SensorTerminalRef,
  type SensorWire,
  type TargetMaterial,
} from './types';

function addPotential(
  map: Map<string, Set<ElectricalPotential>>,
  key: string,
  pot: ElectricalPotential
): boolean {
  let set = map.get(key);
  if (!set) {
    set = new Set<ElectricalPotential>();
    map.set(key, set);
  }
  if (set.has(pot)) {
    return false;
  }
  set.add(pot);
  return true;
}

function hasPot(
  map: Map<string, Set<ElectricalPotential>>,
  key: string,
  pot: ElectricalPotential
): boolean {
  return map.get(key)?.has(pot) ?? false;
}

function isCoilPoweredDc(map: Map<string, Set<ElectricalPotential>>, a: string, b: string): boolean {
  const forward = hasPot(map, a, 'POS24') && hasPot(map, b, 'NEG0');
  const reverse = hasPot(map, a, 'NEG0') && hasPot(map, b, 'POS24');
  return forward || reverse;
}

function isCoilPoweredAc(map: Map<string, Set<ElectricalPotential>>, a: string, b: string): boolean {
  const forward = hasPot(map, a, 'AC_L') && hasPot(map, b, 'AC_N');
  const reverse = hasPot(map, a, 'AC_N') && hasPot(map, b, 'AC_L');
  return forward || reverse;
}

/**
 * Física determinística de detecção de acordo com o material e proximidade do alvo.
 */
export function sensorDetectsTarget(
  subtype: SensorSubtype,
  material: TargetMaterial,
  targetNear: boolean
): boolean {
  if (!targetNear || material === 'NONE') {
    return false;
  }
  switch (subtype) {
    case 'INDUCTIVE':
      return material === 'METAL';
    case 'CAPACITIVE':
      return material === 'METAL' || material === 'PLASTIC' || material === 'LIQUID';
    case 'PHOTO_DIFFUSE':
      return material === 'METAL' || material === 'PLASTIC';
    case 'PHOTO_BARRIER_TX':
      return false;
    case 'PHOTO_BARRIER_RX':
      // No modo barreira, o receptor detecta objeto quando o feixe é interrompido
      return material === 'METAL' || material === 'PLASTIC' || material === 'LIQUID';
  }
}

interface InternalBridge {
  readonly a: string;
  readonly b: string;
}

function getActiveWires(wires: readonly SensorWire[]): readonly SensorWire[] {
  return wires.filter((w) => !w.broken);
}

function buildStaticBridges(
  components: readonly SensorComponent[],
  targetNear: boolean
): InternalBridge[] {
  const bridges: InternalBridge[] = [];

  for (const comp of components) {
    if (comp.kind === 'LIMIT_SWITCH') {
      const actuated = targetNear;
      const openNcFault = comp.fault === 'OPEN_NC_CONTACT';
      // 13-14 (NA): fecha quando acionado
      if (actuated) {
        bridges.push({ a: `${comp.id}:13`, b: `${comp.id}:14` });
      }
      // 21-22 (NF): fechado em repouso, abre quando acionado ou com defeito OPEN_NC_CONTACT
      if (!actuated && !openNcFault) {
        bridges.push({ a: `${comp.id}:21`, b: `${comp.id}:22` });
      }
    } else if (comp.kind === 'RELAY_INTERFACE' && comp.energized) {
      bridges.push({ a: `${comp.id}:13`, b: `${comp.id}:14` });
    } else if (comp.kind === 'CONTACTOR' && comp.energized) {
      bridges.push({ a: `${comp.id}:1`, b: `${comp.id}:2` });
      bridges.push({ a: `${comp.id}:3`, b: `${comp.id}:4` });
    }
  }

  return bridges;
}

function propagatePotentials(
  initial: Map<string, Set<ElectricalPotential>>,
  wires: readonly SensorWire[],
  bridges: readonly InternalBridge[]
): void {
  const edges: InternalBridge[] = [...bridges];
  for (const wire of getActiveWires(wires)) {
    edges.push({
      a: sensorTerminalKey(wire.from),
      b: sensorTerminalKey(wire.to),
    });
  }

  let changed = true;
  let iterations = 0;
  while (changed && iterations < 40) {
    changed = false;
    iterations += 1;
    for (const edge of edges) {
      const setA = initial.get(edge.a);
      if (setA) {
        for (const pot of setA) {
          if (addPotential(initial, edge.b, pot)) {
            changed = true;
          }
        }
      }
      const setB = initial.get(edge.b);
      if (setB) {
        for (const pot of setB) {
          if (addPotential(initial, edge.a, pot)) {
            changed = true;
          }
        }
      }
    }
  }
}

export function stepSensorSimulation(
  state: SensorSimulationState,
  dtMs = 100
): SensorSimulationState {
  const potMap = new Map<string, Set<ElectricalPotential>>();

  // Semeia rede 220 Vca nos barramentos globais e entradas da fonte
  if (state.acSupplyOn) {
    addPotential(potMap, 'AC_BUS:L1', 'AC_L');
    addPotential(potMap, 'AC_BUS:N', 'AC_N');
  }

  const targetNear = state.targetDistance === 'NEAR';
  const stateWithDistance: SensorSimulationState =
    state.targetNear === targetNear ? state : { ...state, targetNear };

  // Trabalha com cópias mutáveis dos estados dos componentes
  let components: SensorComponent[] = stateWithDistance.components.map((c) => ({ ...c }));

  // Passagens iterativas para estabilizar Fonte -> Sensores -> Relés -> Contatores -> Motor
  for (let pass = 0; pass < 6; pass += 1) {
    // 1. Alimentação AC das fontes e estado +24V / 0V
    for (let i = 0; i < components.length; i += 1) {
      const comp = components[i];
      if (comp.kind === 'DC_POWER_SOURCE') {
        const acPresent =
          state.acSupplyOn &&
          comp.fault !== 'NO_POWER' &&
          isCoilPoweredAc(potMap, `${comp.id}:L1`, `${comp.id}:N`);
        const outputOk = acPresent;
        components[i] = { ...comp, acPresent, outputOk };
        if (outputOk) {
          addPotential(potMap, `${comp.id}:+24V`, 'POS24');
          addPotential(potMap, `${comp.id}:0V`, 'NEG0');
        }
      }
    }

    // 2. Pontes mecânicas/contatos secos
    const bridges = buildStaticBridges(components, stateWithDistance.targetNear);

    // 3. Propaga potenciais atuais
    propagatePotentials(potMap, state.wires, bridges);

    // 4. Verifica se emissores de barreira (TX) estão alimentados
    const txPoweredById = new Map<string, boolean>();
    for (const comp of components) {
      if (comp.kind === 'PROXIMITY_SENSOR' && comp.subtype === 'PHOTO_BARRIER_TX') {
        const powered =
          comp.fault !== 'NO_POWER' &&
          hasPot(potMap, `${comp.id}:BN`, 'POS24') &&
          hasPot(potMap, `${comp.id}:BU`, 'NEG0');
        txPoweredById.set(comp.id, powered);
      }
    }

    // 5. Atualiza sensores de proximidade e injeta saídas BK / WH conforme polaridade
    for (let i = 0; i < components.length; i += 1) {
      const comp = components[i];
      if (comp.kind !== 'PROXIMITY_SENSOR') {
        continue;
      }

      const powered =
        comp.fault !== 'NO_POWER' &&
        hasPot(potMap, `${comp.id}:BN`, 'POS24') &&
        hasPot(potMap, `${comp.id}:BU`, 'NEG0');

      const effectivePolarity =
        comp.fault === 'WRONG_POLARITY_TYPE'
          ? comp.polarity === 'PNP'
            ? 'NPN'
            : 'PNP'
          : comp.polarity;

      let detecting = false;
      let beamOk: boolean | undefined;

      if (comp.subtype === 'PHOTO_BARRIER_TX') {
        detecting = false;
        beamOk =
          powered &&
          !sensorDetectsTarget('PHOTO_BARRIER_RX', state.targetMaterial, stateWithDistance.targetNear);
      } else if (comp.subtype === 'PHOTO_BARRIER_RX') {
        const txPowered = comp.pairId ? (txPoweredById.get(comp.pairId) ?? false) : true;
        const obstructed = sensorDetectsTarget(
          'PHOTO_BARRIER_RX',
          state.targetMaterial,
          stateWithDistance.targetNear
        );
        beamOk = txPowered && !obstructed;
        detecting = powered && txPowered && obstructed;
      } else {
        detecting =
          powered &&
          sensorDetectsTarget(comp.subtype, state.targetMaterial, stateWithDistance.targetNear);
      }

      const outputActive = detecting;

      const updated: ProximitySensorComponent = {
        ...comp,
        powered,
        detecting,
        outputActive,
        beamOk,
      };
      components[i] = updated;

      if (powered && comp.subtype !== 'PHOTO_BARRIER_TX') {
        const signalPot: ElectricalPotential = effectivePolarity === 'PNP' ? 'POS24' : 'NEG0';
        const isNcMode = comp.outputMode === 'NF';
        // BK: em NA energiza quando detecta; em NF energiza quando NÃO detecta
        if (isNcMode ? !detecting : detecting) {
          addPotential(potMap, `${comp.id}:BK`, signalPot);
        }
        // WH (NF, 4 fios): energiza quando NÃO detecta
        if (comp.wiresCount === 4 && !detecting) {
          addPotential(potMap, `${comp.id}:WH`, signalPot);
        }
      }
    }

    // 6. Propaga novamente com saídas dos sensores ativas
    propagatePotentials(potMap, state.wires, bridges);

    // 7. Atualiza relés de interface (24 Vcc), lâmpadas, contatores (220 Vca) e motores
    for (let i = 0; i < components.length; i += 1) {
      const comp = components[i];
      if (comp.kind === 'RELAY_INTERFACE') {
        const energized = isCoilPoweredDc(potMap, `${comp.id}:A1`, `${comp.id}:A2`);
        components[i] = { ...comp, energized };
      } else if (comp.kind === 'LAMP') {
        const lit =
          comp.voltageType === 'DC'
            ? isCoilPoweredDc(potMap, `${comp.id}:X1`, `${comp.id}:X2`)
            : isCoilPoweredAc(potMap, `${comp.id}:X1`, `${comp.id}:X2`);
        components[i] = { ...comp, lit };
      } else if (comp.kind === 'CONTACTOR') {
        const energized = isCoilPoweredAc(potMap, `${comp.id}:A1`, `${comp.id}:A2`);
        components[i] = { ...comp, energized };
      } else if (comp.kind === 'MOTOR') {
        const running = isCoilPoweredAc(potMap, `${comp.id}:U`, `${comp.id}:V`);
        components[i] = { ...comp, running };
      }
    }

    // 8. Atualiza estado dos fim de curso para refletir acionamento
    for (let i = 0; i < components.length; i += 1) {
      const comp = components[i];
      if (comp.kind === 'LIMIT_SWITCH') {
        components[i] = { ...comp, actuated: stateWithDistance.targetNear };
      }
    }
  }

  // Detecta curto-circuito direto (+24V com 0V no mesmo nó, ou AC_L com AC_N no mesmo nó)
  let shortCircuit = false;
  let shortMessage = '';
  for (const [, set] of potMap) {
    if (set.has('POS24') && set.has('NEG0')) {
      shortCircuit = true;
      shortMessage = 'Curto-circuito CC: +24V ligado diretamente ao 0V!';
      break;
    }
    if (set.has('AC_L') && set.has('AC_N')) {
      shortCircuit = true;
      shortMessage = 'Curto-circuito CA: L1 ligado diretamente ao Neutro!';
      break;
    }
  }

  const potentials: Record<string, readonly ElectricalPotential[]> = {};
  for (const [key, set] of potMap) {
    potentials[key] = Array.from(set);
  }

  return {
    ...stateWithDistance,
    components,
    shortCircuit,
    shortMessage,
    potentials,
    simTimeMs: state.simTimeMs + dtMs,
  };
}

function getDcNodeValue(potentials: readonly ElectricalPotential[] | undefined): number | null {
  if (!potentials || potentials.length === 0) {
    return null;
  }
  const hasPos = potentials.includes('POS24');
  const hasNeg = potentials.includes('NEG0');
  if (hasPos && !hasNeg) return 24;
  if (hasNeg && !hasPos) return 0;
  if (hasPos && hasNeg) return 0;
  return null;
}

/**
 * Medição em VDC: retorna +24.0, -24.0 ou 0.0 conforme polaridade das ponteiras.
 */
export function measureSensorVdc(
  state: SensorSimulationState,
  probeRed: SensorTerminalRef,
  probeBlack: SensorTerminalRef
): number {
  const redVal = getDcNodeValue(state.potentials[sensorTerminalKey(probeRed)]);
  const blackVal = getDcNodeValue(state.potentials[sensorTerminalKey(probeBlack)]);
  if (redVal === null || blackVal === null) {
    return 0;
  }
  return redVal - blackVal;
}

/**
 * Medição em VAC: retorna 220.0 quando houver diferença de potencial entre AC_L e AC_N.
 */
export function measureSensorVac(
  state: SensorSimulationState,
  probeRed: SensorTerminalRef,
  probeBlack: SensorTerminalRef
): number {
  const redPots = state.potentials[sensorTerminalKey(probeRed)] ?? [];
  const blackPots = state.potentials[sensorTerminalKey(probeBlack)] ?? [];
  const hasDiff =
    (redPots.includes('AC_L') && blackPots.includes('AC_N')) ||
    (redPots.includes('AC_N') && blackPots.includes('AC_L'));
  return hasDiff ? 220 : 0;
}

/**
 * Verifica se algum dos terminais está energizado (para alertar medição CONT indevida).
 */
export function isSensorPairEnergized(
  state: SensorSimulationState,
  probeRed: SensorTerminalRef,
  probeBlack: SensorTerminalRef
): boolean {
  const redPots = state.potentials[sensorTerminalKey(probeRed)] ?? [];
  const blackPots = state.potentials[sensorTerminalKey(probeBlack)] ?? [];
  return redPots.length > 0 || blackPots.length > 0;
}

/**
 * Teste de continuidade por busca em largura sobre fios íntegros e contatos mecânicos fechados.
 */
export function hasSensorContinuity(
  state: SensorSimulationState,
  probeRed: SensorTerminalRef,
  probeBlack: SensorTerminalRef
): boolean {
  const start = sensorTerminalKey(probeRed);
  const goal = sensorTerminalKey(probeBlack);
  if (start === goal) {
    return true;
  }

  const adj = new Map<string, string[]>();
  const addEdge = (a: string, b: string): void => {
    const listA = adj.get(a);
    if (listA) listA.push(b);
    else adj.set(a, [b]);

    const listB = adj.get(b);
    if (listB) listB.push(a);
    else adj.set(b, [a]);
  };

  for (const wire of getActiveWires(state.wires)) {
    addEdge(sensorTerminalKey(wire.from), sensorTerminalKey(wire.to));
  }
  for (const bridge of buildStaticBridges(state.components, state.targetNear)) {
    addEdge(bridge.a, bridge.b);
  }

  const visited = new Set<string>([start]);
  const queue: string[] = [start];
  while (queue.length > 0) {
    const current = queue.shift() as string;
    const neighbors = adj.get(current) ?? [];
    for (const next of neighbors) {
      if (next === goal) {
        return true;
      }
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return false;
}
