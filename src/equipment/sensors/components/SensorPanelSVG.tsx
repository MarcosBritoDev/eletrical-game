import { useSensorsStore } from '../useSensorsStore';
import {
  areSensorTerminalsEqual,
  getComponentTerminals,
  getSensorTerminalLabel,
  sensorTerminalKey,
  type SensorComponent,
  type SensorTerminalRef,
} from '../types';

interface Point {
  readonly x: number;
  readonly y: number;
}

const COMP_WIDTH = 136;
const COMP_HEIGHT = 112;

const AC_BUS_POSITIONS: Readonly<Record<string, Point>> = {
  'AC_BUS:L1': { x: 46, y: 26 },
  'AC_BUS:N': { x: 112, y: 26 },
};

function getTerminalOffset(component: SensorComponent, terminal: string): Point {
  const terminals = getComponentTerminals(component);
  const idx = terminals.indexOf(terminal);
  if (component.kind === 'DC_POWER_SOURCE') {
    if (terminal === 'L1') return { x: 34, y: 0 };
    if (terminal === 'N') return { x: 102, y: 0 };
    if (terminal === '+24V') return { x: 34, y: COMP_HEIGHT };
    if (terminal === '0V') return { x: 102, y: COMP_HEIGHT };
  }
  const spacing = COMP_WIDTH / (terminals.length + 1);
  return {
    x: spacing * (idx + 1),
    y: terminal === 'A2' || terminal === 'X2' || terminal === 'V' ? COMP_HEIGHT : idx >= 2 ? COMP_HEIGHT : 0,
  };
}

function buildTerminalCoords(components: readonly SensorComponent[]): Map<string, Point> {
  const coords = new Map<string, Point>();
  coords.set('AC_BUS:L1', AC_BUS_POSITIONS['AC_BUS:L1']);
  coords.set('AC_BUS:N', AC_BUS_POSITIONS['AC_BUS:N']);
  for (const comp of components) {
    for (const term of getComponentTerminals(comp)) {
      const off = getTerminalOffset(comp, term);
      coords.set(sensorTerminalKey({ componentId: comp.id, terminal: term }), {
        x: comp.x + off.x,
        y: comp.y + off.y,
      });
    }
  }
  return coords;
}

function getLampFill(color: 'green' | 'amber' | 'red' | 'blue', lit: boolean): string {
  if (!lit) return '#1e293b';
  if (color === 'green') return '#22c55e';
  if (color === 'amber') return '#f59e0b';
  if (color === 'red') return '#ef4444';
  return '#38bdf8';
}

function getComponentStatusText(comp: SensorComponent): string {
  switch (comp.kind) {
    case 'DC_POWER_SOURCE':
      return comp.outputOk ? '24 Vcc OK' : 'Sem saída';
    case 'LIMIT_SWITCH':
      return comp.actuated ? 'ACIONADO' : 'REPOUSO';
    case 'PROXIMITY_SENSOR': {
      if (!comp.powered) return 'DESLIGADO';
      if (comp.subtype === 'PHOTO_BARRIER_TX') return comp.beamOk ? 'FEIXE OK' : 'BLOQUEADO';
      return comp.detecting ? 'DETECTANDO' : 'LIVRE';
    }
    case 'RELAY_INTERFACE':
      return comp.energized ? 'ATRACADO' : 'REPOUSO';
    case 'LAMP':
      return comp.lit ? 'ACESA' : 'APAGADA';
    case 'CONTACTOR':
      return comp.energized ? 'ATRACADO' : 'REPOUSO';
    case 'MOTOR':
      return comp.running ? 'GIRANDO' : 'PARADO';
  }
}

