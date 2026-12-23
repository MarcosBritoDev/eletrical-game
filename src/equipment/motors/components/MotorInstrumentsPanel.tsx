import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Flame,
  Gauge,
  Power,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { MOTOR_SIM_FAULT_LABELS, type MotorInstrumentMode } from '../types';
import { useMotorsStore } from '../useMotorsStore';

const MODES: { id: MotorInstrumentMode; label: string; hint: string }[] = [
  { id: 'BRIDGE', label: 'Pontes', hint: 'Jumpers' },
  { id: 'FEED', label: 'Cabos L1–L3', hint: 'Rede' },
  { id: 'CONT', label: 'CONT', hint: 'Bip' },
  { id: 'OHM', label: 'OHM (Ω)', hint: 'Bobinas' },
  { id: 'MEG_500', label: 'MEG 500V', hint: 'MΩ CC' },
  { id: 'MEG_1000', label: 'MEG 1000V', hint: 'MΩ CC' },
];

export function MotorInstrumentsPanel() {
  const sim = useMotorsStore((s) => s.sim);
  const level = useMotorsStore((s) => s.level);
  const instrumentMode = useMotorsStore((s) => s.instrumentMode);

  const setInstrumentMode = useMotorsStore((s) => s.setInstrumentMode);
  const setMegVoltage = useMotorsStore((s) => s.setMegVoltage);
  const energize = useMotorsStore((s) => s.energize);
  const deEnergize = useMotorsStore((s) => s.deEnergize);
  const toggleDisconnectedFromPanel = useMotorsStore((s) => s.toggleDisconnectedFromPanel);
  const dischargeAfterMeg = useMotorsStore((s) => s.dischargeAfterMeg);
  const dryInOven = useMotorsStore((s) => s.dryInOven);
  const replaceMotor = useMotorsStore((s) => s.replaceMotor);
  const submitVerdict = useMotorsStore((s) => s.submitVerdict);

  const last = sim.lastMeasurement;

  return (
    <aside className="flex flex-col gap-2">
      {/* Seletor de ferramenta / instrumento */}
      <section className="rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
        <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
          <div className="flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 text-cyan-400" />
            <h2 className="font-mono text-[11px] font-bold text-slate-200 uppercase">
              Instrumentos Virtuais
            </h2>
          </div>
          <div className="flex items-center gap-1 font-mono text-[9px]">
            <button
              type="button"
              onClick={() => setMegVoltage(500)}
              className={`rounded border px-1.5 py-0.5 font-bold ${
                sim.megVoltageV === 500
                  ? 'border-cyan-400 bg-cyan-950/80 text-cyan-200'
                  : 'border-slate-700 bg-slate-800 text-slate-400'
              }`}
            >
              500V CC
            </button>
            <button
              type="button"
              onClick={() => setMegVoltage(1000)}
              className={`rounded border px-1.5 py-0.5 font-bold ${
                sim.megVoltageV === 1000
                  ? 'border-cyan-400 bg-cyan-950/80 text-cyan-200'
                  : 'border-slate-700 bg-slate-800 text-slate-400'
              }`}
            >
              1000V CC
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setInstrumentMode(m.id)}
              className={`rounded-lg border px-2 py-1.5 text-center font-mono transition ${
                instrumentMode === m.id
                  ? 'border-orange-400 bg-orange-950/70 text-orange-100'
                  : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500'
              }`}
            >
              <div className="text-[10px] font-bold">{m.label}</div>
              <div className="text-[8px] text-slate-400">{m.hint}</div>
            </button>
          ))}
        </div>

        {/* Display digital */}
        <div
          className={`mt-2.5 rounded-lg border p-2.5 font-mono ${
            last?.quality === 'FAIL' || last?.quality === 'DANGER'
              ? 'border-rose-600/80 bg-rose-950/40'
              : last?.quality === 'WARN'
                ? 'border-amber-600/80 bg-amber-950/40'
                : 'border-cyan-800/70 bg-slate-950'
          }`}
        >
          <div className="flex items-center justify-between text-[9px] text-slate-400">
            <span>{last ? `${last.mode} • ${last.probeA} ↔ ${last.probeB}` : instrumentMode}</span>
            <span>{last?.isBeep ? 'BEEP ●' : 'SILÊNCIO'}</span>
          </div>
          <div className="my-1 text-right text-2xl font-bold tracking-widest text-cyan-300">
            {last ? last.display : '---'}
          </div>
          <div className="text-[10px] leading-snug text-slate-300">
            {last ? last.note : 'Toque duas pontas de prova na caixa de ligação.'}
          </div>
        </div>
      </section>

      {/* Painel de energização */}
      <section className="rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-200 uppercase">
            <Activity className="h-3.5 w-3.5 text-orange-400" />
            Painel de Teste
          </span>
          <span
            className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold ${
              sim.isEnergized
                ? 'border-emerald-500 bg-emerald-950/80 text-emerald-300'
                : 'border-slate-700 bg-slate-800 text-slate-400'
            }`}
          >
            {sim.isEnergized ? 'ENERGIZADO' : 'DESLIGADO'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={energize}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500 bg-emerald-700 px-3 py-2 font-mono text-[11px] font-bold text-white hover:bg-emerald-600"
          >
            <Power className="h-3.5 w-3.5" />
            Energizar
          </button>
          <button
            type="button"
            onClick={deEnergize}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-rose-700 bg-rose-950/70 px-3 py-2 font-mono text-[11px] font-bold text-rose-200 hover:bg-rose-900/70"
          >
            Desligar
          </button>
        </div>

        {sim.simulationFault && (
          <div className="mt-2 flex items-start gap-2 rounded-lg border border-rose-500/80 bg-rose-950/60 p-2 font-mono text-[10px] text-rose-200">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
            <div>
              <div className="font-bold">{MOTOR_SIM_FAULT_LABELS[sim.simulationFault]}</div>
              <div>{sim.faultMessage}</div>
            </div>
          </div>
        )}
      </section>

      {/* Segurança do megômetro */}
      {level.showSafetyControls && (
        <section className="rounded-xl border border-cyan-800/70 bg-cyan-950/20 p-3 shadow">
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-bold text-cyan-300 uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            Segurança do Megômetro
          </div>
          <div className="grid grid-cols-1 gap-1.5 font-mono text-[10px]">
            <button
              type="button"
              onClick={toggleDisconnectedFromPanel}
              className={`rounded border px-2 py-1.5 text-left font-bold ${
                sim.isDisconnectedFromPanel
                  ? 'border-emerald-500 bg-emerald-950/60 text-emerald-200'
                  : 'border-amber-500 bg-amber-950/50 text-amber-200'
              }`}
            >
              {sim.isDisconnectedFromPanel
                ? '✓ Motor desconectado do painel'
                : 'Desconectar do Painel'}
            </button>
            <button
              type="button"
              onClick={dischargeAfterMeg}
              className={`rounded border px-2 py-1.5 text-left font-bold ${
                sim.isDischargedAfterMeg
                  ? 'border-emerald-500 bg-emerald-950/60 text-emerald-200'
                  : 'border-slate-700 bg-slate-800 text-slate-200 hover:border-cyan-400'
              }`}
            >
              {sim.isDischargedAfterMeg
                ? '✓ Enrolamentos descarregados'
                : 'Descarregar Enrolamentos Pós-Teste'}
            </button>
          </div>
        </section>
      )}

      {/* Ações de manutenção e laudo */}
      {level.showMaintenanceActions && (
        <section className="rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-200 uppercase">
            <Wrench className="h-3.5 w-3.5 text-amber-400" />
            Manutenção & Laudo Técnico
          </div>
          <div className="mb-2 grid grid-cols-2 gap-1.5 font-mono text-[10px]">
            <button
              type="button"
              onClick={dryInOven}
              className={`flex items-center justify-center gap-1 rounded border px-2 py-1.5 font-bold ${
                sim.driedInOven
                  ? 'border-emerald-500 bg-emerald-950/60 text-emerald-200'
                  : 'border-amber-700 bg-amber-950/40 text-amber-200 hover:bg-amber-900/50'
              }`}
            >
              <Flame className="h-3 w-3" />
              Secar Estufa
            </button>
            <button
              type="button"
              onClick={replaceMotor}
              className={`flex items-center justify-center gap-1 rounded border px-2 py-1.5 font-bold ${
                sim.motorReplaced
                  ? 'border-emerald-500 bg-emerald-950/60 text-emerald-200'
                  : 'border-sky-700 bg-sky-950/40 text-sky-200 hover:bg-sky-900/50'
              }`}
            >
              <CheckCircle2 className="h-3 w-3" />
              Substituir Motor
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1 font-mono text-[9px]">
            <button
              type="button"
              onClick={() => submitVerdict('APPROVE')}
              className={`rounded border px-1.5 py-1.5 font-bold ${
                sim.submittedVerdict === 'APPROVE'
                  ? 'border-emerald-400 bg-emerald-600 text-white'
                  : 'border-emerald-800 bg-emerald-950/40 text-emerald-300'
              }`}
            >
              Aprovar
            </button>
            <button
              type="button"
              onClick={() => submitVerdict('DRYING')}
              className={`rounded border px-1.5 py-1.5 font-bold ${
                sim.submittedVerdict === 'DRYING'
                  ? 'border-amber-400 bg-amber-600 text-white'
                  : 'border-amber-800 bg-amber-950/40 text-amber-300'
              }`}
            >
              Secagem
            </button>
            <button
              type="button"
              onClick={() => submitVerdict('CONDEMN')}
              className={`rounded border px-1.5 py-1.5 font-bold ${
                sim.submittedVerdict === 'CONDEMN'
                  ? 'border-rose-400 bg-rose-600 text-white'
                  : 'border-rose-800 bg-rose-950/40 text-rose-300'
              }`}
            >
              Condenar
            </button>
          </div>
        </section>
      )}
    </aside>
  );
}
