import type { IecThermalRelayComponent } from '../../engine/types';
import { TerminalNode } from './TerminalNode';
import type { DinTerminalCallbacks } from './types';

interface ThermalRelaySVGProps {
  readonly component: IecThermalRelayComponent;
  readonly x: number;
  readonly y: number;
  readonly callbacks: DinTerminalCallbacks;
  readonly onReset: (id: string) => void;
}

const TOP_TERMS = [
  { id: 'L1', dx: 20 },
  { id: 'L2', dx: 48 },
  { id: 'L3', dx: 76 },
] as const;

const BOTTOM_TERMS = [
  { id: 'T1', dx: 20 },
  { id: 'T2', dx: 48 },
  { id: 'T3', dx: 76 },
  { id: '95', dx: 106 },
  { id: '96', dx: 128 },
  { id: '97', dx: 150 },
  { id: '98', dx: 172 },
] as const;

export function getThermalRelayTerminals(componentId: string, x: number, y: number) {
  return [
    ...TOP_TERMS.map((t) => ({
      ref: `${componentId}:${t.id}` as const,
      label: t.id,
      x: x + t.dx,
      y: y + 14,
      side: 'top' as const,
    })),
    ...BOTTOM_TERMS.map((t) => ({
      ref: `${componentId}:${t.id}` as const,
      label: t.id,
      x: x + t.dx,
      y: y + 114,
      side: 'bottom' as const,
    })),
  ];
}

export function ThermalRelaySVG({
  component,
  x,
  y,
  callbacks,
  onReset,
}: ThermalRelaySVGProps) {
  const tripThreshold = component.overloadTripThresholdMs ?? 2000;
  const heatRatio = Math.min(1, component.overloadAccumMs / Math.max(1, tripThreshold));

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={0}
        y={0}
        width={190}
        height={128}
        rx={4}
        fill="#cbd5e1"
        stroke={component.tripped ? '#dc2626' : '#475569'}
        strokeWidth={component.tripped ? 2.2 : 1.4}
      />

      {/* Bornes */}
      <rect x={2} y={2} width={92} height={26} rx={2} fill="#1e293b" />
      <rect x={2} y={96} width={186} height={30} rx={2} fill="#1e293b" />
      <line x1={92} y1={96} x2={92} y2={126} stroke="#475569" strokeWidth={1} />

      {/* Identificação e status */}
      <rect x={8} y={34} width={174} height={56} rx={3} fill="#e2e8f0" stroke="#94a3b8" />
      <text
        x={14}
        y={48}
        fill="#0f172a"
        fontSize={10.5}
        fontWeight={800}
        className="font-mono select-none"
      >
        {component.id}
      </text>
      <text
        x={176}
        y={48}
        textAnchor="end"
        fill={component.tripped ? '#dc2626' : '#475569'}
        fontSize={8.5}
        fontWeight={700}
        className="font-mono select-none"
      >
        {component.tripped ? 'TRIP!' : `${component.measuredCurrentA.toFixed(1)}A / ${component.settingCurrentA}A`}
      </text>

      {/* Barra térmica */}
      <rect x={14} y={56} width={104} height={9} rx={2} fill="#334155" />
      <rect
        x={14}
        y={56}
        width={Math.round(104 * heatRatio)}
        height={9}
        rx={2}
        fill={component.tripped ? '#ef4444' : heatRatio > 0.5 ? '#f59e0b' : '#22c55e'}
      />

      <text
        x={14}
        y={79}
        fill="#475569"
        fontSize={7.5}
        className="font-mono select-none"
      >
        Aj: {component.settingCurrentA}A • 95-96 NF / 97-98 NA
      </text>

      {/* Botão RESET */}
      <g
        className="cursor-pointer"
        onClick={(event) => {
          event.stopPropagation();
          onReset(component.id);
        }}
      >
        <title>Resetar relé térmico {component.id}</title>
        <rect
          x={128}
          y={54}
          width={48}
          height={22}
          rx={3}
          fill={component.tripped ? '#2563eb' : '#64748b'}
          stroke="#0f172a"
          strokeWidth={1}
        />
        <text
          x={152}
          y={68}
          textAnchor="middle"
          fill="#f8fafc"
          fontSize={8}
          fontWeight={700}
          className="font-mono select-none pointer-events-none"
        >
          RESET
        </text>
      </g>

      {TOP_TERMS.map((t) => (
        <TerminalNode
          key={t.id}
          terminalRef={`${component.id}:${t.id}`}
          label={t.id}
          cx={t.dx}
          cy={14}
          labelPlacement="bottom"
          callbacks={callbacks}
        />
      ))}
      {BOTTOM_TERMS.map((t) => (
        <TerminalNode
          key={t.id}
          terminalRef={`${component.id}:${t.id}`}
          label={t.id}
          cx={t.dx}
          cy={114}
          labelPlacement="top"
          callbacks={callbacks}
        />
      ))}
    </g>
  );
}
