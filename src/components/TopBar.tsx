import { RotateCcw, Zap } from 'lucide-react';
import { LEGACY_LEVELS as LEVELS } from '../levels/legacy';
import { useSimulatorStore } from '../store/useSimulatorStore';

export function TopBar() {
  const { currentLevelId, loadLevel, resetLevel, levelCompleted } =
    useSimulatorStore();

  return (
    <header className="h-14 px-4 flex items-center justify-between bg-slate-950/95 border-b border-slate-800 shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow">
          <Zap className="w-5 h-5 text-slate-950 fill-slate-950" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-tight text-slate-100 leading-none">
            EletroLab <span className="text-amber-400 font-mono">IEC</span>
          </h1>
          <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
            Simulador de Comandos Elétricos e Manutenção de Painéis
          </p>
        </div>
      </div>

      {/* Level Switcher */}
      <div className="flex items-center gap-2">
        {LEVELS.map((lvl) => {
          const active = lvl.id === currentLevelId;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => loadLevel(lvl.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition border ${
                active
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Fase {lvl.number}
              {active && levelCompleted ? ' ✓' : ''}
            </button>
          );
        })}

        <button
          type="button"
          onClick={resetLevel}
          title="Reiniciar fase atual"
          className="ml-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reiniciar
        </button>
      </div>
    </header>
  );
}
