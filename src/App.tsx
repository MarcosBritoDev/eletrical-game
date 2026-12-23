import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Home, Layers, LayoutGrid } from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { DEFAULT_SIMULATION_TICK_MS } from './engine/simulator';
import { ControlDoor } from './components/ControlDoor';
import { EquipmentSelector } from './components/EquipmentSelector';
import { InspectionDesk } from './components/InspectionDesk';
import { LevelResultBanner } from './components/LevelResultBanner';
import { LevelSelectModal } from './components/LevelSelectModal';
import { MainHub } from './components/MainHub';
import { MotorWidget } from './components/MotorWidget';
import { MultimeterWidget } from './components/MultimeterWidget';
import { PanelSVG } from './components/PanelSVG';
import { PlantaoGeral } from './components/PlantaoGeral';
import { RealisticBackdrop } from './components/RealisticBackdrop';
import { Toolbar } from './components/Toolbar';
import { TutorialCoachmark } from './components/TutorialCoachmark';
import { VisualModeToggle } from './components/VisualModeToggle';
import { FoundationsWorkspace } from './equipment/foundations/components/FoundationsWorkspace';
import { useFoundationsStore } from './equipment/foundations/useFoundationsStore';
import { HmiNetworksWorkspace } from './equipment/hmi-networks/components/HmiNetworksWorkspace';
import { useHmiStore } from './equipment/hmi-networks/useHmiStore';
import { InstrumentationPidWorkspace } from './equipment/instrumentation-pid/components/InstrumentationPidWorkspace';
import { usePidStore } from './equipment/instrumentation-pid/usePidStore';
import { MotorsWorkspace } from './equipment/motors/components/MotorsWorkspace';
import { useMotorsStore } from './equipment/motors/useMotorsStore';
import { PlcWorkspace } from './equipment/plc/components/PlcWorkspace';
import { usePlcStore } from './equipment/plc/usePlcStore';
import { PneumaticsWorkspace } from './equipment/pneumatics/components/PneumaticsWorkspace';
import { usePneumaticsStore } from './equipment/pneumatics/usePneumaticsStore';
import { SafetyWorkspace } from './equipment/safety/components/SafetyWorkspace';
import { useSafetyStore } from './equipment/safety/useSafetyStore';
import { SensorsWorkspace } from './equipment/sensors/components/SensorsWorkspace';
import { useSensorsStore } from './equipment/sensors/useSensorsStore';
import { VfdWorkspace } from './equipment/vfd/components/VfdWorkspace';
import { useVfdStore } from './equipment/vfd/useVfdStore';
import { setLastPlayedSession } from './menu/progressUtils';
import { useIndustrialStore } from './store/useIndustrialStore';

const LOG_COLOR_MAP = {
  info: 'text-slate-300',
  warning: 'text-amber-300',
  error: 'text-red-300',
  success: 'text-emerald-300',
} as const;

