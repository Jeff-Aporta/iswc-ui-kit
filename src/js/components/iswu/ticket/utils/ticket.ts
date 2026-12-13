// @contexto INDICE.md · src/components/ticket/README.md
/**
 * ticket.ts — las reglas del ticket (SIN DOM): normalizar la cabecera y los ítems, y calcular los totales.
 *
 * Los totales del ticket se calculan con los del carrito (la UNICA implementacion de la aritmetica de
 * las lineas): aqui solo se aniaden la propina y el descuento del ticket entero.
 */
import { calcularTotales } from '../../cart/utils/carrito.js';
import type { EncabezadoTicket, ItemTicket, TotalesTicket } from '../schemas/ticket-preview.schemas.js';

/** Un numero finito (o cero). */
function numero(valor: unknown): number {
  const n = Number(valor);
  return Number.isFinite(n) ? n : 0;
}

/** Un texto limpio (sin espacios de sobra). */
function texto(valor: unknown): string {
  return String(valor ?? '').trim();
}

/**
 * La cabecera que llega sucia, limpia: la nota vacia no es nota, la propina y el descuento no son
 * negativos y los comensales son un entero de cero o mas.
 */
export function normalizarEncabezado(encabezado: Partial<EncabezadoTicket> | null | undefined): EncabezadoTicket {
  const fuente = encabezado && typeof encabezado === 'object' ? encabezado : {};
  const comensales = Math.trunc(numero(fuente.comensales));
  const propina = Math.max(0, numero(fuente.propina));
  const descuento = Math.max(0, numero(fuente.descuento));
  return {
    id: texto(fuente.id),
    mesa: texto(fuente.mesa) || undefined,
    comensal: texto(fuente.comensal) || undefined,
    comensales: comensales > 0 ? comensales : undefined,
    canal: texto(fuente.canal) || undefined,
    fecha: texto(fuente.fecha) || undefined,
    nota: texto(fuente.nota) || undefined,
    propina: propina || undefined,
    descuento: descuento || undefined,
    moneda: texto(fuente.moneda) || undefined,
  };
}

/**
 * Los ítems que llegan sucios, limpios: sin nombre el ítem no vale (fuera); la cantidad es de una o
 * mas unidades y el precio y el descuento no son negativos.
 */
export function normalizarItems(items: readonly Partial<ItemTicket>[] | null | undefined): ItemTicket[] {
  const lista = Array.isArray(items) ? items : [];
  const salida: ItemTicket[] = [];
  for (const item of lista) {
    if (!item || typeof item !== 'object') continue;
    const nombre = texto(item.nombre);
    if (!nombre) continue;
    const cantidad = Math.trunc(numero(item.cantidad));
    salida.push({
      id: texto(item.id) || `item-${salida.length + 1}`,
      productoId: texto(item.productoId) || undefined,
      nombre,
      precio: Math.max(0, numero(item.precio)),
      cantidad: cantidad > 0 ? cantidad : 1,
      nota: texto(item.nota) || undefined,
      descuento: Math.max(0, numero(item.descuento)) || undefined,
      moneda: texto(item.moneda) || undefined,
      comensal: texto(item.comensal) || undefined,
    });
  }
  return salida;
}

/**
 * Los totales del ticket: los del carrito (subtotal, descuentos de los ítems y total) mas la propina y
 * el descuento del ticket entero.
 */
export function calcularTotalesTicket(
  items: readonly ItemTicket[] | null | undefined,
  encabezado?: Partial<EncabezadoTicket> | null,
): TotalesTicket {
  const lista = Array.isArray(items) ? items : [];
  const base = calcularTotales(lista);
  const propina = Math.max(0, numero(encabezado?.propina));
  const descuentoTicket = Math.max(0, numero(encabezado?.descuento));
  const descuento = base.descuento + descuentoTicket;
  const subtotal = base.subtotal;
  return {
    subtotal,
    descuento,
    propina,
    total: subtotal - descuento + propina,
    articulos: base.articulos,
    lineas: base.lineas,
  };
}
