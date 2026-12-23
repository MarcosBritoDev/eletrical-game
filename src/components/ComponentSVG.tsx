import type { ElectricalComponent, TerminalDef } from '../engine';
import { useSimulatorStore } from '../store/useSimulatorStore';

interface ComponentSVGProps {
  component: ElectricalComponent;
  allowReplace: boolean;
}

export function ComponentSVG({ component, allowReplace }: ComponentSVGProps) {
  const {
    tool,
    pendingTerminalId,
    multimeter,
    hoveredTerminalId,
    setHoveredTerminal,
    handleTerminalClick,
    toggleBreaker,
    resetThermalRelay,
    replaceComponent,
  } = useSimulatorStore();

  const renderTerminal = (t: TerminalDef) => {
    const absX = t.x;
    const absY = t.y;
    const isPending = pendingTerminalId === t.id;
    const isProbeA = multimeter.open && multimeter.probeA === t.id;
    const isProbeB = multimeter.open && multimeter.probeB === t.id;
    const isHovered = hoveredTerminalId === t.id;

    let ringColor = '#94a3b8';
    let fillColor = '#1e293b';
    if (isPending) {
      ringColor = '#facc15';
      fillColor = '#ca8a04';
    } else if (isProbeA) {
      ringColor = '#ef4444';
      fillColor = '#991b1b';
    } else if (isProbeB) {
      ringColor = '#f8fafc';
      fillColor = '#020617';
    } else if (isHovered) {
      ringColor = tool === 'multimeter' ? '#38bdf8' : '#facc15';
      fillColor = '#334155';
    }

    const labelY = t.side === 'top' ? 14 : -9;

    return (
      <g
        key={t.id}
        transform={`translate(${absX}, ${absY})`}
        className="cursor-pointer group"
        onMouseEnter={() => setHoveredTerminal(t.id)}
        onMouseLeave={() => setHoveredTerminal(null)}
        onClick={(e) => {
          e.stopPropagation();
          handleTerminalClick(t.id);
        }}
      >
        {/* Invisible larger hit target */}
        <circle r={12} fill="transparent" />

        {/* Brass screw ring */}
        <circle
          r={isPending || isHovered || isProbeA || isProbeB ? 7.5 : 6}
          fill={fillColor}
          stroke={ringColor}
          strokeWidth={isPending || isProbeA || isProbeB ? 2.5 : 1.75}
        />
        {/* Screw slot */}
        <line
          x1={-3.5}
          y1={-1.5}
          x2={3.5}
          y2={1.5}
          stroke="#cbd5e1"
          strokeWidth={1.2}
          strokeLinecap="round"
        />

        {/* Label inside component */}
        <text
          x={0}
          y={labelY}
          textAnchor="middle"
          fontSize={8.5}
          fontWeight={700}
          fill={
            t.kind === 'coil'
              ? '#fbbf24'
              : t.kind === 'ground'
                ? '#4ade80'
                : t.kind === 'aux'
                  ? '#93c5fd'
                  : '#e2e8f0'
          }
          className="font-mono select-none pointer-events-none"
        >
          {t.label}
        </text>
      </g>
    );
  };

  return (
    <g transform={`translate(${component.x}, ${component.y})`}>
      {/* Drop shadow */}
      <rect
        x={3}
        y={4}
        width={component.width}
        height={component.height}
        rx={6}
        fill="rgba(0,0,0,0.45)"
      />

      {component.type === 'supply' && (
        <g>
          <rect
            width={component.width}
            height={component.height}
            rx={6}
            fill="#1e293b"
            stroke="#475569"
            strokeWidth={1.5}
          />
          <rect x={0} y={0} width={component.width} height={18} rx={6} fill="#0f172a" />
          <text
            x={component.width / 2}
            y={12}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            fill="#cbd5e1"
            className="font-mono select-none"
          >
            {component.tag} — ALIMENTAÇÃO 3Φ+N+PE (380/220V 60Hz)
          </text>
          {/* Colored phase bars */}
          <rect x={44} y={24} width={52} height={8} rx={2} fill="#18181b" stroke="#52525b" />
          <rect x={124} y={24} width={52} height={8} rx={2} fill="#64748b" />
          <rect x={204} y={24} width={52} height={8} rx={2} fill="#854d27" />
          <rect x={294} y={24} width={52} height={8} rx={2} fill="#38bdf8" />
          <rect x={374} y={24} width={52} height={8} rx={2} fill="#22c55e" />
        </g>
      )}

      {component.type === 'breaker' && (
        <g>
          <rect
            width={component.width}
            height={component.height}
            rx={5}
            fill="#e2e8f0"
            stroke="#64748b"
            strokeWidth={1.5}
          />
          {/* Top/bottom dark terminal shrouds */}
          <rect x={0} y={0} width={component.width} height={24} rx={4} fill="#334155" />
          <rect
            x={0}
            y={component.height - 24}
            width={component.width}
            height={24}
            rx={4}
            fill="#334155"
          />

          {/* Tag header */}
          <rect x={8} y={30} width={component.width - 16} height={18} rx={3} fill="#0f172a" />
          <text
            x={component.width / 2}
            y={42.5}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={700}
            fill="#f8fafc"
            className="font-mono select-none"
          >
            {component.tag} • C16 3Φ
          </text>

          {/* Status window */}
          <rect
            x={42}
            y={54}
            width={44}
            height={14}
            rx={2}
            fill={
              component.tripped
                ? '#f59e0b'
                : component.closed
                  ? '#ef4444'
                  : '#22c55e'
            }
            stroke="#1e293b"
          />
          <text
            x={component.width / 2}
            y={64}
            textAnchor="middle"
            fontSize={8.5}
            fontWeight={800}
            fill="#ffffff"
            className="font-mono select-none"
          >
            {component.tripped ? 'TRIP' : component.closed ? 'I-ON' : 'O-OFF'}
          </text>

          {/* Interactive toggle lever */}
          <g
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              toggleBreaker(component.id);
            }}
          >
            <rect
              x={20}
              y={74}
              width={88}
              height={32}
              rx={5}
              fill={component.closed ? '#1e293b' : '#475569'}
              stroke={component.tripped ? '#f59e0b' : '#0f172a'}
              strokeWidth={component.tripped ? 2 : 1.5}
            />
            <rect
              x={24}
              y={component.closed ? 78 : 88}
              width={80}
              height={14}
              rx={3}
              fill={
                component.tripped
                  ? '#f59e0b'
                  : component.closed
                    ? '#ef4444'
                    : '#0f172a'
              }
            />
            <text
              x={component.width / 2}
              y={104}
              textAnchor="middle"
              fontSize={7.5}
              fontWeight={700}
              fill="#e2e8f0"
              className="select-none"
            >
              {component.tripped ? 'CLIQUE P/ REARMAR' : 'CLIQUE P/ OPERAR'}
            </text>
          </g>
        </g>
      )}

      {component.type === 'contactor' && (
        <g>
          <rect
            width={component.width}
            height={component.height}
            rx={6}
            fill="#1e293b"
            stroke={component.energized ? '#f97316' : '#475569'}
            strokeWidth={component.energized ? 2 : 1.5}
          />
          {/* Terminal header bands */}
          <rect x={0} y={0} width={component.width} height={24} rx={5} fill="#0f172a" />
          <rect
            x={0}
            y={component.height - 24}
            width={component.width}
            height={24}
            rx={5}
            fill="#0f172a"
          />

          {/* Center body face */}
          <rect
            x={10}
            y={30}
            width={component.width - 20}
            height={component.height - 60}
            rx={4}
            fill="#334155"
            stroke="#475569"
          />

          {/* Tag + Coil voltage badge */}
          <text
            x={20}
            y={48}
            fontSize={13}
            fontWeight={800}
            fill="#f8fafc"
            className="font-mono select-none"
          >
            {component.tag}
          </text>
          <text
            x={20}
            y={60}
            fontSize={8.5}
            fill="#cbd5e1"
            className="select-none"
          >
            {component.label}
          </text>

          {/* Energized orange mechanical indicator flag */}
          <rect
            x={116}
            y={38}
            width={60}
            height={20}
            rx={3}
            fill={component.energized ? '#f97316' : '#0f172a'}
            stroke={component.energized ? '#fdba74' : '#64748b'}
          />
          <text
            x={146}
            y={51.5}
            textAnchor="middle"
            fontSize={8.5}
            fontWeight={800}
            fill={component.energized ? '#0f172a' : '#94a3b8'}
            className="font-mono select-none"
          >
            {component.energized ? 'ATRACADO' : 'REPOUSO'}
          </text>

          {/* Internal schematic mini-diagram */}
          <g transform="translate(20, 72)" opacity={0.9}>
            {/* Main contacts indicator */}
            {[0, 32, 64].map((dx) => (
              <g key={dx}>
                <line x1={dx + 2} y1={0} x2={dx + 2} y2={12} stroke="#94a3b8" strokeWidth={1.5} />
                <line
                  x1={dx + 2}
                  y1={12}
                  x2={component.energized ? dx + 2 : dx - 5}
                  y2={26}
                  stroke={component.energized ? '#fb923c' : '#cbd5e1'}
                  strokeWidth={1.8}
                />
                <line x1={dx + 2} y1={26} x2={dx + 2} y2={38} stroke="#94a3b8" strokeWidth={1.5} />
              </g>
            ))}
            {/* Aux 13/14 NO */}
            <text x={96} y={9} fontSize={7} fill="#93c5fd" className="font-mono">
              13-14
            </text>
            <line
              x1={104}
              y1={14}
              x2={component.energized && component.fault !== 'open_no_contact' ? 104 : 98}
              y2={28}
              stroke={
                component.energized && component.fault !== 'open_no_contact'
                  ? '#4ade80'
                  : '#94a3b8'
              }
              strokeWidth={1.8}
            />
            {/* Coil A1-A2 */}
            <rect
              x={136}
              y={10}
              width={24}
              height={22}
              rx={2}
              fill={component.energized ? '#ea580c' : '#1e293b'}
              stroke={component.coilVoltage >= 180 ? '#facc15' : '#94a3b8'}
              strokeWidth={1.4}
            />
            <text
              x={148}
              y={24}
              textAnchor="middle"
              fontSize={7.5}
              fontWeight={700}
              fill="#f8fafc"
              className="font-mono"
            >
              A1/2
            </text>
          </g>

          {/* Optional Replace button in troubleshooting mode */}
          {allowReplace && component.replaceable && (
            <g
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                replaceComponent(component.id);
              }}
            >
              <rect
                x={component.width - 78}
                y={102}
                width={66}
                height={18}
                rx={4}
                fill="#0284c7"
                stroke="#38bdf8"
              />
              <text
                x={component.width - 45}
                y={114}
                textAnchor="middle"
                fontSize={8.5}
                fontWeight={700}
                fill="#ffffff"
                className="select-none"
              >
                Trocar {component.tag}
              </text>
            </g>
          )}
        </g>
      )}

      {component.type === 'thermal_relay' && (
        <g>
          <rect
            width={component.width}
            height={component.height}
            rx={6}
            fill="#1e293b"
            stroke={component.tripped ? '#ef4444' : '#475569'}
            strokeWidth={component.tripped ? 2 : 1.5}
          />
          <rect x={0} y={0} width={component.width} height={22} rx={5} fill="#0f172a" />
          <rect
            x={0}
            y={component.height - 22}
            width={component.width}
            height={22}
            rx={5}
            fill="#0f172a"
          />

          <text
            x={14}
            y={42}
            fontSize={12}
            fontWeight={800}
            fill="#f8fafc"
            className="font-mono select-none"
          >
            {component.tag}
          </text>
          <text
            x={52}
            y={42}
            fontSize={8.5}
            fill="#94a3b8"
            className="font-mono select-none"
          >
            Ajuste: {component.settingAmps.toFixed(1)} A
          </text>

          {/* Heat bar */}
          <rect x={14} y={50} width={96} height={10} rx={3} fill="#0f172a" stroke="#334155" />
          <rect
            x={15}
            y={51}
            width={Math.max(0, (component.heatLevel / 100) * 94)}
            height={8}
            rx={2}
            fill={
              component.heatLevel > 75
                ? '#ef4444'
                : component.heatLevel > 40
                  ? '#f59e0b'
                  : '#22c55e'
            }
          />
          <text x={14} y={72} fontSize={8} fill="#cbd5e1" className="font-mono">
            I={component.measuredCurrent.toFixed(1)}A
          </text>

          {/* Reset button */}
          <g
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              resetThermalRelay(component.id);
            }}
          >
            <rect
              x={120}
              y={34}
              width={56}
              height={36}
              rx={4}
              fill={component.tripped ? '#ef4444' : '#2563eb'}
              stroke={component.tripped ? '#fca5a5' : '#93c5fd'}
            />
            <text
              x={148}
              y={50}
              textAnchor="middle"
              fontSize={8}
              fontWeight={800}
              fill="#ffffff"
              className="select-none"
            >
              {component.tripped ? 'TRIP!' : 'RESET'}
            </text>
            <text
              x={148}
              y={61}
              textAnchor="middle"
              fontSize={7}
              fill="#e2e8f0"
              className="select-none"
            >
              {component.tripped ? 'REARMAR' : '95/96 NF'}
            </text>
          </g>
        </g>
      )}

      {component.type === 'button' && (
        <g>
          <rect
            width={component.width}
            height={component.height}
            rx={6}
            fill="#1e293b"
            stroke="#475569"
            strokeWidth={1.5}
          />
          <rect x={0} y={0} width={component.width} height={22} rx={5} fill="#0f172a" />
          <rect
            x={0}
            y={component.height - 22}
            width={component.width}
            height={22}
            rx={5}
            fill="#0f172a"
          />

          <text
            x={component.width / 2}
            y={38}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={800}
            fill="#f8fafc"
            className="font-mono select-none"
          >
            {component.tag} ({component.variant === 'NO' ? 'NA' : 'NF'})
          </text>

          <circle
            cx={component.width / 2}
            cy={56}
            r={12}
            fill={component.color === 'green' ? '#16a34a' : '#dc2626'}
            stroke={component.pressed ? '#facc15' : '#0f172a'}
            strokeWidth={component.pressed ? 2.5 : 1.5}
            opacity={component.pressed ? 1 : 0.8}
          />
          <text
            x={component.width / 2}
            y={59}
            textAnchor="middle"
            fontSize={7}
            fontWeight={800}
            fill="#ffffff"
            className="select-none"
          >
            {component.pressed ? 'APER.' : component.label.toUpperCase()}
          </text>
        </g>
      )}

      {component.type === 'lamp' && (
        <g>
          <rect
            width={component.width}
            height={component.height}
            rx={6}
            fill="#1e293b"
            stroke="#475569"
            strokeWidth={1.5}
          />
          <rect x={0} y={0} width={component.width} height={20} rx={5} fill="#0f172a" />
          <rect
            x={0}
            y={component.height - 20}
            width={component.width}
            height={20}
            rx={5}
            fill="#0f172a"
          />
          <circle
            cx={component.width / 2}
            cy={42}
            r={12}
            fill={
              component.color === 'green'
                ? component.lit
                  ? '#4ade80'
                  : '#14532d'
                : component.lit
                  ? '#f87171'
                  : '#450a0a'
            }
            stroke={component.lit ? '#ffffff' : '#475569'}
            strokeWidth={component.lit ? 2 : 1.5}
          />
          <text
            x={component.width / 2}
            y={60}
            textAnchor="middle"
            fontSize={8}
            fontWeight={700}
            fill="#e2e8f0"
            className="font-mono select-none"
          >
            {component.tag}
          </text>
        </g>
      )}

      {component.type === 'motor' && (
        <g className={component.status === 'single_phase' ? 'motor-shake' : undefined}>
          <rect
            width={component.width}
            height={component.height}
            rx={10}
            fill="#1e293b"
            stroke={
              component.status === 'forward' || component.status === 'reverse'
                ? '#22c55e'
                : component.status === 'single_phase' || component.status === 'overcurrent'
                  ? '#ef4444'
                  : '#475569'
            }
            strokeWidth={2}
          />
          {/* Terminal box header */}
          <rect x={0} y={0} width={component.width} height={22} rx={8} fill="#0f172a" />

          {/* Motor rotor graphic */}
          <g transform="translate(52, 64)">
            <circle r={30} fill="#0f172a" stroke="#64748b" strokeWidth={2} />
            <g transform={`rotate(${component.angle})`}>
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <line
                  key={deg}
                  x1={0}
                  y1={0}
                  x2={0}
                  y2={-24}
                  transform={`rotate(${deg})`}
                  stroke={
                    component.status === 'forward' || component.status === 'reverse'
                      ? '#4ade80'
                      : component.status === 'single_phase'
                        ? '#f59e0b'
                        : '#64748b'
                  }
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
              ))}
              <circle r={7} fill="#cbd5e1" />
            </g>
            <text
              y={4}
              textAnchor="middle"
              fontSize={7.5}
              fontWeight={800}
              fill="#0f172a"
              className="font-mono select-none"
            >
              M
            </text>
          </g>

          {/* Status readout */}
          <g transform="translate(96, 40)">
            <text fontSize={12} fontWeight={800} fill="#f8fafc" className="font-mono select-none">
              {component.tag} • 3Φ
            </text>
            <text
              y={16}
              fontSize={9.5}
              fontWeight={700}
              fill={
                component.status === 'forward' || component.status === 'reverse'
                  ? '#4ade80'
                  : component.status === 'single_phase' || component.status === 'overcurrent'
                    ? '#f87171'
                    : '#94a3b8'
              }
              className="font-mono select-none"
            >
              {component.status === 'stopped' && 'PARADO'}
              {component.status === 'forward' && 'HORÁRIO ↻'}
              {component.status === 'reverse' && 'ANTI-HOR. ↺'}
              {component.status === 'single_phase' && 'FALTA FASE!'}
              {component.status === 'overcurrent' && 'SOBRECORR.!'}
            </text>
            <text y={31} fontSize={9} fill="#cbd5e1" className="font-mono select-none">
              {Math.round(component.rpm)} RPM
            </text>
            <text y={46} fontSize={8} fill="#94a3b8" className="font-mono select-none">
              U:{component.phaseCurrents.U.toFixed(1)} V:{component.phaseCurrents.V.toFixed(1)} W:
              {component.phaseCurrents.W.toFixed(1)}A
            </text>
          </g>
        </g>
      )}

      {/* Render terminals on top */}
      {component.terminals.map(renderTerminal)}
    </g>
  );
}
