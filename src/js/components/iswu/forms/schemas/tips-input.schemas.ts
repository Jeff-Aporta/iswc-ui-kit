// @contexto INDICE.md · src/components/forms/README.md
/**
 * tips-input.schemas.ts — tipos de `<iswc-tips-input>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase. */
export type TipsInputEventos = {
  'iswc-tips-change': {
    mode: 'percent' | 'amount';
    percent: number;
    amount: number;
    base: number;
    total: number;
    currency: string;
    decimals: number;
    formatted: string;
  };
};
