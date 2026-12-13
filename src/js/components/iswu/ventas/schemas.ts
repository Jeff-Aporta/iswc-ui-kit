// @contexto INDICE.md · src/js/components/iswu/ventas/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/ventas`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * order-void.schemas.ts — los tipos de `<iswc-order-void>`.
 */

/** Como esta la orden (`abierta`, `cerrada` o `anulada`). */
export type EstadoOrden = 'abierta' | 'cerrada' | 'anulada';

/** Los estados de un pago de la orden. */
export type EstadoPago = 'pagado' | 'pendiente' | 'anulado' | 'revertido';

/** La orden que se anula (la que pone la app). */
export type Orden = {
  /** El identificador de la orden. */
  id: string;
  /** El estado de la orden (`abierta`, `cerrada` o `anulada`). */
  estado: string;
  /** El total de la orden. */
  total: number;
};

/** Un pago de la orden. */
export type Pago = {
  /** El identificador del pago. */
  id: string;
  /** La forma de pago (tarjeta, efectivo, transferencia…). */
  metodo: string;
  /** El importe del pago. */
  monto: number;
  /** El estado del pago (`pagado`, `pendiente`, `anulado` o `revertido`). */
  estado: string;
};

/** La anulacion guardada en la base de datos del navegador. */
export type Anulacion = {
  /** El identificador de la orden anulada. */
  orden: string;
  /** El motivo de la anulacion. */
  motivo: string;
  /** Los pagos que quedaron reiniciados (el JSON de la lista). */
  pagos: Pago[];
  /** La fecha de la anulacion (ISO). */
  fecha: string;
};

/** Los eventos del componente: `declare static events` en la clase. */
export type OrderVoidEventos = {
  /** La orden quedo anulada: el motivo, los pagos reiniciados y la fecha. */
  'iswc-order-void': { orden: string; motivo: string; pagos: Pago[]; fecha: string };
  /** Se cargo el estado de la anulacion desde la base de datos del navegador. */
  'iswc-order-void-load': { orden: string; anulada: boolean; motivo: string; fecha: string };
  /** La orden no se pudo anular (no esta cerrada, ya esta anulada o falta el motivo). */
  'iswc-order-void-blocked': { orden: string; reason: string };
};
