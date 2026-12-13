// @contexto INDICE.md · src/components/checkout/README.md
/**
 * split-bill.schemas.ts — tipos de `<iswc-split-bill>`.
 */

/** El modo del reparto: en partes iguales o por monto. */
export type ModoReparto = 'equal' | 'amount';

/** La parte que le toca a una persona. */
export type ParteReparto = {
  /** El nombre de la persona (si no hay, el que pone el componente). */
  nombre: string;
  /** El importe que le toca. */
  monto: number;
};

/** El reparto completo (lo que ve la persona y lo que viaja en el aviso). */
export type RepartoCuentas = {
  /** El modo del reparto. */
  mode: ModoReparto;
  /** El total que se reparte. */
  total: number;
  /** El número de personas. */
  personas: number;
  /** La parte de cada persona. */
  reparto: ParteReparto[];
  /** Lo que ya está asignado (en modo monto). */
  asignado: number;
  /** Lo que falta por asignar (en modo monto; cero si el total queda repartido). */
  pendiente: number;
  /** La moneda de los importes. */
  currency: string;
  /** Los decimales del importe. */
  decimals: number;
};

/** El estado que se guarda en la base de datos del navegador. */
export type EstadoReparto = {
  /** El modo del reparto. */
  modo: string;
  /** El número de personas. */
  personas: number;
  /** Los importes escritos (separados por comas). */
  montos: string;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SplitBillEventos = {
  /** Cambió el reparto (el modo, las personas, el total o lo que se escribió). */
  'iswc-split-bill-change': RepartoCuentas;
};
