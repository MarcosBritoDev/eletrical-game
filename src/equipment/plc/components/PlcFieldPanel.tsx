import { AlertTriangle, Cpu, Lightbulb, Settings2, Siren, Wrench } from 'lucide-react';
import {
  PLC_INPUT_ADDRESSES,
  PLC_MEMORY_ADDRESSES,
  PLC_OUTPUT_ADDRESSES,
  type PlcFieldOutputDevice,
} from '../types';
import { usePlcStore } from '../usePlcStore';

const LAMP_COLOR_CLASS = {
  green: 'border-emerald-400 bg-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.85)]',
  amber: 'border-amber-300 bg-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.85)]',
  red: 'border-red-400 bg-red-500 shadow-[0_0_16px_rgba(248,113,113,0.85)]',
  blue: 'border-sky-300 bg-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.85)]',
} as const;

function OutputVisual({ device, active }: { device: PlcFieldOutputDevice; active: boolean }) {
  if (device.kind === 'LAMP') {
    const onClass = LAMP_COLOR_CLASS[device.color ?? 'green'];
    return (
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition ${
          active ? onClass : 'border-slate-600 bg-slate-800'
        }`}
      >
        <Lightbulb className={`h-4 w-4 ${active ? 'text-slate-950' : 'text-slate-500'}`} />
      </div>
    );
  }
  if (device.kind === 'SIREN') {
    return (
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition ${
          active
            ? 'animate-pulse border-red-400 bg-red-500/90 shadow-[0_0_16px_rgba(248,113,113,0.85)]'
            : 'border-slate-600 bg-slate-800'
        }`}
      >
        <Siren className={`h-4 w-4 ${active ? 'text-white' : 'text-slate-500'}`} />
      </div>
    );
  }
  return (
    <div
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 transition ${
        active
          ? 'border-emerald-400 bg-emerald-500/25 shadow-[0_0_14px_rgba(16,185,129,0.5)]'
          : 'border-slate-600 bg-slate-800'
      }`}
    >
      <Settings2
        className={`h-5 w-5 ${active ? 'animate-spin text-emerald-300' : 'text-slate-500'}`}
      />
    </div>
  );
}

export function PlcFieldPanel() {
  const level = usePlcStore((s) => s.level);
  const sim = usePlcStore((s) => s.sim);
  const identifiedAddresses = usePlcStore((s) => s.identifiedAddresses);
  const setFieldInputPressed = usePlcStore((s) => s.setFieldInputPressed);
  const toggleFieldInput = usePlcStore((s) => s.toggleFieldInput);
  const markAddressIdentified = usePlcStore((s) => s.markAddressIdentified);
  const repairFault = usePlcStore((s) => s.repairFault);

  return (
    <div className="flex h-full flex-col gap-2.5 overflow-y-auto rounded-lg border border-slate-700 bg-slate-900/90 p-2.5">
      {/* Cabeçalho da CPU + LEDs I/Q/M */}
      <section className="rounded-lg border border-slate-700 bg-slate-950/80 p-2">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-slate-200">
            <Cpu className="h-3.5 w-3.5 text-violet-400" />
            CPU CLP — LEDs I / Q / M
          </div>
          <span
            className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
              sim.runMode === 'RUN'
                ? 'bg-emerald-600/30 text-emerald-300 ring-1 ring-emerald-500/60'
                : 'bg-rose-600/30 text-rose-300 ring-1 ring-rose-500/60'
            }`}
          >
            {sim.runMode}
          </span>
        </div>

        {/* Entradas I0.x */}
        <div className="mb-1.5">
          <div className="mb-0.5 font-mono text-[9px] text-slate-400">
            Entradas Digitais (I)
          </div>
          <div className="grid grid-cols-6 gap-1">
            {PLC_INPUT_ADDRESSES.map((addr) => {
              const on = sim.inputs[addr];
              const marked = identifiedAddresses.includes(addr);
              return (
                <button
                  key={addr}
                  type="button"
                  onClick={() => markAddressIdentified(addr)}
                  title={`Clique para inspecionar ${addr}`}
                  className={`flex flex-col items-center rounded border px-1 py-1 font-mono text-[9px] transition ${
                    marked
                      ? 'border-emerald-400 bg-emerald-950/60'
                      : 'border-slate-700 bg-slate-900 hover:border-slate-500'
                  }`}
                >
                  <span
                    className={`mb-0.5 h-2.5 w-2.5 rounded-full ${
                      on
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                        : 'bg-slate-700'
                    }`}
                  />
                  <span className="text-slate-300">{addr.replace('I0.', 'I')}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Saídas Q0.x */}
        <div className="mb-1.5">
          <div className="mb-0.5 font-mono text-[9px] text-slate-400">
            Saídas Digitais (Q)
          </div>
          <div className="grid grid-cols-4 gap-1">
            {PLC_OUTPUT_ADDRESSES.map((addr) => {
              const logicOn = sim.outputImage[addr];
              const physOn = sim.physicalOutputs[addr];
              const mismatch = logicOn !== physOn;
              const marked = identifiedAddresses.includes(addr);
              return (
                <button
                  key={addr}
                  type="button"
                  onClick={() => markAddressIdentified(addr)}
                  className={`flex flex-col items-center rounded border px-1 py-1 font-mono text-[9px] transition ${
                    mismatch
                      ? 'border-rose-500 bg-rose-950/50'
                      : marked
                        ? 'border-amber-400 bg-amber-950/40'
                        : 'border-slate-700 bg-slate-900 hover:border-slate-500'
                  }`}
                >
                  <span
                    className={`mb-0.5 h-2.5 w-2.5 rounded-full ${
                      logicOn
                        ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                        : 'bg-slate-700'
                    }`}
                  />
                  <span className="text-slate-300">{addr}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Memórias M0.x */}
        <div>
          <div className="mb-0.5 font-mono text-[9px] text-slate-400">
            Memórias Internas (M)
          </div>
          <div className="grid grid-cols-4 gap-1">
            {PLC_MEMORY_ADDRESSES.map((addr) => {
              const on = sim.memories[addr];
              const marked = identifiedAddresses.includes(addr);
              return (
                <button
                  key={addr}
                  type="button"
                  onClick={() => markAddressIdentified(addr)}
                  className={`flex flex-col items-center rounded border px-1 py-1 font-mono text-[9px] transition ${
                    marked
                      ? 'border-sky-400 bg-sky-950/50'
                      : 'border-slate-700 bg-slate-900 hover:border-slate-500'
                  }`}
                >
                  <span
                    className={`mb-0.5 h-2.5 w-2.5 rounded-full ${
                      on
                        ? 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]'
                        : 'bg-slate-700'
                    }`}
                  />
                  <span className="text-slate-300">{addr}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dispositivos Físicos de Entrada */}
      <section className="space-y-1.5">
        <h3 className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
          Campo — Entradas
        </h3>
        {level.fieldInputs.map((dev) => {
          const pressed = sim.fieldPressed[dev.address];
          const inputLed = sim.inputs[dev.address];
          return (
            <div
              key={dev.address}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-950/60 px-2.5 py-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-100">
                  <span className="rounded bg-emerald-950 px-1 py-0.5 text-[9px] text-emerald-300">
                    {dev.address}
                  </span>
                  {dev.tag}
                  {dev.normallyClosed && (
                    <span className="rounded border border-rose-700/60 bg-rose-950/60 px-1 text-[8px] text-rose-300">
                      NF
                    </span>
                  )}
                </div>
                <div className="truncate text-[10px] text-slate-400">{dev.label}</div>
              </div>

              {dev.latching ? (
                <button
                  type="button"
                  onClick={() => toggleFieldInput(dev.address)}
                  className={`shrink-0 rounded-md border px-2.5 py-1.5 font-mono text-[10px] font-bold transition ${
                    pressed
                      ? 'border-emerald-400 bg-emerald-600 text-white'
                      : 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {pressed ? 'ON' : 'OFF'}
                </button>
              ) : (
                <button
                  type="button"
                  onPointerDown={() => setFieldInputPressed(dev.address, true)}
                  onPointerUp={() => setFieldInputPressed(dev.address, false)}
                  onPointerLeave={() => setFieldInputPressed(dev.address, false)}
                  onClick={() => {
                    // Suporte rápido para clique simples de pulso
                    if (!pressed) {
                      setFieldInputPressed(dev.address, true);
                      window.setTimeout(() => setFieldInputPressed(dev.address, false), 280);
                    }
                  }}
                  className={`shrink-0 rounded-md border px-2.5 py-1.5 font-mono text-[10px] font-bold transition ${
                    inputLed
                      ? 'border-emerald-400 bg-emerald-600 text-white'
                      : 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  PULSAR
                </button>
              )}
            </div>
          );
        })}
      </section>

      {/* Atuadores Físicos de Saída */}
      <section className="space-y-1.5">
        <h3 className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
          Campo — Saídas Físicas
        </h3>
        {level.fieldOutputs.map((out) => {
          const physOn = sim.physicalOutputs[out.address];
          const logicOn = sim.outputImage[out.address];
          return (
            <div
              key={out.address}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-950/60 px-2.5 py-2"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <OutputVisual device={out} active={physOn} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-100">
                    <span className="rounded bg-amber-950 px-1 py-0.5 text-[9px] text-amber-300">
                      {out.address}
                    </span>
                    {out.tag}
                  </div>
                  <div className="truncate text-[10px] text-slate-400">{out.label}</div>
                </div>
              </div>

              <div className="text-right font-mono text-[9px]">
                <div className={physOn ? 'font-bold text-emerald-300' : 'text-slate-500'}>
                  {physOn ? 'ATIVO' : 'PARADO'}
                </div>
                {logicOn !== physOn && (
                  <div className="text-rose-400">DIVERGENTE!</div>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Diagnóstico / Reparo de Defeitos em Campo (Módulo 4) */}
      {level.palette.allowRepairField && sim.activeFaults.length > 0 && (
        <section className="space-y-1.5 rounded-lg border border-rose-700/70 bg-rose-950/35 p-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-rose-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            Painel de Manutenção
          </div>
          {sim.activeFaults.map((fault) => (
            <div
              key={fault.id}
              className="flex flex-col gap-1.5 rounded border border-rose-800/70 bg-slate-950/70 p-2"
            >
              <div className="font-mono text-[10px] font-bold text-rose-200">
                {fault.kind} → {fault.target}
              </div>
              {fault.note && (
                <div className="text-[10px] text-slate-300">{fault.note}</div>
              )}
              <button
                type="button"
                onClick={() => repairFault(fault.id)}
                className="flex items-center justify-center gap-1 rounded border border-emerald-500/70 bg-emerald-700 px-2 py-1 font-mono text-[10px] font-bold text-white hover:bg-emerald-600"
              >
                <Wrench className="h-3 w-3" />
                Reparar Falha
              </button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
