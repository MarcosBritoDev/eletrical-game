export interface Point {
  x: number;
  y: number;
}

/**
 * Computes a clean smooth orthogonal-ish SVG cubic/quadratic path between two
 * terminal points, adding a deterministic lane offset so parallel wires don't overlap.
 */
export function buildWirePath(
  from: Point,
  to: Point,
  fromSide: 'top' | 'bottom' | 'left' | 'right',
  toSide: 'top' | 'bottom' | 'left' | 'right',
  indexSeed: number
): string {
  const offset = ((indexSeed % 7) - 3) * 7;
  const stub = 20 + Math.abs(indexSeed % 4) * 5;

  const p1: Point = {
    x: from.x + (fromSide === 'left' ? -stub : fromSide === 'right' ? stub : 0),
    y: from.y + (fromSide === 'top' ? -stub : fromSide === 'bottom' ? stub : 0),
  };
  const p2: Point = {
    x: to.x + (toSide === 'left' ? -stub : toSide === 'right' ? stub : 0),
    y: to.y + (toSide === 'top' ? -stub : toSide === 'bottom' ? stub : 0),
  };

  // Straight vertical drop if nearly aligned horizontally
  if (Math.abs(from.x - to.x) < 12 && fromSide !== toSide) {
    return `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
  }

  // Compute midpoint horizontal lane
  const midY = (p1.y + p2.y) / 2 + offset;

  // Same horizontal band -> route nicely through midY or slightly above/below
  if (fromSide === toSide) {
    const laneY =
      fromSide === 'top'
        ? Math.min(from.y, to.y) - 24 - Math.abs(offset)
        : Math.max(from.y, to.y) + 24 + Math.abs(offset);
    return [
      `M ${from.x} ${from.y}`,
      `L ${from.x} ${laneY}`,
      `L ${to.x} ${laneY}`,
      `L ${to.x} ${to.y}`,
    ].join(' ');
  }

  // Default 3-segment Manhattan route with rounded feel via L commands
  return [
    `M ${from.x} ${from.y}`,
    `L ${p1.x} ${p1.y}`,
    `L ${p1.x} ${midY}`,
    `L ${p2.x} ${midY}`,
    `L ${p2.x} ${p2.y}`,
    `L ${to.x} ${to.y}`,
  ].join(' ');
}
