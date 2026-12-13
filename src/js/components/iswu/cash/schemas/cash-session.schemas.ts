// @contexto INDICE.md · src/js/components/iswu/cash/README.md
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
