import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Cable,
  CheckCircle2,
  Home,
  Layers,
  LayoutGrid,
  Power,
  RefreshCw,
  RotateCcw,
  Star,
  Trash2,
  Wrench,
} from 'lucide-react';
import { VisualModeToggle } from '../../../components/VisualModeToggle';
import { useIndustrialStore } from '../../../store/useIndustrialStore';
import { useSensorsStore } from '../useSensorsStore';
import { SENSOR_WIRE_COLORS, type SensorToolMode } from '../types';
import { SensorCoachmark } from './SensorCoachmark';
import { SensorMultimeter } from './SensorMultimeter';
import { SensorPanelSVG } from './SensorPanelSVG';
import { TargetControlBar } from './TargetControlBar';

const LOG_COLOR_MAP = {
  info: 'text-slate-300',
  warning: 'text-amber-300',
  error: 'text-red-300',
  success: 'text-emerald-300',
} as const;

const TOOLS: readonly {
  readonly id: SensorToolMode;
  readonly label: string;
}[] = [
  { id: 'connect', label: 'Cabo' },
  { id: 'remove', label: 'Remover' },
  { id: 'probe_red', label: 'Ponta +' },
  { id: 'probe_black', label: 'Ponta -' },
];

export function SensorsWorkspace() {
  const tick = useSensorsStore((s) => s.tick);
  const level = useSensorsStore((s) => s.level);
  const sim = useSensorsStore((s) => s.sim);
  const toolMode = useSensorsStore((s) => s.toolMode);
  const selectedColorHex = useSensorsStore((s) => s.selectedColorHex);
  const victoryAchieved = useSensorsStore((s) => s.victoryAchieved);
  const winMessage = useSensorsStore((s) => s.winMessage);
  const winProgress = useSensorsStore((s) => s.winProgress);
  const resultSummary = useSensorsStore((s) => s.resultSummary);
  const logs = useSensorsStore((s) => s.logs);

  const setToolMode = useSensorsStore((s) => s.setToolMode);
  const setSelectedColorHex = useSensorsStore((s) => s.setSelectedColorHex);
  const toggleAcSupply = useSensorsStore((s) => s.toggleAcSupply);
  const resetLevel = useSensorsStore((s) => s.resetLevel);
  const nextLevel = useSensorsStore((s) => s.nextLevel);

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
          <span className="rounded bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">
            SENSORES • M{level.module} • S{String(level.order).padStart(2, '0')}
          </span>
          <h1 className="truncate font-mono text-xs font-bold text-slate-100">
            {level.title}
          </h1>
          <span className="hidden truncate text-[11px] text-slate-400 md:inline">
            {level.difficulty}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 font-mono text-[10px]">
          {sim.shortCircuit && (
            <span className="flex items-center gap-1 rounded border border-red-500/80 bg-red-950/90 px-2 py-0.5 text-red-200">
              <AlertTriangle className="h-3 w-3" />
              {sim.shortMessage}
            </span>
          )}
          {victoryAchieved && (
            <span className="flex items-center gap-1 rounded border border-emerald-500/80 bg-emerald-950/90 px-2 py-0.5 text-emerald-200">
              <CheckCircle2 className="h-3 w-3" />
              Concluída!
            </span>
          )}
          {!victoryAchieved && winProgress > 0 && winMessage && (
            <span className="hidden rounded border border-emerald-500/60 bg-emerald-950/80 px-2 py-0.5 text-emerald-200 xl:inline">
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

      {/* Área principal */}
      <main className="flex min-h-0 flex-1 flex-col gap-2 p-2 lg:flex-row">
        <section className="flex min-h-[380px] min-w-0 flex-1 flex-col gap-2 lg:min-h-0">
          {/* Toolbar compacta */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[10px]">
            <div className="flex flex-wrap items-center gap-1">
              {TOOLS.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setToolMode(tool.id)}
                  className={`flex items-center gap-1 rounded border px-2 py-1 font-bold transition ${
                    toolMode === tool.id
                      ? 'border-sky-400 bg-sky-600/30 text-sky-200'
                      : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {tool.id === 'connect' && <Cable className="h-3 w-3" />}
                  {tool.id === 'remove' && <Trash2 className="h-3 w-3" />}
                  {tool.label}
                </button>
              ))}
              {level.allowReplace && (
                <button
                  type="button"
                  onClick={() => setToolMode('replace')}
                  className={`flex items-center gap-1 rounded border px-2 py-1 font-bold transition ${
                    toolMode === 'replace'
                      ? 'border-amber-400 bg-amber-600/30 text-amber-200'
                      : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Wrench className="h-3 w-3" />
                  Trocar Peça
                </button>
              )}
            </div>

            {/* Cores IEC 60947-5-2 */}
            <div className="flex flex-wrap items-center gap-1">
              {SENSOR_WIRE_COLORS.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  title={color.label}
                  onClick={() => {
                    setSelectedColorHex(color.hex);
                    setToolMode('connect');
                  }}
                  className={`flex items-center gap-1 rounded border px-1.5 py-0.5 font-bold ${
                    selectedColorHex === color.hex
                      ? 'border-white bg-slate-700 text-white'
                      : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-slate-300/60"
                    style={{ backgroundColor: color.hex }}
                  />
                  {color.shortLabel}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleAcSupply}
                className={`flex items-center gap-1 rounded border px-2 py-1 font-bold ${
                  sim.acSupplyOn
                    ? 'border-emerald-500/70 bg-emerald-950/70 text-emerald-200'
                    : 'border-red-500/70 bg-red-950/70 text-red-200'
                }`}
              >
                <Power className="h-3 w-3" />
                {sim.acSupplyOn ? '220V ON' : '220V OFF'}
              </button>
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

          <TargetControlBar />
          <SensorCoachmark />

          <div className="min-h-[300px] flex-1 lg:min-h-0">
            <SensorPanelSVG />
          </div>
        </section>

        {/* Barra lateral direita */}
        <aside className="flex w-full shrink-0 flex-col gap-2 lg:w-[276px] lg:overflow-y-auto">
          <SensorMultimeter />

          <div className="rounded-lg border border-emerald-800/70 bg-emerald-950/35 px-2.5 py-2 text-[11px] leading-snug text-emerald-100">
            <span className="font-mono font-bold text-emerald-300">OS: </span>
            {level.briefing}
          </div>

          <section className="flex min-h-[120px] flex-1 flex-col rounded-lg border border-slate-700 bg-slate-900/90 p-2 shadow">
            <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1">
              <h2 className="font-mono text-[10px] font-bold tracking-wider text-slate-300 uppercase">
                Log de Eventos
              </h2>
              <span className="font-mono text-[10px] text-slate-500">{logs.length}</span>
            </div>
            <ul className="flex-1 space-y-1 overflow-y-auto font-mono text-[10px]">
              {logs.map((entry) => (
                <li
                  key={entry.id}
                  className={`rounded border border-slate-800/80 bg-slate-950/60 px-1.5 py-1 ${LOG_COLOR_MAP[entry.kind]}`}
                >
                  <span className="mr-1 text-slate-500">
                    {(entry.timeMs / 1000).toFixed(1)}s
                  </span>
                  {entry.message}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </main>

      {/* Banner de resultado */}
      {resultSummary && (
        <div className="fixed inset-x-0 bottom-3 z-40 mx-auto w-[calc(100%-1.5rem)] max-w-3xl rounded-xl border-2 border-emerald-400/80 bg-slate-950/95 p-3.5 shadow-2xl backdrop-blur">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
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
              <p className="text-[11px] text-emerald-200/95">{resultSummary.conceptSummary}</p>
              <div className="flex flex-wrap gap-3 font-mono text-[10px] text-slate-300">
                <span>Tempo: {resultSummary.timeSec}s</span>
                <span>Curtos: {resultSummary.shortCircuits}</span>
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
                  className="flex items-center gap-1.5 rounded-lg border border-emerald-400 bg-emerald-600 px-3.5 py-2 font-mono text-[11px] font-bold text-white hover:bg-emerald-500"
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
