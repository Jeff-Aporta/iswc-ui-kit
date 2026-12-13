// @contexto INDICE.md · src/components/layout/README.md
/**
 * floor-plan.schemas.ts — tipos de `<iswc-floor-plan>`.
 */

/** Una mesa del plano: su número, su sector, su estado y dónde está (en % del plano). */
export type Mesa = {
  id: string;
  numero: string;
  sector: string;
  estado: string;
  x: number;
  y: number;
  capacidad?: number;
};

/** Un sector del salón (los del filtro). */
export type Sector = {
  id: string;
  nombre: string;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase. */
export type FloorPlanEventos = {
  'iswc-floor-plan-move': { id: string; x: number; y: number; sector: string };
  'iswc-floor-plan-state': { id: string; estado: string; anterior: string | null };
  'iswc-floor-plan-filter': { sector: string };
};
