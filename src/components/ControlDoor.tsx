import type {
  IecLampComponent,
  IecPushbuttonComponent,
  IecThermalRelayComponent,
} from '../engine/types';
import { useIndustrialStore } from '../store/useIndustrialStore';

export function ControlDoor() {
  const components = useIndustrialStore((s) => s.sim.components);
  const shortCircuit = useIndustrialStore((s) => s.sim.shortCircuit);
  const setButtonPressed = useIndustrialStore((s) => s.setButtonPressed);

  const s0 = components.find(
    (c): c is IecPushbuttonComponent => c.kind === 'PUSHBUTTON' && c.id === 'S0'
  );
  const s1 = components.find(
    (c): c is IecPushbuttonComponent => c.kind === 'PUSHBUTTON' && c.id === 'S1'
  );
  const s2 = components.find(
    (c): c is IecPushbuttonComponent => c.kind === 'PUSHBUTTON' && c.id === 'S2'
  );
  const h1 = components.find((c): c is IecLampComponent => c.kind === 'LAMP' && c.id === 'H1');
  const ft1 = components.find(
    (c): c is IecThermalRelayComponent => c.kind === 'THERMAL_RELAY' && c.id === 'FT1'
  );

  const hasFault = Boolean(shortCircuit?.active || ft1?.tripped);

  return (
    <section className="rounded-lg border border-slate-700 bg-slate-800/90 p-2.5 shadow">
      <div className="mb-2 flex items-center justify-between border-b border-slate-700 pb-1.5">
        <h2 className="font-mono text-[11px] font-bold tracking-wider text-slate-200 uppercase">
          Porta do Painel
        </h2>
        <span className="font-mono text-[10px] text-slate-400">220V CA</span>
      </div>

      {/* Sinaleiros */}
      <div className="mb-3 grid grid-cols-2 gap-2">
        <div className="flex items-center gap-2 rounded border border-slate-700 bg-slate-900/70 px-2 py-1.5">
          <span
            className={`h-4 w-4 shrink-0 rounded-full border border-slate-950 transition ${
              h1?.lit
                ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]'
                : 'bg-emerald-950'
            }`}
          />
          <div className="leading-tight">
            <div className="font-mono text-[10px] font-bold text-slate-200">H1</div>
            <div className="text-[10px] text-slate-400">{h1?.lit ? 'Ligado' : 'Desligado'}</div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded border border-slate-700 bg-slate-900/70 px-2 py-1.5">
          <span
            className={`h-4 w-4 shrink-0 rounded-full border border-slate-950 transition ${
              shortCircuit?.active
                ? 'bg-red-500 shadow-[0_0_10px_#ef4444]'
                : ft1?.tripped
                  ? 'bg-amber-400 shadow-[0_0_10px_#fbbf24]'
                  : 'bg-amber-950'
            }`}
          />
          <div className="leading-tight">
            <div className="font-mono text-[10px] font-bold text-slate-200">FALHA</div>
            <div className="text-[10px] text-slate-400">
              {shortCircuit?.active ? 'Curto!' : ft1?.tripped ? 'Térmico' : hasFault ? 'Alerta' : 'Normal'}
            </div>
          </div>
        </div>
      </div>

      {/* Botoeiras (segurar para pressionar) */}
      <div className="grid grid-cols-2 gap-2">
        {s0 && (
          <button
            type="button"
            className={`flex flex-col items-center justify-center rounded-md border-2 py-2.5 font-mono text-xs font-bold transition select-none touch-none ${
              s0.pressed
                ? 'translate-y-0.5 border-red-400 bg-red-800 text-white shadow-inner'
                : 'border-red-900 bg-red-600 text-white hover:bg-red-500 shadow'
            }`}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              setButtonPressed('S0', true);
            }}
            onPointerUp={() => setButtonPressed('S0', false)}
            onPointerCancel={() => setButtonPressed('S0', false)}
            onLostPointerCapture={() => setButtonPressed('S0', false)}
          >
            <span>S0 • NF</span>
            <span className="text-[10px] font-normal opacity-90">
              {s0.pressed ? 'ABERTO' : 'DESLIGA'}
            </span>
          </button>
        )}

        {s1 && (
          <button
            type="button"
            className={`flex flex-col items-center justify-center rounded-md border-2 py-2.5 font-mono text-xs font-bold transition select-none touch-none ${
              s1.pressed
                ? 'translate-y-0.5 border-emerald-300 bg-emerald-800 text-white shadow-inner'
                : 'border-emerald-900 bg-emerald-600 text-white hover:bg-emerald-500 shadow'
            }`}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              setButtonPressed('S1', true);
            }}
            onPointerUp={() => setButtonPressed('S1', false)}
            onPointerCancel={() => setButtonPressed('S1', false)}
            onLostPointerCapture={() => setButtonPressed('S1', false)}
          >
            <span>S1 • NA</span>
            <span className="text-[10px] font-normal opacity-90">
              {s1.pressed ? 'FECHADO' : 'LIGA'}
            </span>
          </button>
        )}

        {s2 && (
          <button
            type="button"
            className={`col-span-2 flex flex-col items-center justify-center rounded-md border-2 py-2 font-mono text-xs font-bold transition select-none touch-none ${
              s2.pressed
                ? 'translate-y-0.5 border-sky-300 bg-sky-800 text-white shadow-inner'
                : 'border-sky-900 bg-sky-600 text-white hover:bg-sky-500 shadow'
            }`}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              setButtonPressed('S2', true);
            }}
            onPointerUp={() => setButtonPressed('S2', false)}
            onPointerCancel={() => setButtonPressed('S2', false)}
            onLostPointerCapture={() => setButtonPressed('S2', false)}
          >
            <span>S2 • NA</span>
            <span className="text-[10px] font-normal opacity-90">
              {s2.pressed ? 'FECHADO' : 'ANTI-HORÁRIO'}
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
