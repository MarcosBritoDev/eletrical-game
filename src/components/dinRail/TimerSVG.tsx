import type { IecTimerComponent } from '../../engine/types';
import { TerminalNode } from './TerminalNode';
import type { DinTerminalCallbacks } from './types';

interface TimerSVGProps {
  readonly component: IecTimerComponent;
  readonly x: number;
  readonly y: number;
  readonly callbacks: DinTerminalCallbacks;
}

const TOP_TERMS = [
  { id: 'A1', dx: 24 },
  { id: 'A2', dx: 64 },
] as const;

const BOTTOM_TERMS = [
  { id: '15', dx: 18 },
  { id: '16', dx: 44 },
  { id: '18', dx: 70 },
] as const;

export function getTimerTerminals(componentId: string, x: number, y: number) {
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

export function TimerSVG({ component, x, y, callbacks }: TimerSVGProps) {
  const ratio = Math.min(1, component.elapsedMs / Math.max(1, component.delayMs));

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={0}
        y={0}
        width={88}
        height={128}
        rx={4}
        fill="#cbd5e1"
        stroke={component.contactClosed ? '#16a34a' : '#475569'}
        strokeWidth={1.5}
      />
      <rect x={2} y={2} width={84} height={26} rx={2} fill="#1e293b" />
      <rect x={2} y={100} width={84} height={26} rx={2} fill="#1e293b" />

      <text
        x={44}
        y={46}
        textAnchor="middle"
        fill="#0f172a"
        fontSize={10.5}
        fontWeight={800}
        className="font-mono select-none"
      >
        {component.id}
      </text>
      <text
        x={44}
        y={59}
        textAnchor="middle"
        fill="#475569"
        fontSize={7.5}
        className="font-mono select-none"
      >
        ON-DELAY
      </text>

      {/* Barra de progresso elapsedMs / delayMs */}
      <rect x={10} y={68} width={68} height={10} rx={2} fill="#334155" />
      <rect
        x={10}
        y={68}
        width={Math.round(68 * ratio)}
        height={10}
        rx={2}
        fill={component.contactClosed ? '#22c55e' : '#38bdf8'}
      />
      <text
        x={44}
        y={90}
        textAnchor="middle"
        fill="#1e293b"
        fontSize={7.5}
        fontWeight={700}
        className="font-mono select-none"
      >
        {(component.elapsedMs / 1000).toFixed(1)}s / {(component.delayMs / 1000).toFixed(1)}s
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
          cy={114}
          labelPlacement="top"
          callbacks={callbacks}
        />
      ))}
    </g>
  );
}
