import { ArrowRight, CheckCircle2, RotateCcw, Star } from 'lucide-react';
import { useIndustrialStore } from '../store/useIndustrialStore';

export function LevelResultBanner() {
  const result = useIndustrialStore((s) => s.resultSummary);
  const nextLevel = useIndustrialStore((s) => s.nextLevel);
  const resetLevel = useIndustrialStore((s) => s.resetLevel);
  const setLevelSelectOpen = useIndustrialStore((s) => s.setLevelSelectOpen);

  if (!result) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-3 z-40 mx-auto w-[calc(100%-1.5rem)] max-w-3xl rounded-xl border-2 border-emerald-400/80 bg-slate-950/95 p-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.75)] backdrop-blur">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              <CheckCircle2 className="h-3.5 w-3.5" />
              FASE CONCLUÍDA
            </span>
            <span className="font-mono text-xs font-bold text-slate-100">{result.title}</span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3].map((star) => (
                <Star
                  key={star}
                  className={`h-4 w-4 ${
                    result.stars >= star ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          <p className="text-[11px] leading-snug text-emerald-200/95">{result.conceptSummary}</p>

          <div className="flex flex-wrap gap-3 font-mono text-[10px] text-slate-300">
            <span>Tempo: {result.timeSec}s</span>
            <span>Curtos: {result.shortCircuits}</span>
            <span>CONT energizada: {result.energizedContinuityErrors}</span>
            <span>Trocas desnecessárias: {result.unnecessaryReplacements}</span>
            <span className="font-bold text-amber-300">
              Pontos: {result.score}/{result.maxScore}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={resetLevel}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 font-mono text-[11px] text-slate-200 hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Refazer
          </button>

          {result.hasNextLevel ? (
            <button
              type="button"
              onClick={nextLevel}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-400 bg-emerald-600 px-3.5 py-2 font-mono text-[11px] font-bold text-white shadow hover:bg-emerald-500"
            >
              Próxima Fase
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setLevelSelectOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-sky-400 bg-sky-600 px-3.5 py-2 font-mono text-[11px] font-bold text-white shadow hover:bg-sky-500"
            >
              Ver Fases
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
