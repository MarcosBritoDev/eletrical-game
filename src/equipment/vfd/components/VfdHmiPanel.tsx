import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Play,
  RefreshCw,
  RotateCcw,
  Square,
} from 'lucide-react';
import {
  VFD_FAULT_DESCRIPTIONS,
  VFD_PARAMETERS_META,
  type VfdParameterCode,
  type VfdParameters,
} from '../types';
import { useVfdStore } from '../useVfdStore';

export function VfdHmiPanel() {
  const level = useVfdStore((s) => s.level);
  const sim = useVfdStore((s) => s.sim);
  const ihmMode = useVfdStore((s) => s.ihmMode);
  const selectedParam = useVfdStore((s) => s.selectedParam);
  const draftParamValue = useVfdStore((s) => s.draftParamValue);

  const pressRun = useVfdStore((s) => s.pressRun);
  const pressStop = useVfdStore((s) => s.pressStop);
  const pressFwdRev = useVfdStore((s) => s.pressFwdRev);
  const pressReset = useVfdStore((s) => s.pressReset);
  const setIhmMode = useVfdStore((s) => s.setIhmMode);
  const selectParam = useVfdStore((s) => s.selectParam);
  const adjustFreqOrDraft = useVfdStore((s) => s.adjustFreqOrDraft);
  const setDraftParamValue = useVfdStore((s) => s.setDraftParamValue);
  const confirmParam = useVfdStore((s) => s.confirmParam);
  const setParameterValue = useVfdStore((s) => s.setParameterValue);

  const allowedParams = level.options.allowParamsEdit
    ? (level.options.allowedParams ?? VFD_PARAMETERS_META.map((m) => m.code))
    : [];

  const visibleMeta = VFD_PARAMETERS_META.filter((m) => allowedParams.includes(m.code));
  const selectedMeta =
    VFD_PARAMETERS_META.find((m) => m.code === selectedParam) ?? VFD_PARAMETERS_META[0];
  const currentParamValue =
    draftParamValue !== null ? draftParamValue : sim.params[selectedParam];

  const faultInfo = sim.activeFault ? VFD_FAULT_DESCRIPTIONS[sim.activeFault] : null;

  return (
    <section className="flex h-full flex-col gap-2.5 rounded-xl border border-slate-700 bg-slate-900/95 p-3 shadow-lg">
      {/* Cabeçalho da IHM */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
          <h2 className="font-mono text-xs font-bold tracking-wider text-slate-100 uppercase">
            IHM Inversor VFD
          </h2>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[9px]">
          <span
            className={`rounded border px-1.5 py-0.5 font-bold ${
              sim.params.P220 === 'LOCAL_IHM'
                ? 'border-emerald-500/60 bg-emerald-950/70 text-emerald-300'
                : 'border-sky-500/60 bg-sky-950/70 text-sky-300'
            }`}
          >
            {sim.params.P220 === 'LOCAL_IHM' ? 'LOC' : 'REM'}
          </span>
          <span
            className={`rounded border px-1.5 py-0.5 font-bold ${
              sim.activeDirection === 'FWD'
                ? 'border-amber-500/60 bg-amber-950/70 text-amber-300'
                : 'border-violet-500/60 bg-violet-950/70 text-violet-300'
            }`}
          >
            {sim.activeDirection}
          </span>
        </div>
      </div>

      {/* Display LED / 7 Segmentos */}
      <div
        className={`relative rounded-lg border-2 p-3 font-mono transition ${
          sim.activeFault
            ? 'border-rose-500 bg-rose-950/90 shadow-[inset_0_0_20px_rgba(244,63,94,0.3)]'
            : 'border-slate-700 bg-slate-950 shadow-[inset_0_0_20px_rgba(15,23,42,0.9)]'
        }`}
      >
        {sim.activeFault ? (
          <div className="flex flex-col items-center justify-center py-1 text-center">
            <div className="flex items-center gap-2 text-3xl font-black tracking-widest text-rose-400">
              <AlertTriangle className="h-7 w-7 animate-pulse" />
              {sim.activeFault}
            </div>
            <div className="mt-1 text-[11px] font-bold text-rose-200">
              {faultInfo?.title}
            </div>
            <div className="mt-0.5 text-[10px] text-rose-300/90">
              {faultInfo?.cause}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded bg-slate-900/70 px-1.5 py-1">
              <div className="text-[9px] text-slate-400">SAÍDA</div>
              <div className="text-xl font-black tracking-tight text-amber-400">
                {sim.outputFreqHz.toFixed(1)}
              </div>
              <div className="text-[9px] text-amber-300/80">Hz</div>
            </div>
            <div className="rounded bg-slate-900/70 px-1.5 py-1">
              <div className="text-[9px] text-slate-400">CORRENTE</div>
              <div className="text-xl font-black tracking-tight text-emerald-400">
                {sim.outputCurrentA.toFixed(1)}
              </div>
              <div className="text-[9px] text-emerald-300/80">A</div>
            </div>
            <div className="rounded bg-slate-900/70 px-1.5 py-1">
              <div className="text-[9px] text-slate-400">ROTAÇÃO</div>
              <div className="text-xl font-black tracking-tight text-sky-400">
                {sim.rpm}
              </div>
              <div className="text-[9px] text-sky-300/80">RPM</div>
            </div>
          </div>
        )}

        {/* Linha secundária do display */}
        <div className="mt-2 flex items-center justify-between border-t border-slate-800/90 pt-1.5 text-[10px] text-slate-400">
          <span>
            ALVO: <strong className="text-slate-200">{sim.targetFreqHz.toFixed(1)} Hz</strong>
          </span>
          <span>
            CC: <strong className="text-slate-200">{sim.dcBusVoltageV} V</strong>
          </span>
          <span>
            TEMP: <strong className={sim.motorTempC >= 75 ? 'text-rose-400' : 'text-slate-200'}>{sim.motorTempC.toFixed(0)}°C</strong>
          </span>
        </div>
      </div>

      {/* Teclado físico da IHM */}
      <div className="grid grid-cols-4 gap-1.5 font-mono text-[10px] font-bold">
        <button
          type="button"
          onClick={pressRun}
          className="flex flex-col items-center justify-center gap-0.5 rounded-lg border border-emerald-500/80 bg-emerald-700/35 py-2 text-emerald-200 transition hover:bg-emerald-600/50 active:scale-95"
        >
          <Play className="h-4 w-4" />
          RUN
        </button>
        <button
          type="button"
          onClick={pressStop}
          className="flex flex-col items-center justify-center gap-0.5 rounded-lg border border-rose-500/80 bg-rose-700/35 py-2 text-rose-200 transition hover:bg-rose-600/50 active:scale-95"
        >
          <Square className="h-4 w-4" />
          STOP
        </button>
        <button
          type="button"
          onClick={pressFwdRev}
          className="flex flex-col items-center justify-center gap-0.5 rounded-lg border border-violet-500/70 bg-violet-700/30 py-2 text-violet-200 transition hover:bg-violet-600/45 active:scale-95"
        >
          <RefreshCw className="h-4 w-4" />
          FWD/REV
        </button>
        <button
          type="button"
          onClick={pressReset}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-lg border py-2 transition active:scale-95 ${
            sim.activeFault
              ? 'animate-pulse border-amber-400 bg-amber-600/50 text-amber-100 hover:bg-amber-500/60'
              : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <RotateCcw className="h-4 w-4" />
          RESET
        </button>

        <button
          type="button"
          onClick={() => adjustFreqOrDraft(1)}
          className="flex items-center justify-center gap-1 rounded-lg border border-slate-600 bg-slate-800 py-1.5 text-slate-100 hover:bg-slate-700 active:scale-95"
        >
          <ArrowUp className="h-3.5 w-3.5 text-amber-400" />
          ▲
        </button>
        <button
          type="button"
          onClick={() => adjustFreqOrDraft(-1)}
          className="flex items-center justify-center gap-1 rounded-lg border border-slate-600 bg-slate-800 py-1.5 text-slate-100 hover:bg-slate-700 active:scale-95"
        >
          <ArrowDown className="h-3.5 w-3.5 text-sky-400" />
          ▼
        </button>
        <button
          type="button"
          onClick={() => setIhmMode(ihmMode === 'MONITOR' ? 'PARAM' : 'MONITOR')}
          className="rounded-lg border border-slate-600 bg-slate-800 py-1.5 text-slate-200 hover:bg-slate-700"
        >
          {ihmMode === 'MONITOR' ? 'MENU P' : 'MON'}
        </button>
        <button
          type="button"
          onClick={confirmParam}
          className={`flex items-center justify-center gap-1 rounded-lg border py-1.5 transition active:scale-95 ${
            draftParamValue !== null
              ? 'border-amber-400 bg-amber-600/45 text-amber-100'
              : 'border-slate-700 bg-slate-800/80 text-slate-400 hover:bg-slate-700'
          }`}
        >
          <Check className="h-3.5 w-3.5" />
          SET
        </button>
      </div>

      {/* Menu de Parametrização Pxxx */}
      <div className="flex min-h-0 flex-1 flex-col gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-2">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold text-amber-400 uppercase">
            Parâmetros Pxxx
          </span>
          <span className="font-mono text-[9px] text-slate-400">
            {level.options.allowParamsEdit
              ? `Editáveis: ${visibleMeta.length}`
              : 'Somente leitura'}
          </span>
        </div>

        {level.options.allowParamsEdit ? (
          <>
            <div className="flex flex-wrap gap-1">
              {visibleMeta.map((meta) => {
                const isSel = meta.code === selectedParam;
                return (
                  <button
                    key={meta.code}
                    type="button"
                    onClick={() => selectParam(meta.code)}
                    className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold transition ${
                      isSel
                        ? 'border-amber-400 bg-amber-600/35 text-amber-100'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {meta.code}
                  </button>
                );
              })}
            </div>

            {/* Editor do parâmetro selecionado */}
            <div className="rounded border border-slate-800 bg-slate-900/90 p-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-amber-300">
                  {selectedMeta.code} — {selectedMeta.label}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  Atual: <strong className="text-slate-100">{String(sim.params[selectedParam])}{selectedMeta.unit ? ` ${selectedMeta.unit}` : ''}</strong>
                </span>
              </div>
              <p className="mt-0.5 text-[10px] text-slate-400">{selectedMeta.description}</p>

              <div className="mt-2 flex items-center gap-2">
                {selectedMeta.kind === 'number' ? (
                  <input
                    type="number"
                    min={selectedMeta.min}
                    max={selectedMeta.max}
                    step={selectedMeta.step}
                    value={Number(currentParamValue)}
                    onChange={(e) => setDraftParamValue(Number(e.target.value))}
                    className="w-full rounded border border-slate-600 bg-slate-950 px-2 py-1 font-mono text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                  />
                ) : (
                  <select
                    value={String(currentParamValue)}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const parsed =
                        selectedParam === 'P400' ? Number(raw) : raw;
                      setDraftParamValue(parsed);
                    }}
                    className="w-full rounded border border-slate-600 bg-slate-950 px-2 py-1 font-mono text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                  >
                    {(selectedMeta.options ?? []).map((opt) => (
                      <option key={String(opt)} value={String(opt)}>
                        {String(opt)}{selectedMeta.unit ? ` ${selectedMeta.unit}` : ''}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const valToSave =
                      draftParamValue !== null ? draftParamValue : sim.params[selectedParam];
                    setParameterValue(
                      selectedParam as VfdParameterCode,
                      valToSave as VfdParameters[VfdParameterCode]
                    );
                    setDraftParamValue(null);
                  }}
                  className="shrink-0 rounded border border-amber-400 bg-amber-600 px-2.5 py-1 font-mono text-[10px] font-bold text-slate-950 hover:bg-amber-500"
                >
                  SET/ENTER
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-1 font-mono text-[10px] text-slate-300">
            <div className="rounded bg-slate-900 px-2 py-1">P100: {sim.params.P100.toFixed(1)}s</div>
            <div className="rounded bg-slate-900 px-2 py-1">P101: {sim.params.P101.toFixed(1)}s</div>
            <div className="rounded bg-slate-900 px-2 py-1">P133: {sim.params.P133} Hz</div>
            <div className="rounded bg-slate-900 px-2 py-1">P134: {sim.params.P134} Hz</div>
            <div className="rounded bg-slate-900 px-2 py-1">P400: {sim.params.P400} V</div>
            <div className="rounded bg-slate-900 px-2 py-1">P401: {sim.params.P401.toFixed(1)} A</div>
          </div>
        )}
      </div>
    </section>
  );
}
