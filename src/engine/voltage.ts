import type { Potential } from './types';

const PHASE_SET = new Set<Potential>(['R', 'S', 'T']);

/**
 * Returns the RMS AC voltage between two node potential sets in a
 * standard 380V/220V 3-phase TN-S system (R/S/T 120° apart, N/PE at 0V).
 */
export function measureVoltageBetween(
  potA: Potential[] | undefined,
  potB: Potential[] | undefined
): number {
  if (!potA || potA.length === 0 || !potB || potB.length === 0) {
    return 0;
  }

  let maxV = 0;
  for (const a of potA) {
    for (const b of potB) {
      if (a === b) continue;
      const aPhase = PHASE_SET.has(a);
      const bPhase = PHASE_SET.has(b);

      if (aPhase && bPhase) {
        // Different phases -> line-to-line 380V
        if (380 > maxV) maxV = 380;
      } else if (aPhase || bPhase) {
        // Phase to N or PE -> line-to-neutral 220V
        if (220 > maxV) maxV = 220;
      }
    }
  }
  return maxV;
}

/**
 * Detects if a single connected node carries a short-circuit condition:
 * - Two or more distinct phases (R-S, S-T, R-T)
 * - Any phase tied directly to Neutral (N) or Protective Earth (PE)
 */
export function detectShortOnNode(potentials: Potential[]): Potential[] | null {
  if (potentials.length < 2) return null;

  const hasR = potentials.includes('R');
  const hasS = potentials.includes('S');
  const hasT = potentials.includes('T');
  const hasN = potentials.includes('N');
  const hasPE = potentials.includes('PE');

  const phaseCount = (hasR ? 1 : 0) + (hasS ? 1 : 0) + (hasT ? 1 : 0);

  if (phaseCount >= 2) {
    return potentials.filter((p) => PHASE_SET.has(p));
  }

  if (phaseCount >= 1 && (hasN || hasPE)) {
    const involved: Potential[] = [];
    if (hasR) involved.push('R');
    if (hasS) involved.push('S');
    if (hasT) involved.push('T');
    if (hasN) involved.push('N');
    if (hasPE) involved.push('PE');
    return involved;
  }

  return null;
}

/**
 * Formats a short-circuit pair nicely for industrial feedback messages.
 */
export function formatShortMessage(phases: Potential[]): string {
  const joined = phases.join(' ↔ ');
  const isPhaseToPhase =
    phases.filter((p) => PHASE_SET.has(p)).length >= 2;
  if (isPhaseToPhase) {
    return `Curto-circuito entre fases (${joined})! Disjuntor Q1 desarmado.`;
  }
  return `Curto-circuito fase-neutro/terra (${joined})! Disjuntor Q1 desarmado.`;
}
