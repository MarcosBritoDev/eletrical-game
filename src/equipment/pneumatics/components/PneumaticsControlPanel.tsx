import { Activity, Cpu, Gauge, Lightbulb, Wrench } from 'lucide-react';
import { PNEUMATICS_FAULT_LABELS, type PneumaticsFaultType } from '../types';
import { usePneumaticsStore } from '../usePneumaticsStore';

const DIAG_OPTIONS: PneumaticsFaultType[] = [
  'LOW_PRESSURE',
  'BURNED_SOLENOID',
  'STUCK_VALVE',
  'DISCONNECTED_HOSE',
  'DEAD_MAGNETIC_SENSOR',
];

export function PneumaticsControlPanel() {
  const sim = usePneumaticsStore((s) => s.sim);
  const level = usePneumaticsStore((s) => s.level);
  const diagMode = usePneumaticsStore((s) => s.diagMode);

  const setDiagMode = usePneumaticsStore((s) => s.setDiagMode);
  const setButtonPressed = usePneumaticsStore((s) => s.setButtonPressed);
  const toggleWire = usePneumaticsStore((s) => s.toggleWire);
  const togglePlcOutput = usePneumaticsStore((s) => s.togglePlcOutput);
  const measureTarget = usePneumaticsStore((s) => s.measureTarget);
  const repairFault = usePneumaticsStore((s) => s.repairFault);
  const submitDiagnosis = usePneumaticsStore((s) => s.submitDiagnosis);

  const last = sim.lastMeasurement;
  const cylA = sim.cylinders[0];

  return (
    <aside className="flex flex-col gap-2">
      {/* Comando 24 Vcc */}
      <section className="rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
        <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
          <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-200 uppercase">
            <Activity className="h-3.5 w-3.5 text-amber-400" />
            Comando 24 Vcc
          </span>
          <span className="font-mono text-[9px] text-slate-400">
            K1: {sim.k1Latched ? 'ON' : 'OFF'} • Ciclos: {sim.cyclesCompleted}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
          <button
            type="button"
            onPointerDown={() => setButtonPressed('S1', true)}
            onPointerUp={() => setButtonPressed('S1', false)}
            onPointerLeave={() => setButtonPressed('S1', false)}
            className={`rounded-lg border px-2 py-2.5 font-bold select-none ${
              sim.s1Pressed
                ? 'border-emerald-400 bg-emerald-600 text-white'
                : 'border-emerald-700 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/60'
            }`}
          >
            S1 (Liga)
          </button>
          <button
            type="button"
            onPointerDown={() => setButtonPressed('S2', true)}
            onPointerUp={() => setButtonPressed('S2', false)}
            onPointerLeave={() => setButtonPressed('S2', false)}
            className={`rounded-lg border px-2 py-2.5 font-bold select-none ${
              sim.s2Pressed
                ? 'border-sky-400 bg-sky-600 text-white'
                : 'border-sky-700 bg-sky-950/60 text-sky-200 hover:bg-sky-900/60'
            }`}
          >
            S2 (Aux)
          </button>
          <button
            type="button"
            onPointerDown={() => setButtonPressed('S0', true)}
            onPointerUp={() => setButtonPressed('S0', false)}
            onPointerLeave={() => setButtonPressed('S0', false)}
            className={`rounded-lg border px-2 py-2.5 font-bold select-none ${
              sim.s0Pressed
                ? 'border-rose-400 bg-rose-600 text-white'
                : 'border-rose-700 bg-rose-950/60 text-rose-200 hover:bg-rose-900/60'
            }`}
          >
            S0 (NF)
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between rounded border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 font-mono text-[10px]">
          <span className="flex items-center gap-1.5 text-slate-300">
            <Lightbulb className={`h-3.5 w-3.5 ${sim.h1LampOn ? 'text-amber-300' : 'text-slate-600'}`} />
            Sinalização H1
          </span>
          <span className={sim.h1LampOn ? 'font-bold text-amber-300' : 'text-slate-500'}>
            {sim.h1LampOn ? 'ACESA' : 'APAGADA'}
          </span>
        </div>

        {/* Checklist de ligações elétricas */}
        {sim.wires.length > 0 && (
          <div className="mt-2 space-y-1">
            <div className="font-mono text-[9px] font-bold text-slate-400 uppercase">
              Ligações Elétricas (clique para conectar):
            </div>
            {sim.wires.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => toggleWire(w.id)}
                className={`flex w-full items-center justify-between rounded border px-2 py-1 font-mono text-[10px] ${
                  w.connected
                    ? 'border-emerald-500/70 bg-emerald-950/50 text-emerald-200'
                    : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-cyan-400'
                }`}
              >
                <span>{w.label}</span>
                <span className="font-bold">{w.connected ? '✓ LIGADO' : 'ABERTO'}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Ponte CLP */}
      {level.showPlcBridge && (
        <section className="rounded-xl border border-violet-800/70 bg-violet-950/20 p-3 shadow">
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-bold text-violet-300 uppercase">
            <Cpu className="h-3.5 w-3.5" />
            Ponte CLP I/O
          </div>
          <div className="mb-2 grid grid-cols-2 gap-1.5 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => togglePlcOutput('Q00')}
              className={`rounded border px-2 py-1.5 font-bold ${
                sim.plcQ00
                  ? 'border-violet-400 bg-violet-600 text-white'
                  : 'border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              Q0.0 → Y1 ({sim.plcQ00 ? 'ON' : 'OFF'})
            </button>
            <button
              type="button"
              onClick={() => togglePlcOutput('Q01')}
              className={`rounded border px-2 py-1.5 font-bold ${
                sim.plcQ01
                  ? 'border-violet-400 bg-violet-600 text-white'
                  : 'border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              Q0.1 → Y2 ({sim.plcQ01 ? 'ON' : 'OFF'})
            </button>
          </div>
          <div className="flex justify-between font-mono text-[10px] text-slate-300">
            <span>I0.0 (1B1): <strong className={cylA?.sensorRetractedActive ? 'text-emerald-300' : 'text-slate-500'}>{cylA?.sensorRetractedActive ? '1' : '0'}</strong></span>
            <span>I0.1 (1B2): <strong className={cylA?.sensorExtendedActive ? 'text-emerald-300' : 'text-slate-500'}>{cylA?.sensorExtendedActive ? '1' : '0'}</strong></span>
          </div>
        </section>
      )}

      {/* Multímetro VDC / CONT */}
      <section className="rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-200 uppercase">
            <Gauge className="h-3.5 w-3.5 text-cyan-400" />
            Multímetro
          </span>
          <div className="flex gap-1 font-mono text-[9px]">
            {(['VDC', 'CONT'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setDiagMode(m)}
                className={`rounded border px-2 py-0.5 font-bold ${
                  diagMode === m
                    ? 'border-cyan-400 bg-cyan-950/80 text-cyan-200'
                    : 'border-slate-700 bg-slate-800 text-slate-400'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-2 grid grid-cols-3 gap-1 font-mono text-[9px]">
          <button
            type="button"
            onClick={() => measureTarget('Y1')}
            className="rounded border border-slate-700 bg-slate-950/70 px-1.5 py-1 text-slate-200 hover:border-cyan-400"
          >
            Medir Y1
          </button>
          <button
            type="button"
            onClick={() => measureTarget('1B2')}
            className="rounded border border-slate-700 bg-slate-950/70 px-1.5 py-1 text-slate-200 hover:border-cyan-400"
          >
            Medir 1B2
          </button>
          <button
            type="button"
            onClick={() => measureTarget('24V')}
            className="rounded border border-slate-700 bg-slate-950/70 px-1.5 py-1 text-slate-200 hover:border-cyan-400"
          >
            Medir 24V
          </button>
        </div>

        <div className="rounded border border-cyan-800/70 bg-slate-950 p-2 font-mono">
          <div className="text-right text-xl font-bold text-cyan-300">
            {last ? last.display : '---'}
          </div>
          <div className="text-[10px] text-slate-300">
            {last ? last.note : 'Selecione VDC ou CONT e toque em um ponto.'}
          </div>
        </div>
      </section>

      {/* Manutenção e Diagnóstico */}
      {level.showMaintenanceControls && (
        <section className="rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-bold text-amber-300 uppercase">
            <Wrench className="h-3.5 w-3.5" />
            Manutenção
          </div>
          <button
            type="button"
            onClick={repairFault}
            className={`w-full rounded-lg border px-3 py-2 font-mono text-[10px] font-bold ${
              sim.repaired
                ? 'border-emerald-500 bg-emerald-950/60 text-emerald-200'
                : 'border-amber-500 bg-amber-600 text-white hover:bg-amber-500'
            }`}
          >
            {sim.repaired ? '✓ Reparo Aplicado' : 'Reparar / Substituir Componente'}
          </button>

          {level.showDiagnosisSelector && (
            <div className="mt-2 space-y-1">
              <div className="font-mono text-[9px] font-bold text-slate-400 uppercase">
                Qual é a falha oculta?
              </div>
              {DIAG_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => submitDiagnosis(opt)}
                  className={`w-full rounded border px-2 py-1 text-left font-mono text-[10px] ${
                    sim.submittedDiagnosis === opt
                      ? 'border-cyan-400 bg-cyan-950/80 text-cyan-100'
                      : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {PNEUMATICS_FAULT_LABELS[opt]}
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </aside>
  );
}
