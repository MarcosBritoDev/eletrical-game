import { Fan, Lightbulb, PlugZap, Sliders, Wrench, Zap } from 'lucide-react';
import { useVfdStore } from '../useVfdStore';

export function VfdTerminalsBar() {
  const level = useVfdStore((s) => s.level);
  const sim = useVfdStore((s) => s.sim);

  const toggleDigitalInput = useVfdStore((s) => s.toggleDigitalInput);
  const setAi1Voltage = useVfdStore((s) => s.setAi1Voltage);
  const setAi2Current = useVfdStore((s) => s.setAi2Current);
  const setRelayMode = useVfdStore((s) => s.setRelayMode);

  const restoreGridVoltage = useVfdStore((s) => s.restoreGridVoltage);
  const restoreMissingPhase = useVfdStore((s) => s.restoreMissingPhase);
  const serviceCoolingFilter = useVfdStore((s) => s.serviceCoolingFilter);
  const replaceFaultyMotor = useVfdStore((s) => s.replaceFaultyMotor);

  const opts = level.options;
  const showAny = opts.showControlTerminals || opts.showMaintenanceActions;
  if (!showAny) {
    return null;
  }

  return (
    <section className="flex flex-col gap-2.5 rounded-xl border border-slate-700 bg-slate-900/95 p-3 shadow-lg">
      {opts.showControlTerminals && (
        <>
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-emerald-400" />
              <h2 className="font-mono text-xs font-bold tracking-wider text-slate-100 uppercase">
                Bornes de Controle
              </h2>
            </div>
            <span className="font-mono text-[9px] text-slate-400">
              P220={sim.params.P220 === 'REMOTE_DI' ? 'REM' : 'LOC'} • P264={sim.params.P264}
            </span>
          </div>

          {/* Entradas Digitais DI1–DI4 */}
          <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => toggleDigitalInput('DI1')}
              className={`flex items-center justify-between rounded-lg border px-2.5 py-2 font-bold transition ${
                sim.di.DI1
                  ? 'border-emerald-400 bg-emerald-600/35 text-emerald-100'
                  : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500'
              }`}
            >
              <span className="truncate">{opts.di1Label ?? 'DI1 — RUN/STOP'}</span>
              <span className={`ml-1 rounded px-1 text-[9px] ${sim.di.DI1 ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                {sim.di.DI1 ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleDigitalInput('DI2')}
              className={`flex items-center justify-between rounded-lg border px-2.5 py-2 font-bold transition ${
                sim.di.DI2
                  ? 'border-sky-400 bg-sky-600/35 text-sky-100'
                  : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500'
              }`}
            >
              <span className="truncate">{opts.di2Label ?? `DI2 — ${sim.params.P264}`}</span>
              <span className={`ml-1 rounded px-1 text-[9px] ${sim.di.DI2 ? 'bg-sky-400 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                {sim.di.DI2 ? 'ON' : 'OFF'}
              </span>
            </button>

            {opts.showDi3 && (
              <button
                type="button"
                onClick={() => toggleDigitalInput('DI3')}
                className={`flex items-center justify-between rounded-lg border px-2.5 py-2 font-bold transition ${
                  sim.di.DI3
                    ? 'border-violet-400 bg-violet-600/35 text-violet-100'
                    : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500'
                }`}
              >
                <span className="truncate">{opts.di3Label ?? 'DI3 — MS2'}</span>
                <span className={`ml-1 rounded px-1 text-[9px] ${sim.di.DI3 ? 'bg-violet-400 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                  {sim.di.DI3 ? 'ON' : 'OFF'}
                </span>
              </button>
            )}

            {opts.showDi4 && (
              <button
                type="button"
                onClick={() => toggleDigitalInput('DI4')}
                className={`flex items-center justify-between rounded-lg border px-2.5 py-2 font-bold transition ${
                  sim.di.DI4
                    ? 'border-amber-400 bg-amber-600/35 text-amber-100'
                    : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500'
                }`}
              >
                <span className="truncate">{opts.di4Label ?? 'DI4'}</span>
                <span className={`ml-1 rounded px-1 text-[9px] ${sim.di.DI4 ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                  {sim.di.DI4 ? 'ON' : 'OFF'}
                </span>
              </button>
            )}
          </div>

          {/* Entrada Analógica AI1 (0–10 V) */}
          {opts.showAi1 && (
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 font-mono text-[10px]">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-cyan-300">{opts.ai1Label ?? 'AI1 (0–10 V)'}</span>
                <span className="font-bold text-slate-100">{sim.ai.AI1.toFixed(1)} V</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={sim.ai.AI1}
                onChange={(e) => setAi1Voltage(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>
          )}

          {/* Entrada Analógica AI2 (4–20 mA) */}
          {opts.showAi2 && (
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 font-mono text-[10px]">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-emerald-300">{opts.ai2Label ?? 'AI2 (4–20 mA)'}</span>
                <span className="font-bold text-slate-100">{sim.ai.AI2.toFixed(1)} mA</span>
              </div>
              <input
                type="range"
                min={4}
                max={20}
                step={0.5}
                value={sim.ai.AI2}
                onChange={(e) => setAi2Current(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>
          )}

          {/* Saída a Relé RL1 + Sinaleiro H1 */}
          {opts.showRelayControl && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-2 font-mono text-[10px]">
              <div className="flex items-center gap-2">
                <Lightbulb
                  className={`h-4 w-4 ${
                    sim.relay.active
                      ? sim.relay.mode === 'FAULT'
                        ? 'text-rose-400'
                        : 'text-emerald-400'
                      : 'text-slate-600'
                  }`}
                />
                <span>
                  H1 ({sim.relay.mode}): <strong>{sim.relay.active ? 'ACESO' : 'APAGADO'}</strong>
                </span>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setRelayMode('RUNNING')}
                  className={`rounded border px-2 py-0.5 text-[9px] font-bold ${
                    sim.relay.mode === 'RUNNING'
                      ? 'border-emerald-400 bg-emerald-700/40 text-emerald-100'
                      : 'border-slate-700 bg-slate-800 text-slate-400'
                  }`}
                >
                  RUNNING
                </button>
                <button
                  type="button"
                  onClick={() => setRelayMode('FAULT')}
                  className={`rounded border px-2 py-0.5 text-[9px] font-bold ${
                    sim.relay.mode === 'FAULT'
                      ? 'border-rose-400 bg-rose-700/40 text-rose-100'
                      : 'border-slate-700 bg-slate-800 text-slate-400'
                  }`}
                >
                  FAULT
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Ações de Manutenção (Módulo 4) */}
      {opts.showMaintenanceActions && (
        <div className="space-y-1.5 border-t border-slate-800 pt-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-amber-400 uppercase">
            <Wrench className="h-3.5 w-3.5" />
            Ações de Manutenção em Campo
          </div>
          <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
            <button
              type="button"
              onClick={restoreGridVoltage}
              className="flex items-center gap-1.5 rounded border border-sky-600/70 bg-sky-950/50 px-2 py-1.5 text-sky-200 hover:bg-sky-900/60"
            >
              <Zap className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              Restaurar Rede ({sim.env.nominalGridVoltageV}V)
            </button>
            <button
              type="button"
              onClick={restoreMissingPhase}
              className="flex items-center gap-1.5 rounded border border-violet-600/70 bg-violet-950/50 px-2 py-1.5 text-violet-200 hover:bg-violet-900/60"
            >
              <PlugZap className="h-3.5 w-3.5 shrink-0 text-violet-400" />
              Restaurar Fase R/S/T
            </button>
            <button
              type="button"
              onClick={serviceCoolingFilter}
              className="flex items-center gap-1.5 rounded border border-emerald-600/70 bg-emerald-950/50 px-2 py-1.5 text-emerald-200 hover:bg-emerald-900/60"
            >
              <Fan className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              Limpar Filtro / Vent.
            </button>
            <button
              type="button"
              onClick={replaceFaultyMotor}
              className="flex items-center gap-1.5 rounded border border-amber-600/70 bg-amber-950/50 px-2 py-1.5 text-amber-200 hover:bg-amber-900/60"
            >
              <Wrench className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              Substituir Motor/Cabo
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
