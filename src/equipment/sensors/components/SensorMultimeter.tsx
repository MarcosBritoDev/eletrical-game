import { Activity, Trash2 } from 'lucide-react';
import { useSensorsStore } from '../useSensorsStore';
import type { SensorMultimeterMode } from '../types';

const DIAL_MODES: readonly { readonly id: SensorMultimeterMode; readonly label: string }[] = [
  { id: 'OFF', label: 'OFF' },
  { id: 'VDC', label: 'VDC' },
  { id: 'VAC', label: 'VAC' },
  { id: 'CONT', label: 'CONT' },
];

export function SensorMultimeter() {
  const mode = useSensorsStore((s) => s.multimeterMode);
  const probeRed = useSensorsStore((s) => s.probeRed);
  const probeBlack = useSensorsStore((s) => s.probeBlack);
  const lastVdc = useSensorsStore((s) => s.lastVdcReading);
  const lastVac = useSensorsStore((s) => s.lastVacReading);
  const lastCont = useSensorsStore((s) => s.lastContinuityReading);
  const setMultimeterMode = useSensorsStore((s) => s.setMultimeterMode);
  const clearProbes = useSensorsStore((s) => s.clearProbes);

  let displayValue = '---';
  let displaySub = 'Selecione VDC, VAC ou CONT';

  if (mode === 'OFF') {
    displayValue = 'OFF';
    displaySub = 'Multímetro desligado';
  } else if (!probeRed || !probeBlack) {
    displayValue = mode === 'CONT' ? 'OL' : '0.0 V';
    displaySub = 'Encoste as ponteiras + e - nos bornes';
  } else if (mode === 'VDC') {
    const val = lastVdc ?? 0;
    const prefix = val > 0 ? '+' : '';
    displayValue = `${prefix}${val.toFixed(1)} V`;
    displaySub = 'Tensão contínua (CC)';
  } else if (mode === 'VAC') {
    const val = lastVac ?? 0;
    displayValue = `${val.toFixed(1)} V`;
    displaySub = 'Tensão alternada (CA)';
  } else {
    displayValue = lastCont ? 'BIP • 0Ω' : 'OL';
    displaySub = lastCont ? 'Continuidade confirmada' : 'Circuito aberto';
  }

  return (
    <section className="rounded-lg border border-slate-700 bg-slate-900/95 p-2.5 shadow">
      <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1">
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider text-amber-300 uppercase">
          <Activity className="h-3.5 w-3.5" />
          Multímetro Digital
        </div>
        {(probeRed || probeBlack) && (
          <button
            type="button"
            onClick={clearProbes}
            className="flex items-center gap-0.5 rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[9px] text-slate-300 hover:bg-slate-700"
          >
            <Trash2 className="h-2.5 w-2.5" />
            Limpar
          </button>
        )}
      </div>

      {/* Visor LCD */}
      <div className="mb-2 rounded border border-emerald-900/80 bg-[#0d1f19] px-3 py-2 text-right font-mono shadow-inner">
        <div className="text-xl font-bold tracking-widest text-emerald-300">{displayValue}</div>
        <div className="text-[9px] text-emerald-400/75">{displaySub}</div>
      </div>

      {/* Seletor de escala */}
      <div className="mb-2 grid grid-cols-4 gap-1 font-mono text-[10px]">
        {DIAL_MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMultimeterMode(item.id)}
            className={`rounded border py-1 font-bold transition ${
              mode === item.id
                ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                : 'border-slate-700 bg-slate-950/60 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Ponteiras */}
      <div className="grid grid-cols-2 gap-1 font-mono text-[9px]">
        <div className="truncate rounded border border-red-900/70 bg-red-950/30 px-1.5 py-1 text-red-200">
          V/Ω (+): {probeRed ? `${probeRed.componentId}:${probeRed.terminal}` : '—'}
        </div>
        <div className="truncate rounded border border-slate-700 bg-slate-950/60 px-1.5 py-1 text-slate-300">
          COM (-): {probeBlack ? `${probeBlack.componentId}:${probeBlack.terminal}` : '—'}
        </div>
      </div>
    </section>
  );
}
