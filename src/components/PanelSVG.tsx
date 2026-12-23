import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  BreakerSVG,
  getBreakerTerminals,
} from './dinRail/BreakerSVG';
import {
  ContactorSVG,
  getContactorTerminals,
} from './dinRail/ContactorSVG';
import {
  getPowerSourceTerminals,
  PowerSourceSVG,
} from './dinRail/PowerSourceSVG';
import { TerminalNode } from './dinRail/TerminalNode';
import {
  getThermalRelayTerminals,
  ThermalRelaySVG,
} from './dinRail/ThermalRelaySVG';
import { getTimerTerminals, TimerSVG } from './dinRail/TimerSVG';
import type { DinTerminalCallbacks, DinTerminalPoint, TerminalSide } from './dinRail/types';
import type {
  IecComponent,
  IecLampComponent,
  IecMotorComponent,
  IecPushbuttonComponent,
  TerminalRef,
} from '../engine/types';
import { useIndustrialStore } from '../store/useIndustrialStore';

const VIEW_WIDTH = 860;
const VIEW_HEIGHT = 490;

interface SvgPoint {
  readonly x: number;
  readonly y: number;
}

function buildRoundedPolyline(points: readonly SvgPoint[], radius = 7): string {
  if (points.length < 2) {
    return '';
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];

    const v1x = curr.x - prev.x;
    const v1y = curr.y - prev.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;

    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    if (len1 < 0.01 || len2 < 0.01) {
      continue;
    }

    const r = Math.min(radius, len1 / 2, len2 / 2);
    const p1x = curr.x - (v1x / len1) * r;
    const p1y = curr.y - (v1y / len1) * r;
    const p2x = curr.x + (v2x / len2) * r;
    const p2y = curr.y + (v2y / len2) * r;

    d += ` L ${p1x} ${p1y} Q ${curr.x} ${curr.y} ${p2x} ${p2y}`;
  }

  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

function stubOffset(side: TerminalSide, dist: number): SvgPoint {
  if (side === 'top') return { x: 0, y: -dist };
  if (side === 'bottom') return { x: 0, y: dist };
  if (side === 'left') return { x: -dist, y: 0 };
  return { x: dist, y: 0 };
}

function computeManhattanWirePath(
  from: DinTerminalPoint,
  to: DinTerminalPoint,
  seed: number
): string {
  const laneOffset = ((seed % 5) - 2) * 6;
  const stubDist = 20 + (seed % 3) * 4;

  const s1 = stubOffset(from.side, stubDist);
  const s2 = stubOffset(to.side, stubDist);

  const p1: SvgPoint = { x: from.x + s1.x, y: from.y + s1.y };
  const p2: SvgPoint = { x: to.x + s2.x, y: to.y + s2.y };

  if (Math.abs(from.x - to.x) < 10 && from.side !== to.side) {
    return buildRoundedPolyline([from, p1, p2, to], 6);
  }

  if (from.side === to.side && (from.side === 'top' || from.side === 'bottom')) {
    const laneY =
      from.side === 'top'
        ? Math.min(from.y, to.y) - 22 - Math.abs(laneOffset)
        : Math.max(from.y, to.y) + 22 + Math.abs(laneOffset);
    return buildRoundedPolyline(
      [
        { x: from.x, y: from.y },
        { x: from.x, y: laneY },
        { x: to.x, y: laneY },
        { x: to.x, y: to.y },
      ],
      7
    );
  }

  const midY = (p1.y + p2.y) / 2 + laneOffset;
  return buildRoundedPolyline(
    [
      { x: from.x, y: from.y },
      p1,
      { x: p1.x, y: midY },
      { x: p2.x, y: midY },
      p2,
      { x: to.x, y: to.y },
    ],
    7
  );
}

interface PlacedComponent {
  readonly component: IecComponent;
  readonly x: number;
  readonly y: number;
}

