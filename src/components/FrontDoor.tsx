import { useSimulatorStore } from '../store/useSimulatorStore';

export function FrontDoor() {
  const { sim, setButtonPressed, setMotorLoad, setThermalSetting } =
    useSimulatorStore();

  const buttons = sim.components.filter((c) => c.type === 'button');
  const lamps = sim.components.filter((c) => c.type === 'lamp');
  const motor = sim.components.find((c) => c.type === 'motor');
  const relay = sim.components.find((c) => c.type === 'thermal_relay');

  return (
    <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3.5 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
          Porta Frontal do Painel
        </h3>
        <span className="text-[10px] font-mono text-slate-400">IP65</span>
      </div>

      {/* Pilot Lamps */}
      <div className="flex items-center justify-around py-2.5 mb-3 rounded-lg bg-slate-900/70 border border-slate-700/70">
        {lamps.map((lamp) => {
          if (lamp.type !== 'lamp') return null;
          const activeClass =
            lamp.color === 'green'
              ? lamp.lit
                ? 'bg-emerald-400 border-emerald-200 shadow-[0_0_16px_rgba(52,211,153,0.9)]'
                : 'bg-emerald-950 border-emerald-800'
              : lamp.lit
                ? 'bg-red-500 border-red-200 shadow-[0_0_16px_rgba(239,68,68,0.9)] animate-pulse'
                : 'bg-red-950 border-red-900';

          return (
            <div key={lamp.id} className="flex flex-col items-center gap-1.5">
              <div
                className={`w-9 h-9 rounded-full border-2 transition-all duration-150 ${activeClass}`}
              />
              <span className="text-[10px] font-mono font-semibold text-slate-300">
                {lamp.tag} • {lamp.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Pushbuttons */}
      <div className="flex items-center justify-around gap-2 py-2.5 rounded-lg bg-slate-900/70 border border-slate-700/70">
        {buttons.map((btn) => {
          if (btn.type !== 'button') return null;
          const isGreen = btn.color === 'green';
          return (
            <div key={btn.id} className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                onMouseDown={() => setButtonPressed(btn.id, true)}
                onMouseUp={() => setButtonPressed(btn.id, false)}
                onMouseLeave={() => {
                  if (btn.pressed) setButtonPressed(btn.id, false);
                }}
                onTouchStart={(e) => {
                  e.preventDefault();
                  setButtonPressed(btn.id, true);
                }}
                onTouchEnd={() => setButtonPressed(btn.id, false)}
                className={`w-14 h-14 rounded-full border-4 font-mono text-[10px] font-extrabold text-white select-none cursor-pointer transition-all ${
                  isGreen
                    ? btn.pressed
                      ? 'bg-emerald-700 border-emerald-300 scale-95 shadow-inner'
                      : 'bg-emerald-600 hover:bg-emerald-500 border-slate-600 shadow-[0_4px_0_#064e3b]'
                    : btn.pressed
                      ? 'bg-red-800 border-red-300 scale-95 shadow-inner'
                      : 'bg-red-600 hover:bg-red-500 border-slate-600 shadow-[0_4px_0_#7f1d1d]'
                }`}
              >
                {btn.label.toUpperCase()}
              </button>
              <span className="text-[10px] font-mono text-slate-300">
                {btn.tag} ({btn.variant === 'NO' ? 'NA' : 'NF'})
              </span>
            </div>
          );
        })}
      </div>

      {/* Simulation Load & Thermal Relay controls (educational testing) */}
      {motor?.type === 'motor' && relay?.type === 'thermal_relay' && (
        <div className="mt-3 pt-3 border-t border-slate-700/80 space-y-2.5">
          <div>
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>Carga do Motor ({motor.tag})</span>
              <span className="font-mono text-slate-200">
                {Math.round(motor.loadFactor * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1.8}
              step={0.1}
              value={motor.loadFactor}
              onChange={(e) => setMotorLoad(motor.id, Number(e.target.value))}
              className="w-full h-1.5 accent-amber-500 bg-slate-700 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>Ajuste Relé Térmico ({relay.tag})</span>
              <span className="font-mono text-slate-200">
                {relay.settingAmps.toFixed(1)} A
              </span>
            </div>
            <input
              type="range"
              min={2.5}
              max={8.0}
              step={0.5}
              value={relay.settingAmps}
              onChange={(e) => setThermalSetting(relay.id, Number(e.target.value))}
              className="w-full h-1.5 accent-sky-500 bg-slate-700 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
}
