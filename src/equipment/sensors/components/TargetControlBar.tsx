import { Box, Droplets, MoveRight, Ban, Disc } from 'lucide-react';
import { useSensorsStore } from '../useSensorsStore';
import type { TargetMaterial } from '../types';

const TARGET_OPTIONS: readonly {
  readonly id: TargetMaterial;
  readonly label: string;
  readonly activeClass: string;
}[] = [
  { id: 'NONE', label: 'Sem Alvo', activeClass: 'border-slate-400 bg-slate-700 text-white' },
  { id: 'METAL', label: 'Metal', activeClass: 'border-amber-400 bg-amber-500/25 text-amber-200' },
  { id: 'PLASTIC', label: 'Plástico', activeClass: 'border-sky-400 bg-sky-500/25 text-sky-200' },
  { id: 'LIQUID', label: 'Líquido', activeClass: 'border-cyan-400 bg-cyan-500/25 text-cyan-200' },
];

function TargetIcon({ id }: { id: TargetMaterial }) {
  switch (id) {
    case 'NONE':
      return <Ban className="h-3.5 w-3.5" />;
    case 'METAL':
      return <Disc className="h-3.5 w-3.5" />;
    case 'PLASTIC':
      return <Box className="h-3.5 w-3.5" />;
    case 'LIQUID':
      return <Droplets className="h-3.5 w-3.5" />;
  }
}

export function TargetControlBar() {
  const targetMaterial = useSensorsStore((s) => s.sim.targetMaterial);
  const targetDistance = useSensorsStore((s) => s.sim.targetDistance);
  const setTargetMaterial = useSensorsStore((s) => s.setTargetMaterial);
  const setTargetDistance = useSensorsStore((s) => s.setTargetDistance);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[10px]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-bold tracking-wider text-slate-400 uppercase">Alvo:</span>
        {TARGET_OPTIONS.map((opt) => {
          const active = targetMaterial === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTargetMaterial(opt.id)}
              className={`flex items-center gap-1 rounded border px-2 py-1 font-bold transition ${
                active
                  ? opt.activeClass
                  : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <TargetIcon id={opt.id} />
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5">
        <span className="font-bold tracking-wider text-slate-400 uppercase">Distância:</span>
        <button
          type="button"
          onClick={() => setTargetDistance('FAR')}
          className={`rounded border px-2 py-1 font-bold transition ${
            targetDistance === 'FAR'
              ? 'border-slate-400 bg-slate-700 text-white'
              : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
          }`}
        >
          Longe (FAR)
        </button>
        <button
          type="button"
          onClick={() => setTargetDistance('NEAR')}
          className={`flex items-center gap-1 rounded border px-2 py-1 font-bold transition ${
            targetDistance === 'NEAR'
              ? 'border-emerald-400 bg-emerald-600/30 text-emerald-200 ring-1 ring-emerald-400/50'
              : 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
        >
          <MoveRight
            className={`h-3.5 w-3.5 transition-transform ${targetDistance === 'NEAR' ? 'translate-x-0.5' : ''}`}
          />
          Perto (NEAR)
        </button>
      </div>
    </div>
  );
}