function getLayout(components: readonly IecComponent[]): {
  placed: PlacedComponent[];
  terminals: Map<TerminalRef, DinTerminalPoint>;
} {
  const placed: PlacedComponent[] = [];
  const terminals = new Map<TerminalRef, DinTerminalPoint>();

  const register = (list: readonly DinTerminalPoint[]): void => {
    for (const item of list) {
      terminals.set(item.ref, item);
    }
  };

  let contactorX = 225;
  let doorStripX = 330;
  const hasSecondContactor = components.some((c) => c.kind === 'CONTACTOR' && c.id !== 'K1');

  for (const component of components) {
    switch (component.kind) {
      case 'POWER_SOURCE': {
        const x = 34;
        const y = 52;
        placed.push({ component, x, y });
        register(getPowerSourceTerminals(component.id, x, y));
        break;
      }
      case 'BREAKER': {
        const x = 52;
        const y = 166;
        placed.push({ component, x, y });
        register(getBreakerTerminals(component.id, x, y));
        break;
      }
      case 'CONTACTOR': {
        const x = contactorX;
        const y = 166;
        contactorX += 186;
        placed.push({ component, x, y });
        register(getContactorTerminals(component.id, x, y));
        break;
      }
      case 'THERMAL_RELAY': {
        const x = hasSecondContactor ? 600 : 458;
        const y = 178;
        placed.push({ component, x, y });
        register(getThermalRelayTerminals(component.id, x, y));
        break;
      }
      case 'TIMER': {
        const x = 716;
        const y = 178;
        placed.push({ component, x, y });
        register(getTimerTerminals(component.id, x, y));
        break;
      }
      case 'PUSHBUTTON': {
        const x = doorStripX;
        const y = 52;
        doorStripX += 126;
        placed.push({ component, x, y });
        const termA = component.contactType === 'NC' ? '1' : '3';
        const termB = component.contactType === 'NC' ? '2' : '4';
        register([
          { ref: `${component.id}:${termA}`, label: termA, x: x + 28, y: y + 48, side: 'bottom' },
          { ref: `${component.id}:${termB}`, label: termB, x: x + 78, y: y + 48, side: 'bottom' },
        ]);
        break;
      }
      case 'LAMP': {
        const x = doorStripX;
        const y = 52;
        doorStripX += 126;
        placed.push({ component, x, y });
        register([
          { ref: `${component.id}:X1`, label: 'X1', x: x + 28, y: y + 48, side: 'bottom' },
          { ref: `${component.id}:X2`, label: 'X2', x: x + 78, y: y + 48, side: 'bottom' },
        ]);
        break;
      }
      case 'MOTOR': {
        const x = 310;
        const y = 408;
        placed.push({ component, x, y });
        register([
          { ref: `${component.id}:U`, label: 'U', x: x + 52, y: y + 18, side: 'top' },
          { ref: `${component.id}:V`, label: 'V', x: x + 120, y: y + 18, side: 'top' },
          { ref: `${component.id}:W`, label: 'W', x: x + 188, y: y + 18, side: 'top' },
        ]);
        break;
      }
    }
  }

  return { placed, terminals };
}

function DoorTerminalStripSVG({
  component,
  x,
  y,
  callbacks,
}: {
  readonly component: IecPushbuttonComponent | IecLampComponent;
  readonly x: number;
  readonly y: number;
  readonly callbacks: DinTerminalCallbacks;
}) {
  const isButton = component.kind === 'PUSHBUTTON';
  const termA = isButton ? (component.contactType === 'NC' ? '1' : '3') : 'X1';
  const termB = isButton ? (component.contactType === 'NC' ? '2' : '4') : 'X2';
  const accent = isButton
    ? component.contactType === 'NC'
      ? '#ef4444'
      : '#22c55e'
    : component.lit
      ? '#22c55e'
      : '#facc15';

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={0}
        y={0}
        width={106}
        height={60}
        rx={4}
        fill="#1e293b"
        stroke={accent}
        strokeWidth={1.3}
      />
      <rect x={6} y={6} width={94} height={20} rx={2} fill="#0f172a" />
      <text
        x={53}
        y={19}
        textAnchor="middle"
        fill="#f8fafc"
        fontSize={9.5}
        fontWeight={700}
        className="font-mono select-none"
      >
        {component.id} {isButton ? `(${component.contactType})` : '(LED)'}
      </text>

      <TerminalNode
        terminalRef={`${component.id}:${termA}`}
        label={termA}
        cx={28}
        cy={48}
        labelPlacement="top"
        callbacks={callbacks}
      />
      <TerminalNode
        terminalRef={`${component.id}:${termB}`}
        label={termB}
        cx={78}
        cy={48}
        labelPlacement="top"
        callbacks={callbacks}
      />
    </g>
  );
}

