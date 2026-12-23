import type { ReactNode } from 'react';
import { Lightbulb, SkipForward } from 'lucide-react';
import { useFoundationsStore } from '../useFoundationsStore';

const FOUNDATIONS_TERM_REGEX =
  /(R\/S\/T|NR-10|LOTO|VAC|VDC|CONT|IDR|DR|CA|CC|NA|NF|PE|Q1|S1|S0|K1|H1|M1|FT1|B1|COM|\bV\b|\bA\b|\bW\b|\bN\b|Ω)/g;

const HIGHLIGHTED_SET = new Set([
  'V', 'A', 'Ω', 'W', 'CA', 'CC', 'R/S/T', 'N', 'PE',
  'NA', 'NF', 'VAC', 'VDC', 'CONT', 'NR-10', 'LOTO',
  'Q1', 'S1', 'S0', 'K1', 'H1', 'M1', 'FT1', 'B1',
  'DR', 'IDR', 'COM',
]);

function getTermClass(term: string): string {
  if (term === 'NR-10' || term === 'LOTO' || term === 'DR' || term === 'IDR') {
    return 'rounded border border-rose-500/70 bg-rose-950/75 px-1 py-0 font-mono text-[0.9em] font-bold text-rose-200';
  }
  if (term === 'PE') {
    return 'rounded border border-emerald-500/70 bg-emerald-950/75 px-1 py-0 font-mono text-[0.9em] font-bold text-emerald-200';
  }
  if (term === 'N' || term === 'CC' || term === 'VDC' || term === 'A') {
    return 'rounded border border-sky-500/70 bg-sky-950/75 px-1 py-0 font-mono text-[0.9em] font-bold text-sky-200';
  }
  if (term === 'NA') {
    return 'rounded border border-emerald-500/70 bg-emerald-950/75 px-1 py-0 font-mono text-[0.9em] font-bold text-emerald-200';
  }
  if (term === 'NF') {
    return 'rounded border border-rose-500/70 bg-rose-950/75 px-1 py-0 font-mono text-[0.9em] font-bold text-rose-200';
  }
  return 'rounded border border-amber-500/70 bg-amber-950/75 px-1 py-0 font-mono text-[0.9em] font-bold text-amber-200';
}

function renderHighlighted(text: string): ReactNode[] {
  return text.split(FOUNDATIONS_TERM_REGEX).map((part, idx) => {
    if (!HIGHLIGHTED_SET.has(part)) {
      return <span key={idx}>{part}</span>;
    }
    return (
      <strong key={`${part}-${idx}`} className={`mx-0.5 inline-block ${getTermClass(part)}`}>
        {part}
      </strong>
    );
  });
}

export function FoundationsCoachmark() {
  const steps = useFoundationsStore((s) => s.level.tutorialSteps);
  const stepIndex = useFoundationsStore((s) => s.tutorialStepIndex);
  const briefing = useFoundationsStore((s) => s.level.briefing);
  const victoryAchieved = useFoundationsStore((s) => s.victoryAchieved);
  const skipTutorialStep = useFoundationsStore((s) => s.skipTutorialStep);

  if (victoryAchieved) {
    return null;
  }

  const hasStep = steps.length > 0 && stepIndex < steps.length;
  const text = hasStep ? steps[stepIndex].instruction : briefing;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex w-full shrink-0 flex-col gap-2 rounded-lg border border-cyan-500/60 bg-gradient-to-r from-cyan-950/60 via-slate-900 to-slate-900 px-3 py-2 shadow-md sm:flex-row sm:items-center sm:justify-between sm:gap-3"
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-cyan-400/40 bg-cyan-400/15 px-2 py-1 font-mono text-[10px] font-bold tracking-wider whitespace-nowrap text-cyan-200 uppercase">
          <Lightbulb className="h-3.5 w-3.5 shrink-0" />
          {hasStep ? `Passo ${stepIndex + 1}/${steps.length}` : 'Dica'}
        </span>
        <p className="min-w-0 text-xs leading-relaxed text-slate-100 sm:text-sm">
          {renderHighlighted(text)}
        </p>
      </div>

      {hasStep && (
        <button
          type="button"
          onClick={skipTutorialStep}
          className="inline-flex shrink-0 items-center gap-1 self-end rounded border border-cyan-500/40 bg-slate-900/90 px-2 py-1 font-mono text-[10px] font-medium whitespace-nowrap text-slate-200 hover:border-cyan-400/80 hover:bg-slate-800 sm:self-center"
        >
          Pular dica
          <SkipForward className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
