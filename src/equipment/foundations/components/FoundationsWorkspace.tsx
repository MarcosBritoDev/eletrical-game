import { useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Home,
  Info,
  Layers,
  LayoutGrid,
  RefreshCw,
  RotateCcw,
  Star,
  XCircle,
} from 'lucide-react';
import { VisualModeToggle } from '../../../components/VisualModeToggle';
import { useIndustrialStore } from '../../../store/useIndustrialStore';
import { FOUNDATION_MODULE_TITLES } from '../levels';
import { useFoundationsStore } from '../useFoundationsStore';
import { AnalogyLab } from './AnalogyLab';
import { CircuitToggleLab } from './CircuitToggleLab';
import { FoundationsCoachmark } from './FoundationsCoachmark';
import { MatchPairsLab } from './MatchPairsLab';
import { SequenceOrderLab } from './SequenceOrderLab';
import { SpotThePartLab } from './SpotThePartLab';

export function FoundationsWorkspace() {
  const tick = useFoundationsStore((s) => s.tick);
  const level = useFoundationsStore((s) => s.level);
  const feedback = useFoundationsStore((s) => s.feedback);
  const victoryAchieved = useFoundationsStore((s) => s.victoryAchieved);
  const resultSummary = useFoundationsStore((s) => s.resultSummary);
  const resetLevel = useFoundationsStore((s) => s.resetLevel);
  const nextLevel = useFoundationsStore((s) => s.nextLevel);

  const setLevelSelectOpen = useIndustrialStore((s) => s.setLevelSelectOpen);
  const setEquipmentSelectOpen = useIndustrialStore((s) => s.setEquipmentSelectOpen);
  const openHub = useIndustrialStore((s) => s.openHub);

  useEffect(() => {
    const id = window.setInterval(() => {
      tick(500);
    }, 500);
    return () => window.clearInterval(id);
  }, [tick]);

  const moduleTitle = FOUNDATION_MODULE_TITLES[level.module] ?? `Bloco ${level.module}`;

  return (
    <div className="flex min-h-screen w-screen flex-col overflow-y-auto bg-transparent text-slate-100">
      {/* Cabeçalho */}
      <header className="surface-metal flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="rounded bg-cyan-600 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">
            BASE • B{level.module} • F{String(level.order).padStart(2, '0')}
          </span>
          <h1 className="truncate font-mono text-xs font-bold text-slate-100">
            {level.title}
          </h1>
          <span className="hidden truncate text-[11px] text-slate-400 md:inline">
            {moduleTitle}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 font-mono text-[10px]">
          {victoryAchieved && (
            <span className="flex items-center gap-1 rounded border border-emerald-500/80 bg-emerald-950/90 px-2 py-0.5 text-emerald-200">
              <CheckCircle2 className="h-3 w-3" />
              Concluída!
            </span>
          )}
          <VisualModeToggle />
          <button
            type="button"
            onClick={resetLevel}
            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-slate-200 hover:bg-slate-700"
          >
            <RefreshCw className="h-3 w-3" />
            Reset
          </button>
          <button
            type="button"
            onClick={openHub}
            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-slate-200 hover:bg-slate-700"
          >
            <Home className="h-3 w-3 text-cyan-400" />
            Menu
          </button>
          <button
            type="button"
            onClick={() => setEquipmentSelectOpen(true)}
            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-slate-200 hover:bg-slate-700"
          >
            <LayoutGrid className="h-3 w-3 text-sky-400" />
            Equipamentos
          </button>
          <button
            type="button"
            onClick={() => setLevelSelectOpen(true)}
            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-slate-200 hover:bg-slate-700"
          >
            <Layers className="h-3 w-3 text-cyan-400" />
            Selecionar Fase
          </button>
        </div>
      </header>

      {/* Conteúdo principal */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-3 p-3 pb-28">
        <FoundationsCoachmark />

        {/* Briefing */}
        <div className="rounded-lg border border-slate-800 bg-slate-900/75 px-3 py-2 text-xs leading-relaxed text-slate-300">
          <span className="mr-1.5 font-mono font-bold text-cyan-300">MISSÃO:</span>
          {level.briefing}
        </div>

        {/* Mini-laboratório interativo */}
        {level.challenge.kind === 'INTERACTIVE_ANALOGY' && (
          <AnalogyLab config={level.challenge} />
        )}
        {level.challenge.kind === 'CIRCUIT_TOGGLE' && (
          <CircuitToggleLab config={level.challenge} />
        )}
        {level.challenge.kind === 'MATCH_PAIRS' && (
          <MatchPairsLab config={level.challenge} />
        )}
        {level.challenge.kind === 'SEQUENCE_ORDER' && (
          <SequenceOrderLab config={level.challenge} />
        )}
        {level.challenge.kind === 'SPOT_THE_PART' && (
          <SpotThePartLab config={level.challenge} />
        )}

        {/* Feedback imediato */}
        {feedback && !victoryAchieved && (
          <div
            className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-xs leading-relaxed ${
              feedback.kind === 'success'
                ? 'border-emerald-500/70 bg-emerald-950/45 text-emerald-100'
                : feedback.kind === 'error'
                  ? 'border-rose-500/70 bg-rose-950/45 text-rose-100'
                  : 'border-sky-500/60 bg-sky-950/35 text-sky-100'
            }`}
          >
            {feedback.kind === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            ) : feedback.kind === 'error' ? (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </main>

      {/* Banner de fase concluída */}
      {resultSummary && (
        <div className="fixed inset-x-0 bottom-3 z-40 mx-auto w-[calc(100%-1.5rem)] max-w-3xl rounded-xl border-2 border-cyan-400/80 bg-slate-950/95 p-3.5 shadow-2xl backdrop-blur">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1 rounded bg-cyan-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  FASE CONCLUÍDA
                </span>
                <span className="font-mono text-xs font-bold text-slate-100">
                  {resultSummary.title}
                </span>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        resultSummary.stars >= star
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-cyan-100/95">{resultSummary.conceptSummary}</p>
              <div className="flex flex-wrap gap-3 font-mono text-[10px] text-slate-300">
                <span>Tempo: {resultSummary.timeSec}s</span>
                <span>Erros: {resultSummary.mistakes}</span>
                <span className="font-bold text-cyan-300">
                  Pontos: {resultSummary.score}/{resultSummary.maxScore}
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
              {resultSummary.hasNextLevel ? (
                <button
                  type="button"
                  onClick={nextLevel}
                  className="flex items-center gap-1.5 rounded-lg border border-cyan-400 bg-cyan-600 px-3.5 py-2 font-mono text-[11px] font-bold text-white hover:bg-cyan-500"
                >
                  Próxima Fase
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setEquipmentSelectOpen(true)}
                  className="flex items-center gap-1.5 rounded-lg border border-emerald-400 bg-emerald-600 px-3.5 py-2 font-mono text-[11px] font-bold text-white hover:bg-emerald-500"
                >
                  Escolher Próxima Trilha
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