function MotorTerminalBlockSVG({
  component,
  x,
  y,
  callbacks,
}: {
  readonly component: IecMotorComponent;
  readonly x: number;
  readonly y: number;
  readonly callbacks: DinTerminalCallbacks;
}) {
  const active = component.state === 'RUNNING_CW' || component.state === 'RUNNING_CCW';
  const fault = component.state === 'SINGLE_PHASING' || component.state === 'SHORT_CIRCUIT';

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={0}
        y={0}
        width={240}
        height={64}
        rx={5}
        fill="#1e293b"
        stroke={fault ? '#ef4444' : active ? '#22c55e' : '#64748b'}
        strokeWidth={fault ? 2 : 1.5}
      />
      <text
        x={120}
        y={49}
        textAnchor="middle"
        fill="#cbd5e1"
        fontSize={10}
        fontWeight={700}
        className="font-mono select-none"
      >
        BORNES {component.id} • {component.currentA.toFixed(1)}A • {component.state}
      </text>

      <TerminalNode
        terminalRef={`${component.id}:U`}
        label="U"
        cx={52}
        cy={18}
        labelPlacement="bottom"
        callbacks={callbacks}
      />
      <TerminalNode
        terminalRef={`${component.id}:V`}
        label="V"
        cx={120}
        cy={18}
        labelPlacement="bottom"
        callbacks={callbacks}
      />
      <TerminalNode
        terminalRef={`${component.id}:W`}
        label="W"
        cx={188}
        cy={18}
        labelPlacement="bottom"
        callbacks={callbacks}
      />
    </g>
  );
}

