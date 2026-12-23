import { GraduationCap, SkipForward } from 'lucide-react';
import { useSensorsStore } from '../useSensorsStore';

const HIGHLIGHT_TERMS = new Set([
  'BN',
  'BU',
  'BK',
  'WH',
  '+24V',
  '0V',
  'VDC',
  'PNP',
  'NPN',
  'NA',
  'NF',
  'B1',
  'B2',
  'B3',
  'FC1',
  'KA1',
  'K1',
]);

const TERM_STYLE: Readonly<Record<string, string>> = {
  BN: 'text-amber-300 bg-amber-950/70 border-amber-700/60',
  BU: 'text-blue-300 bg-blue-950/70 border-blue-700/60',
  BK: 'text-slate-100 bg-slate-800 border-slate-500/70',
  WH: 'text-white bg-slate-700 border-slate-300/60',
  '+24V': 'text-rose-300 bg-rose-950/70 border-rose-700/60',
  '0V': 'text-sky-300 bg-sky-950/70 border-sky-700/60',
  VDC: 'text-emerald-300 bg-emerald-950/70 border-emerald-700/60',
  PNP: 'text-amber-200 bg-amber-950/70 border-amber-600/60',
  NPN: 'text-violet-300 bg-violet-950/70 border-violet-600/60',
};

const TOKEN_REGEX = /(\+24V|0V|\b(?:BN|BU|BK|WH|VDC|PNP|NPN|NA|NF|B1|B2|B3|FC1|KA1|K1)\b)/g;

function renderHighlighted(text: string) {
  const parts = text.split(TOKEN_REGEX);
  return parts.map((part, index) => {
    if (!HIGHLIGHT_TERMS.has(part)) {
      return <span key={index}>{part}</span>;
    }
    const style =
      TERM_STYLE[part] ?? 'text-sky-200 bg-sky-950/70 border-sky-700/60';
    return (
      <strong
        key={index}
        className={`mx-0.5 inline-block rounded border px-1 py-0 font-mono text-[10px] font-bold ${style}`}
      >
        {part}
      </strong>
    );
  });
}

export function SensorCoachmark() {
  const steps = useSensorsStore((s) => s.level.tutorialSteps);
  const stepIndex = useSensorsStore((s) => s.tutorialStepIndex);
  const victoryAchieved = useSensorsStore((s) => s.victoryAchieved);
  const skipTutorialStep = useSensorsStore((s) => s.skipTutorialStep);

  if (!steps || steps.length === 0 || stepIndex >= steps.length || victoryAchieved) {
    return null;
  }

  const currentStep = steps[stepIndex];

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-700/70 bg-emerald-950/35 px-3 py-2 text-[11px] leading-snug text-emerald-100">
      <div className="flex min-w-0 items-center gap-2">
        <GraduationCap className="h-4 w-4 shrink-0 text-emerald-400" />
        <div className="min-w-0">
          <span className="mr-2 font-mono text-[10px] font-bold text-emerald-300">
            PASSO {stepIndex + 1}/{steps.length}:
          </span>
          {renderHighlighted(currentStep.instruction)}
        </div>
      </div>

      <button
        type="button"
        onClick={skipTutorialStep}
        className="flex shrink-0 items-center gap-1 rounded border border-emerald-700/60 bg-slate-900/70 px-2 py-1 font-mono text-[9px] text-emerald-200 hover:bg-slate-800"
      >
        Pular
        <SkipForward className="h-3 w-3" />
      </button>
    </div>
  );
}