export function SensorPanelSVG() {
  const sim = useSensorsStore((s) => s.sim);
  const toolMode = useSensorsStore((s) => s.toolMode);
  const pendingFrom = useSensorsStore((s) => s.pendingFrom);
  const probeRed = useSensorsStore((s) => s.probeRed);
  const probeBlack = useSensorsStore((s) => s.probeBlack);
  const allowReplace = useSensorsStore((s) => Boolean(s.level.allowReplace));
  const setPendingFrom = useSensorsStore((s) => s.setPendingFrom);
  const connectWire = useSensorsStore((s) => s.connectWire);
  const removeWire = useSensorsStore((s) => s.removeWire);
  const setProbeTerminal = useSensorsStore((s) => s.setProbeTerminal);
  const replaceComponent = useSensorsStore((s) => s.replaceComponent);

  const coords = buildTerminalCoords(sim.components);

  const handleTerminalClick = (ref: SensorTerminalRef): void => {
    if (toolMode === 'connect') {
      if (!pendingFrom) {
        setPendingFrom(ref);
      } else {
        connectWire(pendingFrom, ref);
      }
      return;
    }
    if (toolMode === 'probe_red' || toolMode === 'probe_black') {
      setProbeTerminal(ref);
    }
  };

  const handleComponentClick = (comp: SensorComponent): void => {
    if (toolMode === 'replace' && allowReplace) {
      replaceComponent(comp.id);
    }
  };

  // Detecta par barreira TX/RX para desenhar feixe óptico
  const txComp = sim.components.find(
    (c) => c.kind === 'PROXIMITY_SENSOR' && c.subtype === 'PHOTO_BARRIER_TX'
  );
  const rxComp = sim.components.find(
    (c) => c.kind === 'PROXIMITY_SENSOR' && c.subtype === 'PHOTO_BARRIER_RX'
  );

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg border border-slate-700 bg-slate-950/90 shadow-inner">
      <svg
        viewBox="0 0 860 440"
        className="h-full w-full select-none"
        role="img"
        aria-label="Painel de Sensores de Campo 24 Vcc"
      >
        <defs>
          <pattern id="sensorGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.6" />
          </pattern>
        </defs>

        <rect width="860" height="440" fill="url(#sensorGrid)" />

        {/* Barramento 220 Vca */}
        <g>
          <rect x="20" y="10" width="124" height="28" rx="5" fill="#1e293b" stroke="#475569" />
          <text x="82" y="20" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
            REDE 220 Vca {sim.acSupplyOn ? 'ON' : 'OFF'}
          </text>
          {(['L1', 'N'] as const).map((term) => {
            const ref: SensorTerminalRef = { componentId: 'AC_BUS', terminal: term };
            const pt = AC_BUS_POSITIONS[`AC_BUS:${term}`];
            const isSelected = areSensorTerminalsEqual(pendingFrom, ref);
            const isRed = areSensorTerminalsEqual(probeRed, ref);
            const isBlack = areSensorTerminalsEqual(probeBlack, ref);
            return (
              <g
                key={term}
                className="cursor-pointer"
                onClick={() => handleTerminalClick(ref)}
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="6"
                  fill={term === 'L1' ? '#ef4444' : '#64748b'}
                  stroke={isSelected ? '#38bdf8' : isRed ? '#fca5a5' : isBlack ? '#cbd5e1' : '#f8fafc'}
                  strokeWidth={isSelected || isRed || isBlack ? 2.5 : 1}
                />
                <text
                  x={pt.x}
                  y={pt.y + 16}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="8"
                  fontFamily="monospace"
                >
                  {term}
                </text>
              </g>
            );
          })}
        </g>

        {/* Feixe óptico para barreira TX -> RX */}
        {txComp && rxComp && txComp.kind === 'PROXIMITY_SENSOR' && rxComp.kind === 'PROXIMITY_SENSOR' && (
          <g>
            <line
              x1={txComp.x + COMP_WIDTH}
              y1={txComp.y + COMP_HEIGHT / 2}
              x2={rxComp.x}
              y2={rxComp.y + COMP_HEIGHT / 2}
              stroke={txComp.powered ? (rxComp.beamOk ? '#ef4444' : '#7f1d1d') : '#334155'}
              strokeWidth={txComp.powered && rxComp.beamOk ? 3 : 1.5}
              strokeDasharray={rxComp.beamOk ? 'none' : '6 6'}
            />
            {sim.targetNear && sim.targetMaterial !== 'NONE' && (
              <rect
                x={(txComp.x + COMP_WIDTH + rxComp.x) / 2 - 14}
                y={txComp.y + 24}
                width="28"
                height="64"
                rx="4"
                fill={
                  sim.targetMaterial === 'METAL'
                    ? '#f59e0b'
                    : sim.targetMaterial === 'PLASTIC'
                      ? '#38bdf8'
                      : '#06b6d4'
                }
                fillOpacity="0.8"
                stroke="#f8fafc"
                strokeWidth="1"
              />
            )}
          </g>
        )}

        {/* Cabos */}
        {sim.wires.map((wire) => {
          const from = coords.get(sensorTerminalKey(wire.from));
          const to = coords.get(sensorTerminalKey(wire.to));
          if (!from || !to) return null;
          const midY = (from.y + to.y) / 2 + (from.y === to.y ? 26 : 0);
          const d = `M ${from.x} ${from.y} Q ${(from.x + to.x) / 2} ${midY} ${to.x} ${to.y}`;
          return (
            <g
              key={wire.id}
              className={toolMode === 'remove' ? 'cursor-pointer' : ''}
              onClick={() => {
                if (toolMode === 'remove') {
                  removeWire(wire.id);
                }
              }}
            >
              <path
                d={d}
                fill="none"
                stroke="transparent"
                strokeWidth="12"
              />
              <path
                d={d}
                fill="none"
                stroke={wire.broken ? '#ef4444' : wire.colorHex}
                strokeWidth={wire.broken ? 2.5 : 3}
                strokeDasharray={wire.broken ? '5 5' : 'none'}
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Componentes */}
        {sim.components.map((comp) => {
          const activeLed =
            (comp.kind === 'PROXIMITY_SENSOR' && comp.detecting) ||
            (comp.kind === 'DC_POWER_SOURCE' && comp.outputOk) ||
            (comp.kind === 'RELAY_INTERFACE' && comp.energized) ||
            (comp.kind === 'CONTACTOR' && comp.energized) ||
            (comp.kind === 'MOTOR' && comp.running);

          const isReplaceable = toolMode === 'replace' && allowReplace;
          const terminals = getComponentTerminals(comp);

          return (
            <g
              key={comp.id}
              transform={`translate(${comp.x}, ${comp.y})`}
              className={isReplaceable ? 'cursor-pointer' : ''}
              onClick={() => handleComponentClick(comp)}
            >
              <rect
                width={COMP_WIDTH}
                height={COMP_HEIGHT}
                rx="8"
                fill="#0f172a"
                stroke={
                  isReplaceable
                    ? '#f59e0b'
                    : activeLed
                      ? '#38bdf8'
                      : '#475569'
                }
                strokeWidth={isReplaceable ? 2.2 : 1.5}
              />

              {/* Cabeçalho do componente */}
              <text
                x={COMP_WIDTH / 2}
                y="24"
                textAnchor="middle"
                fill="#f1f5f9"
                fontSize="11"
                fontWeight="bold"
                fontFamily="monospace"
              >
                {comp.label}
              </text>

              {comp.kind === 'PROXIMITY_SENSOR' && (
                <text
                  x={COMP_WIDTH / 2}
                  y="38"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {comp.subtype === 'PHOTO_BARRIER_TX'
                    ? 'EMISSOR'
                    : `${comp.polarity}${comp.outputMode === 'NF' ? ' • NF' : ''} • ${comp.wiresCount} FIOS`}
                </text>
              )}

              {/* Indicador central */}
              {comp.kind === 'LAMP' ? (
                <circle
                  cx={COMP_WIDTH / 2}
                  cy="60"
                  r="18"
                  fill={getLampFill(comp.color, comp.lit)}
                  stroke={comp.lit ? '#fef08a' : '#475569'}
                  strokeWidth="2"
                />
              ) : (
                <circle
                  cx={COMP_WIDTH / 2}
                  cy="60"
                  r="10"
                  fill={activeLed ? '#22c55e' : comp.kind === 'PROXIMITY_SENSOR' && comp.powered ? '#f59e0b' : '#334155'}
                  stroke="#0f172a"
                  strokeWidth="1.5"
                />
              )}

              <text
                x={COMP_WIDTH / 2}
                y="88"
                textAnchor="middle"
                fill={activeLed || (comp.kind === 'LAMP' && comp.lit) ? '#86efac' : '#94a3b8'}
                fontSize="9"
                fontWeight="bold"
                fontFamily="monospace"
              >
                {getComponentStatusText(comp)}
              </text>

              {/* Bornes clicáveis */}
              {terminals.map((term) => {
                const off = getTerminalOffset(comp, term);
                const ref: SensorTerminalRef = { componentId: comp.id, terminal: term };
                const isSelected = areSensorTerminalsEqual(pendingFrom, ref);
                const isRed = areSensorTerminalsEqual(probeRed, ref);
                const isBlack = areSensorTerminalsEqual(probeBlack, ref);
                const isTop = off.y === 0;
                return (
                  <g
                    key={term}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTerminalClick(ref);
                    }}
                  >
                    <circle
                      cx={off.x}
                      cy={off.y}
                      r="7"
                      fill={
                        term === 'BN'
                          ? '#92400e'
                          : term === 'BU'
                            ? '#2563eb'
                            : term === 'BK'
                              ? '#18181b'
                              : term === 'WH'
                                ? '#f1f5f9'
                                : term === '+24V'
                                  ? '#ef4444'
                                  : term === '0V'
                                    ? '#0284c7'
                                    : '#475569'
                      }
                      stroke={
                        isSelected
                          ? '#38bdf8'
                          : isRed
                            ? '#f87171'
                            : isBlack
                              ? '#e2e8f0'
                              : '#cbd5e1'
                      }
                      strokeWidth={isSelected || isRed || isBlack ? 2.5 : 1.2}
                    />
                    <text
                      x={off.x}
                      y={isTop ? off.y - 10 : off.y + 18}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize="8.5"
                      fontFamily="monospace"
                    >
                      {getSensorTerminalLabel(comp, term).split(' ')[0]}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
