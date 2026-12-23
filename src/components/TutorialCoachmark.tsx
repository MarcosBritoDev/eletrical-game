import type { ReactNode } from 'react';
import { Lightbulb, SkipForward } from 'lucide-react';
import { useIndustrialStore } from '../store/useIndustrialStore';

const TECH_TERM_REGEX =
  /\b([A-Z][A-Z0-9]*:[A-Z0-9]+|SRC|Q\d+|K\d+|FT\d+|KT\d+|S\d+|H\d+|M\d+|A1|A2|13|14|FASE|NEUTRO|TERRA|PE|BORNES|BORNE|VAC|CONT|BIP|OL|NA|NF)\b/g;

function getTermClassName(term: string): string {
  if (term.includes(':')) {
    if (term.endsWith(':PE')) {
      return 'rounded border border-emerald-400/40 bg-emerald-400/15 px-1 py-0.5 font-mono text-[0.9em] font-bold text-emerald-200';
    }
    if (term.endsWith(':N')) {
      return 'rounded border border-sky-400/40 bg-sky-400/15 px-1 py-0.5 font-mono text-[0.9em] font-bold text-sky-200';
    }
    return 'rounded border border-amber-400/40 bg-amber-400/15 px-1 py-0.5 font-mono text-[0.9em] font-bold text-amber-200';
  }
  if (term === 'NEUTRO') {
    return 'font-bold text-sky-300';
  }
  if (term === 'FASE') {
    return 'font-bold text-red-300';
  }
  if (term === 'TERRA' || term === 'PE') {
    return 'font-bold text-emerald-300';
  }
  if (term === 'BIP') {
    return 'font-mono font-bold text-emerald-300';
  }
  if (term === 'OL') {
    return 'font-mono font-bold text-rose-300';
  }
  if (term === 'NA') {
    return 'rounded bg-emerald-500/15 px-1 py-0.5 font-mono text-[0.9em] font-bold text-emerald-200';
  }
  if (term === 'NF') {
    return 'rounded bg-rose-500/15 px-1 py-0.5 font-mono text-[0.9em] font-bold text-rose-200';
  }
  if (/^(SRC|Q\d+|K\d+|FT\d+|KT\d+|S\d+|H\d+|M\d+|A1|A2|13|14|VAC|CONT)$/.test(term)) {
    return 'font-mono font-bold text-amber-300';
  }
  return 'font-bold text-amber-200';
}

function renderHighlightedInstruction(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(TECH_TERM_REGEX)) {
    const start = match.index ?? 0;
    const term = match[0];

    if (start > lastIndex) {
      parts.push(text.slice(lastIndex, start));
    }

    parts.push(
      <strong key={`${term}-${start}`} className={getTermClassName(term)}>
        {term}
      </strong>
    );

    lastIndex = start + term.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export function TutorialCoachmark() {
  const steps = useIndustrialStore((s) => s.level.tutorialSteps);
  const stepIndex = useIndustrialStore((s) => s.tutorialStepIndex);
  const dismissed = useIndustrialStore((s) => s.tutorialDismissed);
  const victoryAchieved = useIndustrialStore((s) => s.victoryAchieved);
  const skipTutorialStep = useIndustrialStore((s) => s.skipTutorialStep);

  if (!steps || steps.length === 0 || dismissed || victoryAchieved || stepIndex >= steps.length) {
    return null;
  }

  const step = steps[stepIndex];
  const progressPct = Math.round((stepIndex / steps.length) * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex w-full shrink-0 flex-col gap-2 rounded-lg border border-amber-400/60 bg-gradient-to-r from-amber-950/65 via-slate-900 to-slate-900 px-3 py-2 shadow-md sm:flex-row sm:items-center sm:justify-between sm:gap-3"
    >
      {/* Badge do passo */}
      <div className="flex shrink-0 items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/40 bg-amber-400/15 px-2 py-1 font-mono text-[11px] font-bold tracking-wider whitespace-nowrap text-amber-300 uppercase">
          <Lightbulb className="h-3.5 w-3.5 shrink-0" />
          Passo {stepIndex + 1}/{steps.length}
        </span>
      </div>

      {/* Instrução com destaque automático de termos */}
      <p className="min-w-0 flex-1 max-w-5xl text-sm leading-relaxed text-slate-50">
        {renderHighlightedInstruction(step.instruction)}
      </p>

      {/* Progresso compacto + ação */}
      <div className="flex shrink-0 items-center justify-between gap-2.5 sm:justify-end">
        <div
          className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800 sm:w-24"
          title={`Progresso do guia: ${stepIndex}/${steps.length}`}
        >
          <div
            className="h-full rounded-full bg-amber-400 transition-all duration-300"
            style={{ width: `${Math.max(12, progressPct)}%` }}
          />
        </div>
        <button
          type="button"
          onClick={skipTutorialStep}
          className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-slate-900/90 px-2 py-1 font-mono text-[10px] font-medium whitespace-nowrap text-slate-200 transition-colors hover:border-amber-400/80 hover:bg-slate-800 hover:text-white"
        >
          Pular dica
          <SkipForward className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
