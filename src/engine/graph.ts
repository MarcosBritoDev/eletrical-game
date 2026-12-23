import type {
  IecComponent,
  IecWire,
  PhasePotential,
  SupplyTerminal,
  TerminalRef,
} from './types';

export interface ElectricalGraph {
  readonly roots: ReadonlyMap<TerminalRef, TerminalRef>;
  readonly members: ReadonlyMap<TerminalRef, readonly TerminalRef[]>;
}

const SUPPLY_TERMINALS: readonly SupplyTerminal[] = ['R', 'S', 'T', 'N', 'PE'];
const PHASE_TERMINALS: readonly PhasePotential[] = ['R', 'S', 'T'];

export function makeTerminalRef(componentId: string, terminalId: string): TerminalRef {
  return `${componentId}:${terminalId}`;
}

export function getClosedInternalEdges(
  component: IecComponent
): ReadonlyArray<readonly [TerminalRef, TerminalRef]> {
  const ref = (terminalId: string): TerminalRef => makeTerminalRef(component.id, terminalId);
  const edges: Array<readonly [TerminalRef, TerminalRef]> = [];
  const fault = component.fault ?? 'NONE';

  switch (component.kind) {
    case 'POWER_SOURCE':
    case 'LAMP':
    case 'MOTOR':
      return edges;

    case 'BREAKER': {
      const closed =
        fault === 'WELDED_CONTACT' || (fault !== 'BLOWN_FUSE' && component.state === 'closed');
      if (closed) {
        edges.push([ref('L1'), ref('T1')]);
        edges.push([ref('L2'), ref('T2')]);
        edges.push([ref('L3'), ref('T3')]);
      }
      return edges;
    }

    case 'CONTACTOR': {
      const mainClosed =
        fault === 'WELDED_CONTACT' || (fault !== 'BLOWN_FUSE' && component.energized);
      if (mainClosed) {
        edges.push([ref('L1'), ref('T1')]);
        edges.push([ref('L2'), ref('T2')]);
        edges.push([ref('L3'), ref('T3')]);
      }

      const noAuxClosed =
        fault === 'WELDED_CONTACT' ||
        (fault !== 'OPEN_NO_CONTACT' && fault !== 'BLOWN_FUSE' && component.energized);
      if (noAuxClosed) {
        edges.push([ref('13'), ref('14')]);
      }

      const ncAuxClosed = !component.energized || fault === 'WELDED_CONTACT';
      if (ncAuxClosed) {
        edges.push([ref('21'), ref('22')]);
      }
      return edges;
    }

    case 'PUSHBUTTON': {
      if (component.contactType === 'NO') {
        const closed =
          fault === 'WELDED_CONTACT' ||
          (component.pressed && fault !== 'OPEN_NO_CONTACT' && fault !== 'BLOWN_FUSE');
        if (closed) {
          edges.push([ref('3'), ref('4')]);
        }
      } else {
        const closed = fault === 'WELDED_CONTACT' || (!component.pressed && fault !== 'BLOWN_FUSE');
        if (closed) {
          edges.push([ref('1'), ref('2')]);
        }
      }
      return edges;
    }

    case 'THERMAL_RELAY': {
      // Elementos bimetálicos permanecem em série no circuito de força mesmo após desarme.
      if (fault !== 'BLOWN_FUSE') {
        edges.push([ref('L1'), ref('T1')]);
        edges.push([ref('L2'), ref('T2')]);
        edges.push([ref('L3'), ref('T3')]);
      }

      const ncClosed = !component.tripped || fault === 'WELDED_CONTACT';
      if (ncClosed) {
        edges.push([ref('95'), ref('96')]);
      }

      const noClosed =
        fault === 'WELDED_CONTACT' || (component.tripped && fault !== 'OPEN_NO_CONTACT');
      if (noClosed) {
        edges.push([ref('97'), ref('98')]);
      }
      return edges;
    }

    case 'TIMER': {
      const ncClosed = !component.contactClosed || fault === 'WELDED_CONTACT';
      if (ncClosed) {
        edges.push([ref('15'), ref('16')]);
      }

      const noClosed =
        fault === 'WELDED_CONTACT' || (component.contactClosed && fault !== 'OPEN_NO_CONTACT');
      if (noClosed) {
        edges.push([ref('15'), ref('18')]);
      }
      return edges;
    }
  }
}

export function buildElectricalGraph(
  components: readonly IecComponent[],
  wires: readonly IecWire[]
): ElectricalGraph {
  const parent = new Map<TerminalRef, TerminalRef>();

  const ensureNode = (node: TerminalRef): void => {
    if (!parent.has(node)) {
      parent.set(node, node);
    }
  };

  const find = (node: TerminalRef): TerminalRef => {
    ensureNode(node);
    let root = node;
    while (parent.get(root) !== root) {
      root = parent.get(root) as TerminalRef;
    }
    let current = node;
    while (parent.get(current) !== root) {
      const next = parent.get(current) as TerminalRef;
      parent.set(current, root);
      current = next;
    }
    return root;
  };

  const union = (a: TerminalRef, b: TerminalRef): void => {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA !== rootB) {
      parent.set(rootB, rootA);
    }
  };

  for (const wire of wires) {
    union(wire.from, wire.to);
  }

  for (const component of components) {
    for (const [a, b] of getClosedInternalEdges(component)) {
      union(a, b);
    }
  }

  const roots = new Map<TerminalRef, TerminalRef>();
  const groups = new Map<TerminalRef, TerminalRef[]>();

  for (const node of parent.keys()) {
    const root = find(node);
    roots.set(node, root);
    const list = groups.get(root);
    if (list) {
      list.push(node);
    } else {
      groups.set(root, [node]);
    }
  }

  return { roots, members: groups };
}

export function areTerminalsConnected(
  graph: ElectricalGraph,
  terminalA: TerminalRef,
  terminalB: TerminalRef
): boolean {
  if (terminalA === terminalB) {
    return true;
  }
  const rootA = graph.roots.get(terminalA);
  const rootB = graph.roots.get(terminalB);
  if (!rootA || !rootB) {
    return false;
  }
  return rootA === rootB;
}

export function getConnectedTerminals(
  graph: ElectricalGraph,
  terminal: TerminalRef
): readonly TerminalRef[] {
  const root = graph.roots.get(terminal);
  if (!root) {
    return [terminal];
  }
  return graph.members.get(root) ?? [terminal];
}

export function getTerminalPotentials(
  graph: ElectricalGraph,
  components: readonly IecComponent[],
  terminal: TerminalRef
): readonly SupplyTerminal[] {
  const found = new Set<SupplyTerminal>();
  for (const component of components) {
    if (component.kind !== 'POWER_SOURCE') {
      continue;
    }
    for (const supply of SUPPLY_TERMINALS) {
      if (areTerminalsConnected(graph, terminal, makeTerminalRef(component.id, supply))) {
        found.add(supply);
      }
    }
  }
  return SUPPLY_TERMINALS.filter((s) => found.has(s));
}

export function getTerminalPhases(
  graph: ElectricalGraph,
  components: readonly IecComponent[],
  terminal: TerminalRef
): readonly PhasePotential[] {
  return getTerminalPotentials(graph, components, terminal).filter((p): p is PhasePotential =>
    PHASE_TERMINALS.includes(p as PhasePotential)
  );
}
