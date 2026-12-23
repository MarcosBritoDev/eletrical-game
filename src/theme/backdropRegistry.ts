export type VisualMode = 'REALISTIC' | 'FOCUS';

export type SurfaceTexture = 'METAL' | 'BRUSHED' | 'ESD_DESK' | 'CONTROL_ROOM' | 'NONE';

export type BackdropId =
  | 'hub'
  | 'foundations'
  | 'panel'
  | 'sensors'
  | 'plc'
  | 'vfd'
  | 'motors'
  | 'pneumatics'
  | 'safety'
  | 'hmi-networks'
  | 'instrumentation-pid'
  | 'inspection-desk'
  | 'plantao-geral';

export interface BackdropConfig {
  readonly id: BackdropId;
  readonly imagePath: string;
  readonly opacity: number;
  readonly blurPx: number;
  readonly fallbackGradient: string;
  readonly surfaceTexture: SurfaceTexture;
}

export const BACKDROP_REGISTRY: Readonly<Record<BackdropId, BackdropConfig>> = {
  hub: {
    id: 'hub',
    imagePath: '/backdrops/factory-hub.webp',
    opacity: 0.24,
    blurPx: 3,
    fallbackGradient:
      'radial-gradient(circle at 20% 15%, rgba(14, 116, 144, 0.22), transparent 45%), radial-gradient(circle at 80% 80%, rgba(30, 58, 138, 0.2), transparent 50%), linear-gradient(160deg, #0b1220 0%, #020617 55%, #0a101d 100%)',
    surfaceTexture: 'METAL',
  },
  foundations: {
    id: 'foundations',
    imagePath: '/backdrops/foundations.webp',
    opacity: 0.22,
    blurPx: 3,
    fallbackGradient:
      'radial-gradient(circle at 25% 20%, rgba(6, 182, 212, 0.16), transparent 45%), linear-gradient(165deg, #0d1726 0%, #020617 60%, #08121f 100%)',
    surfaceTexture: 'BRUSHED',
  },
  panel: {
    id: 'panel',
    imagePath: '/backdrops/panel.webp',
    opacity: 0.22,
    blurPx: 3,
    fallbackGradient:
      'radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.15), transparent 50%), linear-gradient(180deg, #0f172a 0%, #020617 65%, #090e1a 100%)',
    surfaceTexture: 'METAL',
  },
  sensors: {
    id: 'sensors',
    imagePath: '/backdrops/sensors.webp',
    opacity: 0.2,
    blurPx: 3,
    fallbackGradient:
      'radial-gradient(circle at 18% 22%, rgba(16, 185, 129, 0.16), transparent 48%), linear-gradient(160deg, #071918 0%, #020617 58%, #07131a 100%)',
    surfaceTexture: 'BRUSHED',
  },
  plc: {
    id: 'plc',
    imagePath: '/backdrops/plc.webp',
    opacity: 0.22,
    blurPx: 3,
    fallbackGradient:
      'radial-gradient(circle at 75% 15%, rgba(139, 92, 246, 0.18), transparent 46%), linear-gradient(160deg, #100f24 0%, #020617 60%, #0a0f1f 100%)',
    surfaceTexture: 'CONTROL_ROOM',
  },
  vfd: {
    id: 'vfd',
    imagePath: '/backdrops/vfd.webp',
    opacity: 0.2,
    blurPx: 3,
    fallbackGradient:
      'radial-gradient(circle at 30% 18%, rgba(245, 158, 11, 0.15), transparent 46%), linear-gradient(165deg, #181410 0%, #020617 58%, #0d111b 100%)',
    surfaceTexture: 'METAL',
  },
  motors: {
    id: 'motors',
    imagePath: '/backdrops/motors.webp',
    opacity: 0.24,
    blurPx: 3,
    fallbackGradient:
      'radial-gradient(circle at 70% 25%, rgba(249, 115, 22, 0.16), transparent 48%), linear-gradient(165deg, #171210 0%, #020617 60%, #0c0e14 100%)',
    surfaceTexture: 'METAL',
  },
  pneumatics: {
    id: 'pneumatics',
    imagePath: '/backdrops/pneumatics.webp',
    opacity: 0.22,
    blurPx: 3,
    fallbackGradient:
      'radial-gradient(circle at 22% 18%, rgba(20, 184, 166, 0.17), transparent 46%), linear-gradient(160deg, #08181b 0%, #020617 60%, #091119 100%)',
    surfaceTexture: 'BRUSHED',
  },
  safety: {
    id: 'safety',
    imagePath: '/backdrops/safety.webp',
    opacity: 0.2,
    blurPx: 3,
    fallbackGradient:
      'radial-gradient(circle at 78% 18%, rgba(244, 63, 94, 0.16), transparent 45%), linear-gradient(165deg, #1a0d14 0%, #020617 60%, #0d0e17 100%)',
    surfaceTexture: 'METAL',
  },
  'hmi-networks': {
    id: 'hmi-networks',
    imagePath: '/backdrops/hmi-networks.webp',
    opacity: 0.24,
    blurPx: 3,
    fallbackGradient:
      'radial-gradient(circle at 28% 15%, rgba(99, 102, 241, 0.18), transparent 48%), linear-gradient(160deg, #0d1226 0%, #020617 60%, #070d1c 100%)',
    surfaceTexture: 'CONTROL_ROOM',
  },
  'instrumentation-pid': {
    id: 'instrumentation-pid',
    imagePath: '/backdrops/instrumentation-pid.webp',
    opacity: 0.22,
    blurPx: 3,
    fallbackGradient:
      'radial-gradient(circle at 72% 20%, rgba(132, 204, 22, 0.14), transparent 46%), linear-gradient(165deg, #0d1712 0%, #020617 60%, #091118 100%)',
    surfaceTexture: 'BRUSHED',
  },
  'inspection-desk': {
    id: 'inspection-desk',
    imagePath: '/backdrops/inspection-desk.webp',
    opacity: 0.2,
    blurPx: 2,
    fallbackGradient:
      'radial-gradient(circle at 20% 10%, rgba(20, 83, 45, 0.22), transparent 45%), radial-gradient(circle at 80% 90%, rgba(15, 23, 42, 0.5), transparent 55%), linear-gradient(160deg, #0a1714 0%, #030a0b 58%, #071211 100%)',
    surfaceTexture: 'ESD_DESK',
  },
  'plantao-geral': {
    id: 'plantao-geral',
    imagePath: '/backdrops/plantao-geral.webp',
    opacity: 0.24,
    blurPx: 3,
    fallbackGradient:
      'radial-gradient(circle at 25% 18%, rgba(245, 158, 11, 0.16), transparent 45%), radial-gradient(circle at 82% 75%, rgba(239, 68, 68, 0.12), transparent 48%), linear-gradient(165deg, #16110e 0%, #020617 60%, #0c0d14 100%)',
    surfaceTexture: 'METAL',
  },
};

export function getBackdropConfig(id: BackdropId): BackdropConfig {
  return BACKDROP_REGISTRY[id];
}
