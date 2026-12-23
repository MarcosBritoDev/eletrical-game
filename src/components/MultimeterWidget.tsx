import { Activity, Gauge, RotateCcw, Zap } from 'lucide-react';
import { useIndustrialStore } from '../store/useIndustrialStore';

export function MultimeterWidget() {
  const multimeterMode = useIndustrialStore((s) => s.multimeterMode);
  const toolMode = useIndustrialStore((s) => s.toolMode);
  const probeRed = useIndustrialStore((s) => s.probeRed);
  const probeBlack = useIndustrialStore((s) => s.probeBlack);
  const lastVoltageReading = useIndustrialStore((s) => s.lastVoltageReading);
  const lastContinuityReading = useIndustrialStore((s) => s.lastContinuityReading);
  const setMultimeterMode = useIndustrialStore((s) => s.setMultimeterMode);
  const setToolMode = useIndustrialStore((s) => s.setToolMode);
  const clearProbes = useIndustrialStore((s) => s.clearProbes);
  const tutorialSteps = useIndustrialStore((s) => s.level.tutorialSteps);
  const tutorialStepIndex = useIndustrialStore((s) => s.tutorialStepIndex);
  const tutorialDismissed = useIndustrialStore((s) => s.tutorialDismissed);

  const activeHighlightTool =
    !tutorialDismissed && tutorialSteps && tutorialStepIndex < tutorialSteps.length
      ? tutorialSteps[tutorialStepIndex].highlightTool
      : undefined;

  let displayValue = '---';
  let displayUnit = '';
  let statusNote = 'Selecione VAC ou CONT e posicione as pontas.';

  if (multimeterMode === 'VAC') {
    displayUnit = 'V~';
    if (probeRed && probeBlack && lastVoltageReading !== null) {
      displayValue = lastVoltageReading.toFixed(0);
      statusNote = lastVoltageReading > 0 ? 'Tensão CA detectada' : 'Sem diferença de potencial';
    } else {
      statusNote = 'Posicione as pontas Vermelha e Preta.';
    }
  } else if (multimeterMode === 'CONT') {
    displayUnit = 'Ω';
    if (probeRed && probeBlack && lastContinuityReading !== null) {
      displayValue = lastContinuityReading ? '0.2' : 'OL';
      statusNote = lastContinuityReading ? 'BIP — Continuidade fechada' : 'Circuito aberto';
    } else {
      statusNote = 'Desligue Q1 antes de medir continuidade.';
    }
  }

  return (
    <section className="rounded-lg border border-amber-500/70 bg-slate-900/95 p-2 shadow">
      <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1">
        <span className="flex items-center gap-1 font-mono text-[10px] font-bold tracking-wider text-amber-300 uppercase">
          <Gauge className="h-3.5 w-3.5" />
          Multímetro Digital
        </span>
        <button
          type="button"
          onClick={clearProbes}
          title="Limpar pontas"
          className="flex items-center gap-0.5 rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[9px] text-slate-300 hover:bg-slate-700"
        >
          <RotateCcw className="h-2.5 w-2.5" />
          Limpar
        </button>
      </div>

      {/* LCD */}
      <div className="mb-2 rounded border border-slate-600 bg-[#c8d5b9] px-2 py-1.5 font-mono text-slate-950 shadow-inner">
        <div className="flex items-center justify-between text-[9px] font-bold uppercase opacity-75">
          <span>{multimeterMode === 'OFF' ? 'OFF' : multimeterMode}</span>
          <span>{multimeterMode === 'CONT' && lastContinuityReading ? 'BIP ♪' : 'AUTO'}</span>
        </div>
        <div className="flex items-baseline justify-end gap-1 leading-none">
          <span className="text-2xl font-black tracking-tight">{displayValue}</span>
          <span className="text-xs font-bold">{displayUnit}</span>
        </div>
        <div className="mt-0.5 truncate text-[9px] font-semibold text-slate-800">{statusNote}</div>
      </div>

      {/* Seletor VAC / CONT */}
      <div className="mb-1.5 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setMultimeterMode('VAC')}
          className={`flex items-center justify-center gap-1 rounded border py-1 font-mono text-[10px] font-bold transition ${
            multimeterMode === 'VAC'
              ? 'border-sky-400 bg-sky-600 text-white'
              : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
          } ${activeHighlightTool === 'VAC' ? 'tutorial-pulse ring-2 ring-amber-300' : ''}`}
        >
          <Zap className="h-3 w-3" />
          VAC
        </button>
        <button
          type="button"
          onClick={() => setMultimeterMode('CONT')}
          className={`flex items-center justify-center gap-1 rounded border py-1 font-mono text-[10px] font-bold transition ${
            multimeterMode === 'CONT'
              ? 'border-emerald-400 bg-emerald-600 text-white'
              : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
          } ${activeHighlightTool === 'CONT' ? 'tutorial-pulse ring-2 ring-amber-300' : ''}`}
        >
          <Activity className="h-3 w-3" />
          CONT
        </button>
      </div>

      {/* Pontas Vermelha / Preta */}
      <div className="grid grid-cols-2 gap-1.5 font-mono text-[9px]">
        <button
          type="button"
          onClick={() => setToolMode('probe_red')}
          className={`truncate rounded border px-1.5 py-1 text-left transition ${
            toolMode === 'probe_red'
              ? 'border-red-400 bg-red-900/70 text-red-100'
              : 'border-slate-700 bg-slate-800 text-red-300 hover:bg-slate-700'
          } ${activeHighlightTool === 'probe_red' ? 'tutorial-pulse ring-2 ring-amber-300' : ''}`}
        >
          + {probeRed ?? 'Ponta Verm.'}
        </button>
        <button
          type="button"
          onClick={() => setToolMode('probe_black')}
          className={`truncate rounded border px-1.5 py-1 text-left transition ${
            toolMode === 'probe_black'
              ? 'border-sky-300 bg-slate-700 text-white'
              : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
          } ${activeHighlightTool === 'probe_black' ? 'tutorial-pulse ring-2 ring-amber-300' : ''}`}
        >
          - {probeBlack ?? 'Ponta Preta'}
        </button>
      </div>
    </section>
  );
}
