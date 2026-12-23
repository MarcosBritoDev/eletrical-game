import { Gauge, ShieldCheck, Wrench } from 'lucide-react';
import { SAFETY_FAULT_LABELS, type SafetyFaultType } from '../types';
import { useSafetyStore } from '../useSafetyStore';

const DIAG_OPTIONS: SafetyFaultType[] = [
  'SINGLE_CHANNEL_OPEN',
  'STUCK_RESET_BUTTON',
  'WELDED_CONTACTOR',
  'LIGHT_CURTAIN_MISALIGNED',
  'CROSS_SHORT_CHANNELS',
];

function Led({ label, on, color = 'emerald' }: { label: string; on: boolean; color?: 'emerald' | 'rose' }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded border border-slate-800 bg-slate-950 px-2 py-1.5">
      <span
        className={`h-3 w-3 rounded-full ${
          on
            ? color === 'rose'
              ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.9)]'
              : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
            : 'bg-slate-800'
        }`}
      />
      <span className="font-mono text-[9px] font-bold text-slate-300">{label}</span>
    </div>
  );
}

export function SafetyRelayPanel() {
  const sim = useSafetyStore((s) => s.sim);
  const level = useSafetyStore((s) => s.level);
  const diagMode = useSafetyStore((s) => s.diagMode);

  const setDiagMode = useSafetyStore((s) => s.setDiagMode);
  const measureTarget = useSafetyStore((s) => s.measureTarget);
  const repairFault = useSafetyStore((s) => s.repairFault);
  const submitDiagnosis = useSafetyStore((s) => s.submitDiagnosis);

  const last = sim.lastMeasurement;

  return (
    <aside className="flex flex-col gap-2">
      {/* Corpo do Relé de Segurança SR1 */}
      <section className="rounded-xl border-2 border-yellow-600/80 bg-slate-900 p-3 shadow">
        <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
          <span className="flex items-center gap-1.5 font-mono text-xs font-bold text-yellow-300 uppercase">
            <ShieldCheck className="h-4 w-4" />
            Relé de Segurança SR1
          </span>
          <span className="rounded border border-yellow-600/60 bg-yellow-950/60 px-1.5 py-0.5 font-mono text-[9px] font-bold text-yellow-200">
            CAT 4 / PLe
          </span>
        </div>

        <div className="mb-2 grid grid-cols-5 gap-1">
          <Led label="PWR" on={sim.leds.pwr} />
          <Led label="CH1" on={sim.leds.ch1} />
          <Led label="CH2" on={sim.leds.ch2} />
          <Led label="OUT" on={sim.leds.out} />
          <Led label="ERR" on={sim.leds.err} color="rose" />
        </div>

        <div className="rounded border border-slate-800 bg-slate-950/80 px-2.5 py-1.5 font-mono text-[9px] text-slate-400">
          <div>A1/A2: Alimentação 24 Vcc • S11→S12: Canal 1 • S21→S22: Canal 2</div>
          <div>S33→S34: Reset + EDM (K1/K2 NF) • 13–14 / 23–24: Saídas</div>
        </div>

        {sim.errReason && (
          <div className="mt-2 rounded border border-rose-500/80 bg-rose-950/60 px-2 py-1.5 font-mono text-[10px] font-bold text-rose-200">
            {sim.errReason}
          </div>
        )}
      </section>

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
          {diagMode === 'CONT' ? (
            <>
              <button
                type="button"
                onClick={() => measureTarget('EDM')}
                className="rounded border border-slate-700 bg-slate-950/70 px-1.5 py-1 text-slate-200 hover:border-cyan-400"
              >
                Loop EDM
              </button>
              <button
                type="button"
                onClick={() => measureTarget('S12-S22')}
                className="rounded border border-slate-700 bg-slate-950/70 px-1.5 py-1 text-slate-200 hover:border-cyan-400"
              >
                S12 ↔ S22
              </button>
              <button
                type="button"
                onClick={() => measureTarget('S_RESET')}
                className="rounded border border-slate-700 bg-slate-950/70 px-1.5 py-1 text-slate-200 hover:border-cyan-400"
              >
                S_RESET
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => measureTarget('S12')}
                className="rounded border border-slate-700 bg-slate-950/70 px-1.5 py-1 text-slate-200 hover:border-cyan-400"
              >
                S12 (CH1)
              </button>
              <button
                type="button"
                onClick={() => measureTarget('S22')}
                className="rounded border border-slate-700 bg-slate-950/70 px-1.5 py-1 text-slate-200 hover:border-cyan-400"
              >
                S22 (CH2)
              </button>
              <button
                type="button"
                onClick={() => measureTarget('S34')}
                className="rounded border border-slate-700 bg-slate-950/70 px-1.5 py-1 text-slate-200 hover:border-cyan-400"
              >
                S34 (RST)
              </button>
              <button
                type="button"
                onClick={() => measureTarget('OSSD')}
                className="col-span-3 rounded border border-slate-700 bg-slate-950/70 px-1.5 py-1 text-slate-200 hover:border-cyan-400"
              >
                OSSD1 / OSSD2 (Cortina)
              </button>
            </>
          )}
        </div>

        <div className="rounded border border-cyan-800/70 bg-slate-950 p-2 font-mono">
          <div className="text-right text-xl font-bold text-cyan-300">
            {last ? last.display : '---'}
          </div>
          <div className="text-[10px] text-slate-300">
            {last ? last.note : 'Selecione VDC ou CONT e toque em um ponto de teste.'}
          </div>
        </div>
      </section>

      {/* Manutenção / Diagnóstico */}
      {level.showMaintenanceControls && (
        <section className="rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-bold text-amber-300 uppercase">
            <Wrench className="h-3.5 w-3.5" />
            Manutenção NR-12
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
                      ? 'border-rose-400 bg-rose-950/80 text-rose-100'
                      : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {SAFETY_FAULT_LABELS[opt]}
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </aside>
  );
}
