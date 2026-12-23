import { GraduationCap, SkipForward } from 'lucide-react';
import { useVfdStore } from '../useVfdStore';

const TOKEN_REGEX =
  /(\b(?:Hz|RPM|P001|P100|P101|P133|P134|P220|P221|P263|P264|P400|P401|P402|DI1|DI2|DI3|DI4|AI1|AI2|RL1|0–10V|0-10V|4–20mA|4-20mA|OC|OV|UV|OH|OL|PF|GF|RUN|STOP|RESET|FWD|REV|JOG|MULTISPEED)\b)/g;

const HIGHLIGHT_SET = new Set([
  'Hz', 'RPM',
  'P001', 'P100', 'P101', 'P133', 'P134', 'P220', 'P221', 'P263', 'P264', 'P400', 'P401', 'P402',
  'DI1', 'DI2', 'DI3', 'DI4', 'AI1', 'AI2', 'RL1',
  '0–10V', '0-10V', '4–20mA', '4-20mA',
  'OC', 'OV', 'UV', 'OH', 'OL', 'PF', 'GF',
  'RUN', 'STOP', 'RESET', 'FWD', 'REV', 'JOG', 'MULTISPEED',
]);

function getTermStyle(term: string): string {
  if (['OC', 'OV', 'UV', 'OH', 'OL', 'PF', 'GF'].includes(term)) {
    return 'text-rose-200 bg-rose-950/85 border-rose-500/80';
  }
  if (term.startsWith('P')) {
    return 'text-amber-200 bg-amber-950/80 border-amber-500/70';
  }
  if (term.startsWith('DI') || term === 'RL1') {
    return 'text-emerald-200 bg-emerald-950/80 border-emerald-500/70';
  }
  if (term.startsWith('AI') || term.includes('10V') || term.includes('20mA')) {
    return 'text-cyan-200 bg-cyan-950/80 border-cyan-500/70';
  }
  if (term === 'RUN') return 'text-emerald-200 bg-emerald-900/75 border-emerald-500/70';
  if (term === 'STOP') return 'text-rose-200 bg-rose-950/80 border-rose-500/70';
  if (term === 'RESET') return 'text-amber-100 bg-amber-900/70 border-amber-400/70';
  return 'text-sky-200 bg-sky-950/80 border-sky-600/70';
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

export function VfdCoachmark() {
  const steps = useVfdStore((s) => s.level.tutorialSteps);
  const stepIndex = useVfdStore((s) => s.tutorialStepIndex);
  const briefing = useVfdStore((s) => s.level.briefing);
  const victoryAchieved = useVfdStore((s) => s.victoryAchieved);
  const skipTutorialStep = useVfdStore((s) => s.skipTutorialStep);

  if (victoryAchieved) {
    return null;
  }

  const hasStep = steps && steps.length > 0 && stepIndex < steps.length;
  const text = hasStep ? steps[stepIndex].instruction : briefing;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-amber-700/70 bg-amber-950/30 px-3 py-2 text-[11px] leading-snug text-amber-100">
      <div className="flex min-w-0 items-center gap-2">
        <GraduationCap className="h-4 w-4 shrink-0 text-amber-400" />
        <div className="min-w-0">
          <span className="mr-2 font-mono text-[10px] font-bold text-amber-300">
            {hasStep ? `PASSO ${stepIndex + 1}/${steps.length}:` : 'ORIENTAÇÃO:'}
          </span>
          {renderHighlighted(text)}
        </div>
      </div>

      {hasStep && (
        <button
          type="button"
          onClick={skipTutorialStep}
          className="flex shrink-0 items-center gap-1 rounded border border-amber-700/60 bg-slate-900/70 px-2 py-1 font-mono text-[9px] text-amber-200 hover:bg-slate-800"
        >
          Pular
          <SkipForward className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
