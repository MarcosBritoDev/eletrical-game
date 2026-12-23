import { ArrowDown, ArrowUp, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { FoundationSequenceOrderConfig } from '../types';
import { useFoundationsStore } from '../useFoundationsStore';

interface SequenceOrderLabProps {
  readonly config: FoundationSequenceOrderConfig;
}

export function SequenceOrderLab({ config }: SequenceOrderLabProps) {
  const currentSequence = useFoundationsStore((s) => s.progress.currentSequence);
  const victoryAchieved = useFoundationsStore((s) => s.victoryAchieved);
  const moveSequenceStep = useFoundationsStore((s) => s.moveSequenceStep);
  const validateSequence = useFoundationsStore((s) => s.validateSequence);

  const stepMap = new Map(config.steps.map((s) => [s.id, s]));

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-700/80 bg-slate-900/90 p-4 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <span className="flex items-center gap-1.5 font-mono text-xs font-bold text-rose-300">
          <ShieldCheck className="h-4 w-4" />
          Organize os passos do 1º ao {config.steps.length}º
        </span>
      </div>

      <ol className="space-y-2">
        {currentSequence.map((stepId, index) => {
          const step = stepMap.get(stepId);
          if (!step) {
            return null;
          }
          const isRightPos = victoryAchieved || config.correctOrder[index] === stepId;
          return (
            <li
              key={step.id}
              className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition ${
                victoryAchieved
                  ? 'border-emerald-500/70 bg-emerald-950/35'
                  : 'border-slate-700 bg-slate-800/80'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-600 bg-slate-950 font-mono text-xs font-bold text-cyan-300">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-100">{step.label}</span>
                    {step.badge && (
                      <span className="rounded border border-amber-500/50 bg-amber-950/60 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300">
                        {step.badge}
                      </span>
                    )}
                    {victoryAchieved && isRightPos && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">{step.detail}</p>
                </div>
              </div>

              {!victoryAchieved && (
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveSequenceStep(index, -1)}
                    className="rounded border border-slate-600 bg-slate-900 p-1.5 text-slate-200 hover:border-cyan-400 disabled:opacity-35"
                    aria-label="Mover passo para cima"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === currentSequence.length - 1}
                    onClick={() => moveSequenceStep(index, 1)}
                    className="rounded border border-slate-600 bg-slate-900 p-1.5 text-slate-200 hover:border-cyan-400 disabled:opacity-35"
                    aria-label="Mover passo para baixo"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {!victoryAchieved && (
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={validateSequence}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-400 bg-emerald-600 px-4 py-2 font-mono text-xs font-bold text-white transition hover:bg-emerald-500"
          >
            <CheckCircle2 className="h-4 w-4" />
            Validar Sequência
          </button>
        </div>
      )}
    </div>
  );
}
