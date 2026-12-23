export const PNEUMATICS_MODULE_TITLES: Readonly<Partial<Record<number, string>>> = {
  0: 'Módulo 0 — O que é Eletropneumática',
  1: 'Módulo 1 — Acionamento Elétrico Direto (24 Vcc)',
  2: 'Módulo 2 — Ciclos Automáticos e Relés',
  3: 'Módulo 3 — Controle de Velocidade e Boas Práticas',
  4: 'Módulo 4 — Manutenção Eletropneumática / Plantão',
};

export function pct(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(1, Math.max(0, done / total));
}
