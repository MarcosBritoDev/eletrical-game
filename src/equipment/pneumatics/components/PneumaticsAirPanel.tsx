import { AlertTriangle, Gauge, Hand, Power, Wind } from 'lucide-react';
import { usePneumaticsStore } from '../usePneumaticsStore';

export function PneumaticsAirPanel() {
  const sim = usePneumaticsStore((s) => s.sim);
  const toggleAirMain = usePneumaticsStore((s) => s.toggleAirMain);
  const setFrlBar = usePneumaticsStore((s) => s.setFrlBar);
  const setFlowPct = usePneumaticsStore((s) => s.setFlowPct);
  const setValveOverride = usePneumaticsStore((s) => s.setValveOverride);

  const isPressurized = sim.airMainOn && sim.lineBar >= 3.0;
  const gaugeAngle = -120 + (Math.min(8, Math.max(0, sim.lineBar)) / 8) * 240;

  return (
    <section className="flex flex-col gap-2.5 rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
      {/* Linha de preparação: Compressor + FRL + Manômetro */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/80 p-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleAirMain}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 font-mono text-[10px] font-bold transition ${
              sim.airMainOn
                ? 'border-cyan-400 bg-cyan-600 text-white'
                : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-cyan-500'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            {sim.airMainOn ? 'Ar: ABERTO' : 'Abrir Rede de Ar'}
          </button>

          <div className="min-w-[155px] font-mono text-[10px]">
            <div className="mb-1 flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1">
                <Gauge className="h-3 w-3 text-cyan-400" />
                Regulador FRL
              </span>
              <span className="font-bold text-cyan-300">{sim.frlBar.toFixed(1)} bar</span>
            </div>
            <input
              type="range"
              min={0}
              max={8}
              step={0.1}
              value={sim.frlBar}
              onChange={(e) => setFrlBar(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-cyan-400"
            />
          </div>
        </div>

        {/* Manômetro analógico compacto */}
        <div className="flex items-center gap-2.5">
          <div className="relative h-14 w-14">
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <circle cx="50" cy="50" r="44" fill="#0f172a" stroke="#334155" strokeWidth="5" />
              <path d="M 18 70 A 38 38 0 1 1 82 70" fill="none" stroke="#1e293b" strokeWidth="6" />
              <path d="M 65 20 A 38 38 0 0 1 84 62" fill="none" stroke="#06b6d4" strokeWidth="6" />
              <g transform={`rotate(${gaugeAngle} 50 50)`}>
                <line x1="50" y1="50" x2="50" y2="18" stroke="#f97316" strokeWidth="4" strokeLinecap="round" />
              </g>
              <circle cx="50" cy="50" r="5" fill="#e2e8f0" />
            </svg>
          </div>
          <div className="font-mono text-[10px]">
            <div className="text-[9px] text-slate-500 uppercase">Linha Efetiva</div>
            <div
              className={`text-base font-bold ${
                isPressurized ? 'text-cyan-300' : 'text-rose-400'
              }`}
            >
              {sim.lineBar.toFixed(1)} bar
            </div>
          </div>
        </div>
      </div>

      {/* Cilindros + Válvulas */}
      <div className="space-y-3">
        {sim.cylinders.map((cyl) => {
          const valve = sim.valves.find((v) => v.cylinderId === cyl.id);
          const pistonPx = Math.round(cyl.position * 100);
          return (
            <div
              key={cyl.id}
              className="rounded-lg border border-slate-800 bg-slate-950/75 p-3"
            >
              {/* Cabeçalho do atuador */}
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-sky-700 px-1.5 py-0.5 font-bold text-white">
                    {cyl.id}
                  </span>
                  <span className="font-bold text-slate-200">{cyl.label}</span>
                  <span className="text-[9px] text-slate-400">
                    ({cyl.type === 'SINGLE_ACTING' ? 'Simples Ação' : 'Dupla Ação'})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded border px-1.5 py-0.5 font-bold ${
                      cyl.sensorRetractedActive
                        ? 'border-emerald-400 bg-emerald-950 text-emerald-300'
                        : 'border-slate-700 bg-slate-900 text-slate-500'
                    }`}
                  >
                    {cyl.sensorRetractedId} {cyl.sensorRetractedActive ? 'ON' : 'OFF'}
                  </span>
                  <span
                    className={`rounded border px-1.5 py-0.5 font-bold ${
                      cyl.sensorExtendedActive
                        ? 'border-emerald-400 bg-emerald-950 text-emerald-300'
                        : 'border-slate-700 bg-slate-900 text-slate-500'
                    }`}
                  >
                    {cyl.sensorExtendedId} {cyl.sensorExtendedActive ? 'ON' : 'OFF'}
                  </span>
                </div>
              </div>

              {cyl.hoseDisconnected && (
                <div className="mb-2 flex items-center gap-1.5 rounded border border-rose-500/80 bg-rose-950/60 px-2 py-1 font-mono text-[10px] text-rose-200">
                  <Wind className="h-3.5 w-3.5 animate-pulse text-rose-400" />
                  VAZAMENTO! Mangueira solta — pressão caiu na linha!
                </div>
              )}

              {/* Desenho animado do cilindro */}
              <div className="relative mb-2.5 flex items-center gap-3">
                <div className="relative h-14 w-full max-w-[340px] overflow-hidden rounded border-2 border-slate-600 bg-slate-900">
                  {/* Câmara esquerda (avanço) */}
                  <div
                    className={`absolute inset-y-0 left-0 transition-all duration-75 ${
                      valve?.actuated && isPressurized && !cyl.hoseDisconnected
                        ? 'bg-cyan-500/35'
                        : 'bg-slate-800/40'
                    }`}
                    style={{ width: `${Math.max(4, pistonPx * 0.72)}%` }}
                  />
                  {/* Êmbolo */}
                  <div
                    className="absolute inset-y-1 w-4 rounded-sm border border-slate-300 bg-slate-400 shadow transition-all duration-75"
                    style={{ left: `calc(${pistonPx * 0.72}% )` }}
                  />
                  {/* Haste */}
                  <div
                    className="absolute top-1/2 h-3 -translate-y-1/2 rounded-r bg-slate-200 transition-all duration-75"
                    style={{
                      left: `calc(${pistonPx * 0.72}% + 16px)`,
                      width: '32%',
                    }}
                  />
                  <div className="absolute right-2 bottom-1 font-mono text-[9px] font-bold text-slate-300">
                    {pistonPx}%
                  </div>
                </div>

                {/* Reguladoras de fluxo */}
                <div className="grid min-w-[170px] flex-1 grid-cols-1 gap-1 font-mono text-[9px]">
                  <label className="flex flex-col text-slate-400">
                    <span>Fluxo Avanço: <strong className="text-cyan-300">{cyl.flowExtendPct}%</strong></span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={cyl.flowExtendPct}
                      onChange={(e) => setFlowPct(cyl.id, 'extend', Number(e.target.value))}
                      className="h-1 accent-cyan-400"
                    />
                  </label>
                  <label className="flex flex-col text-slate-400">
                    <span>Fluxo Recuo: <strong className="text-sky-300">{cyl.flowRetractPct}%</strong></span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={cyl.flowRetractPct}
                      onChange={(e) => setFlowPct(cyl.id, 'retract', Number(e.target.value))}
                      className="h-1 accent-sky-400"
                    />
                  </label>
                </div>
              </div>

              {/* Válvula direcional ISO 1219 */}
              {valve && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800 bg-slate-900/80 px-2.5 py-2 font-mono text-[10px]">
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-cyan-600/60 bg-cyan-950/70 px-1.5 py-0.5 font-bold text-cyan-300">
                      {valve.type === '3_2_NF'
                        ? '3/2 NF'
                        : valve.type === '5_2_MONO'
                          ? '5/2 Mono'
                          : '5/2 Biestável'}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                        valve.extendEnergized
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {valve.extendSolenoid} {valve.extendEnergized ? '24V' : '0V'}
                    </span>
                    {valve.retractSolenoid && (
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                          valve.retractEnergized
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {valve.retractSolenoid} {valve.retractEnergized ? '24V' : '0V'}
                      </span>
                    )}
                    <span className="text-[9px] text-slate-400">
                      Estado: <strong className={valve.actuated ? 'text-cyan-300' : 'text-slate-300'}>
                        {valve.actuated ? 'AVANÇO' : 'RECUO'}
                      </strong>
                    </span>
                    {valve.stuck && (
                      <span className="flex items-center gap-0.5 text-[9px] font-bold text-rose-400">
                        <AlertTriangle className="h-3 w-3" />
                        TRAVADA
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onPointerDown={() => setValveOverride(valve.id, true)}
                    onPointerUp={() => setValveOverride(valve.id, false)}
                    onPointerLeave={() => setValveOverride(valve.id, false)}
                    className={`flex items-center gap-1 rounded border px-2.5 py-1 text-[10px] font-bold select-none transition ${
                      valve.overridePressed
                        ? 'border-amber-400 bg-amber-600 text-white'
                        : 'border-slate-600 bg-slate-800 text-slate-200 hover:border-amber-400'
                    }`}
                  >
                    <Hand className="h-3 w-3" />
                    Override Manual
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
