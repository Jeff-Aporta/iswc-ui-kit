// @contexto INDICE.md · src/js/components/iswu/checkout/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/checkout`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * checkout-sheet.schemas.ts — tipos de `<iswc-checkout-sheet>`.
 */

/** Una forma de pago (la que elige quien cobra). */
export type MethodPayment = { /** Identificador estable del método (lo guarda el estado). */ id: string; /** El nombre que se ve. */ nombre: string; /** La nota del método (una pista, si hace falta). */ nota?: string; };

/** El resumen del cobro (lo que ve quien cobra y lo que viaja en el aviso del pago). */
export type SummaryCharge = { /** El consumo: lo que se cobra antes del descuento y la propina. */ consumo: number; /** El descuento aplicado (nunca mayor que el consumo). */ descuento: number; /** La propina (por importe o por porcentaje). */ propina: number; /** Lo que hay que cobrar: el consumo menos el descuento más la propina. */ total: number; /** La base sobre la que se calcula la propina por porcentaje (el consumo menos el descuento). */ base: number; /** La moneda de los importes. */ currency: string; };

/** Por qué cambió el cobro (lo dice el evento del cambio). */
export type ActionCharge = 'carga' | 'metodo' | 'descuento' | 'propina' | 'pago';

/** El estado que se guarda en la base de datos del navegador. */
export type ChargeState = { /** El método de pago elegido. */ metodo: string; /** El descuento aplicado. */ descuento: number; /** La propina por importe. */ propina: number; /** La propina por porcentaje (cero si la propina es un importe). */ propinaPorcentaje: number; };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type CheckoutSheetEvents = { /** Se cobra: la persona pulsó «Pagar». */ 'iswc-checkout-pay': SummaryCharge & { metodo: string; methodName: string }; /** Cambió el cobro (el método, el descuento o la propina). */ 'iswc-checkout-change': { accion: ActionCharge; resumen: SummaryCharge; metodo: string }; };

/**
 * split-bill.schemas.ts — tipos de `<iswc-split-bill>`.
 */

/** El modo del reparto: en partes iguales o por monto. */
export type ModeDistribution = 'equal' | 'amount';

/** La parte que le toca a una persona. */
export type PartDistribution = { /** El nombre de la persona (si no hay, el que pone el componente). */ nombre: string; /** El importe que le toca. */ monto: number; };

/** El reparto completo (lo que ve la persona y lo que viaja en el aviso). */
export type DistributionAccounts = { /** El modo del reparto. */ mode: ModeDistribution; /** El total que se reparte. */ total: number; /** El número de personas. */ personas: number; /** La parte de cada persona. */ reparto: PartDistribution[]; /** Lo que ya está asignado (en modo monto). */ asignado: number; /** Lo que falta por asignar (en modo monto; cero si el total queda repartido). */ pendiente: number; /** La moneda de los importes. */ currency: string; /** Los decimales del importe. */ decimals: number; };

/** El estado que se guarda en la base de datos del navegador. */
export type DistributionState = { /** El modo del reparto. */ modo: string; /** El número de personas. */ personas: number; /** Los importes escritos (separados por comas). */ montos: string; };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SplitBillEvents = { /** Cambió el reparto (el modo, las personas, el total o lo que se escribió). */ 'iswc-split-bill-change': DistributionAccounts; };
