// @contexto INDICE.md · src/components/cash/README.md
/**
 * shift-prices.schemas.ts — los tipos de `<iswc-shift-prices>`.
 */

/** La ambito de la regla: por turno (jornada) o por franja horaria. */
export type PriceScope = 'shift' | 'band';

/** Como cambia la regla el precio: un descuento (porcentaje) o un precio fijo. */
export type PriceMode = 'discount' | 'price';

/** Una regla de precio por turno o por franja. */
export type ShiftPriceRule = {
  /** El identificador (el que se aplica). */
  id: string;
  /** El nombre que ve la persona. */
  name: string;
  /** La ambito: `shift` (por turno) o `band` (por franja horaria). */
  scope: PriceScope;
  /** El turno (cuando la ambito es `shift`; en una franja, el turno al que pertenece si lo tiene). */
  shift: string;
  /** La hora de inicio de la franja (`HH:MM`); vacia si la ambito es `shift`. */
  start: string;
  /** La hora de fin de la franja (`HH:MM`); vacia si la ambito es `shift`. */
  end: string;
  /** Como cambia el precio: `discount` (resta un porcentaje) o `price` (pone un precio fijo). */
  mode: PriceMode;
  /** El valor: el porcentaje (0-100) del descuento o el importe del precio fijo. */
  value: number;
  /** Si la regla esta vigente (`false` = no se puede aplicar). */
  active?: boolean;
};

/** Por que se solapan dos reglas. */
export type OverlapReason = 'shift' | 'band' | 'context';

/** Un solape entre dos reglas (las dos pueden aplicar a la vez). */
export type ShiftPriceOverlap = {
  /** El identificador de la primera regla. */
  a: string;
  /** El identificador de la segunda regla. */
  b: string;
  /** Por que se solapan. */
  reason: OverlapReason;
};

/** Los eventos del componente: `declare static events` en la clase. */
export type ShiftPricesEventos = {
  /** Se cargaron las reglas (de la base de datos o de la propiedad). */
  'iswc-shift-price-load': { rules: number; overlaps: number };
  /** Se aplico una regla (el total ya sale calculado). */
  'iswc-shift-price-apply': {
    id: string;
    name: string;
    mode: PriceMode;
    value: number;
    base: number;
    total: number;
    currency: string;
  };
  /** Se quito la regla aplicada. */
  'iswc-shift-price-remove': { base: number; total: number; currency: string };
  /** Hay reglas que se solapan. */
  'iswc-shift-price-overlap': { overlaps: number };
};
