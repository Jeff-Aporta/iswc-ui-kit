// @contexto INDICE.md · src/components/forms/README.md
/**
 * modifier-picker.schemas.ts — tipos de `<iswc-modifier-picker>`.
 */

/** Un extra (un modificador del producto): lo que se puede elegir y lo que suma al producto. */
export type Extra = {
  /** El identificador (el que se guarda y el que se avisa). */
  id: string;
  /** El nombre que ve la persona. */
  name: string;
  /** Lo que suma al producto (cero si el extra es gratis). */
  price: number;
  /** Si el extra está disponible (`false` = no se puede elegir). */
  available?: boolean;
};

/** Un extra elegido (con su nota, si la tiene). */
export type SelectedExtra = {
  /** El identificador del extra. */
  id: string;
  /** El nombre que ve la persona. */
  name: string;
  /** Lo que suma al producto. */
  price: number;
  /** La nota del ítem (lo que la persona escribe para ese extra). */
  note: string;
};

/** El resumen de la selección (lo que avisa el componente). */
export type ModifierSummary = {
  /** Los extras elegidos (con su nota). */
  selected: SelectedExtra[];
  /** Cuántos extras hay elegidos. */
  count: number;
  /** El mínimo de extras a elegir. */
  min: number;
  /** El máximo de extras a elegir (0 = sin máximo). */
  max: number;
  /** Lo que suman los extras (el precio que se suma al producto). */
  extraTotal: number;
  /** El precio del producto con los extras sumados. */
  total: number;
  /** El precio del producto sin extras. */
  productPrice: number;
  /** La moneda (código ISO 4217). */
  currency: string;
  /** `true` cuando la selección cumple el mínimo (y no pasa del máximo). */
  valid: boolean;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ModifierPickerEvents = {
  'iswc-modifier-change': ModifierSummary;
  'iswc-modifier-apply': ModifierSummary;
};
