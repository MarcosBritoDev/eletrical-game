import { useMemo, useRef, useState } from 'react';
import { Activity, Gauge, X, RotateCcw, Zap } from 'lucide-react';
import { computeMultimeterReading } from '../engine';
import { useSimulatorStore } from '../store/useSimulatorStore';

export function Multimeter() {
  const {
    sim,
    multimeter,
    toggleMultimeter,
    setMultimeterMode,
    clearProbes,
  } = useSimulatorStore();

  const [pos, setPos] = useState({ x: 24, y: 80 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );

  const reading = useMemo(
    () =>
      computeMultimeterReading(
        sim,
        multimeter.mode,
        multimeter.probeA,
        multimeter.probeB,
        multimeter.clampWireId
      ),
    [sim, multimeter.mode, multimeter.probeA, multimeter.probeB, multimeter.clampWireId]
  );

  if (!multimeter.open) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    setPos({
      x: Math.max(8, dragRef.current.origX + (e.clientX - dragRef.current.startX)),
      y: Math.max(56, dragRef.current.origY + (e.clientY - dragRef.current.startY)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div
      style={{ left: pos.x, top: pos.y }}
      className="fixed z-40 w-[238px] rounded-2xl bg-amber-500 p-1.5 shadow-[0_20px_45px_rgba(0,0,0,0.65)] border-2 border-amber-300 select-none"
    >
      <div className="rounded-xl bg-slate-900 text-slate-100 overflow-hidden">
        {/* Draggable header */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="flex items-center justify-between px-3 py-2 bg-amber-500 text-slate-950 cursor-grab active:cursor-grabbing"
        >
          <div className="flex items-center gap-1.5 font-extrabold text-[11px] tracking-tight">
            <Gauge className="w-3.5 h-3.5" />
            MULTÍMETRO / ALICATE
          </div>
          <button
            type="button"
            onClick={toggleMultimeter}
            className="p-0.5 rounded hover:bg-amber-600/40 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* LCD Screen */}
        <div className="m-2.5 p-2.5 rounded-lg bg-[#c8d5b9] text-slate-900 border-2 border-slate-700 shadow-inner font-mono">
          <div className="flex items-center justify-between text-[9px] font-bold uppercase opacity-75">
            <span>
              {multimeter.mode === 'voltage' && 'AC V~'}
              {multimeter.mode === 'continuity' && 'Ω / CONT'}
              {multimeter.mode === 'current' && 'CLAMP A~'}
            </span>
            <span>{reading.continuityBeep ? '🔊 BIP' : 'AUTO'}</span>
          </div>
          <div className="flex items-baseline justify-end gap-1 mt-0.5">
            <span className="text-3xl font-black tracking-tighter leading-none">
              {reading.display}
            </span>
            <span className="text-sm font-extrabold">{reading.unit}</span>
          </div>
          <div className="mt-1 text-[9px] font-semibold leading-tight text-slate-800">
            {reading.note}
          </div>
        </div>

        {/* Mode Selector */}
        <div className="grid grid-cols-3 gap-1 px-2.5 pb-2">
          <button
            type="button"
            onClick={() => setMultimeterMode('voltage')}
            className={`py-1.5 rounded-md text-[10px] font-bold flex flex-col items-center gap-0.5 cursor-pointer transition ${
              multimeter.mode === 'voltage'
                ? 'bg-sky-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Zap className="w-3 h-3" />
            V~
          </button>
          <button
            type="button"
            onClick={() => setMultimeterMode('continuity')}
            className={`py-1.5 rounded-md text-[10px] font-bold flex flex-col items-center gap-0.5 cursor-pointer transition ${
              multimeter.mode === 'continuity'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Activity className="w-3 h-3" />
            Ω
          </button>
          <button
            type="button"
            onClick={() => setMultimeterMode('current')}
            className={`py-1.5 rounded-md text-[10px] font-bold flex flex-col items-center gap-0.5 cursor-pointer transition ${
              multimeter.mode === 'current'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Gauge className="w-3 h-3" />
            A~
          </button>
        </div>

        {/* Connected Probes info */}
        <div className="px-2.5 pb-2.5 space-y-1.5 text-[10px]">
          {multimeter.mode !== 'current' ? (
            <div className="grid grid-cols-2 gap-1.5">
              <div
                className={`px-2 py-1 rounded border font-mono truncate ${
                  multimeter.nextProbe === 'A'
                    ? 'border-red-400 bg-red-950/50 text-red-200'
                    : 'border-slate-700 bg-slate-800 text-slate-300'
                }`}
              >
                + {multimeter.probeA ?? 'Clique...'}
              </div>
              <div
                className={`px-2 py-1 rounded border font-mono truncate ${
                  multimeter.nextProbe === 'B'
                    ? 'border-slate-300 bg-slate-700 text-white'
                    : 'border-slate-700 bg-slate-800 text-slate-300'
                }`}
              >
                - {multimeter.probeB ?? 'Clique...'}
              </div>
            </div>
          ) : (
            <div className="px-2 py-1 rounded border border-amber-500/50 bg-amber-950/30 text-amber-200 font-mono truncate">
              Cabo: {multimeter.clampWireId ?? 'Clique em um fio'}
            </div>
          )}

          <button
            type="button"
            onClick={clearProbes}
            className="w-full py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-medium flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Limpar pontas
          </button>
        </div>
      </div>
    </div>
  );
}