export function App() {
  const activeView = useIndustrialStore((s) => s.activeView);
  const activeEquipmentId = useIndustrialStore((s) => s.activeEquipmentId);
  const tick = useIndustrialStore((s) => s.tick);
  const level = useIndustrialStore((s) => s.level);
  const foundationLevel = useFoundationsStore((s) => s.level);
  const sensorLevel = useSensorsStore((s) => s.level);
  const plcLevel = usePlcStore((s) => s.level);
  const vfdLevel = useVfdStore((s) => s.level);
  const motorsLevel = useMotorsStore((s) => s.level);
  const pneumaticsLevel = usePneumaticsStore((s) => s.level);
  const safetyLevel = useSafetyStore((s) => s.level);
  const hmiLevel = useHmiStore((s) => s.level);
  const pidLevel = usePidStore((s) => s.level);
  const shortCircuit = useIndustrialStore((s) => s.sim.shortCircuit);
  const victoryAchieved = useIndustrialStore((s) => s.victoryAchieved);
  const winMessage = useIndustrialStore((s) => s.winMessage);
  const winProgress = useIndustrialStore((s) => s.winProgress);
  const logs = useIndustrialStore((s) => s.logs);
  const setLevelSelectOpen = useIndustrialStore((s) => s.setLevelSelectOpen);
  const setEquipmentSelectOpen = useIndustrialStore((s) => s.setEquipmentSelectOpen);
  const openHub = useIndustrialStore((s) => s.openHub);
  const setToolMode = useIndustrialStore((s) => s.setToolMode);
  const setPendingFrom = useIndustrialStore((s) => s.setPendingFrom);
  const clearProbes = useIndustrialStore((s) => s.clearProbes);
  const resetLevel = useIndustrialStore((s) => s.resetLevel);

  const activeLevelInfo =
    activeEquipmentId === 'foundations'
      ? foundationLevel
      : activeEquipmentId === 'sensors'
        ? sensorLevel
        : activeEquipmentId === 'plc'
          ? plcLevel
          : activeEquipmentId === 'vfd'
            ? vfdLevel
            : activeEquipmentId === 'motors'
              ? motorsLevel
              : activeEquipmentId === 'pneumatics'
                ? pneumaticsLevel
                : activeEquipmentId === 'safety'
                  ? safetyLevel
                  : activeEquipmentId === 'hmi-networks'
                    ? hmiLevel
                    : activeEquipmentId === 'instrumentation-pid'
                      ? pidLevel
                      : level;

  useEffect(() => {
    if (activeView !== 'workspace') {
      return;
    }
    setLastPlayedSession({
      equipmentId: activeEquipmentId,
      levelId: activeLevelInfo.id,
      levelTitle: activeLevelInfo.title,
    });
  }, [activeView, activeEquipmentId, activeLevelInfo.id, activeLevelInfo.title]);

  useEffect(() => {
    if (activeView !== 'workspace' || activeEquipmentId !== 'panel') {
      return;
    }
    const id = window.setInterval(() => {
      tick(DEFAULT_SIMULATION_TICK_MS);
    }, DEFAULT_SIMULATION_TICK_MS);
    return () => window.clearInterval(id);
  }, [activeView, activeEquipmentId, tick]);

  useEffect(() => {
    const unlockAudio = (): void => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if (event.key === 'Escape') {
        const state = useIndustrialStore.getState();
        if (state.pendingFrom) {
          setPendingFrom(null);
        } else if (state.probeRed || state.probeBlack) {
          clearProbes();
        }
        return;
      }

      switch (event.key.toLowerCase()) {
        case '1':
          setToolMode('connect');
          break;
        case '2':
          setToolMode('remove');
          break;
        case '3':
          setToolMode('probe_red');
          break;
        case '4':
          setToolMode('probe_black');
          break;
        case 'r': {
          const userWires = useIndustrialStore
            .getState()
            .sim.wires.filter((w) => w.id.startsWith('user-w-')).length;
          if (userWires >= 3) {
            const confirmed = window.confirm(
              `Resetar a fase atual? Você adicionou ${userWires} cabos que serão removidos.`
            );
            if (!confirmed) {
              return;
            }
          }
          resetLevel();
          break;
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [clearProbes, resetLevel, setPendingFrom, setToolMode]);

  if (activeView === 'hub') {
    return (
      <RealisticBackdrop id="hub">
        <MainHub />
        <EquipmentSelector />
        <LevelSelectModal />
      </RealisticBackdrop>
    );
  }

  if (activeView === 'inspection-desk') {
    return (
      <RealisticBackdrop id="inspection-desk">
        <InspectionDesk />
      </RealisticBackdrop>
    );
  }

  if (activeView === 'plantao-geral') {
    return (
      <RealisticBackdrop id="plantao-geral">
        <PlantaoGeral />
      </RealisticBackdrop>
    );
  }

  if (activeEquipmentId === 'foundations') {
    return (
      <RealisticBackdrop id="foundations">
        <FoundationsWorkspace />
        <EquipmentSelector />
        <LevelSelectModal />
      </RealisticBackdrop>
    );
  }

  if (activeEquipmentId === 'sensors') {
    return (
      <RealisticBackdrop id="sensors">
        <SensorsWorkspace />
        <EquipmentSelector />
        <LevelSelectModal />
      </RealisticBackdrop>
    );
  }

  if (activeEquipmentId === 'plc') {
    return (
      <RealisticBackdrop id="plc">
        <PlcWorkspace />
        <EquipmentSelector />
        <LevelSelectModal />
      </RealisticBackdrop>
    );
  }

  if (activeEquipmentId === 'vfd') {
    return (
      <RealisticBackdrop id="vfd">
        <VfdWorkspace />
        <EquipmentSelector />
        <LevelSelectModal />
      </RealisticBackdrop>
    );
  }

  if (activeEquipmentId === 'motors') {
    return (
      <RealisticBackdrop id="motors">
        <MotorsWorkspace />
        <EquipmentSelector />
        <LevelSelectModal />
      </RealisticBackdrop>
    );
  }

  if (activeEquipmentId === 'pneumatics') {
    return (
      <RealisticBackdrop id="pneumatics">
        <PneumaticsWorkspace />
        <EquipmentSelector />
        <LevelSelectModal />
      </RealisticBackdrop>
    );
  }

  if (activeEquipmentId === 'safety') {
    return (
      <RealisticBackdrop id="safety">
        <SafetyWorkspace />
        <EquipmentSelector />
        <LevelSelectModal />
      </RealisticBackdrop>
    );
  }

  if (activeEquipmentId === 'hmi-networks') {
    return (
      <RealisticBackdrop id="hmi-networks">
        <HmiNetworksWorkspace />
        <EquipmentSelector />
        <LevelSelectModal />
      </RealisticBackdrop>
    );
  }

  if (activeEquipmentId === 'instrumentation-pid') {
    return (
      <RealisticBackdrop id="instrumentation-pid">
        <InstrumentationPidWorkspace />
        <EquipmentSelector />
        <LevelSelectModal />
      </RealisticBackdrop>
    );
  }

  return (
    <RealisticBackdrop id="panel">
      <div className="flex min-h-screen w-screen flex-col overflow-y-auto bg-transparent text-slate-100 lg:h-screen lg:overflow-hidden">
        {/* Cabeçalho compacto */}
        <header className="surface-metal flex items-center justify-between gap-3 border-b border-slate-800 px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="rounded bg-sky-600 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">
            M{level.module} • L{String(level.order).padStart(2, '0')}
          </span>
          <h1 className="truncate font-mono text-xs font-bold text-slate-100">
            {level.title}
          </h1>
          <span className="hidden truncate text-[11px] text-slate-400 md:inline">
            {level.difficulty}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 font-mono text-[10px]">
          {shortCircuit?.active && (
            <span className="flex items-center gap-1 rounded border border-red-500/80 bg-red-950/90 px-2 py-0.5 text-red-200">
              <AlertTriangle className="h-3 w-3" />
              {shortCircuit.message}
            </span>
          )}
          {victoryAchieved && (
            <span className="flex items-center gap-1 rounded border border-emerald-500/80 bg-emerald-950/90 px-2 py-0.5 text-emerald-200">
              <CheckCircle2 className="h-3 w-3" />
              Concluída!
            </span>
          )}
          {!victoryAchieved && winProgress > 0 && winMessage && (
            <span className="rounded border border-sky-500/60 bg-sky-950/80 px-2 py-0.5 text-sky-200">
              {winMessage}
            </span>
          )}
          <VisualModeToggle />
          <button
            type="button"
            onClick={openHub}
            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-slate-200 hover:bg-slate-700"
          >
            <Home className="h-3 w-3 text-cyan-400" />
            Menu
          </button>
          <button
            type="button"
            onClick={() => setEquipmentSelectOpen(true)}
            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-slate-200 hover:bg-slate-700"
          >
            <LayoutGrid className="h-3 w-3 text-sky-400" />
            Equipamentos
          </button>
          <button
            type="button"
            onClick={() => setLevelSelectOpen(true)}
            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-slate-200 hover:bg-slate-700"
          >
            <Layers className="h-3 w-3 text-amber-400" />
            Selecionar Fase
          </button>
        </div>
      </header>

      {/* Área principal lado a lado */}
      <main className="flex min-h-0 flex-1 flex-col gap-2 p-2 lg:flex-row">
        <section className="flex min-h-[340px] min-w-0 flex-1 flex-col gap-2 lg:min-h-0">
          <Toolbar />
          <TutorialCoachmark />
          <div className="min-h-[280px] flex-1 lg:min-h-0">
            <PanelSVG />
          </div>
        </section>

        <aside className="flex w-full shrink-0 flex-col gap-2 lg:w-[276px] lg:overflow-y-auto">
          <ControlDoor />
          <MultimeterWidget />
          <MotorWidget />

          {/* Ordem de serviço */}
          <div className="rounded-lg border border-sky-800/70 bg-sky-950/40 px-2.5 py-2 text-[11px] leading-snug text-sky-200">
            <span className="font-mono font-bold text-sky-300">OS: </span>
            {level.briefing}
          </div>

          {/* Log rápido de eventos */}
          <section className="flex min-h-[110px] flex-1 flex-col rounded-lg border border-slate-700 bg-slate-900/90 p-2 shadow">
            <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1">
              <h2 className="font-mono text-[10px] font-bold tracking-wider text-slate-300 uppercase">
                Log de Eventos
              </h2>
              <span className="font-mono text-[10px] text-slate-500">{logs.length}</span>
            </div>
            <ul className="flex-1 space-y-1 overflow-y-auto font-mono text-[10px]">
              {logs.map((entry) => (
                <li
                  key={entry.id}
                  className={`rounded border border-slate-800/80 bg-slate-950/60 px-1.5 py-1 ${LOG_COLOR_MAP[entry.kind]}`}
                >
                  <span className="mr-1 text-slate-500">
                    {(entry.timeMs / 1000).toFixed(1)}s
                  </span>
                  {entry.message}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </main>

      <LevelResultBanner />
      <EquipmentSelector />
      <LevelSelectModal />
      </div>
    </RealisticBackdrop>
  );
}

export default App;
