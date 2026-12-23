import { GraduationCap, SkipForward } from 'lucide-react';
import { useHmiStore } from '../useHmiStore';

const HIGHLIGHT_SET = new Set([
  'IHM', 'TAG', 'Tags', 'CLP', 'IP', 'LINK', 'PROFINET', 'Profinet', 'MODBUS', 'Modbus',
  'TCP', 'RTU', 'RS-485', '120 Ω', 'A/B', '###', 'ACK', 'VW10', 'VW12', 'M0.0', 'M0.1', 'Q0.0', 'I0.2',
  'EVEN', 'NONE', 'ODD', '502', '19200', '9600',
]);

const TOKEN_REGEX =
  /(120 Ω|RS-485|PROFINET|Profinet|MODBUS|Modbus|ALARM_01|VW10|VW12|M0\.0|M0\.1|Q0\.0|I0\.2|###|IHM|TAG|Tags|CLP|LINK|TCP|RTU|A\/B|ACK|EVEN|NONE|ODD|19200|9600|502|\bIP\b)/g;

function getTokenStyle(term: string): string {
  if (term === '###') {
    return 'border-rose-500/80 bg-rose-950/85 text-rose-200';
  }
  if (term === 'IHM' || term === 'ACK') {
    return 'border-indigo-500/70 bg-indigo-950/80 text-indigo-200';
  }
  if (term === 'RS-485' || term === '120 Ω' || term === 'A/B' || term === 'RTU') {
    return 'border-amber-500/70 bg-amber-950/80 text-amber-200';
  }
  if (term.startsWith('VW') || term.startsWith('M0') || term.startsWith('Q0') || term.startsWith('I0')) {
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

export function HmiCoachmark() {
  const steps = useHmiStore((s) => s.level.tutorialSteps);
  const stepIndex = useHmiStore((s) => s.tutorialStepIndex);
  const briefing = useHmiStore((s) => s.level.briefing);
  const victoryAchieved = useHmiStore((s) => s.victoryAchieved);
  const skipTutorialStep = useHmiStore((s) => s.skipTutorialStep);

  if (victoryAchieved) {
    return null;
  }

  const hasStep = steps && steps.length > 0 && stepIndex < steps.length;
  const text = hasStep ? steps[stepIndex].instruction : briefing;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-indigo-700/70 bg-indigo-950/30 px-3 py-2 text-[11px] leading-snug text-indigo-100">
      <div className="flex min-w-0 items-center gap-2">
        <GraduationCap className="h-4 w-4 shrink-0 text-indigo-400" />
        <div className="min-w-0">
          <span className="mr-2 font-mono text-[10px] font-bold text-indigo-300">
            {hasStep ? `PASSO ${stepIndex + 1}/${steps.length}:` : 'ORIENTAÇÃO:'}
          </span>
          {renderHighlighted(text)}
        </div>
      </div>

      {hasStep && (
        <button
          type="button"
          onClick={skipTutorialStep}
          className="flex shrink-0 items-center gap-1 rounded border border-indigo-700/60 bg-slate-900/70 px-2 py-1 font-mono text-[9px] text-indigo-200 hover:bg-slate-800"
        >
          Pular
          <SkipForward className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
