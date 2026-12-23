import { CheckCircle2, Circle, HelpCircle, Terminal } from 'lucide-react';
import { useSimulatorStore } from '../store/useSimulatorStore';

export function ObjectivePanel() {
  const {
    sim,
    latchHoldMs,
    showHints,
    setShowHints,
    getCurrentLevel,
  } = useSimulatorStore();

  const level = getCurrentLevel();

  return (
    <div className="flex flex-col gap-3">
      {/* Mission briefing */}
      <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3.5 shadow-lg">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400">
            Fase {level.number} • {level.difficulty}
          </span>
        </div>
        <h2 className="text-sm font-bold text-slate-100 leading-snug">
          {level.title}
        </h2>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-300">
          {level.briefing}
        </p>

        {/* Objectives checklist */}
        <div className="mt-3 pt-2.5 border-t border-slate-700/80 space-y-2">
          {level.objectives.map((obj) => {
            const done = obj.check(sim, latchHoldMs);
            return (
              <div
                key={obj.id}
                className={`flex items-start gap-2 text-[11.5px] ${
                  done ? 'text-emerald-300' : 'text-slate-300'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                )}
                <span>{obj.text}</span>
              </div>
            );
          })}
        </div>

        {/* Hold progress bar */}
        {latchHoldMs > 0 && latchHoldMs < 2000 && (
          <div className="mt-2.5">
            <div className="flex justify-between text-[10px] font-mono text-emerald-300 mb-1">
              <span>Validando selo...</span>
              <span>{(latchHoldMs / 1000).toFixed(1)}s / 2.0s</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-75"
                style={{ width: `${Math.min(100, (latchHoldMs / 2000) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Hints toggle */}
        <button
          type="button"
          onClick={() => setShowHints(!showHints)}
          className="mt-3 w-full py-1.5 rounded-lg bg-slate-900 hover:bg-slate-700/70 border border-slate-700 text-slate-200 text-[11px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition"
        >
          <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
          {showHints ? 'Ocultar dicas técnicas' : 'Ver dicas técnicas'}
        </button>

        {showHints && (
          <ul className="mt-2.5 space-y-1.5 pl-4 list-disc text-[11px] text-amber-100/90 leading-snug bg-amber-950/30 border border-amber-500/30 rounded-lg p-2.5 pl-6">
            {level.hints.map((hint, i) => (
              <li key={i}>{hint}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Event / diagnostic log */}
      {sim.lastEvent && (
        <div
          className={`px-3 py-2 rounded-xl border text-[11px] flex items-start gap-2 ${
            sim.lastEvent.type === 'trip_short' || sim.lastEvent.type === 'trip_overload'
              ? 'bg-red-950/60 border-red-500/60 text-red-200'
              : sim.lastEvent.type === 'component_replaced'
                ? 'bg-sky-950/60 border-sky-500/60 text-sky-200'
                : 'bg-slate-900/80 border-slate-800 text-slate-300'
          }`}
        >
          <Terminal className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-80" />
          <span className="leading-snug">{sim.lastEvent.message}</span>
        </div>
      )}
    </div>
  );
}
