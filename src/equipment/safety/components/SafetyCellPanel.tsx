import {
  AlertOctagon,
  Cog,
  DoorClosed,
  DoorOpen,
  RotateCcw,
  ScanEye,
  ShieldAlert,
} from 'lucide-react';
import { useSafetyStore } from '../useSafetyStore';

export function SafetyCellPanel() {
  const sim = useSafetyStore((s) => s.sim);
  const toggleEStop = useSafetyStore((s) => s.toggleEStop);
  const toggleDoor = useSafetyStore((s) => s.toggleDoor);
  const toggleLightCurtain = useSafetyStore((s) => s.toggleLightCurtain);
  const setResetPressed = useSafetyStore((s) => s.setResetPressed);
  const toggleWire = useSafetyStore((s) => s.toggleWire);

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
      {/* Dispositivos de segurança em campo */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {/* E-STOP */}
        <button
          type="button"
          onClick={toggleEStop}
          className={`flex items-center justify-between rounded-xl border-2 p-3 text-left font-mono transition ${
            sim.eStopPressed
              ? 'border-rose-400 bg-rose-700 text-white shadow-lg shadow-rose-900/50'
              : 'border-rose-700/80 bg-rose-950/40 text-rose-200 hover:bg-rose-950/70'
          }`}
        >
          <div>
            <div className="text-[10px] font-bold uppercase opacity-80">Emergência</div>
            <div className="text-sm font-bold">E-STOP</div>
            <div className="text-[10px]">
              {sim.eStopPressed ? 'TRAVADO (Clique p/ destravar)' : 'LIBERADO (Clique p/ parar)'}
            </div>
          </div>
          <AlertOctagon className="h-9 w-9 shrink-0" />
        </button>

        {/* Botão Reset Azul */}
        <button
          type="button"
          onPointerDown={() => setResetPressed(true)}
          onPointerUp={() => setResetPressed(false)}
          onPointerLeave={() => setResetPressed(false)}
          className={`flex items-center justify-between rounded-xl border-2 p-3 text-left font-mono select-none transition ${
            sim.resetPressed || sim.resetButtonStuck
              ? 'border-sky-300 bg-sky-600 text-white shadow-lg shadow-sky-900/50'
              : 'border-sky-700/80 bg-sky-950/40 text-sky-200 hover:bg-sky-950/70'
          }`}
        >
          <div>
            <div className="text-[10px] font-bold uppercase opacity-80">Rearme Manual</div>
            <div className="text-sm font-bold">S_RESET (Azul)</div>
            <div className="text-[10px]">
              {sim.resetButtonStuck
                ? 'TRAVADO FECHADO!'
                : sim.resetArmedWaitRelease
                  ? 'SOLTE p/ armar SR1!'
                  : 'Segure e solte (borda)'}
            </div>
          </div>
          <RotateCcw className="h-8 w-8 shrink-0" />
        </button>

        {/* Porta intertravada */}
        {sim.hasDoorDevice && (
          <button
            type="button"
            onClick={toggleDoor}
            className={`flex items-center justify-between rounded-xl border p-3 text-left font-mono transition ${
              sim.doorOpen
                ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                : 'border-emerald-700/80 bg-emerald-950/40 text-emerald-200'
            }`}
          >
            <div>
              <div className="text-[10px] uppercase opacity-80">Grade de Proteção</div>
              <div className="text-sm font-bold">S_DOOR</div>
              <div className="text-[10px]">
                {sim.doorOpen ? 'ABERTA (Perigo!)' : 'FECHADA (OK)'}
              </div>
            </div>
            {sim.doorOpen ? <DoorOpen className="h-8 w-8" /> : <DoorClosed className="h-8 w-8" />}
          </button>
        )}

        {/* Cortina de Luz */}
        {sim.hasLightCurtain && (
          <button
            type="button"
            onClick={toggleLightCurtain}
            className={`flex items-center justify-between rounded-xl border p-3 text-left font-mono transition ${
              sim.lightCurtainBlocked || sim.lightCurtainMisaligned
                ? 'border-rose-400 bg-rose-950/60 text-rose-200'
                : 'border-emerald-700/80 bg-emerald-950/40 text-emerald-200'
            }`}
          >
            <div>
              <div className="text-[10px] uppercase opacity-80">Cortina Óptica TX/RX</div>
              <div className="text-sm font-bold">OSSD1 / OSSD2</div>
              <div className="text-[10px]">
                {sim.lightCurtainMisaligned
                  ? 'DESALINHADA (0 V)'
                  : sim.lightCurtainBlocked
                    ? 'OBSTRUÍDA (0 V)'
                    : 'FEIXE LIVRE (24 V)'}
              </div>
            </div>
            <ScanEye className="h-8 w-8" />
          </button>
        )}
      </div>

      {/* Contatores redundantes K1/K2 + Motor M1 */}
      <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-800 bg-slate-950/80 p-3 font-mono text-[10px]">
        <div
          className={`rounded-lg border p-2.5 text-center ${
            sim.k1Welded
              ? 'border-rose-500 bg-rose-950/70 text-rose-200'
              : sim.k1Energized
                ? 'border-emerald-500 bg-emerald-950/60 text-emerald-200'
                : 'border-slate-700 bg-slate-900 text-slate-400'
          }`}
        >
          <div className="text-xs font-bold">K1</div>
          <div>{sim.k1Welded ? 'COLADO!' : sim.k1Energized ? 'FECHADO' : 'ABERTO'}</div>
          <div className="mt-1 text-[9px] text-slate-400">
            NF 21–22: {sim.k1Welded ? 'ABERTO' : sim.k1Energized ? 'ABERTO' : 'FECH.'}
          </div>
        </div>

        <div
          className={`rounded-lg border p-2.5 text-center ${
            sim.k2Energized
              ? 'border-emerald-500 bg-emerald-950/60 text-emerald-200'
              : 'border-slate-700 bg-slate-900 text-slate-400'
          }`}
        >
          <div className="text-xs font-bold">K2</div>
          <div>{sim.k2Energized ? 'FECHADO' : 'ABERTO'}</div>
          <div className="mt-1 text-[9px] text-slate-400">
            NF 21–22: {sim.k2Energized ? 'ABERTO' : 'FECH.'}
          </div>
        </div>

        <div
          className={`flex flex-col items-center justify-center rounded-lg border p-2.5 text-center ${
            sim.motorRunning && sim.k1Welded && !sim.leds.out
              ? 'border-rose-500 bg-rose-950/80 text-rose-200'
              : sim.motorRunning
                ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                : 'border-slate-700 bg-slate-900 text-slate-400'
          }`}
        >
          <Cog
            className={`mb-1 h-6 w-6 ${sim.motorRunning ? 'animate-spin' : ''}`}
          />
          <div className="font-bold">MOTOR M1</div>
          <div className="text-[9px]">
            {sim.motorRunning ? 'GIRANDO' : 'PARADO'}
          </div>
        </div>
      </div>

      {sim.k1Welded && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/80 bg-rose-950/60 px-3 py-2 font-mono text-[10px] text-rose-200">
          <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
          PERIGO: Contator K1 com contato principal colado! Motor M1 não para e K1:21–22 trava o EDM!
        </div>
      )}

      {/* Checklist de fiação NR-12 */}
      {sim.wires.length > 0 && (
        <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
          <div className="font-mono text-[10px] font-bold text-slate-300 uppercase">
            Ligações da Célula NR-12 (clique para conectar):
          </div>
          {sim.wires.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => toggleWire(w.id)}
              className={`flex w-full items-center justify-between rounded border px-2.5 py-1.5 font-mono text-[10px] ${
                w.connected
                  ? 'border-emerald-500/70 bg-emerald-950/50 text-emerald-200'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-yellow-400'
              }`}
            >
              <span>{w.label}</span>
              <span className="font-bold">{w.connected ? '✓ LIGADO' : 'ABERTO'}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
