import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  PLC_ALL_BIT_ADDRESSES,
  type LadderComparatorNode,
  type LadderConditionNode,
  type LadderRung,
  type PlcComparatorOp,
  type PlcContactKind,
  type PlcOutputAddress,
  type PlcOutputKind,
} from '../types';
import { usePlcStore } from '../usePlcStore';

const CONTACT_SYMBOL: Record<PlcContactKind, string> = {
  NO_CONTACT: '| |',
  NC_CONTACT: '|/|',
  P_EDGE: '|P|',
  N_EDGE: '|N|',
};

const CONTACT_LABEL: Record<PlcContactKind, string> = {
  NO_CONTACT: 'NA',
  NC_CONTACT: 'NF',
  P_EDGE: 'R_TRIG',
  N_EDGE: 'F_TRIG',
};

const OUTPUT_SYMBOL: Record<PlcOutputKind, string> = {
  COIL: '( )',
  SET_COIL: '(S)',
  RESET_COIL: '(R)',
};

const CMP_OPS: readonly PlcComparatorOp[] = ['==', '>=', '>', '<=', '<'];

export function LadderEditor() {
  const level = usePlcStore((s) => s.level);
  const sim = usePlcStore((s) => s.sim);

  const addRung = usePlcStore((s) => s.addRung);
  const deleteRung = usePlcStore((s) => s.deleteRung);
  const moveRung = usePlcStore((s) => s.moveRung);
  const addBranch = usePlcStore((s) => s.addBranch);
  const deleteBranch = usePlcStore((s) => s.deleteBranch);
  const addConditionNode = usePlcStore((s) => s.addConditionNode);
  const updateContactNode = usePlcStore((s) => s.updateContactNode);
  const updateComparatorNode = usePlcStore((s) => s.updateComparatorNode);
  const deleteConditionNode = usePlcStore((s) => s.deleteConditionNode);
  const updateRungOutput = usePlcStore((s) => s.updateRungOutput);
  const updateTimerPt = usePlcStore((s) => s.updateTimerPt);
  const updateCounterPv = usePlcStore((s) => s.updateCounterPv);

  const palette = level.palette;
  const addressOptions = palette.allowedAddresses ?? PLC_ALL_BIT_ADDRESSES;
  const allowedInstructions = palette.allowedInstructions ?? [
    'NO_CONTACT',
    'NC_CONTACT',
    'P_EDGE',
    'N_EDGE',
    'COIL',
    'SET_COIL',
    'RESET_COIL',
  ];

  const contactChoices = (['NO_CONTACT', 'NC_CONTACT', 'P_EDGE', 'N_EDGE'] as const).filter(
    (k) => allowedInstructions.includes(k)
  );
  const coilChoices = (['COIL', 'SET_COIL', 'RESET_COIL'] as const).filter((k) =>
    allowedInstructions.includes(k)
  );

  const doubleCoils = sim.powerFlow.doubleCoilAddresses;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-700 bg-slate-900/95">
      {/* Barra superior do Monitor Online */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/70 px-3 py-1.5 font-mono text-[10px]">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-200">
            MONITOR ONLINE — LADDER (IEC 61131-3)
          </span>
          <span
            className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
              sim.scan.phase === 'READ_INPUTS'
                ? 'bg-emerald-600/40 text-emerald-200'
                : sim.scan.phase === 'EXEC_RUNG'
                  ? 'bg-amber-600/40 text-amber-200'
                  : sim.scan.phase === 'WRITE_OUTPUTS'
                    ? 'bg-sky-600/40 text-sky-200'
                    : 'bg-slate-800 text-slate-400'
            }`}
          >
            SCAN: {sim.scan.phase}
            {sim.scan.phase === 'EXEC_RUNG' ? ` (R${sim.scan.activeRungIndex + 1})` : ''}
            {' · '}#{sim.scan.cycleCount}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {doubleCoils.length > 0 && (
            <span className="flex items-center gap-1 rounded border border-rose-500/80 bg-rose-950/80 px-2 py-0.5 text-rose-200">
              <AlertTriangle className="h-3 w-3" />
              Dupla bobina: {doubleCoils.join(', ')}
            </span>
          )}
          {palette.allowEdit && palette.allowAddRung && (
            <button
              type="button"
              onClick={() => addRung()}
              className="flex items-center gap-1 rounded border border-violet-600/70 bg-violet-950/60 px-2 py-0.5 text-violet-200 hover:bg-violet-900/70"
            >
              <Plus className="h-3 w-3" />
              Nova Rung
            </button>
          )}
        </div>
      </div>

      {/* Lista de Rungs */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
        {sim.rungs.map((rung: LadderRung, rIdx: number) => {
          const isRungActive = Boolean(sim.powerFlow.activeRungs[rung.id]);
          const isCurrentScanRung =
            sim.scan.phase === 'EXEC_RUNG' && sim.scan.activeRungIndex === rIdx;
          const canEditRung = palette.allowEdit && !rung.locked;

          return (
            <div
              key={rung.id}
              className={`rounded-lg border p-2.5 transition ${
                isCurrentScanRung
                  ? 'border-amber-400 bg-amber-950/25 ring-1 ring-amber-400/50'
                  : isRungActive
                    ? 'border-emerald-500/70 bg-emerald-950/15'
                    : 'border-slate-700 bg-slate-950/65'
              }`}
            >
              {/* Cabeçalho da Rung */}
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-[10px]">
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-bold text-slate-300">
                    R{rIdx + 1}
                  </span>
                  {rung.comment && (
                    <span className="text-slate-400">{rung.comment}</span>
                  )}
                  {rung.locked && (
                    <span className="rounded border border-slate-700 px-1 text-[8px] text-slate-500">
                      FIXA
                    </span>
                  )}
                </div>

                {canEditRung && (
                  <div className="flex items-center gap-1">
                    {palette.allowReorderRungs && (
                      <>
                        <button
                          type="button"
                          onClick={() => moveRung(rung.id, 'up')}
                          disabled={rIdx === 0}
                          className="rounded border border-slate-700 bg-slate-800 p-1 text-slate-300 hover:bg-slate-700 disabled:opacity-35"
                          title="Mover para cima"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveRung(rung.id, 'down')}
                          disabled={rIdx === sim.rungs.length - 1}
                          className="rounded border border-slate-700 bg-slate-800 p-1 text-slate-300 hover:bg-slate-700 disabled:opacity-35"
                          title="Mover para baixo"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </>
                    )}
                    {palette.allowAddBranch && (
                      <button
                        type="button"
                        onClick={() => addBranch(rung.id)}
                        className="flex items-center gap-0.5 rounded border border-sky-700/70 bg-sky-950/50 px-1.5 py-0.5 font-mono text-[9px] text-sky-200 hover:bg-sky-900/60"
                      >
                        <Plus className="h-2.5 w-2.5" />
                        Ramo OR
                      </button>
                    )}
                    {palette.allowDeleteRung && (
                      <button
                        type="button"
                        onClick={() => deleteRung(rung.id)}
                        className="rounded border border-rose-800/70 bg-rose-950/40 p-1 text-rose-300 hover:bg-rose-900/60"
                        title="Remover rung"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Corpo gráfico Ladder */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {/* Barra esquerda (+) */}
                <div
                  className={`h-full min-h-[44px] w-1.5 shrink-0 rounded ${
                    sim.runMode === 'RUN' ? 'bg-emerald-500' : 'bg-slate-600'
                  }`}
                />

                {/* Ramos paralelos (OR) */}
                <div className="flex flex-1 flex-col gap-1.5">
                  {rung.branches.map((br) => {
                    const branchOn = Boolean(sim.powerFlow.activeBranches[br.id]);
                    return (
                      <div key={br.id} className="flex items-center gap-1.5">
                        <div
                          className={`h-0.5 w-4 shrink-0 ${
                            branchOn ? 'bg-emerald-400' : 'bg-slate-600'
                          }`}
                        />

                        {br.nodes.map((node: LadderConditionNode, nIdx: number) => {
                          const nodeOn = Boolean(sim.powerFlow.activeNodes[node.id]);
                          return (
                            <div key={node.id} className="flex items-center gap-1.5">
                              {nIdx > 0 && (
                                <div
                                  className={`h-0.5 w-3 shrink-0 ${
                                    nodeOn ? 'bg-emerald-400' : 'bg-slate-600'
                                  }`}
                                />
                              )}

                              {node.kind === 'CMP' ? (
                                <ComparatorChip
                                  node={node}
                                  active={nodeOn}
                                  cv={sim.counters[node.sourceId]?.cv ?? 0}
                                  editable={canEditRung}
                                  onUpdate={(patch) =>
                                    updateComparatorNode(rung.id, br.id, node.id, patch)
                                  }
                                />
                              ) : (
                                <div
                                  className={`flex flex-col items-center rounded border px-2 py-1 font-mono transition ${
                                    nodeOn
                                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200 shadow-[0_0_10px_rgba(16,185,129,0.35)]'
                                      : 'border-slate-600 bg-slate-900 text-slate-300'
                                  }`}
                                >
                                  <div className="flex items-center gap-1">
                                    <span className="text-[11px] font-bold">
                                      {CONTACT_SYMBOL[node.kind]}
                                    </span>
                                    {canEditRung ? (
                                      <select
                                        value={node.address}
                                        onChange={(e) =>
                                          updateContactNode(rung.id, br.id, node.id, {
                                            address: e.target.value,
                                          })
                                        }
                                        className="rounded border border-slate-700 bg-slate-950 px-1 py-0 text-[10px] text-slate-100"
                                      >
                                        {addressOptions.map((addr) => (
                                          <option key={addr} value={addr}>
                                            {addr}
                                          </option>
                                        ))}
                                      </select>
                                    ) : (
                                      <span className="text-[10px] font-bold">
                                        {node.address}
                                      </span>
                                    )}
                                  </div>

                                  {canEditRung ? (
                                    <div className="mt-0.5 flex items-center gap-1">
                                      <select
                                        value={node.kind}
                                        onChange={(e) =>
                                          updateContactNode(rung.id, br.id, node.id, {
                                            kind: e.target.value as PlcContactKind,
                                          })
                                        }
                                        className="rounded border border-slate-700 bg-slate-950 px-1 py-0 text-[9px] text-slate-300"
                                      >
                                        {contactChoices.map((k) => (
                                          <option key={k} value={k}>
                                            {CONTACT_LABEL[k]}
                                          </option>
                                        ))}
                                      </select>
                                      {br.nodes.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            deleteConditionNode(rung.id, br.id, node.id)
                                          }
                                          className="text-rose-400 hover:text-rose-300"
                                          title="Remover contato"
                                        >
                                          <Trash2 className="h-2.5 w-2.5" />
                                        </button>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-[8px] text-slate-400">
                                      {CONTACT_LABEL[node.kind]}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {canEditRung && (
                          <button
                            type="button"
                            onClick={() =>
                              addConditionNode(rung.id, br.id, {
                                id: 'tmp',
                                kind: 'NO_CONTACT',
                                address: addressOptions[0] ?? 'I0.0',
                              })
                            }
                            className="rounded border border-slate-700 bg-slate-800 px-1.5 py-1 font-mono text-[9px] text-slate-300 hover:bg-slate-700"
                            title="Adicionar contato em série (AND)"
                          >
                            + AND
                          </button>
                        )}

                        {canEditRung && rung.branches.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteBranch(rung.id, br.id)}
                            className="rounded p-1 text-rose-400 hover:bg-rose-950/60"
                            title="Remover ramo"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}

                        <div
                          className={`h-0.5 flex-1 min-w-[16px] ${
                            branchOn ? 'bg-emerald-400' : 'bg-slate-600'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Saída (Bobina / Timer / Contador) */}
                <div className="shrink-0">
                  {rung.output.kind === 'COIL' ||
                  rung.output.kind === 'SET_COIL' ||
                  rung.output.kind === 'RESET_COIL' ? (
                    <div
                      className={`flex min-w-[92px] flex-col items-center rounded border px-2.5 py-1.5 font-mono transition ${
                        isRungActive
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                          : 'border-slate-600 bg-slate-900 text-slate-300'
                      }`}
                    >
                      <span className="text-xs font-bold">
                        {OUTPUT_SYMBOL[rung.output.kind]} {rung.output.address}
                      </span>
                      {canEditRung && coilChoices.length > 1 && (
                        <select
                          value={rung.output.kind}
                          onChange={(e) =>
                            updateRungOutput(rung.id, {
                              kind: e.target.value as PlcOutputKind,
                              address: rung.output.kind === 'COIL' ||
                                rung.output.kind === 'SET_COIL' ||
                                rung.output.kind === 'RESET_COIL'
                                ? rung.output.address
                                : ('Q0.0' as PlcOutputAddress),
                            })
                          }
                          className="mt-1 rounded border border-slate-700 bg-slate-950 px-1 py-0 text-[9px] text-slate-200"
                        >
                          {coilChoices.map((k) => (
                            <option key={k} value={k}>
                              {k === 'COIL' ? 'COIL' : k === 'SET_COIL' ? 'SET (S)' : 'RESET (R)'}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  ) : rung.output.kind === 'TON' ||
                    rung.output.kind === 'TOF' ||
                    rung.output.kind === 'TP' ? (
                    <div
                      className={`flex min-w-[128px] flex-col gap-0.5 rounded border px-2.5 py-1.5 font-mono text-[10px] ${
                        sim.timers[rung.output.id]?.q
                          ? 'border-violet-400 bg-violet-500/25 text-violet-100'
                          : 'border-violet-700/70 bg-slate-900 text-violet-200'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>{rung.output.kind}</span>
                        <span>{rung.output.id}</span>
                      </div>
                      <div className="text-[9px] text-slate-300">
                        ET: {((sim.timers[rung.output.id]?.etMs ?? 0) / 1000).toFixed(1)}s
                      </div>
                      <div className="flex items-center gap-1 text-[9px]">
                        <span>PT:</span>
                        {palette.allowEditTimerPt ? (
                          <input
                            type="number"
                            step={500}
                            min={0}
                            max={15000}
                            value={rung.output.ptMs}
                            onChange={(e) =>
                              updateTimerPt(rung.id, Number(e.target.value) || 0)
                            }
                            className="w-16 rounded border border-slate-700 bg-slate-950 px-1 py-0 text-[9px] text-amber-200"
                          />
                        ) : (
                          <span>{(rung.output.ptMs / 1000).toFixed(1)}s</span>
                        )}
                        <span className="text-slate-400">ms</span>
                      </div>
                    </div>
                  ) : rung.output.kind === 'CTU' || rung.output.kind === 'CTUD' ? (
                    <div
                      className={`flex min-w-[132px] flex-col gap-0.5 rounded border px-2.5 py-1.5 font-mono text-[10px] ${
                        sim.counters[rung.output.id]?.q
                          ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                          : 'border-cyan-700/70 bg-slate-900 text-cyan-200'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>{rung.output.kind}</span>
                        <span>{rung.output.id}</span>
                      </div>
                      <div className="text-[9px] text-slate-200">
                        CV: <strong>{sim.counters[rung.output.id]?.cv ?? 0}</strong> / PV:{' '}
                        {palette.allowEditCounterPv ? (
                          <input
                            type="number"
                            min={1}
                            max={99}
                            value={rung.output.pv}
                            onChange={(e) =>
                              updateCounterPv(rung.id, Number(e.target.value) || 1)
                            }
                            className="w-10 rounded border border-slate-700 bg-slate-950 px-1 py-0 text-[9px] text-cyan-200"
                          />
                        ) : (
                          <strong>{rung.output.pv}</strong>
                        )}
                      </div>
                      <div className="text-[8px] text-slate-400">
                        {rung.output.countDownAddress ? `CD:${rung.output.countDownAddress} ` : ''}
                        {rung.output.resetAddress ? `R:${rung.output.resetAddress}` : ''}
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Barra direita (-) */}
                <div
                  className={`h-full min-h-[44px] w-1.5 shrink-0 rounded ${
                    isRungActive ? 'bg-amber-400' : 'bg-slate-600'
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ComparatorChip({
  node,
  active,
  cv,
  editable,
  onUpdate,
}: {
  node: LadderComparatorNode;
  active: boolean;
  cv: number;
  editable: boolean;
  onUpdate: (patch: { op?: PlcComparatorOp; value?: number }) => void;
}) {
  return (
    <div
      className={`flex flex-col items-center rounded border px-2 py-1 font-mono text-[10px] ${
        active
          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
          : 'border-slate-600 bg-slate-900 text-slate-300'
      }`}
    >
      <div className="flex items-center gap-1 font-bold">
        <span>{node.sourceId}.CV</span>
        {editable ? (
          <select
            value={node.op}
            onChange={(e) => onUpdate({ op: e.target.value as PlcComparatorOp })}
            className="rounded border border-slate-700 bg-slate-950 px-0.5 text-[9px]"
          >
            {CMP_OPS.map((op) => (
              <option key={op} value={op}>
                {op}
              </option>
            ))}
          </select>
        ) : (
          <span>{node.op}</span>
        )}
        <span>{node.value}</span>
      </div>
      <span className="text-[8px] text-slate-400">atual={cv}</span>
    </div>
  );
}
