// @contexto INDICE.md · src/components/delivery/README.md
/**
 * delivery.ts — the rules of the delivery tray (NO DOM): clean the orders and their items, know the state
 * of an order (it can say it in Spanish) and group the orders by state (the columns of the tray).
 *
 * These rules live here (and not in the component) so the tests can check them without a browser.
 */
import { sentAt } from '../../_shared/tiempo.js';
import type { AcceptMode, DeliveryItem, DeliveryOrder, DeliveryState } from '../schemas/delivery-board.schemas.js';

/** The states of a delivery order, in the order of the columns. */
export const DELIVERY_STATES: readonly DeliveryState[] = ['received', 'preparing', 'onway', 'delivered'];

/** The default way of accepting the orders (automatically when they arrive). */
export const DEFAULT_ACCEPT_MODE: AcceptMode = 'auto';

/** A finite number (or zero). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** A clean text (without the extra spaces). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** The state of an order (it can say it in Spanish: «recibido», «en preparación», «en camino», «entregado»). */
export function stateOf(value: unknown): DeliveryState {
  const estado = str(value).toLowerCase();
  if (estado === 'preparing' || estado === 'preparacion' || estado === 'en preparación' || estado === 'preparandose') return 'preparing';
  if (estado === 'onway' || estado === 'on_way' || estado === 'en camino' || estado === 'camino' || estado === 'en transito') return 'onway';
  if (estado === 'delivered' || estado === 'entregado' || estado === 'entregada') return 'delivered';
  return 'received';
}

/** The orders that arrive dirty, clean: with an id, a state and a channel. */
export function normalizeOrders(orders: readonly Partial<DeliveryOrder>[] | null | undefined): DeliveryOrder[] {
  const lista = Array.isArray(orders) ? orders : [];
  const salida: DeliveryOrder[] = [];
  for (const order of lista) {
    if (!order || typeof order !== 'object') continue;
    const id = str(order.id);
    if (!id) continue;
    const total = num(order.total);
    salida.push({
      id,
      channel: str(order.channel) || undefined,
      client: str(order.client) || undefined,
      address: str(order.address) || undefined,
      zone: str(order.zone) || undefined,
      courier: str(order.courier) || undefined,
      state: stateOf(order.state),
      note: str(order.note) || undefined,
      total: total > 0 ? total : undefined,
      deliveryCode: str(order.deliveryCode) || undefined,
      orderedAt: order.orderedAt ?? undefined,
      acceptedAt: order.acceptedAt ?? undefined,
      dispatchedAt: order.dispatchedAt ?? undefined,
      deliveredAt: order.deliveredAt ?? undefined,
    });
  }
  return salida;
}

/** The items that arrive dirty, clean: with a name, an order and a quantity. */
export function normalizeItems(items: readonly Partial<DeliveryItem>[] | null | undefined): DeliveryItem[] {
  const lista = Array.isArray(items) ? items : [];
  const salida: DeliveryItem[] = [];
  for (const item of lista) {
    if (!item || typeof item !== 'object') continue;
    const name = str(item.name);
    if (!name) continue;
    const orderId = str(item.orderId);
    if (!orderId) continue;
    const quantity = Math.trunc(num(item.quantity));
    salida.push({
      id: str(item.id) || `item-${salida.length + 1}`,
      orderId,
      name,
      quantity: quantity > 0 ? quantity : 1,
      note: str(item.note) || undefined,
    });
  }
  return salida;
}

/** The items of one order (in the order they arrived). */
export function itemsOfOrder(items: readonly DeliveryItem[] | null | undefined, orderId: string): DeliveryItem[] {
  const lista = Array.isArray(items) ? items : [];
  return lista.filter((item) => item.orderId === orderId);
}

/**
 * The orders of each state (the columns of the tray). The channel filters: with a channel, only the
 * orders of that channel are in the columns.
 */
export function ordersByState(
  orders: readonly DeliveryOrder[] | null | undefined,
  channel = '',
): Record<DeliveryState, DeliveryOrder[]> {
  const lista = Array.isArray(orders) ? orders : [];
  const filtro = str(channel).toLowerCase();
  const salida: Record<DeliveryState, DeliveryOrder[]> = { received: [], preparing: [], onway: [], delivered: [] };
  for (const order of lista) {
    if (filtro && str(order.channel).toLowerCase() !== filtro) continue;
    salida[order.state ?? 'received'].push(order);
  }
  for (const estado of DELIVERY_STATES) {
    salida[estado].sort((a, b) => {
      const uno = sentAt(a.orderedAt);
      const dos = sentAt(b.orderedAt);
      if (uno && dos && uno !== dos) return uno - dos;
      if (uno && !dos) return -1;
      if (!uno && dos) return 1;
      return a.id.localeCompare(b.id);
    });
  }
  return salida;
}

/** The next state of an order (the tray moves it forward: recibido → preparación → camino → entregado). */
export function nextState(state: DeliveryState): DeliveryState | null {
  const index = DELIVERY_STATES.indexOf(state);
  if (index < 0 || index >= DELIVERY_STATES.length - 1) return null;
  return DELIVERY_STATES[index + 1] ?? null;
}

/** The state that an order says in the database of the browser (the name of the column). */
export function stateName(state: DeliveryState): string {
  if (state === 'preparing') return 'preparacion';
  if (state === 'onway') return 'en camino';
  if (state === 'delivered') return 'entregado';
  return 'recibido';
}
