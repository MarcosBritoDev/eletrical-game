import { CheckCircle2, Info } from 'lucide-react';
import { useMotorsStore } from '../useMotorsStore';

const QUIZ_FIELDS = [
  { id: 'voltage', label: 'Tensão', getValue: (p: { voltageLabel: string }) => p.voltageLabel },
  { id: 'current', label: 'Corrente', getValue: (p: { nominalCurrentA: number }) => `${p.nominalCurrentA} A` },
  { id: 'freq', label: 'Frequência', getValue: (p: { nominalFreqHz: number }) => `${p.nominalFreqHz} Hz` },
  { id: 'rpm', label: 'Rotação', getValue: (p: { nominalRpm: number }) => `${p.nominalRpm} RPM` },
  { id: 'power', label: 'Potência', getValue: (p: { powerLabel: string }) => p.powerLabel },
] as const;

export function MotorNameplate() {
  const nameplate = useMotorsStore((s) => s.sim.nameplate);
  const lineVoltageV = useMotorsStore((s) => s.sim.lineVoltageV);
  const terminalCount = useMotorsStore((s) => s.sim.terminalCount);
  const showQuiz = useMotorsStore((s) => s.level.showNameplateQuiz);
  const selected = useMotorsStore((s) => s.sim.selectedNameplateFields);
  const toggleField = useMotorsStore((s) => s.toggleNameplateField);

  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
      <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-orange-400" />
          <h2 className="font-mono text-[11px] font-bold tracking-wider text-slate-200 uppercase">
            Placa do Motor — {nameplate.model}
          </h2>
        </div>
        <span className="rounded border border-amber-500/60 bg-amber-950/70 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
          REDE: {lineVoltageV} V • {terminalCount} PONTAS
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {QUIZ_FIELDS.map((field) => {
          const isSelected = selected.includes(field.id);
          const value = field.getValue(nameplate);
          if (showQuiz) {
            return (
              <button
                key={field.id}
                type="button"
                onClick={() => toggleField(field.id)}
                className={`flex flex-col items-start rounded-lg border px-2 py-1.5 text-left transition ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-950/50 text-emerald-100'
                    : 'border-slate-700 bg-slate-950/70 text-slate-200 hover:border-orange-400'
                }`}
              >
                <span className="flex w-full items-center justify-between font-mono text-[9px] text-slate-400 uppercase">
                  {field.label}
                  {isSelected && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
                </span>
                <span className="font-mono text-xs font-bold">{value}</span>
              </button>
            );
          }

          return (
            <div
              key={field.id}
              className="rounded-lg border border-slate-800 bg-slate-950/75 px-2 py-1.5"
            >
              <div className="font-mono text-[9px] text-slate-500 uppercase">{field.label}</div>
              <div className="font-mono text-xs font-bold text-slate-100">{value}</div>
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap gap-3 font-mono text-[10px] text-slate-400">
        <span>Polos: {nameplate.poles}P</span>
        <span>Isolação: Classe {nameplate.insulationClass}</span>
        <span>Proteção: {nameplate.ipRating}</span>
        <span>Bobina nominal: {nameplate.nominalCoilVoltageV} V</span>
      </div>
    </section>
  );
}
