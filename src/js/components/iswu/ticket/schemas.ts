// @contexto INDICE.md · src/js/components/iswu/ticket/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/ticket`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * ticket-preview.schemas.ts — tipos de `<iswc-ticket-preview>`.
 */

/** Un ítem del ticket (una línea de la comanda): el producto, su cantidad, su nota y su comensal. */
import type { LineaCarrito } from '../cart/schemas.ts';
export type ItemTicket = LineaCarrito & {
  /** El comensal al que pertenece el ítem (opcional). */
  comensal?: string;
};

/** La cabecera del ticket (la comanda o la precuenta). */
export type EncabezadoTicket = {
  /** El identificador de la comanda (el numero que se imprime). */
  id: string;
  /** La mesa (opcional). */
  mesa?: string;
  /** El comensal (opcional; la comanda puede ser de una persona). */
  comensal?: string;
  /** Cuantos comensales son (opcional). */
  comensales?: number;
  /** El canal (salon, delivery, para llevar…; opcional). */
  canal?: string;
  /** La fecha y la hora (texto; opcional). */
  fecha?: string;
  /** La nota general de la comanda (opcional). */
  nota?: string;
  /** La propina (opcional). */
  propina?: number;
  /** El descuento del ticket entero (opcional). */
  descuento?: number;
  /** La moneda del ticket (opcional; si no, la del componente). */
  moneda?: string;
};

/** Los totales del ticket. */
export type TotalesTicket = {
  /** La suma de los ítems, antes de los descuentos. */
  subtotal: number;
  /** Los descuentos (los de los ítems y el del ticket). */
  descuento: number;
  /** La propina. */
  propina: number;
  /** Lo que hay que cobrar (el subtotal, menos el descuento, más la propina). */
  total: number;
  /** Las unidades que hay en el ticket. */
  articulos: number;
  /** Cuántos ítems tiene el ticket. */
  lineas: number;
};

/** La variante del ticket: la comanda (lo que va a la cocina) o la precuenta (lo que va al cliente). */
export type VarianteTicket = 'comanda' | 'precuenta';

/** Por qué cambió el ticket (lo dice el evento). */
export type AccionTicket = 'carga' | 'impresion';

/** Eventos del componente: `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TicketPreviewEventos = {
  /** La comanda se cargó (de la base de datos del navegador o de las propiedades). */
  'iswc-ticket-load': { comanda: string; items: number; variante: VarianteTicket };
  /** Se pidio imprimir el ticket. */
  'iswc-ticket-print': { variante: VarianteTicket; total: number };
};
