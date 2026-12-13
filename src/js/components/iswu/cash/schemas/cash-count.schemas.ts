// @contexto INDICE.md · src/js/components/iswu/cash/README.md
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
