import { useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Home,
  Layers,
  LayoutGrid,
  Play,
  RefreshCw,
  RotateCcw,
  Square,
  Star,
  StepForward,
} from 'lucide-react';
import { VisualModeToggle } from '../../../components/VisualModeToggle';
import { useIndustrialStore } from '../../../store/useIndustrialStore';
import { usePlcStore } from '../usePlcStore';
import { LadderEditor } from './LadderEditor';
import { PlcCoachmark } from './PlcCoachmark';
import { PlcFieldPanel } from './PlcFieldPanel';

const LOG_COLOR_MAP = {
  info: 'text-slate-300',
  warning: 'text-amber-300',
  error: 'text-red-300',
  success: 'text-emerald-300',
} as const;

export function PlcWorkspace() {
  const tick = usePlcStore((s) => s.tick);
  const level = usePlcStore((s) => s.level);
  const sim = usePlcStore((s) => s.sim);
  const victoryAchieved = usePlcStore((s) => s.victoryAchieved);
  const winMessage = usePlcStore((s) => s.winMessage);
  const winProgress = usePlcStore((s) => s.winProgress);
  const resultSummary = usePlcStore((s) => s.resultSummary);
  const logs = usePlcStore((s) => s.logs);

  const toggleRunMode = usePlcStore((s) => s.toggleRunMode);
  const setStepMode = usePlcStore((s) => s.setStepMode);
  const scanStepOnce = usePlcStore((s) => s.scanStepOnce);
  const resetLevel = usePlcStore((s) => s.resetLevel);
  const nextLevel = usePlcStore((s) => s.nextLevel);

  const setLevelSelectOpen = useIndustrialStore((s) => s.setLevelSelectOpen);
  const setEquipmentSelectOpen = useIndustrialStore((s) => s.setEquipmentSelectOpen);
  const openHub = useIndustrialStore((s) => s.openHub);

  useEffect(() => {
    const id = window.setInterval(() => {
      tick(150);
    }, 150);
    return () => window.clearInterval(id);
  }, [tick]);

  return (
    <div className="flex min-h-screen w-screen flex-col overflow-y-auto bg-transparent text-slate-100 lg:h-screen lg:overflow-hidden">
      {/* Cabeçalho */}
      <header className="surface-metal flex items-center justify-between gap-3 border-b border-slate-800 px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="rounded bg-violet-600 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">
            CLP • M{level.module} • P{String(level.order).padStart(2, '0')}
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
            <span className="hidden rounded border border-violet-500/60 bg-violet-950/80 px-2 py-0.5 text-violet-200 xl:inline">
              {winMessage}
            </span>
          )}
          <VisualModeToggle />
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
            <Layers className="h-3 w-3 text-amber-400" />
            Selecionar Fase
          </button>
        </div>
      </header>

      {/* Corpo principal */}
      <main className="flex min-h-0 flex-1 flex-col gap-2 p-2">
        {/* Barra de controle da CPU */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 font-mono text-[10px]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleRunMode}
              className={`flex items-center gap-1 rounded border px-2.5 py-1 font-bold transition ${
                sim.runMode === 'RUN'
                  ? 'border-emerald-400 bg-emerald-600/30 text-emerald-200'
                  : 'border-rose-400 bg-rose-600/30 text-rose-200'
              }`}
            >
              {sim.runMode === 'RUN' ? (
                <Play className="h-3 w-3" />
              ) : (
                <Square className="h-3 w-3" />
              )}
              CPU: {sim.runMode}
            </button>

            <button
              type="button"
              onClick={() => setStepMode(!sim.scan.stepMode)}
              className={`flex items-center gap-1 rounded border px-2 py-1 font-bold transition ${
                sim.scan.stepMode
                  ? 'border-amber-400 bg-amber-600/30 text-amber-200'
                  : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
              }`}
            >
              SCAN Lento: {sim.scan.stepMode ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={scanStepOnce}
              className="flex items-center gap-1 rounded border border-sky-600/70 bg-sky-950/60 px-2.5 py-1 font-bold text-sky-200 hover:bg-sky-900/70"
            >
              <StepForward className="h-3 w-3" />
              SCAN Passo
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-slate-400 sm:inline">
              {winMessage}
            </span>
            <button
              type="button"
              onClick={resetLevel}
              className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-slate-200 hover:bg-slate-700"
            >
              <RefreshCw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>

        {/* Coachmark horizontal fixo acima da área de trabalho */}
        <PlcCoachmark />

        {/* Split-View: Esquerda (Campo + LEDs) | Direita (Ladder Monitor/Editor) */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-[310px_1fr]">
          <div className="min-h-[260px] lg:min-h-0">
            <PlcFieldPanel />
          </div>
          <div className="flex min-h-[340px] flex-col gap-2 lg:min-h-0">
            <div className="min-h-0 flex-1">
              <LadderEditor />
            </div>

            {/* Log compacto inferior */}
            <section className="max-h-[92px] overflow-y-auto rounded-lg border border-slate-800 bg-slate-900/85 px-2.5 py-1.5">
              <ul className="space-y-0.5 font-mono text-[10px]">
                {logs.slice(0, 6).map((entry) => (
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
        <div className="fixed inset-x-0 bottom-3 z-40 mx-auto w-[calc(100%-1.5rem)] max-w-3xl rounded-xl border-2 border-violet-400/80 bg-slate-950/95 p-3.5 shadow-2xl backdrop-blur">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1 rounded bg-violet-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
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
              <p className="text-[11px] text-violet-200/95">
                {resultSummary.conceptSummary}
              </p>
              <div className="flex flex-wrap gap-3 font-mono text-[10px] text-slate-300">
                <span>Tempo: {resultSummary.timeSec}s</span>
                <span className="font-bold text-amber-300">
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
                  className="flex items-center gap-1.5 rounded-lg border border-violet-400 bg-violet-600 px-3.5 py-2 font-mono text-[11px] font-bold text-white hover:bg-violet-500"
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
