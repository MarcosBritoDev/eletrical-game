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
import { useMotorsStore } from '../useMotorsStore';
import { MotorInstrumentsPanel } from './MotorInstrumentsPanel';
import { MotorNameplate } from './MotorNameplate';
import { MotorsCoachmark } from './MotorsCoachmark';
import { MotorTerminalBox } from './MotorTerminalBox';

const LOG_COLOR_MAP = {
  info: 'text-slate-300',
  warning: 'text-amber-300',
  error: 'text-red-300',
  success: 'text-emerald-300',
} as const;

export function MotorsWorkspace() {
  const tick = useMotorsStore((s) => s.tick);
  const level = useMotorsStore((s) => s.level);
  const victoryAchieved = useMotorsStore((s) => s.victoryAchieved);
  const winMessage = useMotorsStore((s) => s.winMessage);
  const winProgress = useMotorsStore((s) => s.winProgress);
  const resultSummary = useMotorsStore((s) => s.resultSummary);
  const logs = useMotorsStore((s) => s.logs);

  const resetLevel = useMotorsStore((s) => s.resetLevel);
  const nextLevel = useMotorsStore((s) => s.nextLevel);

  const setLevelSelectOpen = useIndustrialStore((s) => s.setLevelSelectOpen);
  const setEquipmentSelectOpen = useIndustrialStore((s) => s.setEquipmentSelectOpen);
  const openHub = useIndustrialStore((s) => s.openHub);

  useEffect(() => {
    const id = window.setInterval(() => {
      tick(250);
    }, 250);
    return () => window.clearInterval(id);
  }, [tick]);

  return (
    <div className="flex min-h-screen w-screen flex-col overflow-y-auto bg-transparent text-slate-100 lg:h-screen lg:overflow-hidden">
      {/* Cabeçalho */}
      <header className="surface-metal flex items-center justify-between gap-3 border-b border-slate-800 px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="rounded bg-orange-600 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">
            MOT • M{level.module} • L{String(level.order).padStart(2, '0')}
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
            <span className="hidden rounded border border-orange-500/60 bg-orange-950/80 px-2 py-0.5 text-orange-200 xl:inline">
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
            <Layers className="h-3 w-3 text-orange-400" />
            Selecionar Fase
          </button>
        </div>
      </header>

      {/* Split-view principal */}
      <main className="flex min-h-0 flex-1 flex-col gap-2 p-2">
        <MotorsCoachmark />

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-[1fr_360px]">
          <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
            <MotorNameplate />
            <MotorTerminalBox />
          </div>

          <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
            <MotorInstrumentsPanel />

            <div className="rounded-lg border border-orange-800/60 bg-orange-950/25 px-3 py-2 text-[11px] leading-snug text-orange-100">
              <span className="font-mono font-bold text-orange-300">
                {level.orderNumber ? `${level.orderNumber}: ` : 'OBJETIVO: '}
              </span>
              {level.briefing}
            </div>

            <section className="max-h-[140px] min-h-[82px] flex-1 overflow-y-auto rounded-lg border border-slate-800 bg-slate-900/85 px-2.5 py-1.5">
              <ul className="space-y-0.5 font-mono text-[10px]">
                {logs.slice(0, 10).map((entry) => (
                  <li key={entry.id} className={LOG_COLOR_MAP[entry.kind]}>
                    <span className="mr-1.5 text-slate-500">
                      {(entry.timeMs / 1000).toFixed(1)}s
                    </span>
                    {entry.message}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>

      {/* Banner de resultado */}
      {resultSummary && (
        <div className="fixed inset-x-0 bottom-3 z-40 mx-auto w-[calc(100%-1.5rem)] max-w-3xl rounded-xl border-2 border-orange-400/80 bg-slate-950/95 p-3.5 shadow-2xl backdrop-blur">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1 rounded bg-orange-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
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
              <p className="text-[11px] text-orange-200/95">
                {resultSummary.conceptSummary}
              </p>
              <div className="flex flex-wrap gap-3 font-mono text-[10px] text-slate-300">
                <span>Tempo: {resultSummary.timeSec}s</span>
                <span className="font-bold text-orange-300">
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
                  className="flex items-center gap-1.5 rounded-lg border border-orange-400 bg-orange-600 px-3.5 py-2 font-mono text-[11px] font-bold text-white hover:bg-orange-500"
                >
                  Próxima Fase
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setLevelSelectOpen(true)}
                  className="flex items-center gap-1.5 rounded-lg border border-sky-400 bg-sky-600 px-3.5 py-2 font-mono text-[11px] font-bold text-white hover:bg-sky-500"
                >
                  Ver Fases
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
