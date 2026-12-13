// @contexto INDICE.md · src/js/components/iswu/crm/README.md
/**
 * coupon-list.schemas.ts — los tipos de `<iswc-coupon-list>`.
 */

/** Un cupon de la lista. */
export type CouponFila = {
  /** El identificador del cupon. */
  id: string;
  /** El codigo del cupon (el que se Canjea). */
  codigo: string;
  /** El nombre del cupon. */
  nombre: string;
  /** El tipo de beneficio (`porcentaje` o `monto`). */
  tipoDescuento: string;
  /** El valor del beneficio. */
  valor: number;
  /** La fecha desde la que vale (YYYY-MM-DD; vacio = siempre). */
  vigenciaDesde: string;
  /** La fecha hasta la que vale (YYYY-MM-DD; vacio = siempre). */
  vigenciaHasta: string;
  /** Los usos maximos (0 = sin limite). */
  maxUsos: number;
  /** Los usos que lleva. */
  usos: number;
  /** El estado que declara la fila (`pausado`, `cancelado`...). */
  estado: string;
  /** El cliente al que pertenece el cupon (vacio = para todos). */
  clienteId: string;
};

/** Un canje (una redencion de un cupon). */
export type CanjeFila = {
  /** El identificador del canje. */
  id: string;
  /** El codigo (o el id) del cupon canjeado. */
  cupon: string;
  /** El id del cliente que canjeo. */
  clienteId: string;
  /** La fecha del canje (el texto que trae la base). */
  fecha: string;
  /** El valor del canje. */
  valor: number;
  /** El estado del canje (`canjeado`, `anulado`...). */
  estado: string;
};

/** Los filtros de la lista (el estado y la busqueda). */
export type CouponFiltros = {
  /** El estado que se ve (vacio = todos). */
  estado: string;
  /** Lo que se busca en el codigo o en el nombre (vacio = todos). */
  busqueda: string;
};

/** Los eventos del componente: `declare static events` en la clase. */
export type CouponListEventos = {
  /** Se cargaron los cupones (de la base de datos o de la propiedad). */
  'iswc-coupon-list-load': { total: number; visibles: number; canjes: number };
  /** Se aplicaron los filtros (el estado y la busqueda). */
  'iswc-coupon-list-filter': { estado: string; busqueda: string; visibles: number };
  /** Se pico un cupon de la lista. */
  'iswc-coupon-select': { id: string; codigo: string; estado: string; usos: number; maxUsos: number };
};
