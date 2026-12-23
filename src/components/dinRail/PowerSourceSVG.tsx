import type { PowerSourceComponent } from '../../engine/types';
import { TerminalNode } from './TerminalNode';
import type { DinTerminalCallbacks } from './types';

interface PowerSourceSVGProps {
  readonly component: PowerSourceComponent;
  readonly x: number;
  readonly y: number;
  readonly callbacks: DinTerminalCallbacks;
}

const TERMINALS = [
  { id: 'R', color: '#18181b', dx: 24 },
  { id: 'S', color: '#64748b', dx: 64 },
  { id: 'T', color: '#854d27', dx: 104 },
  { id: 'N', color: '#38bdf8', dx: 144 },
  { id: 'PE', color: '#22c55e', dx: 184 },
] as const;

export function getPowerSourceTerminals(componentId: string, x: number, y: number) {
  return TERMINALS.map((t) => ({
    ref: `${componentId}:${t.id}` as const,
    label: t.id,
    x: x + t.dx,
    y: y + 48,
    side: 'bottom' as const,
  }));
}

export function PowerSourceSVG({ component, x, y, callbacks }: PowerSourceSVGProps) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={0}
        y={0}
        width={208}
        height={60}
        rx={4}
        fill="#1e293b"
        stroke="#475569"
        strokeWidth={1.5}
      />
      <rect x={6} y={6} width={196} height={22} rx={2} fill="#0f172a" stroke="#334155" />
      <text
        x={12}
        y={20}
        fill="#f8fafc"
        fontSize={10}
        fontWeight={700}
        className="font-mono select-none"
      >
        {component.id} • {component.lineToLineVoltage}V / {component.lineToNeutralVoltage}V
      </text>
      <circle cx={190} cy={17} r={3.5} fill="#22c55e" />

      {TERMINALS.map((t) => (
        <g key={t.id}>
          <rect
            x={t.dx - 13}
            y={33}
            width={26}
            height={22}
            rx={2}
            fill="#0f172a"
            stroke={t.color}
            strokeWidth={1.4}
          />
          <TerminalNode
            terminalRef={`${component.id}:${t.id}`}
            label={t.id}
            cx={t.dx}
            cy={48}
            labelPlacement="top"
            callbacks={callbacks}
          />
        </g>
      ))}
    </g>
  );
}
