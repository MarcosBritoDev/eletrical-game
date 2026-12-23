import { Activity, Cpu, Gauge, Thermometer } from 'lucide-react';
import { useVfdStore } from '../useVfdStore';

export function VfdMotorVisual() {
  const sim = useVfdStore((s) => s.sim);
  const showPlcBanner = useVfdStore((s) => s.level.options.showPlcBanner);

  const isRunning = sim.outputFreqHz > 0.3 && !sim.activeFault;
  const spinDurationSec = isRunning
    ? Math.max(0.18, 2.8 / Math.max(0.25, sim.outputFreqHz / 60))
    : 0;
  const freqPct = Math.min(100, Math.round((sim.outputFreqHz / Math.max(60, sim.params.P134)) * 100));
  const currentRatio = sim.outputCurrentA / Math.max(1, sim.env.motorPlate.nominalCurrentA);

  return (
    <section className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-700 bg-slate-900/95 p-3 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
        <div className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-sky-400" />
          <h2 className="font-mono text-xs font-bold tracking-wider text-slate-100 uppercase">
            Motor Trifásico M1
          </h2>
        </div>
        <span
          className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold ${
            sim.activeFault
              ? 'border-rose-500/80 bg-rose-950/80 text-rose-300'
              : isRunning
                ? 'border-emerald-500/80 bg-emerald-950/80 text-emerald-300'
                : 'border-slate-700 bg-slate-800 text-slate-400'
          }`}
        >
          {sim.activeFault ? `FALHA ${sim.activeFault}` : isRunning ? `GIRANDO ${sim.activeDirection}` : 'PARADO'}
        </span>
      </div>

      {showPlcBanner && (
        <div className="flex items-center gap-2 rounded border border-violet-600/70 bg-violet-950/45 px-2.5 py-1.5 font-mono text-[10px] text-violet-200">
          <Cpu className="h-3.5 w-3.5 shrink-0 text-violet-400" />
          Integração ativa: saídas do CLP alimentam DI1, DI2 e AI1 (0–10 V).
        </div>
      )}

      {/* Rotor animado + corpo do motor */}
      <div className="flex flex-col items-center justify-center rounded-lg border border-slate-800 bg-slate-950/80 py-4">
        <svg viewBox="0 0 180 120" className="h-28 w-44">
          {/* Base do motor */}
          <rect x="28" y="96" width="124" height="10" rx="2" fill="#334155" />
          <rect x="42" y="88" width="18" height="8" fill="#475569" />
          <rect x="120" y="88" width="18" height="8" fill="#475569" />

          {/* Carcaça aletada */}
          <circle cx="90" cy="54" r="40" fill="#1e293b" stroke={sim.activeFault ? '#f43f5e' : isRunning ? '#10b981' : '#64748b'} strokeWidth="3.5" />
          <circle cx="90" cy="54" r="30" fill="#0f172a" stroke="#334155" strokeWidth="2" />

          {/* Eixo / pás girando proporcional à frequência */}
          <g
            style={
              isRunning
                ? {
                    transformOrigin: '90px 54px',
                    animation: `spin ${spinDurationSec}s linear infinite ${sim.activeDirection === 'REV' ? 'reverse' : 'normal'}`,
                  }
                : undefined
            }
          >
            <line x1="90" y1="26" x2="90" y2="82" stroke={isRunning ? '#38bdf8' : '#475569'} strokeWidth="5" strokeLinecap="round" />
            <line x1="62" y1="54" x2="118" y2="54" stroke={isRunning ? '#fbbf24' : '#475569'} strokeWidth="5" strokeLinecap="round" />
            <circle cx="90" cy="54" r="9" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
            <circle cx="90" cy="29" r="3" fill={isRunning ? '#38bdf8' : '#64748b'} />
          </g>

          {/* Indicador de sentido */}
          <text x="90" y="116" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
            {isRunning ? `${sim.rpm} RPM • ${sim.activeDirection}` : '0 RPM • INÉRCIA'}
          </text>
        </svg>

        {/* Barra visual de velocidade */}
        <div className="mt-2 w-4/5 space-y-1">
          <div className="flex justify-between font-mono text-[9px] text-slate-400">
            <span>0 Hz</span>
            <span className="font-bold text-amber-300">{sim.outputFreqHz.toFixed(1)} Hz</span>
            <span>{sim.params.P134} Hz</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-150 ${
                sim.activeFault ? 'bg-rose-500' : 'bg-gradient-to-r from-sky-500 via-emerald-400 to-amber-400'
              }`}
              style={{ width: `${freqPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Placa do motor e telemetria */}
      <div className="space-y-1.5 font-mono text-[10px]">
        <div className="rounded border border-slate-700 bg-slate-950/90 px-2.5 py-1.5 text-center text-[10px] text-amber-200">
          <span className="font-bold text-amber-400">PLACA: </span>
          {sim.env.motorPlate.label}
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded border border-slate-800 bg-slate-950/70 p-1.5">
            <div className="flex items-center justify-center gap-1 text-[9px] text-slate-400">
              <Activity className="h-3 w-3 text-emerald-400" />
              CARGA
            </div>
            <div className={`font-bold ${currentRatio > 1.15 ? 'text-rose-400' : 'text-emerald-300'}`}>
              {sim.outputCurrentA.toFixed(1)} A
            </div>
          </div>
          <div className="rounded border border-slate-800 bg-slate-950/70 p-1.5">
            <div className="text-[9px] text-slate-400">REDE CA</div>
            <div className={`font-bold ${sim.env.gridPhaseMissing || sim.env.gridVoltageV < sim.env.nominalGridVoltageV * 0.85 ? 'text-rose-400' : 'text-sky-300'}`}>
              {sim.env.gridPhaseMissing ? 'FALTA FASE' : `${sim.env.gridVoltageV} V`}
            </div>
          </div>
          <div className="rounded border border-slate-800 bg-slate-950/70 p-1.5">
            <div className="flex items-center justify-center gap-1 text-[9px] text-slate-400">
              <Thermometer className="h-3 w-3 text-amber-400" />
              TEMP
            </div>
            <div className={`font-bold ${sim.motorTempC >= 75 ? 'text-rose-400' : 'text-amber-300'}`}>
              {sim.motorTempC.toFixed(0)} °C
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
