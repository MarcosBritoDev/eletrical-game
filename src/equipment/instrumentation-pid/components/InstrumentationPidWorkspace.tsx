import { useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Home,
  Layers,
  LayoutGrid,
  RefreshCw,
  RotateCcw,
  Star,
} from 'lucide-react';
import { VisualModeToggle } from '../../../components/VisualModeToggle';
import { useIndustrialStore } from '../../../store/useIndustrialStore';
import { usePidStore } from '../usePidStore';
import { PidAndCalibratorPanel } from './PidAndCalibratorPanel';
import { PidCoachmark } from './PidCoachmark';
import { ProcessAndTrendPanel } from './ProcessAndTrendPanel';

const LOG_COLOR_MAP = {
  info: 'text-slate-300',
  warning: 'text-amber-300',
  error: 'text-red-300',
  success: 'text-emerald-300',
} as const;

export function InstrumentationPidWorkspace() {
  const tick = usePidStore((s) => s.tick);
  const level = usePidStore((s) => s.level);
  const victoryAchieved = usePidStore((s) => s.victoryAchieved);
  const winMessage = usePidStore((s) => s.winMessage);
  const winProgress = usePidStore((s) => s.winProgress);
  const resultSummary = usePidStore((s) => s.resultSummary);
  const logs = usePidStore((s) => s.logs);

  const resetLevel = usePidStore((s) => s.resetLevel);
  const nextLevel = usePidStore((s) => s.nextLevel);

  const setLevelSelectOpen = useIndustrialStore((s) => s.setLevelSelectOpen);
  const setEquipmentSelectOpen = useIndustrialStore((s) => s.setEquipmentSelectOpen);
  const openHub = useIndustrialStore((s) => s.openHub);

  useEffect(() => {
    const id = window.setInterval(() => {
      tick(200);
    }, 200);
    return () => window.clearInterval(id);
  }, [tick]);

  return (
    <div className="flex min-h-screen w-screen flex-col overflow-y-auto bg-transparent text-slate-100 lg:h-screen lg:overflow-hidden">
      {/* Cabeçalho */}
      <header className="surface-metal flex items-center justify-between gap-3 border-b border-slate-800 px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="rounded bg-lime-600 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-slate-950">
            PID • M{level.module} • L{String(level.order).padStart(2, '0')}
          </span>
          <h1 className="truncate font-mono text-xs font-bold text-slate-100">
            {level.title}
          </h1>
          <span className="hidden truncate text-[11px] text-slate-400 md:inline">
            {level.difficulty}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 font-mono text-[10px]">
          {victoryAchieved && (
            <span className="flex items-center gap-1 rounded border border-emerald-500/80 bg-emerald-950/90 px-2 py-0.5 text-emerald-200">
              <CheckCircle2 className="h-3 w-3" />
              Concluída!
            </span>
          )}
          {!victoryAchieved && winProgress > 0 && winMessage && (
            <span className="hidden max-w-[300px] truncate rounded border border-lime-500/60 bg-lime-950/60 px-2 py-0.5 text-lime-200 xl:inline">
              {winMessage}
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
            <Layers className="h-3 w-3 text-lime-400" />
            Selecionar Fase
          </button>
        </div>
      </header>

      {/* Split-view principal */}
      <main className="flex min-h-0 flex-1 flex-col gap-2 p-2">
        <PidCoachmark />

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-[1fr_400px]">
          <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
            <ProcessAndTrendPanel />
          </div>

          <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
            <PidAndCalibratorPanel />

            <div className="rounded-lg border border-lime-800/60 bg-lime-950/20 px-3 py-2 text-[11px] leading-snug text-lime-100">
              <span className="font-mono font-bold text-lime-300">
                {level.orderNumber ? `${level.orderNumber}: ` : 'OBJETIVO: '}
              </span>
              {level.briefing}
            </div>

            <section className="max-h-[120px] min-h-[76px] flex-1 overflow-y-auto rounded-lg border border-slate-800 bg-slate-900/85 px-2.5 py-1.5">
              <div className="mb-1 flex items-center justify-between font-mono text-[9px] text-slate-400">
                <span>LOG DO PROCESSO</span>
                <span>{logs.length} eventos</span>
              </div>
              <div className="space-y-0.5 font-mono text-[10px]">
                {logs.map((entry) => (
                  <div key={entry.id} className="flex gap-2">
                    <span className="shrink-0 text-slate-500">
                      [{(entry.timeMs / 1000).toFixed(1)}s]
                    </span>
                    <span className={LOG_COLOR_MAP[entry.kind]}>{entry.message}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Modal de Vitória */}
      {victoryAchieved && resultSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-emerald-500/70 bg-slate-900 p-5 shadow-2xl">
            <div className="mb-3 flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
              <div>
                <h2 className="font-mono text-sm font-bold text-slate-100">
                  FASE CONCLUÍDA!
                </h2>
                <p className="font-mono text-[11px] text-emerald-300">
                  {resultSummary.title}
                </p>
              </div>
            </div>

            <div className="mb-3 flex items-center justify-center gap-1.5 py-2">
              {[1, 2, 3].map((star) => (
                <Star
                  key={star}
                  className={`h-7 w-7 ${
                    resultSummary.stars >= star
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-700'
                  }`}
                />
              ))}
            </div>

            <p className="mb-4 rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-xs leading-relaxed text-slate-300">
              {resultSummary.conceptSummary}
            </p>

            <div className="mb-4 grid grid-cols-2 gap-2 font-mono text-xs">
              <div className="rounded border border-slate-800 bg-slate-950/60 p-2 text-center">
                <span className="block text-[10px] text-slate-400">Tempo</span>
                <span className="font-bold text-sky-300">{resultSummary.timeSec}s</span>
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/60 p-2 text-center">
                <span className="block text-[10px] text-slate-400">Pontuação</span>
                <span className="font-bold text-emerald-300">
                  {resultSummary.score}/{resultSummary.maxScore}
                </span>
              </div>
            </div>

            <div className="flex gap-2 font-mono text-xs">
              <button
                type="button"
                onClick={resetLevel}
                className="flex flex-1 items-center justify-center gap-1 rounded border border-slate-700 bg-slate-800 py-2 text-slate-200 hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Repetir
              </button>
              {resultSummary.hasNextLevel ? (
                <button
                  type="button"
                  onClick={nextLevel}
                  className="flex flex-1 items-center justify-center gap-1 rounded bg-emerald-600 py-2 font-bold text-white hover:bg-emerald-500"
                >
                  Próxima Fase
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setLevelSelectOpen(true)}
                  className="flex flex-1 items-center justify-center gap-1 rounded bg-lime-600 py-2 font-bold text-slate-950 hover:bg-lime-500"
                >
                  Ver Fases
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
