import { GraduationCap, SkipForward } from 'lucide-react';
import { usePlcStore } from '../usePlcStore';

const TOKEN_REGEX =
  /(\b(?:I0\.[0-5]|Q0\.[0-3]|M0\.[0-3]|TON|TOF|TP|CTU|CTUD|R_TRIG|F_TRIG|NA|NF|SCAN|RUN|STOP|SET|RESET|CV|PV)\b)/g;

const HIGHLIGHT_SET = new Set([
  'I0.0',
  'I0.1',
  'I0.2',
  'I0.3',
  'I0.4',
  'I0.5',
  'Q0.0',
  'Q0.1',
  'Q0.2',
  'Q0.3',
  'M0.0',
  'M0.1',
  'M0.2',
  'M0.3',
  'TON',
  'TOF',
  'TP',
  'CTU',
  'CTUD',
  'R_TRIG',
  'F_TRIG',
  'NA',
  'NF',
  'SCAN',
  'RUN',
  'STOP',
  'SET',
  'RESET',
  'CV',
  'PV',
]);

function getTermStyle(term: string): string {
  if (term.startsWith('I0.')) return 'text-emerald-300 bg-emerald-950/75 border-emerald-700/70';
  if (term.startsWith('Q0.')) return 'text-amber-300 bg-amber-950/75 border-amber-700/70';
  if (term.startsWith('M0.')) return 'text-sky-300 bg-sky-950/75 border-sky-700/70';
  if (term === 'RUN') return 'text-emerald-200 bg-emerald-900/70 border-emerald-500/70';
  if (term === 'STOP') return 'text-rose-200 bg-rose-950/80 border-rose-600/70';
  if (term === 'TON' || term === 'TOF' || term === 'TP') {
    return 'text-violet-200 bg-violet-950/80 border-violet-600/70';
  }
  if (term === 'CTU' || term === 'CTUD' || term === 'CV' || term === 'PV') {
    return 'text-cyan-200 bg-cyan-950/80 border-cyan-600/70';
  }
  if (term === 'R_TRIG' || term === 'F_TRIG') {
    return 'text-fuchsia-200 bg-fuchsia-950/80 border-fuchsia-600/70';
  }
  return 'text-amber-200 bg-slate-800 border-slate-600/70';
}

function renderHighlighted(text: string) {
  return text.split(TOKEN_REGEX).map((part, index) => {
    if (!HIGHLIGHT_SET.has(part)) {
      return <span key={index}>{part}</span>;
    }
    return (
      <strong
        key={index}
        className={`mx-0.5 inline-block rounded border px-1 py-0 font-mono text-[10px] font-bold ${getTermStyle(part)}`}
      >
        {part}
      </strong>
    );
  });
}

export function PlcCoachmark() {
  const steps = usePlcStore((s) => s.level.tutorialSteps);
  const stepIndex = usePlcStore((s) => s.tutorialStepIndex);
  const briefing = usePlcStore((s) => s.level.briefing);
  const victoryAchieved = usePlcStore((s) => s.victoryAchieved);
  const skipTutorialStep = usePlcStore((s) => s.skipTutorialStep);

  if (victoryAchieved) {
    return null;
  }

  const hasStep = steps && steps.length > 0 && stepIndex < steps.length;
  const text = hasStep ? steps[stepIndex].instruction : briefing;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-violet-700/70 bg-violet-950/35 px-3 py-2 text-[11px] leading-snug text-violet-100">
      <div className="flex min-w-0 items-center gap-2">
        <GraduationCap className="h-4 w-4 shrink-0 text-violet-400" />
        <div className="min-w-0">
          <span className="mr-2 font-mono text-[10px] font-bold text-violet-300">
            {hasStep ? `PASSO ${stepIndex + 1}/${steps.length}:` : 'ORIENTAÇÃO:'}
          </span>
          {renderHighlighted(text)}
        </div>
      </div>

      {hasStep && (
        <button
          type="button"
          onClick={skipTutorialStep}
          className="flex shrink-0 items-center gap-1 rounded border border-violet-700/60 bg-slate-900/70 px-2 py-1 font-mono text-[9px] text-violet-200 hover:bg-slate-800"
        >
          Pular
          <SkipForward className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
