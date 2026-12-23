import { GraduationCap, SkipForward } from 'lucide-react';
import { useSafetyStore } from '../useSafetyStore';

const HIGHLIGHT_SET = new Set([
  'NR-12', 'SR1', 'S11', 'S12', 'S21', 'S22', 'S33', 'S34',
  'CH1', 'CH2', 'OUT', 'ERR', 'PWR', 'EDM', 'OSSD', 'OSSD1', 'OSSD2',
  'K1', 'K2', 'E-STOP', 'S_DOOR', 'S_RESET', 'RESET', 'NF', 'NA', 'VDC', 'CONT', 'OL',
]);

const TOKEN_REGEX =
  /(S_RESET|S_DOOR|E-STOP|NR-12|OSSD1|OSSD2|RESET|OSSD|CONT|VDC|SR1|S11|S12|S21|S22|S33|S34|CH1|CH2|OUT|ERR|PWR|EDM|K1|K2|NF|NA|OL)/g;

function getTokenStyle(term: string): string {
  if (term === 'E-STOP' || term === 'ERR' || term === 'OL') {
    return 'border-rose-500/80 bg-rose-950/85 text-rose-200';
  }
  if (term === 'SR1' || term === 'NR-12' || term === 'EDM') {
    return 'border-yellow-500/70 bg-yellow-950/80 text-yellow-200';
  }
  if (term.startsWith('CH') || term === 'PWR' || term === 'OUT') {
    return 'border-emerald-500/70 bg-emerald-950/80 text-emerald-200';
  }
  if (term.includes('RESET')) {
    return 'border-sky-500/70 bg-sky-950/80 text-sky-200';
  }
  if (term.startsWith('OSSD') || term === 'VDC' || term === 'CONT') {
    return 'border-cyan-500/70 bg-cyan-950/80 text-cyan-200';
  }
  return 'border-amber-500/70 bg-amber-950/80 text-amber-200';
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

export function SafetyCoachmark() {
  const steps = useSafetyStore((s) => s.level.tutorialSteps);
  const stepIndex = useSafetyStore((s) => s.tutorialStepIndex);
  const briefing = useSafetyStore((s) => s.level.briefing);
  const victoryAchieved = useSafetyStore((s) => s.victoryAchieved);
  const skipTutorialStep = useSafetyStore((s) => s.skipTutorialStep);

  if (victoryAchieved) {
    return null;
  }

  const hasStep = steps && steps.length > 0 && stepIndex < steps.length;
  const text = hasStep ? steps[stepIndex].instruction : briefing;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-rose-700/70 bg-rose-950/30 px-3 py-2 text-[11px] leading-snug text-rose-100">
      <div className="flex min-w-0 items-center gap-2">
        <GraduationCap className="h-4 w-4 shrink-0 text-rose-400" />
        <div className="min-w-0">
          <span className="mr-2 font-mono text-[10px] font-bold text-rose-300">
            {hasStep ? `PASSO ${stepIndex + 1}/${steps.length}:` : 'ORIENTAÇÃO:'}
          </span>
          {renderHighlighted(text)}
        </div>
      </div>

      {hasStep && (
        <button
          type="button"
          onClick={skipTutorialStep}
          className="flex shrink-0 items-center gap-1 rounded border border-rose-700/60 bg-slate-900/70 px-2 py-1 font-mono text-[9px] text-rose-200 hover:bg-slate-800"
        >
          Pular
          <SkipForward className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
