// @contexto INDICE.md · src/js/components/iswu/crm/README.md
/**
 * customer-profile.ts — las reglas de la ficha del cliente (SIN DOM): limpiar el cliente, sus compras y sus
 * canjes, quedarse solo con lo que es del cliente, ordenar el historial del más nuevo al más antiguo y sumar el
 * valor acumulado (las órdenes que no cuentan no suman).
 *
 * Estas reglas viven aquí (y no en el componente) para que las pruebas las comprueben sin navegador.
 */
import { type CustomerData, type CustomerOrder, type CustomerRedemption } from '../schemas.ts';

/** Los estados de una orden que NO cuentan para el valor acumulado. */
export const ORDERS_VOIDED = ['anulada', 'anulado', 'cancelada', 'cancelado', 'reembolsada', 'reembolsado'] as const;

/** Un texto limpio (sin los espacios de más). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** Un número (cero cuando no es un número). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/**
 * El cliente, limpio: llega como un objeto o como el texto JSON de un objeto.
 * Un cliente sin nombre y sin id no existe.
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

/** El cliente de una fila de la base de datos. */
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

/** La orden de una fila de la base de datos. */
export function orderOfRow(fila: Record<string, unknown>): CustomerOrder {
  return {
    id: str(fila['id']),
    customerId: str(fila['clienteId']),
    date: str(fila['fecha']),
    total: num(fila['total']),
    state: str(fila['estado']),
  };
}

/** El canje de una fila de la base de datos. */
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
 * Las órdenes, limpias: llegan como un arreglo o como el texto JSON de un arreglo.
 * Una orden sin id no existe y la orden repetida se queda solo con la primera.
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
 * Los canjes, limpios: llegan como un arreglo o como el texto JSON de un arreglo.
 * Un canje sin id no existe y el repetido se queda solo con el primero.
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

/** `true` cuando la orden NO cuenta para el valor acumulado (fue anulada o cancelada). */
export function orderCounts(state: unknown): boolean {
  return !ORDERS_VOIDED.includes(str(state).toLowerCase() as (typeof ORDERS_VOIDED)[number]);
}

/** Las órdenes de un cliente (las de otros clientes no vienen). */
export function ordersOf(orders: readonly CustomerOrder[], customerId: string): CustomerOrder[] {
  const id = str(customerId);
  if (!id) return [];
  return orders.filter((orden) => orden.customerId === id);
}

/** Los canjes de un cliente (los de otros clientes no vienen). */
export function redemptionsOf(redemptions: readonly CustomerRedemption[], customerId: string): CustomerRedemption[] {
  const id = str(customerId);
  if (!id) return [];
  return redemptions.filter((canje) => canje.customerId === id);
}

/** El historial del más nuevo al más antiguo (los que no tienen fecha van al final). */
export function sortByDateDesc<T extends { date: string }>(lista: readonly T[]): T[] {
  return [...lista].sort((a, b) => {
    if (!a.date && !b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return b.date.localeCompare(a.date);
  });
}

/**
 * El valor acumulado: la suma de los totales de las órdenes que cuentan (las anuladas o canceladas no cuentan).
 */
export function accumulatedValue(orders: readonly CustomerOrder[]): number {
  return orders.filter((orden) => orderCounts(orden.state)).reduce((total, orden) => total + orden.total, 0);
}

/** El valor de los canjes que cuentan (los anulados no cuentan). */
export function redeemedValue(redemptions: readonly CustomerRedemption[]): number {
  return redemptions.filter((canje) => !ORDERS_VOIDED.includes(canje.state.toLowerCase() as (typeof ORDERS_VOIDED)[number]))
    .reduce((total, canje) => total + canje.value, 0);
}

/** La fecha de un día, con el día y el mes (y el año cuando no es el actual). */
export function formatDate(value: unknown, locale: string, now = new Date()): string {
  const texto = str(value);
  if (!texto) return '';
  const fecha = new Date(texto);
  if (Number.isNaN(fecha.getTime())) return texto;
  const sameYear = fecha.getFullYear() === now.getFullYear();
  try {
    return new Intl.DateTimeFormat(locale, sameYear ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' })
      .format(fecha);
  } catch {
    return texto;
  }
}
