import { Eye, Image as ImageIcon } from 'lucide-react';
import { useVisualMode } from '../theme/visualSettings';

interface VisualModeToggleProps {
  readonly className?: string;
}

export function VisualModeToggle({ className = '' }: VisualModeToggleProps) {
  const [visualMode, , toggleMode] = useVisualMode();
  const isRealistic = visualMode === 'REALISTIC';

  return (
    <button
      type="button"
      onClick={toggleMode}
      aria-pressed={isRealistic}
      title={
        isRealistic
          ? 'Modo Realista ativo — clique para alternar para Foco (fundo limpo)'
          : 'Modo Foco ativo — clique para alternar para Realista (fundo industrial)'
      }
      className={`flex shrink-0 items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-bold transition ${
        isRealistic
          ? 'border-sky-500/60 bg-sky-950/60 text-sky-200 hover:bg-sky-900/70'
          : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-500 hover:text-slate-100'
      } ${className}`}
    >
      {isRealistic ? (
        <ImageIcon className="h-3 w-3 text-sky-400" />
      ) : (
        <Eye className="h-3 w-3 text-slate-400" />
      )}
      <span>{isRealistic ? 'Realista' : 'Foco'}</span>
    </button>
  );
}
