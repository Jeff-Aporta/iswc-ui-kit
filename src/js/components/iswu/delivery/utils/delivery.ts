// @contexto INDICE.md · src/components/delivery/README.md
/**
 * delivery.ts — las reglas de la bandeja de entregas (NO DOM): limpiar los pedidos y sus líneas, saber el estado
 * de un pedido (lo puede decir en español) y agrupar los pedidos por estado (las columnas de la bandeja).
 *
 * Estas reglas viven aquí (y no en el componente) para que las pruebas puedan comprobarlas sin navegador.
 */
import { sentAt } from '../../_shared/time.js';
import { type AcceptMode, type DeliveryItem, type DeliveryOrder, type DeliveryState } from '../schemas.ts';

/** Los estados de un pedido de entrega, en el orden de las columnas. */
export const DELIVERY_STATES: readonly DeliveryState[] = ['received', 'preparing', 'onway', 'delivered'];

/** La forma por defecto de aceptar los pedidos (automáticamente cuando llegan). */
export const DEFAULT_ACCEPT_MODE: AcceptMode = 'auto';

/** Un número finito (o cero). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** Un texto limpio (sin los espacios de sobra). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** El estado de un pedido (lo puede decir en español: «recibido», «en preparación», «en camino», «entregado»). */
export function stateOf(value: unknown): DeliveryState {
  const estado = str(value).toLowerCase();
  if (estado === 'preparing' || estado === 'preparacion' || estado === 'en preparación' || estado === 'preparandose') return 'preparing';
  if (estado === 'onway' || estado === 'on_way' || estado === 'en camino' || estado === 'camino' || estado === 'en transito') return 'onway';
  if (estado === 'delivered' || estado === 'entregado' || estado === 'entregada') return 'delivered';
  return 'received';
}

/** Los pedidos que llegan sucios, limpios: con un id, un estado y un canal. */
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

/** Las líneas que llegan sucias, limpias: con un nombre, un pedido y una cantidad. */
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

/** Las líneas de un pedido (en el orden en que llegaron). */
export function itemsOfOrder(items: readonly DeliveryItem[] | null | undefined, orderId: string): DeliveryItem[] {
  const lista = Array.isArray(items) ? items : [];
  return lista.filter((item) => item.orderId === orderId);
}

/**
 * Los pedidos de cada estado (las columnas de la bandeja). El filtro por canal: con un canal, en las columnas solo
 * están los pedidos de ese canal.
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

/** El estado siguiente de un pedido (la bandeja lo mueve adelante: recibido → preparación → camino → entregado). */
export function nextState(state: DeliveryState): DeliveryState | null {
  const index = DELIVERY_STATES.indexOf(state);
  if (index < 0 || index >= DELIVERY_STATES.length - 1) return null;
  return DELIVERY_STATES[index + 1] ?? null;
}

/** El estado que dice un pedido en la base de datos del navegador (el nombre de la columna). */
export function stateName(state: DeliveryState): string {
  if (state === 'preparing') return 'preparacion';
  if (state === 'onway') return 'en camino';
  if (state === 'delivered') return 'entregado';
  return 'recibido';
}
