import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import {
  getBackdropConfig,
  type BackdropId,
  type SurfaceTexture,
} from '../theme/backdropRegistry';
import { useVisualMode } from '../theme/visualSettings';

interface RealisticBackdropProps {
  readonly id: BackdropId;
  readonly children: ReactNode;
  readonly className?: string;
}

const TEXTURE_STYLE_MAP: Readonly<Record<SurfaceTexture, CSSProperties>> = {
  METAL: {
    backgroundImage:
      'repeating-linear-gradient(0deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(90deg, rgba(148,163,184,0.015) 0px, rgba(148,163,184,0.015) 1px, transparent 1px, transparent 24px)',
  },
  BRUSHED: {
    backgroundImage:
      'repeating-linear-gradient(90deg, rgba(255,255,255,0.016) 0px, rgba(255,255,255,0.016) 1px, transparent 1px, transparent 3px)',
  },
  ESD_DESK: {
    backgroundImage:
      'radial-gradient(rgba(16,185,129,0.06) 0.75px, transparent 0.75px), linear-gradient(180deg, rgba(6,78,59,0.12), rgba(2,6,23,0.22))',
    backgroundSize: '18px 18px, 100% 100%',
  },
  CONTROL_ROOM: {
    backgroundImage:
      'linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px)',
    backgroundSize: '32px 32px',
  },
  NONE: {},
};

export function RealisticBackdrop({ id, children, className = '' }: RealisticBackdropProps) {
  const [visualMode] = useVisualMode();
  const config = getBackdropConfig(id);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [config.imagePath]);

  if (visualMode === 'FOCUS') {
    return (
      <div
        data-backdrop-id={config.id}
        data-visual-mode="FOCUS"
        className={`relative min-h-screen w-full bg-slate-950 text-slate-100 ${className}`}
      >
        <div className="relative z-10 flex min-h-screen flex-col">{children}</div>
      </div>
    );
  }

  return (
    <div
      data-backdrop-id={config.id}
      data-visual-mode="REALISTIC"
      className={`relative min-h-screen w-full overflow-x-clip bg-slate-950 text-slate-100 ${className}`}
      style={{ backgroundImage: config.fallbackGradient }}
    >
      {/* Camada 1: Imagem fotográfica real (com fallback silencioso via onError) */}
      {!imageFailed && (
        <img
          src={config.imagePath}
          alt=""
          aria-hidden="true"
          decoding="async"
          onError={() => setImageFailed(true)}
          className="pointer-events-none fixed inset-0 h-full w-full object-cover select-none"
          style={{
            opacity: config.opacity,
            filter: `blur(${config.blurPx}px) brightness(0.55) contrast(1.05)`,
          }}
        />
      )}

      {/* Camada 2: Overlay de legibilidade + textura industrial sutil */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-slate-950/92"
      />
      {config.surfaceTexture !== 'NONE' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 opacity-75"
          style={TEXTURE_STYLE_MAP[config.surfaceTexture]}
        />
      )}

      {/* Camada 3: Conteúdo principal nítido */}
      <div className="relative z-10 flex min-h-screen flex-col">{children}</div>
    </div>
  );
}
