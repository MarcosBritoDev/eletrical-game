import type { VfdLevelDefinition } from '../types';

export const VFD_MODULE_TITLES: Readonly<Record<number, string>> = {
  0: 'Módulo 0 — O que é um Inversor (Do Zero)',
  1: 'Módulo 1 — Parametrização Básica',
  2: 'Módulo 2 — Entradas Digitais, Analógicas e Multispeed',
  3: 'Módulo 3 — Aplicações Industriais e Proteção',
  4: 'Módulo 4 — Diagnóstico de Falhas / Plantão VFD',
};

export function createVfdLevel(def: VfdLevelDefinition): VfdLevelDefinition {
  return def;
}
