import type { IecBreakerComponent } from '../../engine/types';
import { TerminalNode } from './TerminalNode';
import type { DinTerminalCallbacks } from './types';

interface BreakerSVGProps {
  readonly component: IecBreakerComponent;
  readonly x: number;
  readonly y: number;
  readonly flashing?: boolean;
  readonly callbacks: DinTerminalCallbacks;
  readonly onToggle: (id: string) => void;
}

const TOP_TERMS = [
  { id: 'L1', dx: 22 },
  { id: 'L2', dx: 52 },
  { id: 'L3', dx: 82 },
] as const;

const BOTTOM_TERMS = [
  { id: 'T1', dx: 22 },
  { id: 'T2', dx: 52 },
  { id: 'T3', dx: 82 },
] as const;

export function getBreakerTerminals(componentId: string, x: number, y: number) {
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
      y: y + 136,
      side: 'bottom' as const,
    })),
  ];
}

export function BreakerSVG({
  component,
  x,
  y,
  flashing = false,
  callbacks,
  onToggle,
}: BreakerSVGProps) {
  const isClosed = component.state === 'closed';
  const isTripped = component.state === 'tripped';

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={0}
        y={0}
        width={104}
        height={150}
        rx={4}
        fill="#e2e8f0"
        stroke={isTripped ? '#dc2626' : '#64748b'}
        strokeWidth={isTripped ? 2.2 : 1.4}
        className={flashing ? 'short-flash' : undefined}
      />

      {/* Topo / Base de bornes */}
      <rect x={2} y={2} width={100} height={28} rx={2} fill="#334155" />
      <rect x={2} y={120} width={100} height={28} rx={2} fill="#334155" />

      {/* Corpo central */}
      <rect x={8} y={36} width={88} height={78} rx={3} fill="#f1f5f9" stroke="#cbd5e1" />
      <text
        x={14}
        y={50}
        fill="#0f172a"
        fontSize={11}
        fontWeight={800}
        className="font-mono select-none"
      >
        {component.id}
      </text>
      <text
        x={90}
        y={50}
        textAnchor="end"
        fill={isTripped ? '#dc2626' : isClosed ? '#16a34a' : '#64748b'}
        fontSize={8.5}
        fontWeight={800}
        className="font-mono select-none"
      >
        {isTripped ? 'TRIP' : isClosed ? 'ON' : 'OFF'}
      </text>

      {/* Indicador mecânico vermelho de desarme */}
      <rect
        x={14}
        y={58}
        width={14}
        height={10}
        rx={1.5}
        fill={isTripped ? '#ef4444' : isClosed ? '#22c55e' : '#94a3b8'}
        stroke="#0f172a"
        strokeWidth={0.8}
      />

      {/* Alavanca clicável */}
      <g
        className="cursor-pointer"
        onClick={(event) => {
          event.stopPropagation();
          onToggle(component.id);
        }}
      >
        <title>
          {isTripped
            ? `${component.id} desarmado — clique para religar`
            : `Clique para ${isClosed ? 'desligar' : 'ligar'} ${component.id}`}
        </title>
        <rect x={36} y={60} width={52} height={38} rx={3} fill="#1e293b" />
        <rect
          x={42}
          y={isClosed ? 64 : isTripped ? 76 : 82}
          width={40}
          height={12}
          rx={2}
          fill={isTripped ? '#ef4444' : isClosed ? '#22c55e' : '#64748b'}
          stroke="#0f172a"
          strokeWidth={1}
        />
        <text
          x={62}
          y={isClosed ? 73 : isTripped ? 85 : 91}
          textAnchor="middle"
          fill="#0f172a"
          fontSize={7.5}
          fontWeight={800}
          className="font-mono select-none pointer-events-none"
        >
          {isClosed ? 'I' : isTripped ? '!' : 'O'}
        </text>
      </g>

      <text
        x={52}
        y={109}
        textAnchor="middle"
        fill="#475569"
        fontSize={7.5}
        className="font-mono select-none"
      >
        3P • 10A
      </text>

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
          cy={136}
          labelPlacement="top"
          callbacks={callbacks}
        />
      ))}
    </g>
  );
}
