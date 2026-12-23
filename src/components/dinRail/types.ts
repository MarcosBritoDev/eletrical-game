import type { TerminalRef } from '../../engine/types';

export type TerminalSide = 'top' | 'bottom' | 'left' | 'right';

export interface DinTerminalPoint {
  readonly ref: TerminalRef;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly side: TerminalSide;
}

export interface DinTerminalCallbacks {
  readonly pendingFrom: TerminalRef | null;
  readonly connectMode: boolean;
  readonly highlightTerminals?: ReadonlySet<TerminalRef>;
  readonly probeRed?: TerminalRef | null;
  readonly probeBlack?: TerminalRef | null;
  readonly onTerminalClick: (terminal: TerminalRef) => void;
  readonly onTerminalHover: (terminal: TerminalRef | null) => void;
}
