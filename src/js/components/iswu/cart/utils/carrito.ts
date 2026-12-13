// @contexto INDICE.md · src/components/cart/README.md
/**
 * carrito.ts — las reglas del carrito (SIN DOM): normalizar las líneas, sumarlas y calcular los totales.
 *
 * Es la UNICA implementación de estas reglas: el componente las usa y las pruebas las comprueban
 * sin necesidad de un navegador.
 */
import type { LineaCarrito, TotalesCarrito } from '../schemas/cart.schemas.js';

/** Un número finito (o cero). */
function numero(valor: unknown): number {
  const n = Number(valor);
  return Number.isFinite(n) ? n : 0;
}

/** Una cantidad entera de una o más unidades. */
function cantidadValida(valor: unknown): number {
  const n = Math.trunc(numero(valor));
  return n > 0 ? n : 1;
}

/**
 * Una línea con sus valores en forma: la que llega sucia (sin nombre, con la cantidad en cero o con el
 * precio en NaN) se limpia. Si no tiene nombre, la línea no vale (`null`).
 */
export function normalizarLinea(linea: Partial<LineaCarrito> | null | undefined, indice = 0): LineaCarrito | null {
  if (!linea || typeof linea !== 'object') return null;
  const nombre = String(linea.nombre ?? '').trim();
  if (!nombre) return null;
  const productoId = String(linea.productoId ?? '').trim();
  const nota = String(linea.nota ?? '').trim();
  const moneda = String(linea.moneda ?? '').trim();
  const descuento = Math.max(0, numero(linea.descuento));
  return {
    id: String(linea.id ?? '').trim() || `linea-${indice + 1}`,
    productoId: productoId || undefined,
    nombre,
    precio: Math.max(0, numero(linea.precio)),
    cantidad: cantidadValida(linea.cantidad),
    nota: nota || undefined,
    descuento: descuento || undefined,
    moneda: moneda || undefined,
  };
}

/** Las líneas que llegan, ya en forma (las que no valen, fuera). */
export function normalizarLineas(lineas: readonly Partial<LineaCarrito>[] | null | undefined): LineaCarrito[] {
  const lista = Array.isArray(lineas) ? lineas : [];
  const salida: LineaCarrito[] = [];
  for (const linea of lista) {
    const limpia = normalizarLinea(linea, salida.length);
    if (limpia) salida.push(limpia);
  }
  return salida;
}

/** El importe de una línea antes del descuento (el precio por la cantidad). */
export function brutoLinea(linea: LineaCarrito): number {
  return numero(linea.precio) * cantidadValida(linea.cantidad);
}

/** El descuento de una línea, nunca mayor que el importe de la línea. */
export function descuentoDeLinea(linea: LineaCarrito): number {
  return Math.min(Math.max(0, numero(linea.descuento)), brutoLinea(linea));
}

/** El importe de una línea (el bruto menos su descuento). */
export function importeDeLinea(linea: LineaCarrito): number {
  return brutoLinea(linea) - descuentoDeLinea(linea);
}

/** Los totales del carrito: el subtotal (antes de descuentos), el descuento y el total. */
export function calcularTotales(lineas: readonly LineaCarrito[] | null | undefined): TotalesCarrito {
  const lista = Array.isArray(lineas) ? lineas : [];
  let subtotal = 0;
  let descuento = 0;
  let articulos = 0;
  for (const linea of lista) {
    subtotal += brutoLinea(linea);
    descuento += descuentoDeLinea(linea);
    articulos += cantidadValida(linea.cantidad);
  }
  return {
    subtotal,
    descuento,
    total: subtotal - descuento,
    articulos,
    lineas: lista.length,
  };
}

/**
 * Las líneas con una línea nueva dentro: si el producto ya está en el carrito, la cantidad se suma a
 * la línea que ya había (y se queda su nota); si no, la línea nueva entra al final.
 */
export function unirLinea(lineas: readonly LineaCarrito[], nueva: LineaCarrito): LineaCarrito[] {
  const salida = lineas.map((linea) => ({ ...linea }));
  if (nueva.productoId) {
    const indice = salida.findIndex((linea) => linea.productoId === nueva.productoId);
    if (indice >= 0) {
      const existente = salida[indice]!;
      salida[indice] = { ...existente, cantidad: existente.cantidad + nueva.cantidad };
      return salida;
    }
  }
  salida.push({ ...nueva });
  return salida;
}
