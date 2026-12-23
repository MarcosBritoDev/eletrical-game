import { AlertTriangle, CheckCircle2, Lightbulb, Power } from 'lucide-react';
import { evaluateCircuitToggle } from '../evaluator';
import type { FoundationCircuitToggleConfig } from '../types';
import { useFoundationsStore } from '../useFoundationsStore';

const TOGGLE_ACCENT = {
  sky: 'border-sky-500 bg-sky-950/50 text-sky-100',
  amber: 'border-amber-500 bg-amber-950/50 text-amber-100',
  emerald: 'border-emerald-500 bg-emerald-950/50 text-emerald-100',
  rose: 'border-rose-500 bg-rose-950/50 text-rose-100',
  violet: 'border-violet-500 bg-violet-950/50 text-violet-100',
} as const;

interface CircuitToggleLabProps {
  readonly config: FoundationCircuitToggleConfig;
}

export function CircuitToggleLab({ config }: CircuitToggleLabProps) {
  const progress = useFoundationsStore((s) => s.progress);
  const toggleCircuitItem = useFoundationsStore((s) => s.toggleCircuitItem);

  const stateView = config.explainState(progress.activeToggleIds);
  const evaluation = evaluateCircuitToggle(config, progress);

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-700/80 bg-slate-900/90 p-4 shadow-lg">
      {/* Seletor de estados */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {config.toggles.map((item) => {
          const isActive = progress.activeToggleIds.includes(item.id);
          const isVisited = progress.visitedToggleIds.includes(item.id);
          const accent = TOGGLE_ACCENT[item.accentColor ?? 'sky'];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleCircuitItem(item.id)}
              className={`flex flex-col rounded-lg border px-3 py-2.5 text-left transition ${
                isActive
                  ? `${accent} ring-1 ring-white/25`
                  : 'border-slate-700 bg-slate-800/75 text-slate-200 hover:border-slate-500'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold">{item.label}</span>
                {isVisited && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
              </div>
              {item.sublabel && (
                <span className="mt-0.5 text-[11px] opacity-80">{item.sublabel}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Painel de simulação visual */}
      <div
        className={`rounded-xl border p-4 transition ${
          stateView.status === 'SHORT'
            ? 'border-rose-500/80 bg-rose-950/35'
            : stateView.status === 'OK'
              ? 'border-emerald-500/70 bg-emerald-950/25'
              : 'border-slate-700 bg-slate-950/75'
        }`}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-full border-2 transition ${
                stateView.breakerTripped
                  ? 'border-rose-500 bg-rose-950 text-rose-300'
                  : stateView.lampOn
                    ? 'border-amber-400 bg-amber-400/25 text-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.5)]'
                    : 'border-slate-700 bg-slate-900 text-slate-500'
              }`}
            >
              {stateView.breakerTripped ? (
                <AlertTriangle className="h-6 w-6" />
              ) : (
                <Lightbulb className="h-6 w-6" />
              )}
            </div>
            <div>
              <h3 className="font-mono text-sm font-bold text-slate-100">{stateView.headline}</h3>
              <p className="text-xs text-slate-300">{stateView.detail}</p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2 font-mono text-[11px]">
            {stateView.voltageLabel && (
              <span className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-amber-300">
                {stateView.voltageLabel}
              </span>
            )}
            {stateView.currentA !== undefined && (
              <span
                className={`rounded border px-2 py-1 ${
                  stateView.currentA >= 50
                    ? 'border-rose-500 bg-rose-950 text-rose-200'
                    : 'border-slate-700 bg-slate-900 text-sky-300'
                }`}
              >
                {stateView.currentA.toFixed(1)} A
              </span>
            )}
            <span
              className={`flex items-center gap-1 rounded border px-2 py-1 ${
                stateView.breakerTripped
                  ? 'border-rose-500 bg-rose-950 text-rose-200'
                  : 'border-emerald-700 bg-emerald-950/60 text-emerald-300'
              }`}
            >
              <Power className="h-3 w-3" />
              {stateView.breakerTripped ? 'Q1 DESARMADO' : 'Q1 ARMADO'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-800/80 pt-2 font-mono text-[10px] text-slate-400">
          <span>
            Estados explorados: {evaluation.visitedCount}/{config.requiredStateIds.length}
          </span>
          <span className={evaluation.won ? 'font-bold text-emerald-300' : 'text-amber-300'}>
            {evaluation.won
              ? 'Exploração completa!'
              : 'Clique nos demais estados acima para comparar.'}
          </span>
        </div>
      </div>
    </div>
  );
}
