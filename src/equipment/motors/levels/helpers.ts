export const MOTORS_MODULE_TITLES: Readonly<Partial<Record<number, string>>> = {
  0: 'Módulo 0 — O que é um Motor por Dentro',
  1: 'Módulo 1 — Fechamento de 6 Pontas (Y / Δ)',
  2: 'Módulo 2 — Fechamento de 12 Pontas (ΔΔ / YY / Δ / Y)',
  3: 'Módulo 3 — Testes com Megômetro e Ohmímetro',
  4: 'Módulo 4 — Manutenção de Motores / Plantão',
};

export function pct(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(1, Math.max(0, done / total));
}