export function PanelSVG() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [cursor, setCursor] = useState<SvgPoint | null>(null);
  const [hoveredWireId, setHoveredWireId] = useState<string | null>(null);
  const [hoveredTerminal, setHoveredTerminal] = useState<TerminalRef | null>(null);
  const [flashingBreaker, setFlashingBreaker] = useState(false);

  const components = useIndustrialStore((s) => s.sim.components);
  const wires = useIndustrialStore((s) => s.sim.wires);
  const toolMode = useIndustrialStore((s) => s.toolMode);
  const selectedColorHex = useIndustrialStore((s) => s.selectedColorHex);
  const pendingFrom = useIndustrialStore((s) => s.pendingFrom);
  const probeRed = useIndustrialStore((s) => s.probeRed);
  const probeBlack = useIndustrialStore((s) => s.probeBlack);
  const tutorialSteps = useIndustrialStore((s) => s.level.tutorialSteps);
  const tutorialStepIndex = useIndustrialStore((s) => s.tutorialStepIndex);
  const tutorialDismissed = useIndustrialStore((s) => s.tutorialDismissed);
  const shortFlashToken = useIndustrialStore((s) => s.shortFlashToken);
  const setPendingFrom = useIndustrialStore((s) => s.setPendingFrom);
  const setProbeTerminal = useIndustrialStore((s) => s.setProbeTerminal);
  const replaceComponent = useIndustrialStore((s) => s.replaceComponent);
  const connectWire = useIndustrialStore((s) => s.connectWire);
  const removeWire = useIndustrialStore((s) => s.removeWire);
  const toggleBreaker = useIndustrialStore((s) => s.toggleBreaker);
  const resetThermalRelay = useIndustrialStore((s) => s.resetThermalRelay);

  const highlightTerminals = useMemo(() => {
    const set = new Set<TerminalRef>();
    if (!tutorialDismissed && tutorialSteps && tutorialStepIndex < tutorialSteps.length) {
      for (const ref of tutorialSteps[tutorialStepIndex].highlightTerminals ?? []) {
        set.add(ref);
      }
    }
    return set;
  }, [tutorialDismissed, tutorialSteps, tutorialStepIndex]);

  const { placed, terminals } = useMemo(() => getLayout(components), [components]);

  useEffect(() => {
    if (shortFlashToken === 0) {
      return;
    }
    setFlashingBreaker(true);
    const id = window.setTimeout(() => setFlashingBreaker(false), 900);
    return () => window.clearTimeout(id);
  }, [shortFlashToken]);

  const toSvgCoords = (event: ReactPointerEvent<SVGSVGElement>): SvgPoint | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
    };
  };

  const handleTerminalClick = (terminalRef: TerminalRef): void => {
    if (toolMode === 'probe_red' || toolMode === 'probe_black') {
      setProbeTerminal(terminalRef);
      return;
    }
    if (toolMode === 'replace') {
      const [componentId] = terminalRef.split(':');
      if (componentId) {
        replaceComponent(componentId);
      }
      return;
    }
    if (toolMode !== 'connect') {
      return;
    }
    if (!pendingFrom) {
      setPendingFrom(terminalRef);
      return;
    }
    if (pendingFrom === terminalRef) {
      setPendingFrom(null);
      return;
    }
    connectWire(pendingFrom, terminalRef);
  };

  const callbacks: DinTerminalCallbacks = {
    pendingFrom,
    connectMode: toolMode === 'connect',
    highlightTerminals,
    probeRed,
    probeBlack,
    onTerminalClick: handleTerminalClick,
    onTerminalHover: setHoveredTerminal,
  };

  const pendingPoint = pendingFrom ? terminals.get(pendingFrom) : undefined;

  return (
    <div className="relative h-full w-full overflow-auto rounded-lg border border-slate-700 bg-slate-900 shadow-inner">
      {flashingBreaker && (
        <div
          aria-hidden="true"
          className="panel-short-flash pointer-events-none absolute inset-0 z-20"
        />
      )}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        className="h-full w-full min-w-[680px] select-none sm:min-w-0"
        onPointerMove={(event) => {
          if (!pendingFrom) return;
          const pt = toSvgCoords(event);
          if (pt) setCursor(pt);
        }}
        onContextMenu={(event) => {
          event.preventDefault();
          if (pendingFrom) {
            setPendingFrom(null);
          }
        }}
        onPointerDown={(event) => {
          if (event.button === 0 && pendingFrom) {
            setPendingFrom(null);
          }
        }}
      >
        <defs>
          <pattern id="backplate-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="rgba(148, 163, 184, 0.08)"
              strokeWidth="1"
            />
          </pattern>
          <linearGradient id="din-rail-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="22%" stopColor="#cbd5e1" />
            <stop offset="50%" stopColor="#64748b" />
            <stop offset="78%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>

        {/* Placa de montagem cinza-industrial */}
        <rect x={0} y={0} width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="#334155" />
        <rect x={12} y={12} width={VIEW_WIDTH - 24} height={VIEW_HEIGHT - 24} rx={6} fill="#3b4758" stroke="#64748b" strokeWidth={1.5} />
        <rect x={12} y={12} width={VIEW_WIDTH - 24} height={VIEW_HEIGHT - 24} rx={6} fill="url(#backplate-grid)" />

        {/* Canaletas cinza */}
        <rect x={22} y={20} width={VIEW_WIDTH - 44} height={22} rx={2} fill="#475569" stroke="#1e293b" />
        <rect x={22} y={128} width={VIEW_WIDTH - 44} height={20} rx={2} fill="#475569" stroke="#1e293b" />
        <rect x={22} y={346} width={VIEW_WIDTH - 44} height={22} rx={2} fill="#475569" stroke="#1e293b" />
        <text x={30} y={34} fill="#94a3b8" fontSize={8} className="font-mono">
          CANALETA SUPERIOR — ALIMENTAÇÃO &amp; PORTA
        </text>
        <text x={30} y={360} fill="#94a3b8" fontSize={8} className="font-mono">
          CANALETA INFERIOR — SAÍDA DE FORÇA (MOTOR M1)
        </text>

        {/* Trilho DIN metálico */}
        <rect x={22} y={224} width={VIEW_WIDTH - 44} height={34} rx={2} fill="url(#din-rail-grad)" stroke="#1e293b" />
        <rect x={22} y={232} width={VIEW_WIDTH - 44} height={18} fill="#475569" opacity={0.45} />

        {/* Camada de componentes */}
        {placed.map(({ component, x, y }) => {
          const handleReplaceClick = () => {
            if (toolMode === 'replace' && component.kind !== 'POWER_SOURCE') {
              replaceComponent(component.id);
            }
          };

          const content = (() => {
            switch (component.kind) {
              case 'POWER_SOURCE':
                return (
                  <PowerSourceSVG
                    component={component}
                    x={x}
                    y={y}
                    callbacks={callbacks}
                  />
                );
              case 'BREAKER':
                return (
                  <BreakerSVG
                    component={component}
                    x={x}
                    y={y}
                    flashing={flashingBreaker}
                    callbacks={callbacks}
                    onToggle={toggleBreaker}
                  />
                );
              case 'CONTACTOR':
                return (
                  <ContactorSVG
                    component={component}
                    x={x}
                    y={y}
                    callbacks={callbacks}
                  />
                );
              case 'THERMAL_RELAY':
                return (
                  <ThermalRelaySVG
                    component={component}
                    x={x}
                    y={y}
                    callbacks={callbacks}
                    onReset={resetThermalRelay}
                  />
                );
              case 'TIMER':
                return (
                  <TimerSVG
                    component={component}
                    x={x}
                    y={y}
                    callbacks={callbacks}
                  />
                );
              case 'PUSHBUTTON':
              case 'LAMP':
                return (
                  <DoorTerminalStripSVG
                    component={component}
                    x={x}
                    y={y}
                    callbacks={callbacks}
                  />
                );
              case 'MOTOR':
                return (
                  <MotorTerminalBlockSVG
                    component={component}
                    x={x}
                    y={y}
                    callbacks={callbacks}
                  />
                );
            }
          })();

          return (
            <g
              key={component.id}
              onClick={handleReplaceClick}
              className={toolMode === 'replace' && component.kind !== 'POWER_SOURCE' ? 'cursor-pointer' : undefined}
            >
              {content}
            </g>
          );
        })}

        {/* Camada de cabos: pointer-events-none em modo connect para nunca bloquear cliques nos bornes */}
        <g className={toolMode === 'connect' ? 'pointer-events-none' : undefined}>
          {wires.map((wire, index) => {
            const from = terminals.get(wire.from);
            const to = terminals.get(wire.to);
            if (!from || !to) {
              return null;
            }
            const d = computeManhattanWirePath(from, to, index);
            const isHovered = hoveredWireId === wire.id;

            return (
              <g
                key={wire.id}
                className={toolMode === 'remove' ? 'cursor-pointer' : undefined}
                onPointerEnter={() => setHoveredWireId(wire.id)}
                onPointerLeave={() => setHoveredWireId(null)}
                onPointerDown={(event) => {
                  event.stopPropagation();
                  if (toolMode === 'remove' || event.button === 2) {
                    removeWire(wire.id);
                  }
                }}
                onContextMenu={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  removeWire(wire.id);
                }}
              >
                <title>{`${wire.from} ↔ ${wire.to} (clique para remover)`}</title>
                <path
                  d={d}
                  fill="none"
                  stroke="rgba(15, 23, 42, 0.55)"
                  strokeWidth={isHovered && toolMode === 'remove' ? 8 : 5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={d}
                  fill="none"
                  stroke={isHovered && toolMode === 'remove' ? '#f87171' : wire.color}
                  strokeWidth={isHovered && toolMode === 'remove' ? 3.5 : 2.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Hitbox invisível para facilitar remoção */}
                <path d={d} fill="none" stroke="transparent" strokeWidth={11} />
              </g>
            );
          })}
        </g>

        {/* Fio fantasma tracejado seguindo o cursor */}
        {pendingPoint && cursor && (
          <path
            d={`M ${pendingPoint.x} ${pendingPoint.y} L ${cursor.x} ${pendingPoint.y} L ${cursor.x} ${cursor.y}`}
            fill="none"
            stroke={selectedColorHex}
            strokeWidth={2.5}
            strokeDasharray="6 4"
            className="pointer-events-none"
          />
        )}
      </svg>

      {/* Badge discreto de terminal sob o cursor */}
      {(hoveredTerminal || pendingFrom) && (
        <div className="pointer-events-none absolute bottom-2 left-2 rounded border border-slate-600 bg-slate-950/90 px-2 py-0.5 font-mono text-[11px] text-slate-200">
          {pendingFrom
            ? `Conectando de ${pendingFrom} → clique no destino (Esc cancela)`
            : `Borne: ${hoveredTerminal}`}
        </div>
      )}
    </div>
  );
}
