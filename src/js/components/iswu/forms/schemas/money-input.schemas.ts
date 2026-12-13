// @contexto INDICE.md · src/components/forms/README.md
/**
 * money-input.schemas.ts — tipos de `<iswc-money-input>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type MoneyInputEventos = {
  'iswc-money-change': { value: number; currency: string; decimals: number; formatted: string };
};
