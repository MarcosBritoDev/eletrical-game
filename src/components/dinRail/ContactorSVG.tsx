import type { IecContactorComponent } from '../../engine/types';
import { TerminalNode } from './TerminalNode';
import type { DinTerminalCallbacks } from './types';

interface ContactorSVGProps {
  readonly component: IecContactorComponent;
  readonly x: number;
  readonly y: number;
  readonly callbacks: DinTerminalCallbacks;
}

const TOP_TERMS = [
  { id: 'L1', dx: 20 },
  { id: 'L2', dx: 48 },
  { id: 'L3', dx: 76 },
  { id: '13', dx: 108 },
  { id: '21', dx: 136 },
] as const;

const BOTTOM_TERMS = [
  { id: 'T1', dx: 20 },
  { id: 'T2', dx: 48 },
  { id: 'T3', dx: 76 },
  { id: '14', dx: 108 },
  { id: '22', dx: 136 },
] as const;

const COIL_TERMS = [
  { id: 'A1', dx: 18, dy: 74, side: 'left' as const },
  { id: 'A2', dx: 138, dy: 74, side: 'right' as const },
] as const;

export function getContactorTerminals(componentId: string, x: number, y: number) {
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
    ...COIL_TERMS.map((t) => ({
      ref: `${componentId}:${t.id}` as const,
      label: t.id,
      x: x + t.dx,
      y: y + t.dy,
      side: t.side,
    })),
  ];
}

export function ContactorSVG({ component, x, y, callbacks }: ContactorSVGProps) {
  const { energized } = component;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={0}
        y={0}
        width={156}
        height={150}
        rx={4}
        fill="#cbd5e1"
        stroke={energized ? '#16a34a' : '#475569'}
        strokeWidth={energized ? 2 : 1.4}
      />

      {/* Réguas de bornes */}
      <rect x={2} y={2} width={152} height={30} rx={2} fill="#1e293b" />
      <rect x={2} y={118} width={152} height={30} rx={2} fill="#1e293b" />
      {/* Divisória entre potência e auxiliares */}
      <line x1={92} y1={2} x2={92} y2={32} stroke="#475569" strokeWidth={1} />
      <line x1={92} y1={118} x2={92} y2={148} stroke="#475569" strokeWidth={1} />

      {/* Corpo frontal do contator */}
      <rect x={8} y={38} width={140} height={74} rx={3} fill="#e2e8f0" stroke="#94a3b8" />

      {/* Janela mecânica / bandeira de bobina energizada */}
      <rect
        x={58}
        y={60}
        width={40}
        height={24}
        rx={3}
        fill={energized ? '#14532d' : '#1e293b'}
        stroke="#0f172a"
        strokeWidth={1.2}
      />
      <rect
        x={64}
        y={energized ? 68 : 64}
        width={28}
        height={10}
        rx={2}
        fill={energized ? '#22c55e' : '#64748b'}
      />

      <text
        x={78}
        y={52}
        textAnchor="middle"
        fill="#0f172a"
        fontSize={11}
        fontWeight={800}
        className="font-mono select-none"
      >
        {component.id}
      </text>
      <circle cx={46} cy={49} r={3.5} fill={energized ? '#22c55e' : '#94a3b8'} />

      <text
        x={78}
        y={96}
        textAnchor="middle"
        fill={energized ? '#15803d' : '#475569'}
        fontSize={8}
        fontWeight={700}
        className="font-mono select-none"
      >
        {energized ? 'ENERGIZADO' : 'REPOUSO'}
      </text>
      <text
        x={122}
        y={107}
        textAnchor="middle"
        fill="#64748b"
        fontSize={7}
        className="font-mono select-none"
      >
        NA / NF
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
      {COIL_TERMS.map((t) => (
        <TerminalNode
          key={t.id}
          terminalRef={`${component.id}:${t.id}`}
          label={t.id}
          cx={t.dx}
          cy={t.dy}
          labelPlacement={t.side === 'left' ? 'right' : 'left'}
          callbacks={callbacks}
        />
      ))}
    </g>
  );
}
