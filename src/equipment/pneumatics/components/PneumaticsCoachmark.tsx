import { GraduationCap, SkipForward } from 'lucide-react';
import { usePneumaticsStore } from '../usePneumaticsStore';

const HIGHLIGHT_SET = new Set([
  'FRL', 'bar', '3/2', '5/2', '1A', '2A', '1B1', '1B2', '2B1', '2B2',
  'Y1', 'Y2', 'Y3', 'Y4', 'S1', 'S2', 'S0', 'K1', '24V', '0V',
  'VDC', 'CONT', 'OL', 'A+', 'A-', 'B+', 'B-', 'H1',
]);

const TOKEN_REGEX =
  /(1B1|1B2|2B1|2B2|CONT|VDC|FRL|bar|3\/2|5\/2|24V|0V|1A|2A|Y1|Y2|Y3|Y4|S1|S2|S0|K1|H1|OL|A\+|A-|B\+|B-)/g;

function getTokenStyle(term: string): string {
  if (term === 'FRL' || term === 'bar' || term === '3/2' || term === '5/2') {
    return 'border-cyan-500/70 bg-cyan-950/80 text-cyan-200';
  }
  if (term === '1A' || term === '2A' || term.startsWith('A') || term.startsWith('B')) {
    return 'border-sky-500/70 bg-sky-950/80 text-sky-200';
  }
  if (term.includes('B1') || term.includes('B2') || term === 'H1') {
    return 'border-emerald-500/70 bg-emerald-950/80 text-emerald-200';
  }
  if (term.startsWith('Y') || term === 'K1' || term.startsWith('S')) {
    return 'border-amber-500/70 bg-amber-950/80 text-amber-200';
  }
  if (term === 'OL') {
    return 'border-rose-500/80 bg-rose-950/85 text-rose-200';
  }
  return 'border-teal-500/70 bg-teal-950/80 text-teal-200';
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

export function PneumaticsCoachmark() {
  const steps = usePneumaticsStore((s) => s.level.tutorialSteps);
  const stepIndex = usePneumaticsStore((s) => s.tutorialStepIndex);
  const briefing = usePneumaticsStore((s) => s.level.briefing);
  const victoryAchieved = usePneumaticsStore((s) => s.victoryAchieved);
  const skipTutorialStep = usePneumaticsStore((s) => s.skipTutorialStep);

  if (victoryAchieved) {
    return null;
  }

  const hasStep = steps && steps.length > 0 && stepIndex < steps.length;
  const text = hasStep ? steps[stepIndex].instruction : briefing;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-cyan-700/70 bg-cyan-950/30 px-3 py-2 text-[11px] leading-snug text-cyan-100">
      <div className="flex min-w-0 items-center gap-2">
        <GraduationCap className="h-4 w-4 shrink-0 text-cyan-400" />
        <div className="min-w-0">
          <span className="mr-2 font-mono text-[10px] font-bold text-cyan-300">
            {hasStep ? `PASSO ${stepIndex + 1}/${steps.length}:` : 'ORIENTAÇÃO:'}
          </span>
          {renderHighlighted(text)}
        </div>
      </div>

      {hasStep && (
        <button
          type="button"
          onClick={skipTutorialStep}
          className="flex shrink-0 items-center gap-1 rounded border border-cyan-700/60 bg-slate-900/70 px-2 py-1 font-mono text-[9px] text-cyan-200 hover:bg-slate-800"
        >
          Pular
          <SkipForward className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
