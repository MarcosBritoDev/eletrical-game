import { GraduationCap, SkipForward } from 'lucide-react';
import { usePidStore } from '../usePidStore';

const HIGHLIGHT_SET = new Set([
  '4-20mA',
  '0-10V',
  'PT100',
  'mV',
  'Ω',
  'SP',
  'PV',
  'MV',
  'PID',
  'Kp',
  'Ki',
  'Kd',
  'AUTO',
  'MAN',
  'OFFSET',
  'OVERSHOOT',
  'LRV',
  'URV',
  'LOOP',
  'DIRECT',
  'REVERSE',
  'NAMUR NE43',
]);

const TOKEN_REGEX =
  /(NAMUR NE43|4-20mA|0-10V|OVERSHOOT|REVERSE|DIRECT|OFFSET|PT100|AUTO|LOOP|PID|MAN|LRV|URV|\bSP\b|\bPV\b|\bMV\b|\bKp\b|\bKi\b|\bKd\b|\bmV\b|Ω)/g;

function getTokenStyle(term: string): string {
  if (term === 'NAMUR NE43' || term === 'OFFSET' || term === 'OVERSHOOT') {
    return 'border-rose-500/80 bg-rose-950/85 text-rose-200';
  }
  if (term === '4-20mA' || term === '0-10V' || term === 'PT100' || term === 'mV' || term === 'Ω' || term === 'LOOP') {
    return 'border-cyan-500/70 bg-cyan-950/80 text-cyan-200';
  }
  if (term === 'MV' || term === 'Kd' || term === 'DIRECT' || term === 'REVERSE') {
    return 'border-amber-500/70 bg-amber-950/80 text-amber-200';
  }
  if (term === 'PV' || term === 'AUTO') {
    return 'border-emerald-500/70 bg-emerald-950/80 text-emerald-200';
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

export function PidCoachmark() {
  const steps = usePidStore((s) => s.level.tutorialSteps);
  const stepIndex = usePidStore((s) => s.tutorialStepIndex);
  const briefing = usePidStore((s) => s.level.briefing);
  const victoryAchieved = usePidStore((s) => s.victoryAchieved);
  const skipTutorialStep = usePidStore((s) => s.skipTutorialStep);

  if (victoryAchieved) {
    return null;
  }

  const hasStep = steps && steps.length > 0 && stepIndex < steps.length;
  const text = hasStep ? steps[stepIndex].instruction : briefing;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-lime-700/60 bg-lime-950/20 px-3 py-2 text-[11px] leading-snug text-lime-100">
      <div className="flex min-w-0 items-center gap-2">
        <GraduationCap className="h-4 w-4 shrink-0 text-lime-400" />
        <div className="min-w-0">
          <span className="mr-2 font-mono text-[10px] font-bold text-lime-300">
            {hasStep ? `PASSO ${stepIndex + 1}/${steps.length}:` : 'ORIENTAÇÃO:'}
          </span>
          {renderHighlighted(text)}
        </div>
      </div>

      {hasStep && (
        <button
          type="button"
          onClick={skipTutorialStep}
          className="flex shrink-0 items-center gap-1 rounded border border-lime-700/60 bg-slate-900/70 px-2 py-1 font-mono text-[9px] text-lime-200 hover:bg-slate-800"
        >
          Pular
          <SkipForward className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
