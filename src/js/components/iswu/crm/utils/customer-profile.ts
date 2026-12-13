// @contexto INDICE.md · src/js/components/iswu/crm/README.md
/**
 * customer-profile.ts — the rules of the customer profile (NO DOM): clean the customer, its purchases and its
 * redemptions, keep only what belongs to the customer, sort the history from the newest and add up the
 * accumulated value (the orders that do not count do not add up).
 *
 * These rules live here (and not in the component) so the tests can check them without a browser.
 */
import type { CustomerData, CustomerOrder, CustomerRedemption } from '../schemas/customer-profile.schemas.js';

/** The states of an order that DO NOT count for the accumulated value. */
export const ORDENES_ANULADOS = ['anulada', 'anulado', 'cancelada', 'cancelado', 'reembolsada', 'reembolsado'] as const;

/** A clean text (without the extra spaces). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** A number (zero when it is not a number). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/**
 * The customer, clean: it comes as an object or as the JSON text of an object.
 * A customer without a name and without an id does not exist.
 */
export function normalizeCustomer(raw: unknown): CustomerData | null {
  let fuente = raw;
  if (typeof fuente === 'string') {
    const texto = fuente.trim();
    if (!texto) return null;
    try {
      fuente = JSON.parse(texto);
    } catch {
      return null;
    }
  }
  if (!fuente || typeof fuente !== 'object') return null;
  const fila = fuente as Record<string, unknown>;
  const id = str(fila['id'] ?? fila['codigo']);
  const name = str(fila['name'] ?? fila['nombre']);
  if (!id && !name) return null;
  return {
    id,
    name,
    document: str(fila['document'] ?? fila['documento']),
    phone: str(fila['phone'] ?? fila['telefono']),
    email: str(fila['email'] ?? fila['correo']),
    group: str(fila['group'] ?? fila['grupo']),
    since: str(fila['since'] ?? fila['desde']),
  };
}

/** The customer of a row of the database. */
export function customerOfRow(fila: Record<string, unknown>): CustomerData {
  return {
    id: str(fila['id']),
    name: str(fila['nombre']),
    document: str(fila['documento']),
    phone: str(fila['telefono']),
    email: str(fila['correo']),
    group: str(fila['grupo']),
    since: str(fila['desde']),
  };
}

/** The order of a row of the database. */
export function orderOfRow(fila: Record<string, unknown>): CustomerOrder {
  return {
    id: str(fila['id']),
    customerId: str(fila['clienteId']),
    date: str(fila['fecha']),
    total: num(fila['total']),
    state: str(fila['estado']),
  };
}

/** The redemption of a row of the database. */
export function redemptionOfRow(fila: Record<string, unknown>): CustomerRedemption {
  return {
    id: str(fila['id']),
    customerId: str(fila['clienteId']),
    coupon: str(fila['cupon']),
    date: str(fila['fecha']),
    value: num(fila['valor']),
    state: str(fila['estado']),
  };
}

/**
 * The orders, clean: they come as an array or as the JSON text of an array.
 * An order without an id does not exist and the order that is repeated keeps only the first one.
 */
export function normalizeOrders(raw: unknown): CustomerOrder[] {
  let lista = raw;
  if (typeof lista === 'string') {
    const texto = lista.trim();
    if (!texto) return [];
    try {
      lista = JSON.parse(texto);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(lista)) return [];
  const out: CustomerOrder[] = [];
  const vistos = new Set<string>();
  for (const item of lista) {
    if (!item || typeof item !== 'object') continue;
    const fila = item as Record<string, unknown>;
    const id = str(fila['id']);
    if (!id || vistos.has(id)) continue;
    vistos.add(id);
    out.push({
      id,
      customerId: str(fila['customerId'] ?? fila['clienteId']),
      date: str(fila['date'] ?? fila['fecha']),
      total: num(fila['total']),
      state: str(fila['state'] ?? fila['estado']),
    });
  }
  return out;
}

/**
 * The redemptions, clean: they come as an array or as the JSON text of an array.
 * A redemption without an id does not exist and the one that is repeated keeps only the first one.
 */
export function normalizeRedemptions(raw: unknown): CustomerRedemption[] {
  let lista = raw;
  if (typeof lista === 'string') {
    const texto = lista.trim();
    if (!texto) return [];
    try {
      lista = JSON.parse(texto);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(lista)) return [];
  const out: CustomerRedemption[] = [];
  const vistos = new Set<string>();
  for (const item of lista) {
    if (!item || typeof item !== 'object') continue;
    const fila = item as Record<string, unknown>;
    const id = str(fila['id']);
    if (!id || vistos.has(id)) continue;
    vistos.add(id);
    out.push({
      id,
      customerId: str(fila['customerId'] ?? fila['clienteId']),
      coupon: str(fila['coupon'] ?? fila['cupon']),
      date: str(fila['date'] ?? fila['fecha']),
      value: num(fila['value'] ?? fila['valor']),
      state: str(fila['state'] ?? fila['estado']),
    });
  }
  return out;
}

/** `true` when the order does NOT count for the accumulated value (it was annulled or cancelled). */
export function orderCounts(state: unknown): boolean {
  return !ORDENES_ANULADOS.includes(str(state).toLowerCase() as (typeof ORDENES_ANULADOS)[number]);
}

/** The orders of a customer (the ones of other customers do not come). */
export function ordersOf(orders: readonly CustomerOrder[], customerId: string): CustomerOrder[] {
  const id = str(customerId);
  if (!id) return [];
  return orders.filter((orden) => orden.customerId === id);
}

/** The redemptions of a customer (the ones of other customers do not come). */
export function redemptionsOf(redemptions: readonly CustomerRedemption[], customerId: string): CustomerRedemption[] {
  const id = str(customerId);
  if (!id) return [];
  return redemptions.filter((canje) => canje.customerId === id);
}

/** The history from the newest to the oldest (the ones without date go last). */
export function sortByDateDesc<T extends { date: string }>(lista: readonly T[]): T[] {
  return [...lista].sort((a, b) => {
    if (!a.date && !b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return b.date.localeCompare(a.date);
  });
}

/**
 * The accumulated value: the sum of the totals of the orders that count (the annulled or cancelled ones do not
 * count).
 */
export function accumulatedValue(orders: readonly CustomerOrder[]): number {
  return orders.filter((orden) => orderCounts(orden.state)).reduce((total, orden) => total + orden.total, 0);
}

/** The value of the redemptions that count (the annulled ones do not count). */
export function redeemedValue(redemptions: readonly CustomerRedemption[]): number {
  return redemptions.filter((canje) => !ORDENES_ANULADOS.includes(canje.state.toLowerCase() as (typeof ORDENES_ANULADOS)[number]))
    .reduce((total, canje) => total + canje.value, 0);
}

/** The date of a day, as the day and the month (the year too when it is not the current one). */
export function formatDate(value: unknown, locale: string, now = new Date()): string {
  const texto = str(value);
  if (!texto) return '';
  const fecha = new Date(texto);
  if (Number.isNaN(fecha.getTime())) return texto;
  const mismoAno = fecha.getFullYear() === now.getFullYear();
  try {
    return new Intl.DateTimeFormat(locale, mismoAno ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' })
      .format(fecha);
  } catch {
    return texto;
  }
}
