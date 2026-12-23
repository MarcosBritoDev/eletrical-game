import { AlertTriangle, Cable, CheckCircle2, Network, Wrench } from 'lucide-react';
import {
  HMI_FAULT_LABELS,
  type HmiFaultType,
  type Rs485BaudRate,
  type Rs485Parity,
} from '../types';
import { useHmiStore } from '../useHmiStore';

const DIAG_OPTIONS: HmiFaultType[] = [
  'WRONG_SUBNET_IP',
  'DUPLICATE_IP',
  'BROKEN_ETHERNET_CABLE',
  'WRONG_HMI_TAG',
  'DUPLICATE_SLAVE_ID',
  'BAUDRATE_MISMATCH',
  'MISSING_RS485_TERMINATOR',
];

export function NetworkMapPanel() {
  const sim = useHmiStore((s) => s.sim);
  const level = useHmiStore((s) => s.level);
  const setSelectedTab = useHmiStore((s) => s.setSelectedTab);
  const updateNodeField = useHmiStore((s) => s.updateNodeField);
  const submitDiagnosis = useHmiStore((s) => s.submitDiagnosis);

  const ethNodes = sim.nodes.filter((n) => n.slaveId === undefined);
  const rtuNodes = sim.nodes.filter((n) => n.slaveId !== undefined);

  const showTabs = sim.protocol === 'BOTH';
  const activeTab =
    sim.protocol === 'ETHERNET' ? 'ETHERNET' : sim.protocol === 'RS485' ? 'RS485' : sim.selectedTab;

  return (
    <aside className="flex flex-col gap-2">
      {/* Mapa de rede */}
      <section className="rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
        <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
          <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-indigo-300 uppercase">
            <Network className="h-3.5 w-3.5" />
            Mapa de Rede
          </span>
          {showTabs && (
            <div className="flex gap-1 font-mono text-[9px]">
              {(['ETHERNET', 'RS485'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSelectedTab(tab)}
                  className={`rounded border px-2 py-0.5 font-bold ${
                    activeTab === tab
                      ? 'border-indigo-400 bg-indigo-950/80 text-indigo-200'
                      : 'border-slate-700 bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab === 'ETHERNET' ? 'Ethernet' : 'RS-485'}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Lista de nós */}
        <div className="space-y-2">
          {activeTab === 'ETHERNET' &&
            ethNodes.map((node) => (
              <div
                key={node.id}
                className="rounded-lg border border-slate-700 bg-slate-950/80 p-2 font-mono text-[10px]"
              >
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-bold text-slate-100">
                    {node.label}{' '}
                    <span className="text-[9px] text-slate-500">({node.kind})</span>
                  </span>
                  <div className="flex items-center gap-1">
                    {node.kind === 'SWITCH' ? (
                      <button
                        type="button"
                        onClick={() => updateNodeField(node.id, { powered: !node.powered })}
                        className={`rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                          node.powered
                            ? 'border-emerald-500 bg-emerald-950/70 text-emerald-300'
                            : 'border-rose-500 bg-rose-950/70 text-rose-300'
                        }`}
                      >
                        24V: {node.powered ? 'ON' : 'OFF'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateNodeField(node.id, { linkUp: !node.linkUp })}
                        className={`flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                          node.linkUp
                            ? 'border-emerald-500 bg-emerald-950/70 text-emerald-300'
                            : 'border-rose-500 bg-rose-950/70 text-rose-300'
                        }`}
                      >
                        <Cable className="h-2.5 w-2.5" />
                        LINK: {node.linkUp ? 'UP' : 'DOWN'}
                      </button>
                    )}
                  </div>
                </div>

                {node.kind !== 'SWITCH' && (
                  <div className="grid grid-cols-2 gap-1.5">
                    <label className="flex flex-col text-[9px] text-slate-400">
                      IP
                      <input
                        type="text"
                        value={node.ip}
                        onChange={(e) => updateNodeField(node.id, { ip: e.target.value })}
                        className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-100"
                      />
                    </label>
                    <label className="flex flex-col text-[9px] text-slate-400">
                      Device Name
                      <input
                        type="text"
                        value={node.deviceName}
                        onChange={(e) =>
                          updateNodeField(node.id, { deviceName: e.target.value })
                        }
                        className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-100"
                      />
                    </label>
                    {node.port !== undefined && (
                      <label className="col-span-2 flex items-center justify-between text-[9px] text-slate-400">
                        <span>Porta TCP (Modbus)</span>
                        <input
                          type="number"
                          value={node.port}
                          onChange={(e) =>
                            updateNodeField(node.id, { port: Number(e.target.value) })
                          }
                          className="w-20 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-right text-[10px] text-slate-100"
                        />
                      </label>
                    )}
                  </div>
                )}
              </div>
            ))}

          {activeTab === 'RS485' &&
            rtuNodes.map((node) => (
              <div
                key={node.id}
                className="rounded-lg border border-slate-700 bg-slate-950/80 p-2 font-mono text-[10px]"
              >
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-bold text-slate-100">
                    {node.label}
                    {node.isBusEndpoint && (
                      <span className="ml-1 text-[8px] text-amber-400">[PONTA]</span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateNodeField(node.id, {
                        terminator120Ohm: !node.terminator120Ohm,
                      })
                    }
                    className={`rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                      node.terminator120Ohm
                        ? 'border-amber-400 bg-amber-950/80 text-amber-200'
                        : 'border-slate-700 bg-slate-900 text-slate-400'
                    }`}
                  >
                    120 Ω: {node.terminator120Ohm ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-[9px]">
                  <label className="flex flex-col text-slate-400">
                    Slave ID
                    <input
                      type="number"
                      min={0}
                      max={247}
                      value={node.slaveId ?? 0}
                      onChange={(e) =>
                        updateNodeField(node.id, { slaveId: Number(e.target.value) })
                      }
                      className="rounded border border-slate-700 bg-slate-900 px-1 py-0.5 text-[10px] text-slate-100"
                    />
                  </label>
                  <label className="flex flex-col text-slate-400">
                    Baud Rate
                    <select
                      value={node.baudRate ?? 19200}
                      onChange={(e) =>
                        updateNodeField(node.id, {
                          baudRate: Number(e.target.value) as Rs485BaudRate,
                        })
                      }
                      className="rounded border border-slate-700 bg-slate-900 px-1 py-0.5 text-[10px] text-slate-100"
                    >
                      <option value={9600}>9600</option>
                      <option value={19200}>19200</option>
                      <option value={38400}>38400</option>
                    </select>
                  </label>
                  <label className="flex flex-col text-slate-400">
                    Paridade
                    <select
                      value={node.parity ?? 'EVEN'}
                      onChange={(e) =>
                        updateNodeField(node.id, {
                          parity: e.target.value as Rs485Parity,
                        })
                      }
                      className="rounded border border-slate-700 bg-slate-900 px-1 py-0.5 text-[10px] text-slate-100"
                    >
                      <option value="NONE">NONE</option>
                      <option value="EVEN">EVEN</option>
                      <option value="ODD">ODD</option>
                    </select>
                  </label>
                </div>

                {node.abInverted !== undefined && (
                  <button
                    type="button"
                    onClick={() =>
                      updateNodeField(node.id, { abInverted: !node.abInverted })
                    }
                    className={`mt-1.5 w-full rounded border px-2 py-0.5 text-[9px] font-bold ${
                      node.abInverted
                        ? 'border-rose-500 bg-rose-950/70 text-rose-200'
                        : 'border-emerald-700 bg-emerald-950/50 text-emerald-300'
                    }`}
                  >
                    Polaridade A/B: {node.abInverted ? 'INVERTIDA (Corrigir)' : 'OK (A+/B-)'}
                  </button>
                )}
              </div>
            ))}
        </div>
      </section>

      {/* Diagnóstico da rede */}
      <section className="rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-bold uppercase">
          <span className="text-slate-200">Diagnóstico</span>
          {sim.diagnostics.issues.length === 0 ? (
            <span className="flex items-center gap-1 text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              REDE SAUDÁVEL
            </span>
          ) : (
            <span className="flex items-center gap-1 text-rose-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              {sim.diagnostics.issues.length} ALERTA(S)
            </span>
          )}
        </div>

        <ul className="space-y-1 font-mono text-[10px]">
          {sim.diagnostics.issues.map((issue, i) => (
            <li
              key={i}
              className={`rounded border px-2 py-1 ${
                issue.severity === 'ERROR'
                  ? 'border-rose-700/70 bg-rose-950/40 text-rose-200'
                  : 'border-amber-700/70 bg-amber-950/40 text-amber-200'
              }`}
            >
              {issue.message}
            </li>
          ))}
        </ul>
      </section>

      {/* Seletor de diagnóstico cego */}
      {level.showDiagnosisSelector && (
        <section className="rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-bold text-amber-300 uppercase">
            <Wrench className="h-3.5 w-3.5" />
            Qual é a falha oculta?
          </div>
          <div className="space-y-1">
            {DIAG_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => submitDiagnosis(opt)}
                className={`w-full rounded border px-2 py-1 text-left font-mono text-[10px] ${
                  sim.submittedDiagnosis === opt
                    ? 'border-indigo-400 bg-indigo-950/80 text-indigo-100'
                    : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500'
                }`}
              >
                {HMI_FAULT_LABELS[opt]}
              </button>
            ))}
          </div>
        </section>
      )}
    </aside>
  );
}
