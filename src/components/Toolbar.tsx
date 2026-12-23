import {
  Activity,
  Cable,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  Volume2,
  VolumeX,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  INDUSTRIAL_WIRE_COLORS,
  useIndustrialStore,
} from '../store/useIndustrialStore';

export function Toolbar() {
  const toolMode = useIndustrialStore((s) => s.toolMode);
  const multimeterMode = useIndustrialStore((s) => s.multimeterMode);
  const selectedColorHex = useIndustrialStore((s) => s.selectedColorHex);
  const running = useIndustrialStore((s) => s.running);
  const soundEnabled = useIndustrialStore((s) => s.soundEnabled);
  const allowReplace = useIndustrialStore((s) => Boolean(s.level.allowReplace));
  const tutorialSteps = useIndustrialStore((s) => s.level.tutorialSteps);
  const tutorialStepIndex = useIndustrialStore((s) => s.tutorialStepIndex);
  const tutorialDismissed = useIndustrialStore((s) => s.tutorialDismissed);

  const setToolMode = useIndustrialStore((s) => s.setToolMode);
  const setMultimeterMode = useIndustrialStore((s) => s.setMultimeterMode);
  const setSelectedColorHex = useIndustrialStore((s) => s.setSelectedColorHex);
  const toggleRunning = useIndustrialStore((s) => s.toggleRunning);
  const toggleSound = useIndustrialStore((s) => s.toggleSound);
  const resetLevel = useIndustrialStore((s) => s.resetLevel);
  const setLevelSelectOpen = useIndustrialStore((s) => s.setLevelSelectOpen);

  const highlightTool =
    !tutorialDismissed && tutorialSteps && tutorialStepIndex < tutorialSteps.length
      ? tutorialSteps[tutorialStepIndex].highlightTool
      : undefined;

  const pulseClass = (target: string) =>
    highlightTool === target ? 'tutorial-pulse ring-2 ring-amber-300' : '';

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-800/95 px-2.5 py-1.5 shadow">
      {/* Modos de ferramenta */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setLevelSelectOpen(true)}
          className="flex items-center gap-1 rounded border border-amber-500/70 bg-amber-950/50 px-2 py-1 font-mono text-[11px] font-semibold text-amber-200 hover:bg-amber-900/60"
        >
          <Layers className="h-3.5 w-3.5" />
          Fases
        </button>

        <button
          type="button"
          onClick={() => setToolMode('connect')}
          title="Conectar cabos (tecla 1)"
          className={`flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[11px] font-semibold transition ${
            toolMode === 'connect'
              ? 'border-sky-400 bg-sky-600 text-white'
              : 'border-slate-600 bg-slate-900 text-slate-300 hover:bg-slate-700'
          } ${pulseClass('connect')}`}
        >
          <Cable className="h-3.5 w-3.5" />
          Cabo
        </button>

        <button
          type="button"
          onClick={() => setToolMode('remove')}
          title="Remover cabos (tecla 2)"
          className={`flex items-center gap-1 rounded border px-2 py-1 font-mono text-[11px] font-semibold transition ${
            toolMode === 'remove'
              ? 'border-red-400 bg-red-600 text-white'
              : 'border-slate-600 bg-slate-900 text-slate-300 hover:bg-slate-700'
          } ${pulseClass('remove')}`}
        >
          <Scissors className="h-3.5 w-3.5" />
          Remover
        </button>

        <button
          type="button"
          onClick={() => setMultimeterMode('VAC')}
          className={`flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] font-bold transition ${
            multimeterMode === 'VAC'
              ? 'border-sky-400 bg-sky-700 text-white'
              : 'border-slate-600 bg-slate-900 text-slate-300 hover:bg-slate-700'
          } ${pulseClass('VAC')}`}
        >
          <Zap className="h-3 w-3" />
          VAC
        </button>

        <button
          type="button"
          onClick={() => setMultimeterMode('CONT')}
          className={`flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] font-bold transition ${
            multimeterMode === 'CONT'
              ? 'border-emerald-400 bg-emerald-700 text-white'
              : 'border-slate-600 bg-slate-900 text-slate-300 hover:bg-slate-700'
          } ${pulseClass('CONT')}`}
        >
          <Activity className="h-3 w-3" />
          CONT
        </button>

        <button
          type="button"
          onClick={() => setToolMode('probe_red')}
          title="Ponta de prova vermelha (tecla 3)"
          className={`rounded border px-2 py-1 font-mono text-[10px] font-bold transition ${
            toolMode === 'probe_red'
              ? 'border-red-400 bg-red-700 text-white'
              : 'border-slate-600 bg-slate-900 text-red-300 hover:bg-slate-700'
          } ${pulseClass('probe_red')}`}
        >
          Ponta Verm.
        </button>

        <button
          type="button"
          onClick={() => setToolMode('probe_black')}
          title="Ponta de prova preta (tecla 4)"
          className={`rounded border px-2 py-1 font-mono text-[10px] font-bold transition ${
            toolMode === 'probe_black'
              ? 'border-sky-300 bg-slate-600 text-white'
              : 'border-slate-600 bg-slate-900 text-slate-300 hover:bg-slate-700'
          } ${pulseClass('probe_black')}`}
        >
          Ponta Preta
        </button>

        {allowReplace && (
          <button
            type="button"
            onClick={() => setToolMode('replace')}
            className={`flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] font-bold transition ${
              toolMode === 'replace'
                ? 'border-amber-400 bg-amber-600 text-slate-950'
                : 'border-slate-600 bg-slate-900 text-amber-300 hover:bg-slate-700'
            } ${pulseClass('replace')}`}
          >
            <Wrench className="h-3 w-3" />
            Substituir
          </button>
        )}
      </div>

      {/* Cores IEC */}
      <div className="flex items-center gap-1">
        {INDUSTRIAL_WIRE_COLORS.map((color) => {
          const active = selectedColorHex === color.hex;
          return (
            <button
              key={color.id}
              type="button"
              title={color.label}
              onClick={() => {
                setSelectedColorHex(color.hex);
                setToolMode('connect');
              }}
              className={`flex items-center gap-1 rounded border px-1.5 py-1 font-mono text-[10px] font-bold transition ${
                active
                  ? 'border-amber-300 bg-slate-700 text-white ring-1 ring-amber-300/60'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500 hover:text-slate-200'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full border border-slate-300/40"
                style={{ backgroundColor: color.hex }}
              />
              {color.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Controle da simulação */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={toggleSound}
          title={soundEnabled ? 'Silenciar áudio industrial' : 'Ativar áudio industrial'}
          aria-label={soundEnabled ? 'Desativar som' : 'Ativar som'}
          className={`flex items-center gap-1 rounded border px-2 py-1 font-mono text-[11px] font-semibold transition ${
            soundEnabled
              ? 'border-emerald-500/70 bg-emerald-950/50 text-emerald-200 hover:bg-emerald-900/60'
              : 'border-slate-600 bg-slate-900 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
          }`}
        >
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">{soundEnabled ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          onClick={toggleRunning}
          className="flex items-center gap-1 rounded border border-slate-600 bg-slate-900 px-2 py-1 font-mono text-[11px] text-slate-200 hover:bg-slate-700"
        >
          {running ? (
            <Pause className="h-3.5 w-3.5 text-amber-400" />
          ) : (
            <Play className="h-3.5 w-3.5 text-emerald-400" />
          )}
          <span className="hidden sm:inline">{running ? 'Pausar' : 'Retomar'}</span>
        </button>

        <button
          type="button"
          onClick={resetLevel}
          title="Resetar fase atual (tecla R)"
          className="flex items-center gap-1 rounded border border-slate-600 bg-slate-900 px-2 py-1 font-mono text-[11px] text-slate-200 hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Resetar</span>
        </button>
      </div>
    </div>
  );
}
