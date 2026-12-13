// @contexto INDICE.md · src/js/components/iswu/cash/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/cash`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * cash-count.schemas.ts — the types of `<iswc-cash-count>`.
 */

/** How the cash count stands (counting, blocked by a missing justification or closed). */
export type CashCountStatus = 'counting' | 'blocked' | 'closed';

/** One denomination of the count (the value, the expected quantity —or none— and its label). */
export type Denomination = {
  /** The value of the denomination (a positive number). */
  value: number;
  /** The expected quantity (or `null` when the denomination has no expected quantity). */
  expected: number | null;
  /** The label of the denomination (empty when it has none). */
  label: string;
};

/** One line of the count (the denomination, what was expected, what was counted and the difference). */
export type CashCountLine = {
  /** The value of the denomination. */
  value: number;
  /** The label of the denomination. */
  label: string;
  /** The expected quantity (or `null`). */
  expected: number | null;
  /** The counted quantity. */
  counted: number;
  /** The counted subtotal (the value times the counted quantity). */
  subtotal: number;
  /** The expected subtotal (or `null` when there is no expected quantity). */
  expectedSubtotal: number | null;
  /** The difference of the line (the counted subtotal minus the expected one; `null` when there is no expected). */
  difference: number | null;
};

/** The events of the component: `declare static events` in the class. */
export type CashCountEventos = {
  /** A denomination was counted: the new quantity and the new total. */
  'iswc-cash-count': { denomination: number; counted: number; total: number };
  /** The count was closed: the totals, the difference and the justification. */
  'iswc-cash-closed': { count: string; totalCounted: number; totalExpected: number; difference: number; justification: string };
  /** The count could not be closed: the difference has no justification. */
  'iswc-cash-blocked': { count: string; difference: number; reason: string };
};

/**
 * cash-session.schemas.ts — tipos de `<iswc-cash-session>`.
 */

/** Los estados de la sesión de caja (el ciclo de vida del turno). */
export type CashSessionStatus = 'closed' | 'open' | 'counting' | 'closedX' | 'closedZ';

/** Un movimiento de caja del turno (lo que suma o resta del efectivo). */
export type CashMovement = {
  /** El id del movimiento. */
  id: string;
  /** La clase del movimiento: `sale`, `payment`, `in` or `out`. */
  type: string;
  /** El importe del movimiento (positivo suma, negativo resta). */
  amount: number;
  /** La nota del movimiento. */
  note: string;
};

/** El resumen de un turno: lo que entró, lo que salió y lo que quedó. */
export type CashSessionSummary = {
  /** El efectivo con el que se abrió el turno. */
  opening: number;
  /** Las ventas del turno. */
  sales: number;
  /** Los pagos del turno (lo cobrado por otros medios, sin contar). */
  payments: number;
  /** Los ingresos de caja del turno. */
  cashIn: number;
  /** Los egresos de caja del turno. */
  cashOut: number;
  /** El efectivo esperado al cierre (lo que debería haber en caja). */
  expected: number;
  /** El efectivo contado al cierre (el arqueo). */
  counted: number;
  /** La diferencia entre lo contado y lo esperado. */
  difference: number;
};

/** El cierre X: el cierre del turno de una caja. */
export type CashSessionCloseX = {
  /** El id del turno que se cierra. */
  shift: string;
  /** La caja que se cierra. */
  register: string;
  /** El resumen del cierre. */
  summary: CashSessionSummary;
  /** La hora del cierre. */
  closedAt: string;
};

/** El cierre Z: el cierre del turno con la lectura de todas las cajas. */
export type CashSessionCloseZ = {
  /** El id del turno que se cierra. */
  shift: string;
  /** El resumen del cierre. */
  summary: CashSessionSummary;
  /** Las cajas leídas (cada una con su efectivo contado). */
  registers: { register: string; counted: number }[];
  /** La hora del cierre. */
  closedAt: string;
};

/** Los eventos del componente: `declare static events` en la clase. */
export type CashSessionEventos = {
  /** Se abrió el turno: el efectivo inicial queda registrado. */
  'iswc-cash-open': { shift: string; register: string; opening: number; currency: string };
  /** Se cambió el efectivo inicial (antes de abrir). */
  'iswc-cash-opening-change': { shift: string; register: string; opening: number; currency: string };
  /** Se cerró el turno con el cierre X. */
  'iswc-cash-close-x': { shift: string; register: string; summary: CashSessionSummary; currency: string };
  /** Se cerró el turno con el cierre Z. */
  'iswc-cash-close-z': { shift: string; summary: CashSessionSummary; registers: { register: string; counted: number }[]; currency: string };
  /** El turno ya estaba cerrado: no se puede volver a abrir ni a cerrar. */
  'iswc-cash-blocked': { shift: string; register: string; reason: string };
};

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
