import { GraduationCap, SkipForward } from 'lucide-react';
import { useMotorsStore } from '../useMotorsStore';

const HIGHLIGHT_TOKENS = [
  'U1', 'V1', 'W1', 'U2', 'V2', 'W2', 'U3', 'V3', 'W3', 'U4', 'V4', 'W4',
  'PE', 'YY', 'ΔΔ', 'Y', 'Δ',
  '220V', '380V', '440V', '760V', '500V', '1000V',
  'MΩ', 'Ω', 'CONT', 'OL', 'OHM',
] as const;

const HIGHLIGHT_SET = new Set<string>(HIGHLIGHT_TOKENS);

const TOKEN_REGEX =
  /(ΔΔ|MΩ|1000V|500V|760V|440V|380V|220V|CONT|OHM|U1|V1|W1|U2|V2|W2|U3|V3|W3|U4|V4|W4|YY|PE|OL|Ω|Δ|Y)/g;

function getTokenStyle(term: string): string {
  if (term === 'PE') {
    return 'border-emerald-500/70 bg-emerald-950/80 text-emerald-200';
  }
  if (term === 'Y' || term === 'Δ' || term === 'YY' || term === 'ΔΔ') {
    return 'border-orange-500/70 bg-orange-950/80 text-orange-200';
  }
  if (['220V', '380V', '440V', '760V'].includes(term)) {
    return 'border-amber-500/70 bg-amber-950/80 text-amber-200';
  }
  if (['500V', '1000V', 'MΩ', 'Ω', 'CONT', 'OHM', 'OL'].includes(term)) {
    return term === 'OL'
      ? 'border-rose-500/80 bg-rose-950/85 text-rose-200'
      : 'border-cyan-500/70 bg-cyan-950/80 text-cyan-200';
  }
  return 'border-sky-500/70 bg-sky-950/80 text-sky-200';
}

function renderHighlighted(text: string) {
  return text.split(TOKEN_REGEX).map((part, idx) => {
    if (!HIGHLIGHT_SET.has(part)) {
      return <span key={idx}>{part}</span>;
    }
    return (
      <strong
        key={idx}
        className={`mx-0.5 inline-block rounded border px-1 py-0 font-mono text-[10px] font-bold ${getTokenStyle(part)}`}
      >
        {part}
      </strong>
    );
  });
}

export function MotorsCoachmark() {
  const steps = useMotorsStore((s) => s.level.tutorialSteps);
  const stepIndex = useMotorsStore((s) => s.tutorialStepIndex);
  const briefing = useMotorsStore((s) => s.level.briefing);
  const victoryAchieved = useMotorsStore((s) => s.victoryAchieved);
  const skipTutorialStep = useMotorsStore((s) => s.skipTutorialStep);

  if (victoryAchieved) {
    return null;
  }

  const hasStep = steps && steps.length > 0 && stepIndex < steps.length;
  const text = hasStep ? steps[stepIndex].instruction : briefing;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-orange-700/70 bg-orange-950/30 px-3 py-2 text-[11px] leading-snug text-orange-100">
      <div className="flex min-w-0 items-center gap-2">
        <GraduationCap className="h-4 w-4 shrink-0 text-orange-400" />
        <div className="min-w-0">
          <span className="mr-2 font-mono text-[10px] font-bold text-orange-300">
            {hasStep ? `PASSO ${stepIndex + 1}/${steps.length}:` : 'ORIENTAÇÃO:'}
          </span>
          {renderHighlighted(text)}
        </div>
      </div>

      {hasStep && (
        <button
          type="button"
          onClick={skipTutorialStep}
          className="flex shrink-0 items-center gap-1 rounded border border-orange-700/60 bg-slate-900/70 px-2 py-1 font-mono text-[9px] text-orange-200 hover:bg-slate-800"
        >
          Pular
          <SkipForward className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
