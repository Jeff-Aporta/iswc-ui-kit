// @contexto INDICE.md · src/js/components/checkout/README.md
/**
 * checkout-sheet.schemas.ts — tipos de `<iswc-checkout-sheet>`.
 */

/** Una forma de pago (la que elige quien cobra). */
export type MetodoPago = {
  /** Identificador estable del método (lo guarda el estado). */
  id: string;
  /** El nombre que se ve. */
  nombre: string;
  /** La nota del método (una pista, si hace falta). */
  nota?: string;
};

/** El resumen del cobro (lo que ve quien cobra y lo que viaja en el aviso del pago). */
export type ResumenCobro = {
  /** El consumo: lo que se cobra antes del descuento y la propina. */
  consumo: number;
  /** El descuento aplicado (nunca mayor que el consumo). */
  descuento: number;
  /** La propina (por importe o por porcentaje). */
  propina: number;
  /** Lo que hay que cobrar: el consumo menos el descuento más la propina. */
  total: number;
  /** La base sobre la que se calcula la propina por porcentaje (el consumo menos el descuento). */
  base: number;
  /** La moneda de los importes. */
  currency: string;
};

/** Por qué cambió el cobro (lo dice el evento del cambio). */
export type AccionCobro = 'carga' | 'metodo' | 'descuento' | 'propina' | 'pago';

/** El estado que se guarda en la base de datos del navegador. */
export type EstadoCobro = {
  /** El método de pago elegido. */
  metodo: string;
  /** El descuento aplicado. */
  descuento: number;
  /** La propina por importe. */
  propina: number;
  /** La propina por porcentaje (cero si la propina es un importe). */
  propinaPorcentaje: number;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type CheckoutSheetEventos = {
  /** Se cobra: la persona pulsó «Pagar». */
  'iswc-checkout-pay': ResumenCobro & { metodo: string; metodoNombre: string };
  /** Cambió el cobro (el método, el descuento o la propina). */
  'iswc-checkout-change': { accion: AccionCobro; resumen: ResumenCobro; metodo: string };
};
