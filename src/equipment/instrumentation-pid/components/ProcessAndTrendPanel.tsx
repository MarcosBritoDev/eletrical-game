import { Activity, AlertTriangle, Flame, Gauge, Waves } from 'lucide-react';
import { clamp } from '../solver';
import { usePidStore } from '../usePidStore';

function buildPolyline(
  points: readonly number[],
  minY: number,
  maxY: number,
  width: number,
  height: number
): string {
  if (points.length === 0) return '';
  const span = Math.max(1e-6, maxY - minY);
  const stepX = points.length > 1 ? width / (points.length - 1) : 0;
  return points
    .map((val, i) => {
      const x = i * stepX;
      const norm = clamp((val - minY) / span, 0, 1);
      const y = height - norm * height;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function ProcessAndTrendPanel() {
  const sim = usePidStore((s) => s.sim);
  const { process, transmitter, pid, measurements, history, mv, truePv } = sim;

  const pctTrue = clamp(
    ((truePv - process.minPv) / Math.max(1e-6, process.maxPv - process.minPv)) * 100,
    0,
    100
  );
  const isAlarm = measurements.loopFault === 'OPEN_LOOP_NAMUR_NE43';

  const chartW = 540;
  const chartH = 155;
  const spPoints = buildPolyline(
    history.map((h) => h.sp),
    process.minPv,
    process.maxPv,
    chartW,
    chartH
  );
  const pvPoints = buildPolyline(
    history.map((h) => h.pv),
    process.minPv,
    process.maxPv,
    chartW,
    chartH
  );
  const mvPoints = buildPolyline(
    history.map((h) => h.mv),
    0,
    100,
    chartW,
    chartH
  );

  const ProcessIcon =
    process.kind === 'FURNACE_TEMP'
      ? Flame
      : process.kind === 'PRESSURE_VESSEL'
        ? Gauge
        : Waves;

  const processLabel =
    process.kind === 'FURNACE_TEMP'
      ? 'FORNO INDUSTRIAL'
      : process.kind === 'PRESSURE_VESSEL'
        ? 'VASO DE PRESSÃO'
        : 'TANQUE DE NÍVEL';

  return (
    <div className="flex flex-col gap-2.5">
      {/* Cartão visual do processo */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-3">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ProcessIcon className="h-4 w-4 text-lime-400" />
            <h2 className="font-mono text-xs font-bold tracking-wider text-slate-200">
              {processLabel}
            </h2>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px]">
            <span className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-slate-300">
              {transmitter.signalType}
            </span>
            {process.disturbanceActive && (
              <span className="flex items-center gap-1 rounded border border-amber-500/70 bg-amber-950/70 px-2 py-0.5 text-amber-200">
                <AlertTriangle className="h-3 w-3" />
                DISTÚRBIO ATIVO
              </span>
            )}
            {isAlarm && (
              <span className="flex items-center gap-1 rounded border border-rose-500/80 bg-rose-950/80 px-2 py-0.5 text-rose-200">
                <AlertTriangle className="h-3 w-3" />
                NAMUR NE43 (&lt;3.8 mA)
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-[190px_1fr]">
          {/* Representação gráfica do tanque/forno/vaso */}
          <div className="flex flex-col items-center justify-center rounded-lg border border-slate-800 bg-slate-950/80 p-3">
            <div className="relative h-36 w-28 overflow-hidden rounded-b-xl rounded-t-md border-2 border-slate-600 bg-slate-900">
              {/* Marcação tracejada do SP */}
              <div
                className="absolute inset-x-0 z-10 border-t-2 border-dashed border-sky-400"
                style={{
                  bottom: `${clamp(
                    ((pid.sp - process.minPv) / Math.max(1e-6, process.maxPv - process.minPv)) * 100,
                    0,
                    100
                  )}%`,
                }}
              />
              {/* Preenchimento do processo */}
              <div
                className={`absolute inset-x-0 bottom-0 transition-all duration-200 ${
                  process.kind === 'FURNACE_TEMP'
                    ? 'bg-gradient-to-t from-orange-600 via-amber-500 to-yellow-400'
                    : process.kind === 'PRESSURE_VESSEL'
                      ? 'bg-gradient-to-t from-indigo-700 via-sky-500 to-cyan-300'
                      : 'bg-gradient-to-t from-emerald-700 via-teal-500 to-cyan-300'
                }`}
                style={{ height: `${pctTrue}%`, opacity: 0.85 }}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
                <span className="rounded bg-slate-950/75 px-1.5 py-0.5 text-sm font-bold text-white shadow">
                  {truePv.toFixed(1)} {process.unit}
                </span>
                <span className="mt-1 rounded bg-slate-950/60 px-1 text-[9px] text-slate-300">
                  REAL
                </span>
              </div>
            </div>
            <div className="mt-2 font-mono text-[10px] text-slate-400">
              Escala: {process.minPv}–{process.maxPv} {process.unit}
            </div>
          </div>

          {/* KPIs + Válvula Proporcional + Transmissor */}
          <div className="flex flex-col justify-between gap-2.5">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-sky-800/60 bg-sky-950/30 p-2">
                <div className="font-mono text-[9px] font-bold text-sky-300">SP (ALVO)</div>
                <div className="font-mono text-lg font-bold text-sky-100">
                  {pid.sp.toFixed(1)}
                  <span className="ml-1 text-[10px] text-sky-300">{process.unit}</span>
                </div>
              </div>
              <div
                className={`rounded-lg border p-2 ${
                  isAlarm
                    ? 'border-rose-600/80 bg-rose-950/40'
                    : 'border-emerald-800/60 bg-emerald-950/30'
                }`}
              >
                <div className="font-mono text-[9px] font-bold text-emerald-300">
                  PV (DISPLAY CLP)
                </div>
                <div
                  className={`font-mono text-lg font-bold ${
                    isAlarm ? 'text-rose-200' : 'text-emerald-100'
                  }`}
                >
                  {isAlarm ? 'ERR' : measurements.displayedPv.toFixed(1)}
                  <span className="ml-1 text-[10px] text-emerald-300">
                    {isAlarm ? 'mA' : process.unit}
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-amber-800/60 bg-amber-950/30 p-2">
                <div className="font-mono text-[9px] font-bold text-amber-300">
                  MV (VÁLVULA)
                </div>
                <div className="font-mono text-lg font-bold text-amber-100">
                  {mv.toFixed(1)}
                  <span className="ml-1 text-[10px] text-amber-300">%</span>
                </div>
              </div>
            </div>

            {/* Barra do atuador proporcional */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
              <div className="mb-1 flex items-center justify-between font-mono text-[10px]">
                <span className="text-slate-300">
                  Atuador Proporcional ({pid.useDigitalMode ? 'ON/OFF Digital' : '4–20 mA Contínuo'})
                </span>
                <span className="font-bold text-amber-300">{mv.toFixed(0)}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-150"
                  style={{ width: `${clamp(mv, 0, 100)}%` }}
                />
              </div>
            </div>

            {/* Resumo elétrico do transmissor */}
            <div className="grid grid-cols-2 gap-2 font-mono text-[10px] sm:grid-cols-4">
              <div className="rounded border border-slate-800 bg-slate-950/70 px-2 py-1.5">
                <span className="block text-[9px] text-slate-400">LOOP mA</span>
                <span className={isAlarm ? 'font-bold text-rose-400' : 'font-bold text-cyan-300'}>
                  {measurements.loopCurrentMa.toFixed(2)} mA
                </span>
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/70 px-2 py-1.5">
                <span className="block text-[9px] text-slate-400">TENSÃO</span>
                <span className="font-bold text-sky-300">{measurements.voltageVdc.toFixed(2)} V</span>
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/70 px-2 py-1.5">
                <span className="block text-[9px] text-slate-400">PT100</span>
                <span className="font-bold text-lime-300">{measurements.pt100Ohm.toFixed(1)} Ω</span>
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/70 px-2 py-1.5">
                <span className="block text-[9px] text-slate-400">TERMOPAR K</span>
                <span
                  className={
                    measurements.thermocoupleMv < 0
                      ? 'font-bold text-rose-400'
                      : 'font-bold text-orange-300'
                  }
                >
                  {measurements.thermocoupleMv.toFixed(2)} mV
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gráfico em tempo real */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-400" />
            <h2 className="font-mono text-xs font-bold tracking-wider text-slate-200">
              GRÁFICO EM TEMPO REAL (PID)
            </h2>
          </div>
          <div className="flex items-center gap-3 font-mono text-[10px]">
            <span className="flex items-center gap-1 text-sky-300">
              <span className="inline-block h-0.5 w-3 border-t-2 border-dashed border-sky-400" />
              SP ({pid.sp.toFixed(1)})
            </span>
            <span className="flex items-center gap-1 text-emerald-300">
              <span className="inline-block h-0.5 w-3 bg-emerald-400" />
              PV ({measurements.displayedPv.toFixed(1)})
            </span>
            <span className="flex items-center gap-1 text-amber-300">
              <span className="inline-block h-0.5 w-3 bg-amber-400" />
              MV ({mv.toFixed(0)}%)
            </span>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950 p-2">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="h-40 w-full"
            preserveAspectRatio="none"
          >
            {/* Grade horizontal */}
            {[0.25, 0.5, 0.75].map((ratio) => (
              <line
                key={ratio}
                x1={0}
                y1={chartH * ratio}
                x2={chartW}
                y2={chartH * ratio}
                stroke="#1e293b"
                strokeWidth="1"
              />
            ))}
            {/* MV (âmbar) */}
            {mvPoints && (
              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth="1.8"
                strokeOpacity="0.85"
                points={mvPoints}
              />
            )}
            {/* SP (tracejado azul) */}
            {spPoints && (
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.8"
                strokeDasharray="6 4"
                points={spPoints}
              />
            )}
            {/* PV (verde) */}
            {pvPoints && (
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="2.4"
                points={pvPoints}
              />
            )}
          </svg>
        </div>
      </section>
    </div>
  );
}
