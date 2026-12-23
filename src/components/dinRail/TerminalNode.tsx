import { useState } from 'react';
import type { TerminalRef } from '../../engine/types';
import type { DinTerminalCallbacks } from './types';

interface TerminalNodeProps {
  readonly terminalRef: TerminalRef;
  readonly label: string;
  readonly cx: number;
  readonly cy: number;
  readonly labelPlacement?: 'top' | 'bottom' | 'left' | 'right';
  readonly callbacks: DinTerminalCallbacks;
}

export function TerminalNode({
  terminalRef,
  label,
  cx,
  cy,
  labelPlacement = 'bottom',
  callbacks,
}: TerminalNodeProps) {
  const [hovered, setHovered] = useState(false);
  const isSelected = callbacks.pendingFrom === terminalRef;
  const isHighlighted = Boolean(callbacks.highlightTerminals?.has(terminalRef));
  const isProbeRed = callbacks.probeRed === terminalRef;
  const isProbeBlack = callbacks.probeBlack === terminalRef;
  const active = hovered || isSelected;

  const labelProps =
    labelPlacement === 'top'
      ? { x: cx, y: cy - 9, textAnchor: 'middle' as const }
      : labelPlacement === 'left'
        ? { x: cx - 10, y: cy + 3, textAnchor: 'end' as const }
        : labelPlacement === 'right'
          ? { x: cx + 10, y: cy + 3, textAnchor: 'start' as const }
          : { x: cx, y: cy + 14, textAnchor: 'middle' as const };

  return (
    <g
      className={callbacks.connectMode ? 'cursor-crosshair' : 'cursor-pointer'}
      onPointerEnter={() => {
        setHovered(true);
        callbacks.onTerminalHover(terminalRef);
      }}
      onPointerLeave={() => {
        setHovered(false);
        callbacks.onTerminalHover(null);
      }}
      onPointerDown={(event) => {
        event.stopPropagation();
        if (event.button === 0) {
          callbacks.onTerminalClick(terminalRef);
        }
      }}
    >
      <title>{terminalRef}</title>
      {/* Hitbox transparente generosa para facilitar cliques precisos */}
      <circle cx={cx} cy={cy} r={11} fill="transparent" />

      {isHighlighted && (
        <circle
          cx={cx}
          cy={cy}
          r={10}
          fill="rgba(250, 204, 21, 0.2)"
          stroke="#facc15"
          strokeWidth={2}
          className="terminal-pulse-ring pointer-events-none"
        />
      )}

      {active && (
        <circle
          cx={cx}
          cy={cy}
          r={8}
          fill={isSelected ? 'rgba(56, 189, 248, 0.25)' : 'rgba(250, 204, 21, 0.2)'}
          stroke={isSelected ? '#38bdf8' : '#facc15'}
          strokeWidth={1.5}
        />
      )}

      {isProbeRed && (
        <circle
          cx={cx - 6}
          cy={cy - 6}
          r={3.5}
          fill="#ef4444"
          stroke="#ffffff"
          strokeWidth={1}
          className="pointer-events-none"
        />
      )}

      {isProbeBlack && (
        <circle
          cx={cx + 6}
          cy={cy - 6}
          r={3.5}
          fill="#0f172a"
          stroke="#38bdf8"
          strokeWidth={1}
          className="pointer-events-none"
        />
      )}

      {/* Parafuso borne IEC */}
      <circle
        cx={cx}
        cy={cy}
        r={4.6}
        fill={isSelected ? '#0ea5e9' : hovered ? '#eab308' : '#cbd5e1'}
        stroke="#0f172a"
        strokeWidth={1.2}
      />
      <line
        x1={cx - 2.6}
        y1={cy - 1.2}
        x2={cx + 2.6}
        y2={cy + 1.2}
        stroke="#334155"
        strokeWidth={1}
      />

      <text
        {...labelProps}
        fontSize={8.5}
        fontWeight={700}
        className="font-mono select-none pointer-events-none"
        fill={active ? '#f8fafc' : '#cbd5e1'}
      >
        {label}
      </text>
    </g>
  );
}
